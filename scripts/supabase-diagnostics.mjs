import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';
import fetch from 'cross-fetch';
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

globalThis.fetch = fetch;

const checks = [];
const cliResults = [];

function section(title) {
  console.log(`\n=== ${title} ===`);
}

function decodeJwtSegment(segment) {
  if (!segment) return null;
  try {
    const normalized = segment.replace(/-/g, '+').replace(/_/g, '/');
    const pad = normalized.length % 4 === 0 ? '' : '='.repeat(4 - (normalized.length % 4));
    const decoded = Buffer.from(normalized + pad, 'base64').toString('utf8');
    return JSON.parse(decoded);
  } catch {
    return null;
  }
}

function inspectKey(key) {
  if (!key) {
    return { valid: false, reason: 'Missing key' };
  }
  const parts = key.split('.');
  if (parts.length < 2) {
    return { valid: false, reason: 'Not a JWT (unexpected format)' };
  }
  const payload = decodeJwtSegment(parts[1]);
  if (!payload) {
    return { valid: false, reason: 'Cannot decode JWT payload' };
  }
  const exp = typeof payload.exp === 'number' ? payload.exp : undefined;
  return {
    valid: true,
    role: typeof payload.role === 'string' ? payload.role : undefined,
    iss: typeof payload.iss === 'string' ? payload.iss : undefined,
    exp,
    rawExp: exp ? new Date(exp * 1000).toISOString() : undefined,
  };
}

function guessFramework() {
  const cwd = process.cwd();
  const hasVite =
    fs.existsSync(path.join(cwd, 'vite.config.ts')) ||
    fs.existsSync(path.join(cwd, 'vite.config.js')) ||
    fs.existsSync(path.join(cwd, 'vite.config.mts')) ||
    fs.existsSync(path.join(cwd, 'vite.config.mjs'));
  const hasNext =
    fs.existsSync(path.join(cwd, 'next.config.js')) ||
    fs.existsSync(path.join(cwd, 'next.config.mjs')) ||
    fs.existsSync(path.join(cwd, 'next.config.ts'));
  return { hasVite, hasNext };
}

function getEdgeFunctionNames() {
  const root = path.join(process.cwd(), 'supabase', 'functions');
  if (!fs.existsSync(root)) return [];
  const entries = fs.readdirSync(root, { withFileTypes: true });
  return entries
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .filter((name) => !name.startsWith('_') && !name.startsWith('.'))
    .sort();
}

function normUrl(value) {
  if (!value) return '';
  return value.endsWith('/') ? value.slice(0, -1) : value;
}

function projectRefFromUrl(url) {
  if (!url) return null;
  try {
    const { hostname } = new URL(url);
    const match = hostname.match(/^([a-z0-9]{20,})\.supabase\.co$/);
    return match ? match[1] : null;
  } catch {
    return null;
  }
}

