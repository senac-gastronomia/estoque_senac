import { Router } from "express";

import RequisicaoController from "../controllers/requisicaoController.js";
import AuthMiddleware from "../middlewares/authMiddleware.js";
import DocenteMiddleware from "../middlewares/docenteMiddleware.js";
import { verificarApoio } from "../middlewares/verificarApoio.js";

const router = Router();

router.get(
    "/requisicoes/insumos",
    AuthMiddleware.validarToken,
    DocenteMiddleware.validarPerfil,
    RequisicaoController.listarInsumos
);

router.post(
    "/cadastrar/requisicao",
    AuthMiddleware.validarToken,
    DocenteMiddleware.validarPerfil,
    RequisicaoController.cadastrar
);

router.get(
    "/requisicoes/minhas",
    AuthMiddleware.validarToken,
    DocenteMiddleware.validarPerfil,
    RequisicaoController.listarMinhas
);

router.get(
    "/requisicoes",
    verificarApoio,
    RequisicaoController.listarTodas
);

router.patch(
    "/requisicoes/:id/status",
    verificarApoio,
    RequisicaoController.atualizarStatus
);

export default router;