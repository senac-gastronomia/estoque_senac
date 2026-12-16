import { Router } from "express";
import TurmaController from "../controllers/turmaController.js";
import AuthMiddleware from "../middlewares/authMiddleware.js";
import { verificarApoio } from "../middlewares/verificarApoio.js";

const router = Router();

router.post("/cadastrar/turma", verificarApoio, TurmaController.cadastrar);
router.put("/turmas/:id", verificarApoio, TurmaController.editar);
router.get("/turmas", AuthMiddleware.validarToken, TurmaController.listar);
router.delete("/turmas/:id", verificarApoio, TurmaController.remover);

export default router;