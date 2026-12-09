import { Router } from "express";
import AuthMiddleware from "../middlewares/authMiddleware.js";
import AgendaController from "../controllers/agendaController.js";

const router = Router();

router.get("/agenda", AuthMiddleware.validarToken, AgendaController.listar);

export default router;