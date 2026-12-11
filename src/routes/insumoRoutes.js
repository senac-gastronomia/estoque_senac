import { Router } from "express";
import InsumoController from "../controllers/insumoController.js";
import AuthMiddleware from "../middlewares/authMiddleware.js";
import AuxiliarMiddleware from "../middlewares/auxiliarMiddleware.js";

const router = Router();

router.post(
    "/cadastrar/insumo",
    AuthMiddleware.validarToken,
    AuxiliarMiddleware.validarPerfil,
    InsumoController.cadastrar
);

export default router;