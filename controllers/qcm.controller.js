const Qcm = require("../models/qcm.model")
const Formation = require("../models/formation.model")
const notificationService = require("../services/notification.service")
const db = require("../config/db")

exports.getAllQcm = (req, res) => {
  Qcm.getAll((err, results) => {
    if (err) return res.status(500).json({ error: err.message })
    res.json(results)
  })
}

exports.getByIdQcm = (req, res) => {
  Qcm.getById(req.params.id, (err, results) => {
    if (err) return res.status(500).json({ error: err.message })
    if (results.length === 0) return res.status(404).json({ message: "QCM introuvable" })
    res.json(results[0])
  })
}

exports.createQcm = (req, res) => {
  const titre = typeof req.body?.titre_qcm === "string" ? req.body.titre_qcm.trim() : ""
  if (!titre) {
    return res.status(400).json({ error: "Le champ 'titre_qcm' est requis" })
  }
  Qcm.create({ titre_qcm: titre }, (err, result) => {
    if (err) return res.status(500).json({ error: err.message })
    res.json({ message: "QCM créé", id_qcm: result.insertId })
  })
}

exports.createQcmDeep = (req, res) => {
  const { titre_qcm, id_form, questions } = req.body || {}
  const title = typeof titre_qcm === "string" ? titre_qcm.trim() : ""
  if (!title) return res.status(400).json({ error: "'titre_qcm' requis" })
  if (!id_form) return res.status(400).json({ error: "'id_form' requis" })

  db.beginTransaction((err) => {
    if (err) return res.status(500).json({ error: err.message })

    // Insert QCM with formation link
    const insertQcmSql = "INSERT INTO qcm (titre_qcm, id_form) VALUES (?, ?)"
    db.query(insertQcmSql, [title, id_form], (err, qcmResult) => {
      if (err) {
        return db.rollback(() => res.status(500).json({ error: err.message }))
      }
      const id_qcm = qcmResult.insertId

      const qList = Array.isArray(questions) ? questions : []
      if (qList.length === 0) {
        return db.commit((err) => {
          if (err) return db.rollback(() => res.status(500).json({ error: err.message }))
          
          // Notifier les apprenants du nouveau QCM
          Formation.getById(id_form, (err, formation) => {
            if (!err && formation) {
              const qcm = { id_qcm, titre_qcm: title, id_form };
              notificationService.notifyQcmAvailable(
                qcm,
                formation.titre_form || 'Formation',
                null,
                (err, result) => {
                  if (err) {
                    console.error('Erreur lors de la notification des apprenants:', err);
                  } else {
                    console.log(`✅ ${result.notified} apprenant(s) notifié(s) du QCM "${title}"`);
                  }
                }
              );
            }
          });
          
          res.json({ message: "QCM créé", id_qcm })
        })
      }

      // Helper to process questions sequentially
      let index = 0
      const processNext = () => {
        if (index >= qList.length) {
          return db.commit((err) => {
            if (err) return db.rollback(() => res.status(500).json({ error: err.message }))
            
            // Notifier les apprenants du nouveau QCM
            Formation.getById(id_form, (err, formation) => {
              if (!err && formation) {
                const qcm = { id_qcm, titre_qcm: title, id_form };
                notificationService.notifyQcmAvailable(
                  qcm,
                  formation.titre_form || 'Formation',
                  null,
                  (err, result) => {
                    if (err) {
                      console.error('Erreur lors de la notification des apprenants:', err);
                    } else {
                      console.log(`✅ ${result.notified} apprenant(s) notifié(s) du QCM "${title}"`);
                    }
                  }
                );
              }
            });
            
            res.json({ message: "QCM, questions et réponses créés", id_qcm })
          })
        }
        const q = qList[index++] || {}
        const questText = typeof q.quest === "string" ? q.quest.trim() : ""
        const point = q.point ?? 1
        if (!questText) {
          return db.rollback(() => res.status(400).json({ error: "Chaque question doit avoir 'quest'" }))
        }
        // Insert question
        const insertQuestSql = "INSERT INTO questions (quest, point) VALUES (?, ?)"
        db.query(insertQuestSql, [questText, point], (err, questResult) => {
          if (err) return db.rollback(() => res.status(500).json({ error: err.message }))
          const id_quest = questResult.insertId
          // Link question to qcm
          const linkSql = "INSERT INTO qcm_questions (id_qcm, id_quest) VALUES (?, ?)"
          db.query(linkSql, [id_qcm, id_quest], (err) => {
            if (err) return db.rollback(() => res.status(500).json({ error: err.message }))

            const rList = Array.isArray(q.reponses) ? q.reponses : []
            if (rList.length === 0) return processNext()

            let rIndex = 0
            const processNextRep = () => {
              if (rIndex >= rList.length) return processNext()
              const r = rList[rIndex++] || {}
              const texte = typeof r.texte === "string" ? r.texte.trim() : ""
              const est_correcte = r.est_correcte ? 1 : 0
              if (!texte) return db.rollback(() => res.status(400).json({ error: "Chaque réponse doit avoir 'texte'" }))
              // Insert response
              const insertRepSql = "INSERT INTO reponses (id_quest, texte, est_correcte) VALUES (?, ?, ?)"
              db.query(insertRepSql, [id_quest, texte, est_correcte], (err) => {
                if (err) return db.rollback(() => res.status(500).json({ error: err.message }))
                processNextRep()
              })
            }
            processNextRep()
          })
        })
      }
      processNext()
    })
  })
}

