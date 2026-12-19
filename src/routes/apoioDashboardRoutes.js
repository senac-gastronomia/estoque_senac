import { Router } from "express";
import { verificarApoio } from "../middlewares/verificarApoio.js";
import ApoioDashboardController from "../controllers/apoioDashboardController.js";

const router = Router();

router.get("/apoio/resumo", verificarApoio, ApoioDashboardController.obterResumo);

export default router;