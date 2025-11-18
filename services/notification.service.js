const Message = require('../models/message.model');
const Transaction = require('../models/transaction.model');
const db = require('../config/db');

/**
 * Service de notifications automatiques pour les apprenants
 */

// ID système pour les notifications automatiques (utilisateur système)
const SYSTEM_USER_ID = 0; // On utilisera 0 pour les notifications système

/**
 * Notifier tous les apprenants inscrits à une formation
 */
const notifyFormationApprenants = (formationId, content, callback) => {
  // Récupérer tous les apprenants inscrits à la formation avec transaction validée
  Transaction.getByFormationId(formationId, (error, transactions) => {
    if (error) {
      console.error('Erreur lors de la récupération des apprenants:', error);
      return callback(error);
    }

    // Filtrer les transactions validées
    const validatedTransactions = transactions.filter(t => 
      String(t.statut_trans || '').toLowerCase() === 'validee'
    );

    if (validatedTransactions.length === 0) {
      console.log('Aucun apprenant inscrit à cette formation');
      return callback(null, { notified: 0 });
    }

    // Créer une notification pour chaque apprenant
    let notified = 0;
    let errors = 0;

    const notifyNext = (index) => {
      if (index >= validatedTransactions.length) {
        return callback(null, { notified, errors });
      }

      const transaction = validatedTransactions[index];
      const apprenantId = transaction.id;

      // Créer le message de notification
      const messageData = {
        sender_id: SYSTEM_USER_ID, // Utilisateur système
        receiver_id: apprenantId,
        content: content,
        message_type: 'text'
      };

      Message.create(messageData, (error, result) => {
        if (error) {
          console.error(`Erreur notification apprenant ${apprenantId}:`, error);
          errors++;
        } else {
          notified++;
        }
        notifyNext(index + 1);
      });
    };

    notifyNext(0);
  });
};

/**
 * Notifier un apprenant spécifique
 */
const notifyApprenant = (apprenantId, content, callback) => {
  const messageData = {
    sender_id: SYSTEM_USER_ID,
    receiver_id: apprenantId,
    content: content,
    message_type: 'text'
  };

  Message.create(messageData, callback);
};

/**
 * Notifier les apprenants d'un live disponible
 */
const notifyLiveAvailable = (live, formationTitle, callback) => {
  const liveDate = new Date(live.dateheure_live);
  const formattedDate = liveDate.toLocaleString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  const content = `🎥 Live disponible : "${live.titre_live}"\n\n` +
    `📅 Date et heure : ${formattedDate}\n` +
    (live.duree_live ? `⏱️ Durée : ${live.duree_live} minutes\n` : '') +
    `📚 Formation : ${formationTitle}\n\n` +
    (live.lien ? `🔗 Lien : ${live.lien}\n\n` : '') +
    `Rejoignez le live dès maintenant !`;

  notifyFormationApprenants(live.id_form, content, callback);
};

/**
 * Notifier les apprenants qu'un live va commencer bientôt (rappel)
 */
const notifyLiveReminder = (live, formationTitle, minutesBefore = 15, callback) => {
  const liveDate = new Date(live.dateheure_live);
  const formattedDate = liveDate.toLocaleString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  const content = `⏰ Rappel : Live dans ${minutesBefore} minutes !\n\n` +
    `🎥 "${live.titre_live}"\n` +
    `📅 ${formattedDate}\n` +
    `📚 Formation : ${formationTitle}\n\n` +
    (live.lien ? `🔗 Lien : ${live.lien}\n\n` : '') +
    `Préparez-vous à rejoindre le live !`;

  notifyFormationApprenants(live.id_form, content, callback);
};

/**
 * Notifier les apprenants qu'un QCM est disponible
 */
const notifyQcmAvailable = (qcm, formationTitle, apprenantId, callback) => {
  const content = `📝 Nouveau QCM disponible : "${qcm.titre_qcm}"\n\n` +
    `📚 Formation : ${formationTitle}\n\n` +
    `Vous pouvez maintenant participer à ce QCM et tester vos connaissances !`;

  if (apprenantId) {
    // Notifier un apprenant spécifique
    notifyApprenant(apprenantId, content, callback);
  } else {
    // Notifier tous les apprenants de la formation
    if (qcm.id_form) {
      notifyFormationApprenants(qcm.id_form, content, callback);
    } else {
      // Si pas de formation associée, notifier tous les apprenants
      notifyAllApprenants(content, callback);
    }
  }
};

