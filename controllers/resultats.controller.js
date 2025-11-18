const Resultat = require('../models/resultats.model');

exports.getAllResultat = (req, res) => {
    Resultat.getAll((err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
};

exports.getByIdResultat = (req, res) => {
    const id_result = req.params.id;
    Resultat.getById(id_result, (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(result[0]);
    });
};

exports.createResultat = (req, res) => {
    const incoming = req.body || {};
    // Adapter le payload frontend vers le schéma BD
    const data = {
        id: incoming.id ?? incoming.id_user ?? null,
        id_qcm: incoming.id_qcm,
        note: incoming.note ?? incoming.NOTE,
        total_questions: incoming.total_questions
    };
    // Validation simple pour éviter les 500 côté SQL
    const errors = [];
    if (!Number.isInteger(Number(data.id))) errors.push('id (utilisateur) manquant ou invalide');
    if (!Number.isInteger(Number(data.id_qcm))) errors.push('id_qcm manquant ou invalide');
    if (data.note === undefined || data.note === null || isNaN(Number(data.note))) errors.push('note manquante ou invalide');
    if (!Number.isInteger(Number(data.total_questions))) errors.push('total_questions manquant ou invalide');

    if (errors.length) {
        return res.status(400).json({ error: 'Validation error', details: errors });
    }
    // Vérifier si un résultat existe déjà pour (id, id_qcm)
    Resultat.getNoteByQcm(data.id, data.id_qcm, (checkErr, existing) => {
        if (checkErr) return res.status(500).json({ error: checkErr.message });
        if (Array.isArray(existing) && existing.length > 0) {
            return res.status(409).json({ error: 'Ce quiz a déjà été soumis par cet apprenant.' });
        }
        Resultat.create(data, (err) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: 'Ajouté avec succès' });
        });
    });
};

exports.updateResultat = (req, res) => {
    const id_result = req.params.id;
    const data = req.body;
    Resultat.update(id_result, data, (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Résultat modifié' });
    });
};

exports.deleteResultat = (req, res) => {
    const id_result = req.params.id;
    Resultat.delete(id_result, (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Résultat supprimé' });
    });
};

exports.getNoteByQcm = (req, res) => {
    const { id, id_qcm } = req.params;
    Resultat.getNoteByQcm(id, id_qcm, (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!result.length) return res.status(404).json({ message: 'Aucun résultat trouvé' });
        res.json(result[0]);
    });
};
