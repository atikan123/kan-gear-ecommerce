const pool = require("../config/db");

const getByUsername = async (username) => {
  const [rows] = await pool.query(
    "SELECT users.*, roles.name AS role FROM users INNER JOIN roles ON users.role_id = roles.id WHERE users.username = ?",
    [username]
  );
  return rows[0];
};

const createUser = async (email, username, hashpassword) => {
  const [rows] = await pool.query(
    "INSERT INTO users(email,username,password_hash) VALUES(?,?,?)",
    [email, username, hashpassword]
  );
  return rows.insertId;
};

const getUserById = async (user_id) => {
  const [rows] = await pool.query(
    "SELECT users.id, roles.name as role, users.email, users.username, users.avatar_url FROM users INNER JOIN roles ON users.role_id = roles.id WHERE users.id = ?",
    [user_id]
  );
  return rows[0];
};

const getUserData = async (user_id) => {
  const [rows] = await pool.query("SELECT * FROM users WHERE id = ?", [user_id]);
  return rows[0];
};

const updateProfile = async (user_id, { email, username }) => {
  if (email) {
    const [result] = await pool.query(
      "UPDATE users SET email = ? WHERE id = ?",
      [email, user_id]
    );
    return result.affectedRows;
  }

  if (username) {
    const [result] = await pool.query(
      "UPDATE users SET username = ? WHERE id = ?",
      [username, user_id]
    );
    return result.affectedRows;
  }
};

const updateAvatar = async (user_id, avatar_url) => {
  const [result] = await pool.query(
    "UPDATE users SET avatar_url = ? WHERE id = ?",
    [avatar_url, user_id]
  );
  return result.affectedRows;
};

const changePassword = async (hash_password, user_id) => {
  const [result] = await pool.query(
    "UPDATE users SET password_hash = ? WHERE id = ?",
    [hash_password, user_id]
  );
  return result.affectedRows;
};

const deleteAccount = async (user_id) => {
  const [result] = await pool.query("DELETE FROM users WHERE id = ?", [
    user_id,
  ]);
  return result.affectedRows;
};

module.exports = {
  getByUsername,
  createUser,
  getUserById,
  updateProfile,
  updateAvatar,
  getUserData,
  changePassword,
  deleteAccount,
};
