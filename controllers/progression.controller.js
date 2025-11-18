const Progression = require('../models/progression.model');
const Chapitre = require('../models/chap.model');
const Transaction = require('../models/transaction.model');
const Formation = require('../models/formation.model');

// Convertit une durée texte en minutes (approx.)
// Formats supportés: "HH:MM:SS", "MM:SS", "HH:MM", "90" (minutes), "45m", "1h30", "1h", "75min"
function parseDurationToMinutes(input) {
  if (input == null) return 0;
  if (typeof input === 'number') return Math.max(0, Number.isFinite(input) ? input : 0);
  const s = String(input).trim().toLowerCase();
  if (!s) return 0;

  // HH:MM:SS or HH:MM or MM:SS
  if (s.includes(':')) {
    const parts = s.split(':').map(p => parseInt(p, 10) || 0);
    let hours = 0, minutes = 0, seconds = 0;
    if (parts.length === 3) {
      [hours, minutes, seconds] = parts;
    } else if (parts.length === 2) {
      [hours, minutes] = parts; // treat as HH:MM (or MM:SS; ambiguity accepted)
    } else if (parts.length === 1) {
      minutes = parts[0];
    }
    return Math.max(0, Math.round(hours * 60 + minutes + seconds / 60));
  }

  // 1h30, 1h, 90m, 90min
  const hourMatch = s.match(/(\d+)\s*h/);
  const minuteMatch = s.match(/(\d+)\s*m(in)?/);
  if (hourMatch || minuteMatch) {
    const h = hourMatch ? parseInt(hourMatch[1], 10) || 0 : 0;
    const m = minuteMatch ? parseInt(minuteMatch[1], 10) || 0 : 0;
    return Math.max(0, h * 60 + m);
  }

  // plain number → minutes
  const num = parseInt(s, 10);
  return Math.max(0, Number.isFinite(num) ? num : 0);
}

exports.getUserProgressions = (req, res) => {
  const userId = req.user?.id || req.params.userId;
  if (!userId) return res.status(400).json({ message: 'User id manquant' });
  Progression.getByUser(userId, (err, rows) => {
    if (err) return res.status(500).json({ message: 'Erreur serveur', error: err });
    res.json({ data: rows });
  });
};

// Convertit une durée de formation en jours
// Formats supportés: "30j", "2 mois", "90 jours", "3 mois", "1 an", "30"
function parseFormationDurationToDays(input) {
  if (input == null) return 0;
  if (typeof input === 'number') return Math.max(0, Number.isFinite(input) ? input : 0);
  const s = String(input).trim().toLowerCase();
  if (!s) return 0;

  // Extraire les nombres et unités
  const dayMatch = s.match(/(\d+)\s*(j|jour|jours)/);
  const monthMatch = s.match(/(\d+)\s*(mois|month|months)/);
  const yearMatch = s.match(/(\d+)\s*(an|ans|annee|annees|year|years)/);
  const weekMatch = s.match(/(\d+)\s*(semaine|semaines|week|weeks)/);

  if (dayMatch) {
    return parseInt(dayMatch[1], 10) || 0;
  } else if (weekMatch) {
    return (parseInt(weekMatch[1], 10) || 0) * 7;
  } else if (monthMatch) {
    return (parseInt(monthMatch[1], 10) || 0) * 30; // Approximation: 1 mois = 30 jours
  } else if (yearMatch) {
    return (parseInt(yearMatch[1], 10) || 0) * 365;
  }

  // Si c'est juste un nombre, supposer que c'est en jours
  const num = parseInt(s, 10);
  return Math.max(0, Number.isFinite(num) ? num : 0);
}

