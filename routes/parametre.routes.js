const express = require('express');
const router = express.Router();
const Parametre = require('../controllers/parametre.controller');
const authenticateToken = require('../middlewares/auth.middleware');
const requireRole = require('../middlewares/role.middleware');

router.get('/', Parametre.getAllParametres);
router.get('/cle/:cle', Parametre.getParametreByKey);
router.get('/:id', Parametre.getParametreById);

router.post('/', authenticateToken, requireRole(['formateur','admin']), Parametre.createParametre);
router.put('/:id', authenticateToken, requireRole(['formateur','admin']), Parametre.updateParametre);
router.delete('/:id', authenticateToken, requireRole(['admin']), Parametre.deleteParametre);

module.exports = router;


