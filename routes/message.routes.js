const express = require('express');
const router = express.Router();
const messageController = require('../controllers/message.controller');
const authenticateToken = require('../middlewares/auth.middleware');
const requireRole = require('../middlewares/role.middleware');

// Toutes les routes nécessitent une authentification
router.use(authenticateToken);

// === ROUTES CRUD PRINCIPALES ===

// Créer un nouveau message (formateur et apprenant)
router.post('/', messageController.createMessage);

// Récupérer les messages d'une conversation avec un apprenant spécifique (formateur seulement)
// Conversation entre utilisateur courant et apprenant (formateur)
router.get('/conversation/:learnerId', requireRole(['formateur']), messageController.getConversationMessages);

// Conversation générique: utilisateur courant ↔ autre utilisateur (tous rôles)
router.get('/with/:otherUserId', messageController.getConversationWithUser);

// Récupérer toutes les conversations d'un formateur (formateur seulement)
router.get('/conversations', requireRole(['formateur']), messageController.getConversations);

// Récupérer les messages non lus (tous rôles)
router.get('/unread', messageController.getUnreadMessages);

// Récupérer tous les messages reçus par l'utilisateur connecté (tous rôles)
router.get('/received', messageController.getAllReceivedMessages);

// Récupérer les messages récents (tous rôles)
router.get('/recent', messageController.getRecentMessages);

// Marquer un message comme lu
router.put('/:messageId/read', messageController.markAsRead);

// Marquer plusieurs messages comme lus
router.put('/mark-read', messageController.markMultipleAsRead);

// Supprimer un message (tous rôles - seulement ses propres messages)
router.delete('/:messageId', messageController.deleteMessage);

module.exports = router;
