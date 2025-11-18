const Parametre = require('../models/parametre.model');

exports.getAllParametres = (req, res) => {
  Parametre.ensureTableExists((createErr) => {
    if (createErr) return res.status(500).json({ error: createErr.message || 'Erreur serveur' });
    Parametre.getAll((err, results) => {
      if (err) return res.status(500).json({ error: err.message || 'Erreur serveur' });
      res.json(results);
    });
  });
};

exports.getParametreById = (req, res) => {
  const id = req.params.id;
  Parametre.getById(id, (err, results) => {
    if (err) return res.status(500).json({ error: err.message || 'Erreur serveur' });
    if (!results || results.length === 0) return res.status(404).json({ error: 'Paramètre non trouvé' });
    res.json(results[0]);
  });
};

exports.getParametreByKey = (req, res) => {
  const cle = req.params.cle;
  Parametre.getByKey(cle, (err, results) => {
    if (err) return res.status(500).json({ error: err.message || 'Erreur serveur' });
    if (!results || results.length === 0) return res.status(404).json({ error: 'Paramètre non trouvé' });
    res.json(results[0]);
  });
};

exports.createParametre = (req, res) => {
  const { cle, valeur, description } = req.body || {};
  if (!cle) return res.status(400).json({ error: 'Champ requis: cle' });

  const data = { cle, valeur: valeur ?? null, description: description ?? null };
  Parametre.ensureTableExists((createErr) => {
    if (createErr) return res.status(500).json({ error: createErr.message || 'Erreur serveur' });
    Parametre.create(data, (err, result) => {
      if (err) return res.status(500).json({ error: err.message || 'Erreur serveur' });
      res.json({ message: 'Paramètre ajouté', id: result?.insertId, ...data });
    });
  });
};

exports.updateParametre = (req, res) => {
  const id = req.params.id;
  const data = req.body || {};
  Parametre.update(id, data, (err) => {
    if (err) return res.status(500).json({ error: err.message || 'Erreur serveur' });
    res.json({ message: 'Paramètre modifié' });
  });
};

exports.deleteParametre = (req, res) => {
  const id = req.params.id;
  Parametre.delete(id, (err) => {
    if (err) return res.status(500).json({ error: err.message || 'Erreur serveur' });
    res.json({ message: 'Paramètre supprimé' });
  });
};


