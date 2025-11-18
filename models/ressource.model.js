const db = require('../config/db');

const Ressource = {
  getAll: (callback) => {
    db.query('SELECT * FROM formation.ressources', callback);
  },

  getByChapitre: (id_chap, callback) => {
    db.query('SELECT * FROM formation.ressources WHERE id_chap = ?', [id_chap], callback);
  },

  getById: (id_res, callback) => {
    db.query('SELECT * FROM formation.ressources WHERE id_res = ?', [id_res], callback);
  },

  create: (data, callback) => {
    db.query('INSERT INTO formation.ressources SET ?', data, callback);
  },

  update: (id_res, data, callback) => {
    db.query('UPDATE formation.ressources SET ? WHERE id_res = ?', [data, id_res], callback);
  },

  delete: (id_res, callback) => {
    db.query('DELETE FROM formation.ressources WHERE id_res = ?', [id_res], callback);
  },
};

module.exports = Ressource;
