import express from "express";
import AuthMiddleware from "../middlewares/authMiddleware.js";
import AuxiliarMiddleware from "../middlewares/auxiliarMiddleware.js";
import LocalArmazenamentoController from "../controllers/localArmazenamentoController.js";

const router = express.Router();

router.get(
    "/locais",
    AuthMiddleware.validarToken,
    LocalArmazenamentoController.listar
);

router.post(
    "/cadastrar/local",
    AuthMiddleware.validarToken,
    AuxiliarMiddleware.validarPerfil,
    LocalArmazenamentoController.cadastrar
);

export default router;