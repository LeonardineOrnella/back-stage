const db = require("../config/db");

const Qcm = {
  getAll: (callback) => {
    db.query("SELECT * FROM qcm", callback);
  },

  getById: (id, callback) => {
    db.query("SELECT * FROM qcm WHERE id_qcm = ?", [id], callback);
  },

  create: (data, callback) => {
    const { titre_qcm } = data; // seul le titre
    db.query("INSERT INTO qcm (titre_qcm) VALUES (?)", [titre_qcm], callback);
  },

  update: (id, data, callback) => {
    const { titre_qcm } = data;
    db.query("UPDATE qcm SET titre_qcm = ? WHERE id_qcm = ?", [titre_qcm, id], callback);
  },

  delete: (id, callback) => {
    db.query("DELETE FROM qcm WHERE id_qcm = ?", [id], callback);
  },

  getQuestions: (id_qcm, callback) => {
    const sql = `
      SELECT q.id_quest, q.quest, q.point
      FROM qcm_questions qq
      JOIN questions q ON qq.id_quest = q.id_quest
      WHERE qq.id_qcm = ?
    `;
    db.query(sql, [id_qcm], callback);
  },

  addQuestion: (id_qcm, id_quest, callback) => {
    db.query("INSERT INTO qcm_questions (id_qcm, id_quest) VALUES (?, ?)", [id_qcm, id_quest], callback);
  }
};

module.exports = Qcm;
