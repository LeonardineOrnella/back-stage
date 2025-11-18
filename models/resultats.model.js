const db = require('../config/db');

const Resultat = {
    getAll: (callback) => {
        // Joindre les infos utilisateur et QCM pour exposer nom/prenom et titre_qcm
        const sql = `
            SELECT r.*, u.nom, u.prenom, q.titre_qcm, f.titre_form
            FROM formation.resultats r
            LEFT JOIN formation.utilisateurs u ON u.id = r.id
            LEFT JOIN formation.qcm q ON q.id_qcm = r.id_qcm
            LEFT JOIN formation.formations f ON f.id_form = q.id_form
        `;
        db.query(sql, callback);
    },

    getById: (id_result, callback) => {
        db.query('SELECT id_resultat, id_qcm, id, note, total_questions FROM formation.resultats WHERE id_resultat = ?', id_result, callback);
    },

    create: (data, callback) => {
        db.query('INSERT INTO formation.resultats SET ?', data, callback);
    },

    update: (id_result, data, callback) => {
        db.query('UPDATE formation.resultats SET ? WHERE id_resultat = ?', [data, id_result], callback);
    },

    delete: (id_result, callback) => {
        db.query('DELETE FROM formation.resultats WHERE id_resultat = ?', id_result, callback);
    },

    getNoteByQcm: (id, id_qcm, callback) => {
        const sql = `
            SELECT 
                r.id                        AS id,
                r.id_qcm                    AS id_qcm,
                r.note                      AS note,
                r.total_questions           AS total_questions,
                u.nom                       AS nom,
                u.prenom                    AS prenom,
                q.titre_qcm                 AS titre_qcm
            FROM formation.resultats r
            LEFT JOIN formation.utilisateurs u ON u.id = r.id
            JOIN formation.qcm q ON q.id_qcm = r.id_qcm
            WHERE r.id = ? AND r.id_qcm = ?;
        `;
        db.query(sql, [id, id_qcm], callback);
    }
};

module.exports = Resultat;
