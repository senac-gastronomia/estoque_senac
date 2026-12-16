import { Router } from "express";
import CursoController from "../controllers/cursoController.js";
import { verificarApoio } from "../middlewares/verificarApoio.js";

const router = Router();

router.post("/cadastrar/curso", verificarApoio, CursoController.cadastrar);
router.put("/cursos/:id", verificarApoio, CursoController.editar);
router.get("/cursos", verificarApoio, CursoController.listar);
router.delete("/cursos/:id", verificarApoio, CursoController.remover);

export default router;