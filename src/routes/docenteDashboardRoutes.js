import { Router } from "express";
import AuthMiddleware from "../middlewares/authMiddleware.js";
import DocenteMiddleware from "../middlewares/docenteMiddleware.js";
import DocenteDashboardController from "../controllers/docenteDashboardController.js";

const router = Router();

router.get(
    "/docente/resumo",
    AuthMiddleware.validarToken,
    DocenteMiddleware.validarPerfil,
    DocenteDashboardController.obterResumo
);

export default router;