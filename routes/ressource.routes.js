const express = require('express');
const router = express.Router();
const Ressource = require('../controllers/ressource.controller');
const authenticateToken = require('../middlewares/auth.middleware');
const requireRole = require('../middlewares/role.middleware');
const { single } = require('../middlewares/upload.middleware');

// Liste toutes les ressources
router.get('/', authenticateToken, Ressource.getAllRessource);

// Ressources d’un chapitre
router.get('/chapitre/:id_chap', Ressource.getByChapitre);

// Récupère une ressource par son ID
router.get('/:id', Ressource.getByIdRessource);

// Ajoute une ressource (upload fichier inclus)
router.post('/', authenticateToken, requireRole(['formateur','admin']), single, Ressource.createRessource);

// Met à jour une ressource
router.put('/:id', authenticateToken, requireRole(['formateur','admin']), single, Ressource.updateRessource);

// Supprime une ressource
router.delete('/:id', authenticateToken, requireRole(['formateur','admin']), Ressource.deleteRessource);

module.exports = router;
