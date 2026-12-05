import { Router } from "express";
import AuthMiddleware from "../middlewares/authMiddleware.js";
import DocenteMiddleware from "../middlewares/docenteMiddleware.js";
import RequisicaoController from "../controllers/requisicaoController.js";

const router = Router();

router.post(
  "/cadastrar",
  AuthMiddleware.validarToken,
  DocenteMiddleware.validarPerfil,
  RequisicaoController.cadastrar
);

export default router;