import { Router } from "express";
import TurmaController from "../controllers/turmaController.js";
import { verificarApoio } from "../middlewares/verificarApoio.js";

const router = Router();

router.post("/cadastrar/turma", verificarApoio, TurmaController.cadastrar);
router.get("/turmas", verificarApoio, TurmaController.listar);
router.delete("/turmas/:id", verificarApoio, TurmaController.remover);

export default router;