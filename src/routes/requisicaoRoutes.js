import { Router } from "express";

import RequisicaoController from "../controllers/requisicaoController.js";
import AuthMiddleware from "../middlewares/authMiddleware.js";
import DocenteMiddleware from "../middlewares/docenteMiddleware.js";

const router = Router();

router.post(
    "/cadastrar/requisicao",
    AuthMiddleware.validarToken,
    DocenteMiddleware.validarPerfil,
    RequisicaoController.cadastrar
);

export default router;