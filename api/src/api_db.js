export const tr = (t) =>
  t
    .replace(/=\s*any\((\$\d+)::\w+\[\]\)/g, 'in (select value from json_each($1))')
    .replace(/\$(\d+)/g, '?$1')
    .replace(/::\w+(\[\])?/g, '')
    .replace(/\bilike\b/g, 'like')
    .replace(/\bnow\(\)/g, "datetime('now')")
    .replace(/to_char\(updated_at, '[^']*'\)/g, "strftime('%Y-%m-%dT%H:%M:%S.000000Z', updated_at)");
export const q = async (env, text, params = []) => {
  const p = params.map((x) => (Array.isArray(x) ? JSON.stringify(x) : typeof x === 'boolean' ? (x ? 1 : 0) : x));
  return (
    await env.DB.prepare(tr(text))
      .bind(...p)
      .all()
  ).results;
};

export const BASE_HEADERS = {
  'strict-transport-security': 'max-age=31536000; includeSubDomains',
  'access-control-allow-origin': '*',
  'cache-control': 'no-cache, private',
  'content-security-policy': "default-src 'none'; frame-ancestors 'none'",
  'permissions-policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'x-content-type-options': 'nosniff',
  'x-frame-options': 'DENY',
};
export const json = (body, status = 200, pretty = false) =>
  new Response(
    pretty
      ? JSON.stringify(body, null, 4)
      : JSON.stringify(body)
          .replace(/\//g, '\\/')
          .replace(/[\u0080-\uffff]/g, (ch) => '\\u' + ch.charCodeAt(0).toString(16).padStart(4, '0')),
    {
      status,
      headers: { ...BASE_HEADERS, 'content-type': 'application/json' },
    },
  );
export const notFound = (message) => json({ message }, 404, true);
