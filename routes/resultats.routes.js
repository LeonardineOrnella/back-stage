const express = require('express');
const router = express.Router();
const Resultat = require('../controllers/resultats.controller');
const authenticateToken = require('../middlewares/authenticateToken');
const requireRole = require('../middlewares/role.middleware');

router.get('/', Resultat.getAllResultat);
router.get('/:id', Resultat.getByIdResultat);
router.post('/', authenticateToken, requireRole(['apprenant','formateur','admin']), Resultat.createResultat);
router.put('/:id', authenticateToken, requireRole(['formateur','admin']), Resultat.updateResultat);
router.delete('/:id', authenticateToken, requireRole(['formateur','admin']), Resultat.deleteResultat);

// endpoint pour la note par utilisateur et QCM
router.get('/note/:id/:id_qcm', Resultat.getNoteByQcm);

module.exports = router;
