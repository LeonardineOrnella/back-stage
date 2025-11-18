const db = require('../config/db');

const Message = {
    // Créer un nouveau message
    create: (messageData, callback) => {
        const { sender_id, receiver_id, content, message_type = 'text' } = messageData;
        
        // Si sender_id est 0 ou null, utiliser NULL pour les notifications système
        const actualSenderId = (sender_id === 0 || sender_id === null) ? null : sender_id;
        
        const query = `
            INSERT INTO formation.messages (sender_id, receiver_id, content, message_type, created_at)
            VALUES (?, ?, ?, ?, NOW())
        `;
        
        db.query(query, [actualSenderId, receiver_id, content, message_type], (error, results) => {
            if (error) {
                console.error('Erreur lors de la création du message:', error);
                return callback(error, null);
            }
            
            // Récupérer le message créé avec les détails de l'expéditeur
            Message.getById(results.insertId, callback);
        });
    },

    // Récupérer un message par ID
    getById: (id, callback) => {
        const query = `
            SELECT m.*, 
                   s.nom as sender_nom, s.prenom as sender_prenom, s.email as sender_email, s.role as sender_role,
                   r.nom as receiver_nom, r.prenom as receiver_prenom, r.email as receiver_email,
                   CASE 
                       WHEN m.sender_id IS NULL THEN 'Système'
                       ELSE s.role
                   END as sender_role_display
            FROM formation.messages m
            LEFT JOIN formation.utilisateurs s ON m.sender_id = s.id
            LEFT JOIN formation.utilisateurs r ON m.receiver_id = r.id
            WHERE m.id = ?
        `;
        
        db.query(query, [id], (error, results) => {
            if (error) {
                return callback(error, null);
            }
            const message = results[0];
            if (message && !message.sender_id) {
                // Notification système
                message.sender_nom = 'Système';
                message.sender_prenom = '';
                message.sender_email = 'system@un-it.academy';
                message.sender_role = 'system';
            }
            callback(null, message);
        });
    },

    // Récupérer les messages d'une conversation entre deux utilisateurs
    getConversationMessages: (userId1, userId2, callback) => {
        const query = `
            SELECT m.*, 
                   s.nom as sender_nom, s.prenom as sender_prenom, s.email as sender_email,
                   r.nom as receiver_nom, r.prenom as receiver_prenom, r.email as receiver_email
            FROM formation.messages m
            LEFT JOIN formation.utilisateurs s ON m.sender_id = s.id
            LEFT JOIN formation.utilisateurs r ON m.receiver_id = r.id
            WHERE (m.sender_id = ? AND m.receiver_id = ?) 
               OR (m.sender_id = ? AND m.receiver_id = ?)
            ORDER BY m.created_at ASC
        `;
        
        db.query(query, [userId1, userId2, userId2, userId1], (error, results) => {
            if (error) {
                return callback(error, null);
            }
            callback(null, results);
        });
    },

    // Récupérer les messages d'un utilisateur avec un apprenant spécifique
    getConversationWithLearner: (formateurId, learnerId, callback) => {
        const query = `
            SELECT m.*, 
                   s.nom as sender_nom, s.prenom as sender_prenom, s.email as sender_email,
                   r.nom as receiver_nom, r.prenom as receiver_prenom, r.email as receiver_email
            FROM formation.messages m
            LEFT JOIN formation.utilisateurs s ON m.sender_id = s.id
            LEFT JOIN formation.utilisateurs r ON m.receiver_id = r.id
            WHERE (m.sender_id = ? AND m.receiver_id = ?) 
               OR (m.sender_id = ? AND m.receiver_id = ?)
            ORDER BY m.created_at ASC
        `;
        
        db.query(query, [formateurId, learnerId, learnerId, formateurId], (error, results) => {
            if (error) {
                return callback(error, null);
            }
            callback(null, results);
        });
    },

    // Récupérer toutes les conversations d'un formateur
    getFormateurConversations: (formateurId, callback) => {
        const query = `
            SELECT DISTINCT 
                CASE 
                    WHEN m.sender_id = ? THEN m.receiver_id 
                    ELSE m.sender_id 
                END as learner_id,
                u.nom, u.prenom, u.email,
                MAX(m.created_at) as last_message_time,
                COUNT(CASE WHEN m.receiver_id = ? AND m.is_read = 0 THEN 1 END) as unread_count
            FROM formation.messages m
            LEFT JOIN formation.utilisateurs u ON (
                CASE 
                    WHEN m.sender_id = ? THEN m.receiver_id 
                    ELSE m.sender_id 
                END = u.id
            )
            WHERE m.sender_id = ? OR m.receiver_id = ?
            GROUP BY learner_id, u.nom, u.prenom, u.email
            ORDER BY last_message_time DESC
        `;
        
        db.query(query, [formateurId, formateurId, formateurId, formateurId, formateurId], (error, results) => {
            if (error) {
                return callback(error, null);
            }
            callback(null, results);
        });
    },

    // Marquer un message comme lu
    markAsRead: (messageId, callback) => {
        const query = `
            UPDATE formation.messages 
            SET is_read = 1, read_at = NOW()
            WHERE id = ?
        `;
        
        db.query(query, [messageId], (error, results) => {
            if (error) {
                return callback(error, null);
            }
            callback(null, results);
        });
    },

    // Récupérer les messages non lus d'un utilisateur (tous rôles)
    getUnreadMessages: (userId, callback) => {
        const query = `
            SELECT m.*, 
                   s.nom as sender_nom, s.prenom as sender_prenom, s.email as sender_email, s.role as sender_role
            FROM formation.messages m
            LEFT JOIN formation.utilisateurs s ON m.sender_id = s.id
            WHERE m.receiver_id = ? AND m.is_read = 0
            ORDER BY m.created_at DESC
        `;
        
        db.query(query, [userId], (error, results) => {
            if (error) {
                return callback(error, null);
            }
            // Traiter les notifications système
            results.forEach(message => {
                if (!message.sender_id) {
                    message.sender_nom = 'Système';
                    message.sender_prenom = '';
                    message.sender_email = 'system@un-it.academy';
                    message.sender_role = 'system';
                }
            });
            callback(null, results);
        });
    },

    // Supprimer un message
    delete: (messageId, callback) => {
        const query = `DELETE FROM formation.messages WHERE id = ?`;
        
        db.query(query, [messageId], (error, results) => {
            if (error) {
                return callback(error, null);
            }
            callback(null, results);
        });
    },

    // Récupérer les messages récents
    getRecentMessages: (formateurId, limit = 10, callback) => {
        const query = `
            SELECT m.*, 
                   s.nom as sender_nom, s.prenom as sender_prenom, s.email as sender_email,
                   r.nom as receiver_nom, r.prenom as receiver_prenom, r.email as receiver_email
            FROM formation.messages m
            LEFT JOIN formation.utilisateurs s ON m.sender_id = s.id
            LEFT JOIN formation.utilisateurs r ON m.receiver_id = r.id
            WHERE m.sender_id = ? OR m.receiver_id = ?
            ORDER BY m.created_at DESC
            LIMIT ?
        `;
        
        db.query(query, [formateurId, formateurId, limit], (error, results) => {
            if (error) {
                return callback(error, null);
            }
            callback(null, results);
        });
    },

    // Récupérer tous les messages reçus par un utilisateur (tous rôles)
    getAllReceivedMessages: (userId, callback) => {
        const query = `
            SELECT m.*, 
                   s.nom as sender_nom, s.prenom as sender_prenom, s.email as sender_email, s.role as sender_role,
                   r.nom as receiver_nom, r.prenom as receiver_prenom, r.email as receiver_email,
                   CASE 
                       WHEN m.sender_id IS NULL THEN 'Système'
                       ELSE s.role
                   END as sender_role_display
            FROM formation.messages m
            LEFT JOIN formation.utilisateurs s ON m.sender_id = s.id
            LEFT JOIN formation.utilisateurs r ON m.receiver_id = r.id
            WHERE m.receiver_id = ?
            ORDER BY m.created_at DESC
        `;
        
        db.query(query, [userId], (error, results) => {
            if (error) {
                return callback(error, null);
            }
            // Traiter les notifications système
            results.forEach(message => {
                if (!message.sender_id) {
                    message.sender_nom = 'Système';
                    message.sender_prenom = '';
                    message.sender_email = 'system@un-it.academy';
                    message.sender_role = 'system';
                }
            });
            callback(null, results);
        });
    },

    // Marquer plusieurs messages comme lus
    markMultipleAsRead: (messageIds, callback) => {
        if (!messageIds || messageIds.length === 0) {
            return callback(null, { affectedRows: 0 });
        }
        
        const placeholders = messageIds.map(() => '?').join(',');
        const query = `
            UPDATE formation.messages 
            SET is_read = 1, read_at = NOW()
            WHERE id IN (${placeholders})
        `;
        
        db.query(query, messageIds, (error, results) => {
            if (error) {
                return callback(error, null);
            }
            callback(null, results);
        });
    }
};

module.exports = Message;
