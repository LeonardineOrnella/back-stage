const express = require('express');
const router = express.Router();
const transactionController = require('../controllers/transaction.controller');
const authenticateToken = require('../middlewares/auth.middleware');
const requireRole = require('../middlewares/role.middleware');

// Routes publiques (pour les statistiques générales, etc.)

// Générer une nouvelle référence unique
router.get('/generate-reference', transactionController.generateReference);

// Routes protégées (nécessitent une authentification)
router.use(authenticateToken); // Middleware d'authentification pour toutes les routes suivantes

// === ROUTES CRUD PRINCIPALES ===

// Obtenir toutes les transactions (admin et formateur seulement)
router.get('/', requireRole(['admin', 'formateur']), transactionController.getAllTransactions);

// Télécharger la facture associée à une transaction
router.get('/:id/invoice', transactionController.downloadInvoice);

// Obtenir une transaction par ID (admin, formateur, ou propriétaire de la transaction)
router.get('/:id', transactionController.getTransactionById);

// Obtenir une transaction par référence (admin, formateur, ou propriétaire de la transaction)
router.get('/reference/:reference', transactionController.getTransactionByReference);

// Créer une nouvelle transaction (apprenants seulement)
router.post('/', requireRole(['apprenant']), transactionController.createTransaction);

// Mettre à jour une transaction (admin seulement - pour changer le statut)
router.put('/:id', requireRole(['admin']), transactionController.updateTransaction);

// Supprimer une transaction (admin seulement)
router.delete('/:id', requireRole(['admin']), transactionController.deleteTransaction);

// === ROUTES DE CONSULTATION SPÉCIALISÉES ===

// Obtenir les transactions d'un utilisateur spécifique 
// Apprenants peuvent voir leurs propres transactions, admin/formateur peuvent voir toutes
router.get('/user/:userId', transactionController.getTransactionsByUserId);

// Obtenir les transactions d'une formation spécifique (admin et formateur seulement)
router.get('/formation/:formationId', requireRole(['admin', 'formateur']), transactionController.getTransactionsByFormationId);

// Obtenir les transactions par statut (admin et formateur seulement)
router.get('/status/:status', requireRole(['admin', 'formateur']), transactionController.getTransactionsByStatus);

// Vérifier si un utilisateur a payé pour une formation (tous les rôles)
router.get('/check-payment/:userId/:formationId', transactionController.checkUserPayment);

// Obtenir les transactions récentes (admin et formateur seulement)
router.get('/recent/list', requireRole(['admin', 'formateur']), transactionController.getRecentTransactions);

// === ROUTES STATISTIQUES ET ANALYSES ===

// Obtenir les statistiques générales des transactions (admin seulement)
router.get('/stats/general', requireRole(['admin']), transactionController.getTransactionStats);

// Obtenir les revenus par formation (admin et formateur seulement)
router.get('/stats/revenue-by-formation', requireRole(['admin', 'formateur']), transactionController.getRevenueByFormation);

// Obtenir les revenus mensuels (admin seulement)
router.get('/stats/monthly-revenue', requireRole(['admin']), transactionController.getMonthlyRevenue);

module.exports = router;
