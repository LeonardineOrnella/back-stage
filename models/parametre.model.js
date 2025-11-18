const db = require('../config/db');

const Parametre = {
  ensureTableExists: (callback) => {
    const sql = `CREATE TABLE IF NOT EXISTS formation.parametres (
      id_param INT AUTO_INCREMENT PRIMARY KEY,
      cle VARCHAR(100) NOT NULL UNIQUE,
      valeur TEXT NULL,
      description VARCHAR(255) DEFAULT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci`;
    db.query(sql, callback);
  },
  getAll: (callback) => {
    db.query('SELECT * FROM formation.parametres', callback);
  },

  getById: (id_param, callback) => {
    db.query('SELECT * FROM formation.parametres WHERE id_param = ?', [id_param], callback);
  },

  getByKey: (cle, callback) => {
    db.query('SELECT * FROM formation.parametres WHERE cle = ?', [cle], callback);
  },

  create: (data, callback) => {
    db.query('INSERT INTO formation.parametres SET ?', data, callback);
  },

  update: (id_param, data, callback) => {
    db.query('UPDATE formation.parametres SET ? WHERE id_param = ?', [data, id_param], callback);
  },

  delete: (id_param, callback) => {
    db.query('DELETE FROM formation.parametres WHERE id_param = ?', [id_param], callback);
  },

  seedDefaults: (callback) => {
    const defaults = [
      ['site_name', 'E-Learn'],
      ['contact_email', ''],
      ['theme', 'light'],
      ['items_per_page', '10'],
      ['enable_notifications', 'true']
    ];
    const sql = 'INSERT IGNORE INTO formation.parametres (cle, valeur) VALUES ?';
    db.query(sql, [defaults], callback);
  }
};

module.exports = Parametre;


