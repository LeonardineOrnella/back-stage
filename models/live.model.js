const db = require('../config/db');

const Live = {
  getAll: (callback) => {
    db.query('SELECT * FROM formation.conference_live ORDER BY dateheure_live DESC', callback);
  },

  getById: (id_live, callback) => {
    db.query('SELECT * FROM formation.conference_live WHERE id_live = ?', [id_live], callback);
  },

  getByFormation: (id_form, callback) => {
    db.query('SELECT * FROM formation.conference_live WHERE id_form = ? ORDER BY dateheure_live DESC', [id_form], callback);
  },

  create: (data, callback) => {
    db.query('INSERT INTO formation.conference_live SET ?', data, callback);
  },

  update: (id_live, data, callback) => {
    db.query('UPDATE formation.conference_live SET ? WHERE id_live = ?', [data, id_live], callback);
  },

  delete: (id_live, callback) => {
    db.query('DELETE FROM formation.conference_live WHERE id_live = ?', [id_live], callback);
  },
};

module.exports = Live;


