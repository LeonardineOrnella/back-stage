const express = require("express")
const router = express.Router()
const QcmCtrl = require("../controllers/qcm.controller")
const authenticateToken = require('../middlewares/authenticateToken')
const requireRole = require('../middlewares/role.middleware')

router.get("/", QcmCtrl.getAllQcm)
router.get("/deep", QcmCtrl.getAllQcmDeep)
router.get("/:id", QcmCtrl.getByIdQcm)
router.post("/", authenticateToken, requireRole(['formateur','admin']), QcmCtrl.createQcm)
router.post("/deep", authenticateToken, requireRole(['formateur','admin']), QcmCtrl.createQcmDeep)
router.put("/:id", authenticateToken, requireRole(['formateur','admin']), QcmCtrl.updateQcm)
router.delete("/:id", authenticateToken, requireRole(['formateur','admin']), QcmCtrl.deleteQcm)

// Routes spécifiques QCM ↔ Questions
router.post("/:id_qcm/questions/:id_quest", authenticateToken, requireRole(['formateur','admin']), QcmCtrl.addQuestionToQcm)
router.get("/:id_qcm/questions", QcmCtrl.getQuestionsByQcm)

module.exports = router
