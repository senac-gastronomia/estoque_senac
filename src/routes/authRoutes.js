
import { Router } from "express";

import AuthController from "../controllers/authController.js";
import AuthMiddleware from "../middlewares/authMiddleware.js";
import ApoioMiddleware from "../middlewares/apoioMiddleware.js";

const router = Router();

// Cadastro de usuário
router.post(
    "/cadastrar",
    (req, res) => AuthController.cadastrar(req, res)
);

// Login
router.post(
    "/login",
    (req, res) => AuthController.login(req, res)
);

// Cadastro de usuário por perfil Apoio
router.post(
    "/cadastrar/usuario",
    AuthMiddleware.validarToken,
    ApoioMiddleware.validarPerfil
    // UsuarioController.cadastrar
);

export default router;