exports.updateQcm = (req, res) => {
  Qcm.update(req.params.id, req.body, (err) => {
    if (err) return res.status(500).json({ error: err.message })
    res.json({ message: "QCM mis à jour" })
  })
}

exports.deleteQcm = (req, res) => {
  Qcm.delete(req.params.id, (err) => {
    if (err) return res.status(500).json({ error: err.message })
    res.json({ message: "QCM supprimé" })
  })
}

// Associer question à un QCM
exports.addQuestionToQcm = (req, res) => {
  const { id_qcm, id_quest } = req.params
  Qcm.addQuestion(id_qcm, id_quest, (err) => {
    if (err) return res.status(500).json({ error: err.message })
    res.json({ message: "Question ajoutée au QCM" })
  })
}

// Obtenir toutes les questions d’un QCM
exports.getQuestionsByQcm = (req, res) => {
  Qcm.getQuestions(req.params.id_qcm, (err, results) => {
    if (err) return res.status(500).json({ error: err.message })
    res.json(results)
  })
}

// Obtenir la liste avancée des QCM avec formation, questions et réponses
exports.getAllQcmDeep = (req, res) => {
  const sql = `
    SELECT 
      q.id_qcm,
      q.titre_qcm,
      q.id_form,
      f.titre_form,
      qu.id_quest,
      qu.quest,
      qu.point,
      r.id_rep,
      r.texte AS rep_texte,
      r.est_correcte
    FROM qcm q
    LEFT JOIN formations f ON f.id_form = q.id_form
    LEFT JOIN qcm_questions qq ON qq.id_qcm = q.id_qcm
    LEFT JOIN questions qu ON qu.id_quest = qq.id_quest
    LEFT JOIN reponses r ON r.id_quest = qu.id_quest
    ORDER BY q.id_qcm ASC, qu.id_quest ASC, r.id_rep ASC
  `
  db.query(sql, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message })

    const qcmMap = new Map()

    for (const row of rows) {
      if (!qcmMap.has(row.id_qcm)) {
        qcmMap.set(row.id_qcm, {
          id_qcm: row.id_qcm,
          titre_qcm: row.titre_qcm,
          formation: row.id_form ? { id_form: row.id_form, titre_form: row.titre_form } : null,
          questions: []
        })
      }
      const qcmEntry = qcmMap.get(row.id_qcm)

      if (row.id_quest) {
        let questEntry = qcmEntry.questions.find(q => q.id_quest === row.id_quest)
        if (!questEntry) {
          questEntry = { id_quest: row.id_quest, quest: row.quest, point: row.point, reponses: [] }
          qcmEntry.questions.push(questEntry)
        }
        if (row.id_rep) {
          questEntry.reponses.push({ id_rep: row.id_rep, texte: row.rep_texte, est_correcte: !!row.est_correcte })
        }
      }
    }

    res.json(Array.from(qcmMap.values()))
  })
}