// Agrégation: progression globale d'un utilisateur (basée sur chapitres + temps écoulé)
exports.getGlobalProgressionByUserId = (req, res) => {
  const { userId } = req.params;
  if (!userId) return res.status(400).json({ message: 'User id manquant' });
  
  // Récupérer les progressions et les transactions
  Progression.getByUser(userId, (err, rows) => {
    if (err) return res.status(500).json({ message: 'Erreur serveur', error: err });
    if (!rows || rows.length === 0) return res.json({ data: { userId: Number(userId), percent: 0 } });

    // Récupérer les transactions pour obtenir les dates d'inscription
    Transaction.getByUserId(userId, (transErr, transactions) => {
      if (transErr) {
        console.error('Erreur lors de la récupération des transactions:', transErr);
        // Continuer sans transactions
      }

      // Construire une liste unique des formations concernées
      const formationIds = Array.from(new Set(rows.map(r => r.formation_id)));
      
      // Map: formationId -> { date_trans, duree_form }
      const formationToEnrollment = new Map();
      if (transactions && Array.isArray(transactions)) {
        for (const trans of transactions) {
          if (trans.id_form && trans.date_trans && !formationToEnrollment.has(trans.id_form)) {
            formationToEnrollment.set(trans.id_form, {
              enrollmentDate: new Date(trans.date_trans),
              formationId: trans.id_form
            });
          }
        }
      }

      // Récupérer les formations pour obtenir leur durée totale
      const formationIdToFormation = new Map();
      let formationPending = formationIds.length;
      if (formationPending === 0) return res.json({ data: { userId: Number(userId), percent: 0 } });

      const continueCalculation = () => {
        // Récupérer les chapitres (avec durées si dispo) pour chaque formation
        const formationIdToChapters = new Map();
        let pending = formationIds.length;
        if (pending === 0) {
          return res.json({ data: { userId: Number(userId), percent: 0 } });
        }

        const finalize = () => {
          // Calcul pondéré par la durée des chapitres + progression temporelle
          let weightedSum = 0;
          let weightTotal = 0;
          let fallbackPercents = [];
          const now = new Date();

          for (const r of rows) {
            const formationId = r.formation_id;
            const enrollment = formationToEnrollment.get(formationId);
            const formation = formationIdToFormation.get(formationId);
            
            let chapterProgress = 0;
            let hasChapterProgress = false;

            // 1) Calculer la progression basée sur les chapitres complétés
            if (r.completed_by_chapter) {
              try {
                const byChapter = typeof r.completed_by_chapter === 'string' ? JSON.parse(r.completed_by_chapter) : r.completed_by_chapter;
                const chapters = formationIdToChapters.get(formationId) || [];
                const chapIdToDuration = new Map(
                  chapters.map(c => {
                    const id = c.id_chap || c.id;
                    const weightMinutes = parseDurationToMinutes(c.duree_chap != null ? c.duree_chap : c.duree);
                    return [id, weightMinutes > 0 ? weightMinutes : 1];
                  })
                );

                let chapterWeightedSum = 0;
                let chapterWeightTotal = 0;

                for (const [chapIdStr, value] of Object.entries(byChapter || {})) {
                  const chapId = Number(chapIdStr);
                  const chapDuration = chapIdToDuration.get(chapId) || 1;
                  const pct = Number(value) || 0;
                  chapterWeightedSum += pct * chapDuration;
                  chapterWeightTotal += chapDuration;
                }

                if (chapterWeightTotal > 0) {
                  chapterProgress = chapterWeightedSum / chapterWeightTotal;
                  hasChapterProgress = true;
                }
              } catch {
                // Ignorer les erreurs de parsing
              }
            }

            // 2) Calculer la progression temporelle basée sur le temps écoulé
            let timeProgress = 0;
            if (enrollment && formation && formation.duree_form) {
              const enrollmentDate = enrollment.enrollmentDate;
              const daysElapsed = Math.max(0, Math.floor((now - enrollmentDate) / (1000 * 60 * 60 * 24)));
              const totalDays = parseFormationDurationToDays(formation.duree_form);
              
              if (totalDays > 0) {
                timeProgress = Math.min(100, Math.round((daysElapsed / totalDays) * 100));
              }
            }

            // 3) Combiner les deux progressions (moyenne pondérée: 70% chapitres, 30% temps)
            let finalProgress = 0;
            if (hasChapterProgress) {
              // Si on a une progression de chapitres, combiner avec le temps
              finalProgress = Math.round(chapterProgress * 0.7 + timeProgress * 0.3);
            } else if (timeProgress > 0) {
              // Si pas de progression de chapitres mais progression temporelle
              finalProgress = timeProgress;
            } else {
              // Fallback sur le percent stocké
              fallbackPercents.push(Number(r.percent) || 0);
              continue;
            }

            // Utiliser la durée totale des chapitres comme poids
            const chapters = formationIdToChapters.get(formationId) || [];
            const totalChapterDuration = chapters.reduce((sum, c) => {
              const minutes = parseDurationToMinutes(c.duree_chap != null ? c.duree_chap : c.duree);
              return sum + (minutes > 0 ? minutes : 1);
            }, 0);
            
            const weight = totalChapterDuration > 0 ? totalChapterDuration : 1;
            weightedSum += finalProgress * weight;
            weightTotal += weight;
          }

          let percent = 0;
          if (weightTotal > 0) {
            percent = Math.round(weightedSum / weightTotal);
          } else if (fallbackPercents.length > 0) {
            const sum = fallbackPercents.reduce((a, b) => a + b, 0);
            percent = Math.round(sum / fallbackPercents.length);
          }

          // Limiter entre 0 et 100
          percent = Math.max(0, Math.min(100, percent));

          res.json({ data: { userId: Number(userId), percent } });
        };

        formationIds.forEach(fid => {
          Chapitre.getByFormationId(fid, (e, chaps) => {
            formationIdToChapters.set(fid, Array.isArray(chaps) ? chaps : []);
            pending -= 1;
            if (pending === 0) finalize();
          });
        });
      };

      // Charger les formations et appeler continueCalculation quand terminé
      formationIds.forEach(fid => {
        Formation.getById(fid, (e, form) => {
          if (!e && form) {
            formationIdToFormation.set(fid, form);
          }
          formationPending -= 1;
          if (formationPending === 0) {
            continueCalculation();
          }
        });
      });
    });
  });
};

