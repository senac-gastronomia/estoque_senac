import { Router } from "express";
import LocalArmazenamentoController from "../controllers/localArmazenamentoController.js";
import AuthMiddleware from "../middlewares/authMiddleware.js";
import AuxiliarMiddleware from "../middlewares/auxiliarMiddleware.js";

const router = Router();

router.post(
    "/cadastrar/local",
    AuthMiddleware.validarToken,
    AuxiliarMiddleware.validarPerfil,
    LocalArmazenamentoController.cadastrar
);

router.get(
    "/locais",
    AuthMiddleware.validarToken,
    LocalArmazenamentoController.listar
);

export default router;