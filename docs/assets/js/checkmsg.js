export function fill(template, vars) {
  return template.replace(/\{(\w+)\}/g, (_, k) => {
    if (!(k in vars)) throw Error(`missing {${k}} in "${template}"`);
    return String(vars[k]);
  });
}

export function describe(item, m) {
  const a = item.a || {};
  const vars = {
    allowed: (a.allowed || []).join(m.sep),
    list: (a.list || []).join(m.sep),
    where: a.first ? m.whereFirst : m.whereAttach,
    n: a.n, k: a.k, kind: a.kind, key: a.key, url: a.url,
  };
  const text = fill(m[item.id], vars);
  return item.child === undefined ? text : fill(m.child, { i: item.child + 1 }) + text;
}

export function status(errors, warnings, m) {
  if (errors.length) return fill(warnings.length ? m.badWarn : m.bad, { n: errors.length, w: warnings.length });
  if (warnings.length) return fill(m.warn, { w: warnings.length });
  return m.ok;
}
