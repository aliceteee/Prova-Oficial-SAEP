const express = require("express");
const router = express.Router();
const controller = require("../controllers/agendamentos.controller");
const validate = require("../middlewares/validate");

router.post("/cadastrar", validate, controller.cadastrar);
router.get("/listar", validate, controller.listar);
router.get("/buscar/:id", validate, controller.buscar);
router.put("/atualizar/:id", validate, controller.atualizar);
router.delete("/excluir/:id", validate, controller.excluir);

module.exports = router;