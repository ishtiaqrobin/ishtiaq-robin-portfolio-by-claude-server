// server/src/models/queries.js
import { pool } from '../config/db.js';

// ==================== USER QUERIES ====================

export const findUserByGoogleId = async (googleId) => {
  const [rows] = await pool.execute(
    'SELECT * FROM users WHERE google_id = ?',
    [googleId]
  );
  return rows[0] || null;
};

export const findUserById = async (id) => {
  const [rows] = await pool.execute(
    'SELECT id, google_id, name, email, avatar, created_at FROM users WHERE id = ?',
    [id]
  );
  return rows[0] || null;
};

export const createUser = async (userData) => {
  const { google_id, name, email, avatar } = userData;
  const [result] = await pool.execute(
    'INSERT INTO users (google_id, name, email, avatar) VALUES (?, ?, ?, ?)',
    [google_id, name, email, avatar]
  );
  return { id: result.insertId, google_id, name, email, avatar };
};

export const findOrCreateUser = async (userData) => {
  let user = await findUserByGoogleId(userData.google_id);
  if (!user) {
    user = await createUser(userData);
  }
  return user;
};

// ==================== REVIEW QUERIES ====================

export const getAllApprovedReviews = async () => {
  const [rows] = await pool.execute(
    `SELECT r.id, r.rating, r.title, r.message, r.created_at, r.updated_at,
            u.name AS user_name, u.avatar AS user_avatar, u.email AS user_email
     FROM reviews r
     JOIN users u ON r.user_id = u.id
     WHERE r.is_approved = 1
     ORDER BY r.created_at DESC`
  );
  return rows;
};

export const getReviewByUserId = async (userId) => {
  const [rows] = await pool.execute(
    `SELECT r.id, r.rating, r.title, r.message, r.created_at, r.updated_at,
            u.name AS user_name, u.avatar AS user_avatar
     FROM reviews r
     JOIN users u ON r.user_id = u.id
     WHERE r.user_id = ?`,
    [userId]
  );
  return rows[0] || null;
};

export const createReview = async (reviewData) => {
  const { user_id, rating, title, message } = reviewData;
  const [result] = await pool.execute(
    'INSERT INTO reviews (user_id, rating, title, message) VALUES (?, ?, ?, ?)',
    [user_id, rating, title, message]
  );
  return { id: result.insertId, ...reviewData };
};

export const updateReview = async (id, userId, reviewData) => {
  const { rating, title, message } = reviewData;
  const [result] = await pool.execute(
    'UPDATE reviews SET rating = ?, title = ?, message = ? WHERE id = ? AND user_id = ?',
    [rating, title, message, id, userId]
  );
  return result.affectedRows > 0;
};

export const deleteReview = async (id, userId) => {
  const [result] = await pool.execute(
    'DELETE FROM reviews WHERE id = ? AND user_id = ?',
    [id, userId]
  );
  return result.affectedRows > 0;
};

// ==================== CONTACT QUERIES ====================

export const createContact = async (contactData) => {
  const { name, email, subject, message } = contactData;
  const [result] = await pool.execute(
    'INSERT INTO contacts (name, email, subject, message) VALUES (?, ?, ?, ?)',
    [name, email, subject, message]
  );
  return { id: result.insertId, ...contactData };
};

// ==================== PAGE VIEWS QUERIES ====================

export const trackPageView = async (page, ipAddress, userAgent) => {
  await pool.execute(
    'INSERT INTO page_views (page, ip_address, user_agent) VALUES (?, ?, ?)',
    [page, ipAddress, userAgent]
  );
};

export const getPageViewCount = async () => {
  const [rows] = await pool.execute(
    'SELECT COUNT(*) AS total FROM page_views'
  );
  return rows[0].total;
};