// Tiny helpers that build INSERT / UPDATE statements from an allow-list of columns
const AppError = require('./AppError');

const pick = (body, allowed) => Object.fromEntries(Object.entries(body || {}).filter(([k, v]) => allowed.includes(k) && v !== undefined));

exports.insert = async (db, table, body, allowed) => {
  const data = pick(body, allowed);
  const cols = Object.keys(data);
  if (!cols.length) throw new AppError('No valid fields provided');
  const holders = cols.map((_, i) => `$${i + 1}`);
  const { rows } = await db.query(`INSERT INTO ${table} (${cols.join(',')}) VALUES (${holders.join(',')}) RETURNING *`, Object.values(data));
  return rows[0];
};

exports.update = async (db, table, id, body, allowed) => {
  const data = pick(body, allowed);
  const cols = Object.keys(data);
  if (!cols.length) throw new AppError('No valid fields provided');
  const sets = cols.map((c, i) => `${c} = $${i + 1}`);
  const { rows } = await db.query(`UPDATE ${table} SET ${sets.join(',')} WHERE id = $${cols.length + 1} RETURNING *`, [...Object.values(data), id]);
  if (!rows[0]) throw new AppError('Not found', 404);
  return rows[0];
};
