export const fail = (status, message) => Object.assign(new Error(message), { status });
export const str = (v, max, name, required = false) => {
  if (v === undefined) v = '';
  if (typeof v !== 'string') throw fail(400, `${name} must be text`);
  v = v.trim();
  if (required && !v) throw fail(400, `${name} is required`);
  if (v.length > max) throw fail(400, `${name} is limited to ${max} characters`);
  return v;
};
