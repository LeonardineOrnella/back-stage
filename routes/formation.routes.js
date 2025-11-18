const express = require('express');
const router = express.Router();
const Formation = require('../controllers/formation.controller');
const authenticateToken = require('../middlewares/authenticateToken');
const requireRole = require('../middlewares/role.middleware');
const { formation } = require('../middlewares/upload.middleware');

router.get('/', Formation.getAllFormation);
router.get('/:id', Formation.getByIdFormation);
router.post('/', authenticateToken, requireRole(['formateur','admin']), formation, Formation.createFormation);
router.put('/:id', authenticateToken, requireRole(['formateur','admin']), Formation.updateFormation);
router.delete('/:id', authenticateToken, requireRole(['formateur','admin']), Formation.deleteFormation);

module.exports = router;


