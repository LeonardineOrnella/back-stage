const Live = require('../models/live.model');
const Formation = require('../models/formation.model');
const notificationService = require('../services/notification.service');

exports.getAll = (req, res) => {
  Live.getAll((err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
};

exports.getById = (req, res) => {
  Live.getById(req.params.id, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!rows || rows.length === 0) return res.status(404).json({ error: 'Live introuvable' });
    res.json(rows[0]);
  });
};

exports.getByFormation = (req, res) => {
  Live.getByFormation(req.params.id_form, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
};

exports.create = (req, res) => {
  const { titre_live, dateheure_live, duree_live, lien, id_form } = req.body;
  if (!titre_live || !dateheure_live || !id_form) {
    return res.status(400).json({ error: 'Champs requis: titre_live, dateheure_live, id_form' });
  }
  
  // Validation de la date : ne pas permettre les dates/heures passées
  const selectedDateTime = new Date(dateheure_live);
  const now = new Date();
  if (selectedDateTime < now) {
    return res.status(400).json({ error: 'La date et heure du live ne peuvent pas être dans le passé' });
  }
  
  const data = {
    titre_live,
    dateheure_live: new Date(dateheure_live),
    duree_live: duree_live || null,
    lien: lien || null,
    id_form: Number(id_form),
  };
  Live.create(data, (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    
    const liveId = result?.insertId;
    const live = { id_live: liveId, ...data };
    
    // Notifier les apprenants de la formation
    Formation.getById(id_form, (err, formation) => {
      if (!err && formation) {
        notificationService.notifyLiveAvailable(
          live,
          formation.titre_form || 'Formation',
          (err, result) => {
            if (err) {
              console.error('Erreur lors de la notification des apprenants:', err);
            } else {
              console.log(`✅ ${result.notified} apprenant(s) notifié(s) du live "${titre_live}"`);
            }
          }
        );
      }
    });
    
    res.json(live);
  });
};

exports.update = (req, res) => {
  const { titre_live, dateheure_live, duree_live, lien, id_form } = req.body;
  const data = {};
  if (titre_live != null) data.titre_live = titre_live;
  if (dateheure_live != null) {
    // Validation de la date : ne pas permettre les dates/heures passées
    const selectedDateTime = new Date(dateheure_live);
    const now = new Date();
    if (selectedDateTime < now) {
      return res.status(400).json({ error: 'La date et heure du live ne peuvent pas être dans le passé' });
    }
    data.dateheure_live = new Date(dateheure_live);
  }
  if (duree_live != null) data.duree_live = duree_live;
  if (lien != null) data.lien = lien;
  if (id_form != null) data.id_form = Number(id_form);
  
  // Récupérer le live avant la mise à jour pour notifier si nécessaire
  Live.getById(req.params.id, (err, oldLive) => {
    if (err) return res.status(500).json({ error: err.message });
    
    Live.update(req.params.id, data, (err) => {
      if (err) return res.status(500).json({ error: err.message });
      
      // Si la date/heure ou le lien a changé, notifier les apprenants
      if ((dateheure_live != null || lien != null) && oldLive && oldLive.length > 0) {
        const live = { ...oldLive[0], ...data };
        Formation.getById(live.id_form || data.id_form, (err, formation) => {
          if (!err && formation) {
            notificationService.notifyLiveAvailable(
              live,
              formation.titre_form || 'Formation',
              (err, result) => {
                if (err) {
                  console.error('Erreur lors de la notification des apprenants:', err);
                } else {
                  console.log(`✅ ${result.notified} apprenant(s) notifié(s) de la mise à jour du live`);
                }
              }
            );
          }
        });
      }
      
      res.json({ message: 'Live mis à jour' });
    });
  });
};

exports.remove = (req, res) => {
  Live.delete(req.params.id, (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Live supprimé' });
  });
};


