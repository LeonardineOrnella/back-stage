const express = require('express');
const router = express.Router();
const UserController = require('../controllers/user.controller');
const authenticateToken = require('../middlewares/auth.middleware');
const requireRole = require('../middlewares/role.middleware');
const { profilePhoto } = require('../middlewares/upload.middleware');

// ⚠️ Route profil connecté : placer avant /:id
router.get('/me', authenticateToken, UserController.getMyProfile);
router.put('/me', authenticateToken, profilePhoto, UserController.updateMyProfile);
router.put('/me/password', authenticateToken, UserController.changeMyPassword);

// Route pour récupérer les formateurs (accessible aux apprenants)
router.get('/formateurs', authenticateToken, UserController.getFormateurs);

// Routes classiques
router.get('/', authenticateToken, requireRole(['admin']), UserController.getAllUsers);
router.get('/:id', authenticateToken, requireRole(['admin']), UserController.getUserById);
router.post('/', authenticateToken, requireRole(['admin']), UserController.createUser);
router.put('/:id', authenticateToken, requireRole(['admin']), UserController.updateUser);
router.delete('/:id', authenticateToken, requireRole(['admin']), UserController.deleteUser);

module.exports = router;
