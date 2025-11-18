const express = require('express');
const router = express.Router();
const LiveCtrl = require('../controllers/live.controller');
const authenticateToken = require('../middlewares/auth.middleware');
const requireRole = require('../middlewares/role.middleware');

router.get('/', authenticateToken, LiveCtrl.getAll);
router.get('/formation/:id_form', authenticateToken, LiveCtrl.getByFormation);
router.get('/:id', authenticateToken, LiveCtrl.getById);
router.post('/', authenticateToken, requireRole(['formateur','admin']), LiveCtrl.create);
router.put('/:id', authenticateToken, requireRole(['formateur','admin']), LiveCtrl.update);
router.delete('/:id', authenticateToken, requireRole(['formateur','admin']), LiveCtrl.remove);

module.exports = router;


