import { metric } from '@vercel/functions';

const PLAYGROUND_URL = 'https://play.rust-lang.org/execute';
const MAX_CODE_LENGTH = 16_000;
const ALLOWED_EDITIONS = new Set(['2024', '2021']);

export interface RunRustResponse {
  success: boolean;
  stdout: string;
  stderr: string;
  error?: string;
}

export function validateRunRustPayload(body: unknown): {
  ok: true;
  code: string;
  edition: '2024' | '2021';
} | {
  ok: false;
  error: string;
  status: number;
} {
  if (!body || typeof body !== 'object') {
    return { ok: false, error: 'Request body must be a JSON object.', status: 400 };
  }

  const record = body as Record<string, unknown>;
  if (typeof record.code !== 'string' || record.code.trim().length === 0) {
    return { ok: false, error: 'Please provide non-empty Rust source code.', status: 400 };
  }

  if (record.code.length > MAX_CODE_LENGTH) {
    return {
      ok: false,
      error: `Code exceeds maximum length of ${MAX_CODE_LENGTH} characters.`,
      status: 413,
    };
  }

  const rawEdition = record.edition === undefined ? '2024' : String(record.edition);
  if (!ALLOWED_EDITIONS.has(rawEdition)) {
    return {
      ok: false,
      error: 'Edition must be either "2024" or "2021".',
      status: 400,
    };
  }

  return {
    ok: true,
    code: record.code,
    edition: rawEdition as '2024' | '2021',
  };
}

export async function POST(request: Request): Promise<Response> {
  const startedAt = performance.now();

  let parsedBody: unknown;
  try {
    parsedBody = await request.json();
  } catch {
    metric('rust_playground.run', 1, { outcome: 'invalid_request' });
    return Response.json(
      { success: false, stdout: '', stderr: '', error: 'Invalid JSON request body.' } satisfies RunRustResponse,
      { status: 400 },
    );
  }

  const validation = validateRunRustPayload(parsedBody);
  if (!validation.ok) {
    metric('rust_playground.run', 1, { outcome: 'invalid_request' });
    return Response.json(
      { success: false, stdout: '', stderr: '', error: validation.error } satisfies RunRustResponse,
      { status: validation.status },
    );
  }

  try {
    const upstream = await fetch(PLAYGROUND_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'learn-rust-book/1.0',
      },
      body: JSON.stringify({
        channel: 'stable',
        mode: 'debug',
        edition: validation.edition,
        crateType: 'bin',
        tests: false,
        code: validation.code,
        backtrace: false,
      }),
      signal: AbortSignal.timeout(15_000),
    });

    if (!upstream.ok) {
      metric('rust_playground.run', 1, { outcome: 'upstream_error' });
      return Response.json(
        {
          success: false,
          stdout: '',
          stderr: '',
          error: `Rust Playground returned HTTP ${upstream.status}. Please try again in a moment.`,
        } satisfies RunRustResponse,
        { status: 502 },
      );
    }

    const data = (await upstream.json()) as {
      success?: boolean;
      stdout?: string;
      stderr?: string;
    };

    const success = Boolean(data.success);
    metric('rust_playground.run', 1, {
      outcome: success ? 'success' : 'compile_error',
    });

    return Response.json({
      success,
      stdout: data.stdout ?? '',
      stderr: data.stderr ?? '',
    } satisfies RunRustResponse);
  } catch (err) {
    metric('rust_playground.run', 1, { outcome: 'upstream_error' });
    const isTimeout = err instanceof Error && err.name === 'TimeoutError';
    return Response.json(
      {
        success: false,
        stdout: '',
        stderr: '',
        error: isTimeout
          ? 'Rust Playground timed out after 15 seconds. Check for infinite loops or try again.'
          : 'Could not reach play.rust-lang.org right now. You can also open the snippet directly on Rust Playground.',
      } satisfies RunRustResponse,
      { status: isTimeout ? 504 : 502 },
    );
  } finally {
    metric('rust_playground.duration_ms', performance.now() - startedAt);
  }
}
