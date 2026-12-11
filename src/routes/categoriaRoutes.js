import { Router } from "express";
import CategoriaController from "../controllers/categoriaController.js";
import AuthMiddleware from "../middlewares/authMiddleware.js";
import AuxiliarMiddleware from "../middlewares/auxiliarMiddleware.js";

const router = Router();

router.post(
    "/cadastrar/categoria",
    AuthMiddleware.validarToken,
    AuxiliarMiddleware.validarPerfil,
    CategoriaController.cadastrar
);

export default router;