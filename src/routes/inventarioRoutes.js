import { Router } from "express";
import InventarioController from "../controllers/inventarioController.js";
import AuthMiddleware from "../middlewares/authMiddleware.js";

const router = Router();

router.get("/inventarios", AuthMiddleware.validarToken, InventarioController.listar);
router.post("/inventarios", AuthMiddleware.validarToken, InventarioController.concluir);

export default router;