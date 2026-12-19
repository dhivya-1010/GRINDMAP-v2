import pool from "../config/database.js";

export const UserModel = {
  async findByEmail(email) {
    const result = await pool.query(
      "SELECT id, email, password_hash, created_at FROM users WHERE email = $1",
      [email.toLowerCase().trim()]
    );
    return result.rows[0] || null;
  },

  async findById(id) {
    const result = await pool.query(
      "SELECT id, email, created_at FROM users WHERE id = $1",
      [id]
    );
    return result.rows[0] || null;
  },

  async create(email, passwordHash) {
    const result = await pool.query(
      `INSERT INTO users (email, password_hash)
       VALUES ($1, $2)
       RETURNING id, email, created_at`,
      [email.toLowerCase().trim(), passwordHash]
    );
    return result.rows[0];
  },
};
