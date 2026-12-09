import { Router } from "express";
import AuthController from "../controllers/authController.js";
import AuthMiddleware from "../middlewares/authMiddleware.js";

const router = Router();

router.get("/microsoft", (req, res) => AuthController.loginMicrosoft(req, res));

router.get("/callback", (req, res) => AuthController.handleCallback(req, res));

router.post("/microsoft/validar", (req, res) => AuthController.validarTokenMicrosoft(req, res));

router.get("/perfil", AuthMiddleware.validarToken, (req, res) => AuthController.perfil(req, res));

export default router;