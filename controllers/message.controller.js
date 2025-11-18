const Message = require('../models/message.model');

const messageController = {
    // Créer un nouveau message
    createMessage: (req, res) => {
        const { receiver_id, content, message_type = 'text' } = req.body;
        const sender_id = req.user.id; // ID de l'utilisateur connecté

        console.log('💬 Création d\'un nouveau message...');
        console.log('👤 Expéditeur:', sender_id);
        console.log('👤 Destinataire:', receiver_id);
        console.log('📝 Contenu:', content);

        if (!receiver_id || !content) {
            return res.status(400).json({
                success: false,
                message: 'ID du destinataire et contenu du message requis'
            });
        }

        const messageData = {
            sender_id,
            receiver_id,
            content,
            message_type
        };

        Message.create(messageData, (error, result) => {
            if (error) {
                console.error('❌ Erreur lors de la création du message:', error);
                return res.status(500).json({
                    success: false,
                    message: 'Erreur lors de la création du message',
                    error: error.message
                });
            }

            console.log('✅ Message créé avec succès:', result.id);
            res.status(201).json({
                success: true,
                message: 'Message envoyé avec succès',
                data: result
            });
        });
    },

    // Récupérer les messages d'une conversation (utilisateur courant ↔ autre utilisateur)
    getConversationWithUser: (req, res) => {
        const { otherUserId } = req.params;
        const currentUserId = req.user.id;

        console.log('💬 Récupération des messages (user ↔ other):');
        console.log('👤 Utilisateur courant:', currentUserId);
        console.log('👤 Autre utilisateur:', otherUserId);

        if (!otherUserId) {
            return res.status(400).json({
                success: false,
                message: 'ID de l\'autre utilisateur requis'
            });
        }

        Message.getConversationMessages(currentUserId, otherUserId, (error, results) => {
            if (error) {
                console.error('❌ Erreur lors de la récupération des messages (user ↔ other):', error);
                return res.status(500).json({
                    success: false,
                    message: 'Erreur lors de la récupération des messages',
                    error: error.message
                });
            }

            console.log('✅ Messages récupérés (user ↔ other):', results.length);
            res.status(200).json({
                success: true,
                message: 'Messages récupérés avec succès',
                data: results
            });
        });
    },

    // Récupérer les messages d'une conversation
    getConversationMessages: (req, res) => {
        const { learnerId } = req.params;
        const formateurId = req.user.id;

        console.log('💬 Récupération des messages de conversation...');
        console.log('👨‍🏫 Formateur:', formateurId);
        console.log('👨‍🎓 Apprenant:', learnerId);

        Message.getConversationWithLearner(formateurId, learnerId, (error, results) => {
            if (error) {
                console.error('❌ Erreur lors de la récupération des messages:', error);
                return res.status(500).json({
                    success: false,
                    message: 'Erreur lors de la récupération des messages',
                    error: error.message
                });
            }

            console.log('✅ Messages récupérés:', results.length);
            res.status(200).json({
                success: true,
                message: 'Messages récupérés avec succès',
                data: results
            });
        });
    },

    // Récupérer toutes les conversations d'un formateur
    getConversations: (req, res) => {
        const formateurId = req.user.id;

        console.log('💬 Récupération des conversations du formateur:', formateurId);

        Message.getFormateurConversations(formateurId, (error, results) => {
            if (error) {
                console.error('❌ Erreur lors de la récupération des conversations:', error);
                return res.status(500).json({
                    success: false,
                    message: 'Erreur lors de la récupération des conversations',
                    error: error.message
                });
            }

            console.log('✅ Conversations récupérées:', results.length);
            res.status(200).json({
                success: true,
                message: 'Conversations récupérées avec succès',
                data: results
            });
        });
    },

    // Marquer un message comme lu
    markAsRead: (req, res) => {
        const { messageId } = req.params;

        console.log('👁️ Marquage du message comme lu:', messageId);

        Message.markAsRead(messageId, (error, result) => {
            if (error) {
                console.error('❌ Erreur lors du marquage du message:', error);
                return res.status(500).json({
                    success: false,
                    message: 'Erreur lors du marquage du message',
                    error: error.message
                });
            }

            console.log('✅ Message marqué comme lu');
            res.status(200).json({
                success: true,
                message: 'Message marqué comme lu'
            });
        });
    },

    // Récupérer les messages non lus
    getUnreadMessages: (req, res) => {
        const userId = req.user.id;

        console.log('📬 Récupération des messages non lus de l\'utilisateur:', userId);

        Message.getUnreadMessages(userId, (error, results) => {
            if (error) {
                console.error('❌ Erreur lors de la récupération des messages non lus:', error);
                return res.status(500).json({
                    success: false,
                    message: 'Erreur lors de la récupération des messages non lus',
                    error: error.message
                });
            }

            console.log('✅ Messages non lus récupérés:', results.length);
            res.status(200).json({
                success: true,
                message: 'Messages non lus récupérés avec succès',
                data: results
            });
        });
    },

    // Récupérer tous les messages reçus par l'utilisateur connecté (tous rôles)
    getAllReceivedMessages: (req, res) => {
        const userId = req.user.id;

        console.log('📬 Récupération de tous les messages reçus par l\'utilisateur:', userId);

        Message.getAllReceivedMessages(userId, (error, results) => {
            if (error) {
                console.error('❌ Erreur lors de la récupération des messages:', error);
                return res.status(500).json({
                    success: false,
                    message: 'Erreur lors de la récupération des messages',
                    error: error.message
                });
            }

            console.log('✅ Messages reçus récupérés:', results.length);
            res.status(200).json({
                success: true,
                message: 'Messages récupérés avec succès',
                data: results
            });
        });
    },

    // Marquer plusieurs messages comme lus
    markMultipleAsRead: (req, res) => {
        const { messageIds } = req.body;

        if (!messageIds || !Array.isArray(messageIds) || messageIds.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Liste des IDs de messages requise'
            });
        }

        console.log('👁️ Marquage de plusieurs messages comme lus:', messageIds);

        Message.markMultipleAsRead(messageIds, (error, result) => {
            if (error) {
                console.error('❌ Erreur lors du marquage des messages:', error);
                return res.status(500).json({
                    success: false,
                    message: 'Erreur lors du marquage des messages',
                    error: error.message
                });
            }

            console.log('✅ Messages marqués comme lus:', result.affectedRows);
            res.status(200).json({
                success: true,
                message: 'Messages marqués comme lus',
                data: { affectedRows: result.affectedRows }
            });
        });
    },

    // Récupérer les messages récents
    getRecentMessages: (req, res) => {
        const formateurId = req.user.id;
        const limit = parseInt(req.query.limit) || 10;

        console.log('📱 Récupération des messages récents du formateur:', formateurId);

        Message.getRecentMessages(formateurId, limit, (error, results) => {
            if (error) {
                console.error('❌ Erreur lors de la récupération des messages récents:', error);
                return res.status(500).json({
                    success: false,
                    message: 'Erreur lors de la récupération des messages récents',
                    error: error.message
                });
            }

            console.log('✅ Messages récents récupérés:', results.length);
            res.status(200).json({
                success: true,
                message: 'Messages récents récupérés avec succès',
                data: results
            });
        });
    },

    // Supprimer un message
    deleteMessage: (req, res) => {
        const { messageId } = req.params;

        console.log('🗑️ Suppression du message:', messageId);

        Message.delete(messageId, (error, result) => {
            if (error) {
                console.error('❌ Erreur lors de la suppression du message:', error);
                return res.status(500).json({
                    success: false,
                    message: 'Erreur lors de la suppression du message',
                    error: error.message
                });
            }

            console.log('✅ Message supprimé');
            res.status(200).json({
                success: true,
                message: 'Message supprimé avec succès'
            });
        });
    }
};

module.exports = messageController;
