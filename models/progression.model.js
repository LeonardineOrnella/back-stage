const db = require('../config/db');

// Ensure table exists
const ensureTableSql = `
CREATE TABLE IF NOT EXISTS formation.progressions (
  id int(11) NOT NULL,
  id_form int(11) NOT NULL,
  percent int(11) NOT NULL DEFAULT 0,
  completed_by_chapter JSON NULL,
  updated_at timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id, id_form)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;`;

db.query(ensureTableSql, () => {});

const Progression = {
  getByUser: (userId, callback) => {
    db.query(
      'SELECT id as user_id, id_form as formation_id, percent, completed_by_chapter, updated_at FROM formation.progressions WHERE id = ?'
      , [userId], callback
    );
  },

  getByUserAndFormation: (userId, formationId, callback) => {
    db.query(
      'SELECT id as user_id, id_form as formation_id, percent, completed_by_chapter, updated_at FROM formation.progressions WHERE id = ? AND id_form = ?'
      , [userId, formationId], (err, rows) => {
        if (err) return callback(err);
        callback(null, rows && rows[0] ? rows[0] : null);
      }
    );
  },

  upsert: (userId, formationId, percent, completedByChapter, callback) => {
    const payload = {
      id: userId,
      id_form: formationId,
      percent: Math.max(0, Math.min(100, Number(percent) || 0)),
      completed_by_chapter: completedByChapter ? JSON.stringify(completedByChapter) : null
    };
    const sql = `INSERT INTO formation.progressions SET ? ON DUPLICATE KEY UPDATE percent = VALUES(percent), completed_by_chapter = VALUES(completed_by_chapter)`;
    db.query(sql, payload, callback);
  }
};

module.exports = Progression;


