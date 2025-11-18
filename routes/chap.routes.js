const express = require ('express');
const router = express.Router();
const Chapitre = require ('../controllers/chap.controller');
const authenticateToken = require('../middlewares/auth.middleware')
const requireRole = require('../middlewares/role.middleware')

router.get('/', Chapitre.getAllChapitre);
router.get('/categorie/:id_categ', Chapitre.getByCategorie);
router.get('/formation/:id_form', Chapitre.getByFormation);
router.get('/:id', Chapitre.getByIdChapitre);
router.post('/', authenticateToken, requireRole(['formateur','admin']), Chapitre.createChapitre);
router.put('/:id', authenticateToken, requireRole(['formateur','admin']), Chapitre.updateChapitre);
router.delete('/:id', authenticateToken, requireRole(['formateur','admin']), Chapitre.deleteChapitre);


module.exports = router;