// Récupération explicite pour un utilisateur cible (formateur/admin)
exports.getProgressionsByUserId = (req, res) => {
  const { userId } = req.params;
  if (!userId) return res.status(400).json({ message: 'User id manquant' });
  Progression.getByUser(userId, (err, rows) => {
    if (err) return res.status(500).json({ message: 'Erreur serveur', error: err });
    res.json({ data: rows });
  });
};

exports.getUserFormationProgression = (req, res) => {
  const userId = req.user?.id || req.params.userId;
  const { formationId } = req.params;
  if (!userId || !formationId) return res.status(400).json({ message: 'Paramètres manquants' });
  Progression.getByUserAndFormation(userId, formationId, (err, row) => {
    if (err) return res.status(500).json({ message: 'Erreur serveur', error: err });
    res.json({ data: row });
  });
};

// Récupération explicite pour un utilisateur cible et une formation
exports.getFormationProgressionByUserId = (req, res) => {
  const { userId, formationId } = req.params;
  if (!userId || !formationId) return res.status(400).json({ message: 'Paramètres manquants' });
  Progression.getByUserAndFormation(userId, formationId, (err, row) => {
    if (err) return res.status(500).json({ message: 'Erreur serveur', error: err });
    res.json({ data: row });
  });
};

exports.upsertUserFormationProgression = (req, res) => {
  const userId = req.user?.id || req.params.userId;
  const { formationId } = req.params;
  const { percent, completedByChapter } = req.body || {};
  if (!userId || !formationId) return res.status(400).json({ message: 'Paramètres manquants' });
  Progression.upsert(userId, Number(formationId), Number(percent) || 0, completedByChapter || null, (err) => {
    if (err) return res.status(500).json({ message: 'Erreur serveur', error: err });
    res.json({ message: 'Progression enregistrée' });
  });
};

// Upsert explicite pour un utilisateur cible (formateur/admin)
exports.upsertFormationProgressionByUserId = (req, res) => {
  const { userId, formationId } = req.params;
  const { percent, completedByChapter } = req.body || {};
  if (!userId || !formationId) return res.status(400).json({ message: 'Paramètres manquants' });
  Progression.upsert(Number(userId), Number(formationId), Number(percent) || 0, completedByChapter || null, (err) => {
    if (err) return res.status(500).json({ message: 'Erreur serveur', error: err });
    res.json({ message: 'Progression enregistrée' });
  });
};


