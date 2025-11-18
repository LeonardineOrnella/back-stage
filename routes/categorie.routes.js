const express = require ('express');
const router = express.Router();
const Categorie = require ('../controllers/categ.controller');
const authenticateToken = require('../middlewares/auth.middleware')
const requireRole = require('../middlewares/role.middleware')

router.get('/', Categorie.getAllCategorie);
router.get('/:id', Categorie.getByIdCategorie);
router.post('/', authenticateToken, requireRole(['admin']), Categorie.createCategorie);
router.put('/:id', authenticateToken, requireRole(['admin']), Categorie.updateCategorie);
router.delete('/:id', authenticateToken, requireRole(['admin']), Categorie.deleteCategorie);


module.exports = router;