/**
 * Notifier tous les apprenants (pour les QCM sans formation spécifique)
 */
const notifyAllApprenants = (content, callback) => {
  const query = `
    SELECT DISTINCT t.id
    FROM formation.transactions t
    WHERE t.statut_trans = 'Validee'
  `;

  db.query(query, (error, results) => {
    if (error) {
      return callback(error);
    }

    if (results.length === 0) {
      return callback(null, { notified: 0 });
    }

    let notified = 0;
    let errors = 0;

    const notifyNext = (index) => {
      if (index >= results.length) {
        return callback(null, { notified, errors });
      }

      const apprenantId = results[index].id;
      notifyApprenant(apprenantId, content, (error) => {
        if (error) {
          errors++;
        } else {
          notified++;
        }
        notifyNext(index + 1);
      });
    };

    notifyNext(0);
  });
};

/**
 * Vérifier et notifier les lives qui arrivent bientôt
 */
const checkUpcomingLives = (callback) => {
  const now = new Date();
  const in15Minutes = new Date(now.getTime() + 15 * 60 * 1000);
  const in30Minutes = new Date(now.getTime() + 30 * 60 * 1000);

  // Récupérer les lives qui commencent dans les 15-30 prochaines minutes
  const query = `
    SELECT l.*, f.titre_form
    FROM formation.conference_live l
    INNER JOIN formation.formations f ON l.id_form = f.id_form
    WHERE l.dateheure_live BETWEEN ? AND ?
    AND l.dateheure_live > NOW()
  `;

  db.query(query, [in15Minutes, in30Minutes], (error, lives) => {
    if (error) {
      return callback(error);
    }

    if (lives.length === 0) {
      return callback(null, { checked: 0, notified: 0 });
    }

    let notified = 0;
    let errors = 0;

    const notifyNext = (index) => {
      if (index >= lives.length) {
        return callback(null, { checked: lives.length, notified, errors });
      }

      const live = lives[index];
      const minutesUntil = Math.round((new Date(live.dateheure_live) - now) / 60000);
      
      notifyLiveReminder(live, live.titre_form, minutesUntil, (error, result) => {
        if (error) {
          errors++;
        } else {
          notified += result.notified || 0;
        }
        notifyNext(index + 1);
      });
    };

    notifyNext(0);
  });
};

/**
 * Vérifier et notifier les lives qui commencent maintenant
 */
const checkStartingLives = (callback) => {
  const now = new Date();
  const in5Minutes = new Date(now.getTime() + 5 * 60 * 1000);

  // Récupérer les lives qui commencent dans les 5 prochaines minutes
  const query = `
    SELECT l.*, f.titre_form
    FROM formation.conference_live l
    INNER JOIN formation.formations f ON l.id_form = f.id_form
    WHERE l.dateheure_live BETWEEN NOW() AND ?
  `;

  db.query(query, [in5Minutes], (error, lives) => {
    if (error) {
      return callback(error);
    }

    if (lives.length === 0) {
      return callback(null, { checked: 0, notified: 0 });
    }

    let notified = 0;
    let errors = 0;

    const notifyNext = (index) => {
      if (index >= lives.length) {
        return callback(null, { checked: lives.length, notified, errors });
      }

      const live = lives[index];
      notifyLiveAvailable(live, live.titre_form, (error, result) => {
        if (error) {
          errors++;
        } else {
          notified += result.notified || 0;
        }
        notifyNext(index + 1);
      });
    };

    notifyNext(0);
  });
};

module.exports = {
  notifyFormationApprenants,
  notifyApprenant,
  notifyLiveAvailable,
  notifyLiveReminder,
  notifyQcmAvailable,
  notifyAllApprenants,
  checkUpcomingLives,
  checkStartingLives
};

