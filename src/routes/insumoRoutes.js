import { Router } from "express";
import InsumoController from "../controllers/insumoController.js";
import AuthMiddleware from "../middlewares/authMiddleware.js";
import AuxiliarMiddleware from "../middlewares/auxiliarMiddleware.js";

const router = Router();

router.get(
    "/insumos",
    AuthMiddleware.validarToken,
    InsumoController.listar
);

router.get(
    "/insumos/:id/itens",
    AuthMiddleware.validarToken,
    InsumoController.listarItens
);

router.post(
    "/cadastrar/insumo",
    AuthMiddleware.validarToken,
    AuxiliarMiddleware.validarPerfil,
    InsumoController.cadastrar
);

router.post(
    "/insumos/:id/entrada",
    AuthMiddleware.validarToken,
    AuxiliarMiddleware.validarPerfil,
    InsumoController.registrarEntrada
);

router.post(
    "/insumos/:id/saida",
    AuthMiddleware.validarToken,
    AuxiliarMiddleware.validarPerfil,
    InsumoController.registrarSaida
);

router.put(
    "/insumos/:id",
    AuthMiddleware.validarToken,
    AuxiliarMiddleware.validarPerfil,
    InsumoController.editar
);

export default router;