function readLocalProjectId() {
  const configPath = path.join(process.cwd(), 'supabase', 'config.toml');
  if (!fs.existsSync(configPath)) return null;
  const contents = fs.readFileSync(configPath, 'utf8');
  const match = contents.match(/^\s*project_id\s*=\s*\"([^\"]+)\"/m);
  return match ? match[1] : null;
}

function recordCheck(check) {
  checks.push(check);
}

function recordCliResult(result) {
  cliResults.push(result);
}

function runCliCommand(name, command) {
  section(`CLI: ${name}`);
  try {
    const output = execSync(command, { encoding: 'utf8', stdio: 'pipe' }).trim();
    console.log(output || '(no output)');
    recordCliResult({ name, ok: true, output: output || '(no output)' });
  } catch (error) {
    const stdout = error && typeof error === 'object' && 'stdout' in error ? (error.stdout || '') : '';
    const stderr = error && typeof error === 'object' && 'stderr' in error ? (error.stderr || '') : '';
    const message = `${stdout}${stderr}`.trim() || (error instanceof Error ? error.message : String(error));
    console.log(message);
    recordCliResult({ name, ok: false, output: message });
  }
}

async function probeEdgeFunctions(baseUrl, label, defaultHeaders) {
  const names = getEdgeFunctionNames();
  section(`Edge Functions (${label})`);
  if (!baseUrl) {
    console.log('Skipped: base URL not provided.');
    return;
  }
  if (!names.length) {
    console.log('No edge functions found.');
    return;
  }

  console.log(`Base URL: ${baseUrl}`);

  const samplePayloads = {
    'classify-email': {
      subject: 'Test classification subject',
      snippet: 'This is a quick diagnostic payload to classify.',
      sender: 'diagnostics@example.com',
    },
    'summarize-email': {
      subject: 'Test summary subject',
      snippet: 'This is a longer snippet used only for diagnostics and does not contain sensitive data.',
      sender: 'diagnostics@example.com',
      senderEmail: 'diagnostics@example.com',
    },
  };

  for (const name of names) {
    const url = `${baseUrl}/functions/v1/${name}`;
    try {
      const corsResponse = await fetch(url, {
        method: 'OPTIONS',
        headers: {
          'Access-Control-Request-Method': 'POST',
          Origin: 'http://localhost',
        },
      });
      const corsOk = corsResponse.ok;
      recordCheck({
        name: `${label} ${name} CORS preflight`,
        ok: corsOk,
        details: `status ${corsResponse.status}`,
        fix: corsOk ? undefined : 'Ensure function handles OPTIONS with CORS headers.',
      });
      console.log(`[${corsOk ? 'PASS' : 'FAIL'}] ${name} OPTIONS -> ${corsResponse.status}`);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      recordCheck({
        name: `${label} ${name} CORS preflight`,
        ok: false,
        details: message,
        fix: 'Edge runtime may be offline or unreachable.',
      });
      console.log(`[FAIL] ${name} OPTIONS -> ${message}`);
      continue;
    }

    const headers = { ...defaultHeaders, 'Content-Type': 'application/json' };
    const body = JSON.stringify(samplePayloads[name] ?? { diagnostics: true });
    try {
      const postResponse = await fetch(url, {
        method: 'POST',
        headers,
        body,
      });
      const ok = postResponse.ok;
      const statusText = `${postResponse.status} ${postResponse.statusText}`;
      let shortBody = '';
      try {
        const text = await postResponse.text();
        shortBody = text.length > 200 ? `${text.slice(0, 200)}...` : text;
      } catch {
        shortBody = '';
      }

      recordCheck({
        name: `${label} ${name} POST`,
        ok,
        details: ok ? statusText : `status ${statusText}${shortBody ? ` | ${shortBody}` : ''}`,
        fix: ok
          ? undefined
          : 'Confirm Authorization header carries a valid Supabase user session token and payload matches schema.',
      });
      console.log(`[${ok ? 'PASS' : 'FAIL'}] ${name} POST -> ${statusText}`);
      if (shortBody) {
        console.log(`  Response: ${shortBody}`);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      recordCheck({
        name: `${label} ${name} POST`,
        ok: false,
        details: message,
        fix: 'Verify edge function URL, network connectivity, and authorization.',
      });
      console.log(`[FAIL] ${name} POST -> ${message}`);
    }
  }
}

async function runDiagnostics() {
  const SUPABASE_URL = normUrl(process.env.SUPABASE_URL);
  const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || '';
  const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  const VITE_SUPABASE_URL = normUrl(process.env.VITE_SUPABASE_URL);
  const VITE_SUPABASE_PUBLISHABLE_KEY = process.env.VITE_SUPABASE_PUBLISHABLE_KEY || '';
  const VITE_SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY || '';
  const NEXT_PUBLIC_SUPABASE_URL = normUrl(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const NEXT_PUBLIC_SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

  section('Environment Variables');
  console.log({
    SUPABASE_URL,
    hasAnonKey: Boolean(SUPABASE_ANON_KEY),
    hasServiceKey: Boolean(SUPABASE_SERVICE_ROLE_KEY),
    VITE_SUPABASE_URL,
    VITE_KEY_NAME: VITE_SUPABASE_PUBLISHABLE_KEY
      ? 'VITE_SUPABASE_PUBLISHABLE_KEY'
      : VITE_SUPABASE_ANON_KEY
        ? 'VITE_SUPABASE_ANON_KEY'
        : null,
    hasViteAnon: Boolean(VITE_SUPABASE_PUBLISHABLE_KEY || VITE_SUPABASE_ANON_KEY),
    NEXT_PUBLIC_SUPABASE_URL,
    hasNextAnon: Boolean(NEXT_PUBLIC_SUPABASE_ANON_KEY),
  });

  recordCheck({
    name: 'SUPABASE_URL present',
    ok: Boolean(SUPABASE_URL),
    fix: 'Set SUPABASE_URL in your environment or toolchain configuration.',
  });

  recordCheck({
    name: 'SUPABASE_ANON_KEY present',
    ok: Boolean(SUPABASE_ANON_KEY),
    fix: 'Provide SUPABASE_ANON_KEY (anon/public client key) for diagnostics.',
  });

  section('Key Decoding & Issuer Match');
  const anonInfo = inspectKey(SUPABASE_ANON_KEY);
  const svcInfo = inspectKey(SUPABASE_SERVICE_ROLE_KEY);
  console.log('ANON:', anonInfo);
  console.log('SERVICE:', svcInfo);

  if (anonInfo.valid && SUPABASE_URL) {
    const issuerHost = anonInfo.iss ? anonInfo.iss.replace(/^https?:\/\//, '') : null;
    const urlHost = SUPABASE_URL.replace(/^https?:\/\//, '');
    const issuerMatches = issuerHost ? urlHost.includes(issuerHost) : false;
    recordCheck({
      name: 'Anon key issuer matches SUPABASE_URL',
      ok: issuerMatches,
      fix: 'Use anon key from the same Supabase project referenced by SUPABASE_URL.',
    });
  } else {
    recordCheck({
      name: 'Anon key decodable',
      ok: Boolean(anonInfo.valid),
      fix: anonInfo.reason || 'Verify anon key format.',
    });
  }

  if (svcInfo.valid && SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY) {
    const issuerHost = svcInfo.iss ? svcInfo.iss.replace(/^https?:\/\//, '') : null;
    const urlHost = SUPABASE_URL.replace(/^https?:\/\//, '');
    const issuerMatches = issuerHost ? urlHost.includes(issuerHost) : false;
    recordCheck({
      name: 'Service key issuer matches SUPABASE_URL',
      ok: issuerMatches,
      fix: 'Generate a new service key for the target project via Supabase dashboard.',
    });
  }

  section('Frontend Env Alignment');
  const { hasVite, hasNext } = guessFramework();
  console.log({ hasVite, hasNext });

  const effectiveViteKey = VITE_SUPABASE_PUBLISHABLE_KEY || VITE_SUPABASE_ANON_KEY;
  if (hasVite) {
    recordCheck({
      name: 'Vite env URL matches server URL',
      ok: !SUPABASE_URL || !VITE_SUPABASE_URL || VITE_SUPABASE_URL === SUPABASE_URL,
      fix: 'Set VITE_SUPABASE_URL to match SUPABASE_URL.',
    });
    recordCheck({
      name: 'Vite env key matches Supabase anon key',
      ok: !SUPABASE_ANON_KEY || !effectiveViteKey || effectiveViteKey === SUPABASE_ANON_KEY,
      fix: 'Use the same anon key in Vite env and server env.',
    });
  }

  if (hasNext) {
    recordCheck({
      name: 'Next env URL matches server URL',
      ok: !SUPABASE_URL || !NEXT_PUBLIC_SUPABASE_URL || NEXT_PUBLIC_SUPABASE_URL === SUPABASE_URL,
      fix: 'Set NEXT_PUBLIC_SUPABASE_URL to match SUPABASE_URL.',
    });
    recordCheck({
      name: 'Next env key matches Supabase anon key',
      ok: !SUPABASE_ANON_KEY || !NEXT_PUBLIC_SUPABASE_ANON_KEY || NEXT_PUBLIC_SUPABASE_ANON_KEY === SUPABASE_ANON_KEY,
      fix: 'Use the same anon key in Next env and server env.',
    });
  }

  section('Project References');
  const remoteRef = projectRefFromUrl(SUPABASE_URL);
  const localProjectId = readLocalProjectId();
  console.log({ remoteRef, localProjectId });
  if (remoteRef && localProjectId) {
    recordCheck({
      name: 'Local project_id differs from remote ref',
      ok: remoteRef !== localProjectId,
      details: 'This is expected: local Docker project_id can be custom.',
    });
  }

  section('Supabase Client Connectivity');
  if (SUPABASE_URL && SUPABASE_ANON_KEY) {
    try {
      const client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
        global: { fetch },
        auth: { persistSession: false, autoRefreshToken: false },
      });

      const { error: sessionError } = await client.auth.getSession();
      recordCheck({
        name: 'Auth getSession',
        ok: !sessionError,
        details: sessionError ? String(sessionError.message || sessionError) : 'OK',
        fix: sessionError ? 'Verify anon key validity and that auth service is reachable.' : undefined,
      });

      const { data: buckets, error: bucketsError } = await client.storage.listBuckets();
      recordCheck({
        name: 'Storage listBuckets',
        ok: !bucketsError,
        details: bucketsError
          ? String(bucketsError.message || bucketsError)
          : `Buckets: ${buckets?.length ?? 0}`,
        fix: bucketsError ? 'Check anon key storage permissions or project status.' : undefined,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      recordCheck({
        name: 'Supabase client initialization',
        ok: false,
        details: message,
        fix: 'Check SUPABASE_URL reachability and anon key validity.',
      });
    }
  } else {
    console.log('Skipped client checks: SUPABASE_URL or SUPABASE_ANON_KEY missing.');
  }

  section('CLI Health Checks');
  const cliCommands = [
    { name: 'Supabase CLI Version', command: 'npx supabase --version' },
    { name: 'Supabase Status', command: 'npx supabase status' },
    { name: 'Supabase Functions List', command: 'npx supabase functions list' },
    { name: 'Supabase DB List', command: 'npx supabase db list' },
  ];
  for (const { name, command } of cliCommands) {
    runCliCommand(name, command);
  }

  const localBase = 'http://127.0.0.1:54321';
  const remoteBase = SUPABASE_URL || '';
  await probeEdgeFunctions(localBase, 'local', {});
  await probeEdgeFunctions(remoteBase, 'remote', {
    ...(SUPABASE_ANON_KEY ? { Authorization: `Bearer ${SUPABASE_ANON_KEY}` } : {}),
  });

  section('PASS/FAIL Matrix');
  const passCount = checks.filter((c) => c.ok).length;
  const failChecks = checks.filter((c) => !c.ok);
  const total = checks.length;
  for (const check of checks) {
    const status = check.ok ? 'PASS' : 'FAIL';
    const detail = check.details ? ` | ${check.details}` : '';
    console.log(`[${status}] ${check.name}${detail}`);
    if (!check.ok && check.fix) {
      console.log(`  Fix: ${check.fix}`);
    }
  }

  section('CLI Summary');
  for (const result of cliResults) {
    const status = result.ok ? 'PASS' : 'FAIL';
    console.log(`[${status}] ${result.name}`);
    console.log(result.output);
  }

  section('Totals');
  console.log(`Checks: ${passCount} PASS / ${failChecks.length} FAIL / ${total} total`);
  if (failChecks.length) {
    console.log('Actionable fixes:');
    for (const check of failChecks) {
      console.log(`- ${check.name}: ${check.fix || 'Investigate and resolve.'}`);
    }
  } else {
    console.log('All checks passed!');
  }
}

runDiagnostics().catch((error) => {
  console.error('Diagnostics failed:', error);
  process.exitCode = 1;
});
