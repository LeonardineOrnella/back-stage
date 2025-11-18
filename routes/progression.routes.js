const express = require('express');
const router = express.Router();
const authenticateToken = require('../middlewares/authenticateToken');
const progressionController = require('../controllers/progression.controller');

// Toutes les routes nécessitent un token utilisateur
router.get('/me', authenticateToken, progressionController.getUserProgressions);
router.get('/me/:formationId', authenticateToken, progressionController.getUserFormationProgression);
router.post('/me/:formationId', authenticateToken, progressionController.upsertUserFormationProgression);

// Routes pour consulter/mettre à jour la progression d'un autre utilisateur (formateur/admin)
router.get('/user/:userId', authenticateToken, progressionController.getProgressionsByUserId);
router.get('/user/:userId/global', authenticateToken, progressionController.getGlobalProgressionByUserId);
router.get('/user/:userId/:formationId', authenticateToken, progressionController.getFormationProgressionByUserId);
router.post('/user/:userId/:formationId', authenticateToken, progressionController.upsertFormationProgressionByUserId);

module.exports = router;


