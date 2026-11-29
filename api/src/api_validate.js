import { json } from './api_db.js';

// validation
export const label = (f) => f.replace(/_/g, ' ');
export function validate(input, rules, extra = {}) {
  const errors = {};
  const add = (f, m) => (errors[f] ??= []).push(m);
  const out = {};
  for (const [f, r] of Object.entries(rules)) {
    const v = input.get(f);
    if (v === null || v === '') continue;
    if (r.int) {
      if (!/^[+-]?\d+$/.test(v)) {
        add(f, `The ${label(f)} field must be an integer.`);
        continue;
      }
      const n = parseInt(v, 10);
      if (r.min !== undefined && n < r.min) {
        add(f, `The ${label(f)} field must be at least ${r.min}.`);
        continue;
      }
      if (r.max !== undefined && n > r.max) {
        add(f, `The ${label(f)} field must not be greater than ${r.max}.`);
        continue;
      }
      out[f] = n;
    } else {
      if (r.max !== undefined && [...v].length > r.max) {
        add(f, `The ${label(f)} field must not be greater than ${r.max} characters.`);
        continue;
      }
      if (r.in && !r.in.includes(v)) {
        add(f, `The selected ${label(f)} is invalid.`);
        continue;
      }
      out[f] = v;
    }
  }
  return { out, errors };
}
export const invalid = (errors) => {
  const first = Object.values(errors)[0][0];
  const n = Object.values(errors).reduce((a, e) => a + e.length, 0);
  return json({ message: n > 1 ? `${first} (and ${n - 1} more error${n - 1 > 1 ? 's' : ''})` : first, errors }, 422);
};

// pagination
export function paginate(c, path, data, total, page, perPage) {
  const origin = new URL(c.req.url).origin;
  const params = new URLSearchParams(new URL(c.req.url).search);
  params.delete('page');
  const base = origin + path;
  const url = (p) => {
    const sp = new URLSearchParams(params);
    sp.set('page', String(p));
    return `${base}?${sp.toString().replace(/\+/g, '%20')}`;
  };
  const last = Math.max(1, Math.ceil(total / perPage));
  const links = [
    {
      url: page > 1 ? url(page - 1) : null,
      label: '&laquo; Previous',
      page: page > 1 ? page - 1 : null,
      active: false,
    },
  ];
  // Page links: all pages when few, else first two, last two and the current page with its neighbours.
  const pages = [];
  const onEachSide = 3;
  if (last <= onEachSide * 2 + 8) for (let i = 1; i <= last; i++) pages.push(i);
  else {
    const win = onEachSide * 2;
    const slider = page <= win ? [] : null;
    let start = Math.max(1, page - onEachSide),
      end = Math.min(last, page + onEachSide);
    if (page <= win) {
      for (let i = 1; i <= win + 2; i++) pages.push(i);
      pages.push('...', last - 1, last);
    } else if (page > last - win) {
      pages.push(1, 2, '...');
      for (let i = last - win - 1; i <= last; i++) pages.push(i);
    } else {
      pages.push(1, 2, '...');
      for (let i = start; i <= end; i++) pages.push(i);
      pages.push('...', last - 1, last);
    }
    void slider;
  }
  for (const p of pages)
    links.push(
      p === '...'
        ? { url: null, label: '...', page: null, active: false }
        : { url: url(p), label: String(p), page: p, active: p === page },
    );
  links.push({
    url: page < last ? url(page + 1) : null,
    label: 'Next &raquo;',
    page: page < last ? page + 1 : null,
    active: false,
  });
  return {
    data,
    links: {
      first: url(1),
      last: url(last),
      prev: page > 1 ? url(page - 1) : null,
      next: page < last ? url(page + 1) : null,
    },
    meta: {
      current_page: page,
      from: data.length ? (page - 1) * perPage + 1 : null,
      last_page: last,
      links,
      path: base,
      per_page: perPage,
      to: data.length ? (page - 1) * perPage + data.length : null,
      total,
    },
  };
}
