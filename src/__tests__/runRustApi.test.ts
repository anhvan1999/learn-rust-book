import { afterEach, describe, expect, it, vi } from 'vitest';
import { POST, validateRunRustPayload } from '@/app/api/run-rust/route';

vi.mock('@vercel/functions', () => ({
  metric: vi.fn(),
}));

describe('/api/run-rust validation and execution', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('rejects empty or invalid payloads', () => {
    expect(validateRunRustPayload(null)).toMatchObject({ ok: false, status: 400 });
    expect(validateRunRustPayload({ code: '   ' })).toMatchObject({ ok: false, status: 400 });
    expect(validateRunRustPayload({ code: 'fn main(){}', edition: '2015' })).toMatchObject({
      ok: false,
      status: 400,
    });
    expect(validateRunRustPayload({ code: 'a'.repeat(16_001) })).toMatchObject({
      ok: false,
      status: 413,
    });
  });

  it('accepts valid payloads and defaults edition to 2024', () => {
    expect(validateRunRustPayload({ code: 'fn main() {}' })).toEqual({
      ok: true,
      code: 'fn main() {}',
      edition: '2024',
    });
  });

  it('returns 400 for malformed JSON body', async () => {
    const req = new Request('http://localhost/api/run-rust', {
      method: 'POST',
      body: 'not-json',
    });
    const res = await POST(req);
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.success).toBe(false);
    expect(json.error).toContain('Invalid JSON');
  });

  it('proxies valid Rust code to play.rust-lang.org and maps response', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          success: true,
          stdout: 'Hello, Rust 2024!\n',
          stderr: '',
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    const req = new Request('http://localhost/api/run-rust', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: 'fn main() { println!("Hello, Rust 2024!"); }' }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json).toEqual({
      success: true,
      stdout: 'Hello, Rust 2024!\n',
      stderr: '',
    });
  });
});
