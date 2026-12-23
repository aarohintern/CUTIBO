require('dotenv').config();
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const { pool } = require('../src/config/db');
const slugify = require('../src/utils/slugify');

(async () => {
  // 1. create tables
  await pool.query(fs.readFileSync(path.join(__dirname, '../db/schema.sql'), 'utf8'));
  console.log('Tables ready');

  // 2. admin user
  const hash = await bcrypt.hash(process.env.ADMIN_PASSWORD, 10);
  await pool.query(
    `INSERT INTO users (name, email, password_hash, role) VALUES ('Admin', LOWER($1), $2, 'admin') ON CONFLICT (email) DO NOTHING`,
    [process.env.ADMIN_EMAIL, hash]
  );

  // 3. sample data (only if empty)
  const { rows } = await pool.query('SELECT COUNT(*)::int AS n FROM categories');
  if (!rows[0].n) {
    for (const name of ['Boys Wear', 'Girls Wear', 'Baby Essentials', 'Toys']) {
      const c = await pool.query('INSERT INTO categories (name, slug) VALUES ($1,$2) RETURNING id', [name, slugify(name)]);
      for (const n of [1, 2, 3]) {
        await pool.query(
          `INSERT INTO products (name, slug, description, price, mrp, category_id, stock, sizes) VALUES ($1,$2,'Sample product',$3,$4,$5,20,$6)`,
          [`${name} Sample ${n}`, slugify(`${name} sample ${n}`), 499 * n, 599 * n, c.rows[0].id, ['0-6M', '6-12M', '1-2Y']]
        );
      }
    }
    await pool.query(`INSERT INTO coupons (code, type, value, max_discount) VALUES ('WELCOME10','percent',10,200) ON CONFLICT DO NOTHING`);
    console.log('Sample data created');
  }
  await pool.end();
})().catch((e) => { console.error(e); process.exit(1); });
