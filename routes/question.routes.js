const express = require ('express');
const router = express.Router();
const Question = require ('../controllers/question.controller');
const authenticateToken = require('../middlewares/auth.middleware')
const requireRole = require('../middlewares/role.middleware')

router.get('/', Question.getAllQuestion);
router.get('/:id',Question.getByIdQuestion );
router.post('/', authenticateToken, requireRole(['formateur','admin']), Question.createQuestion);
router.put('/:id', authenticateToken, requireRole(['formateur','admin']), Question.updateQuestion);
router.delete('/:id', authenticateToken, requireRole(['formateur','admin']), Question.deleteQuestion);


module.exports = router;