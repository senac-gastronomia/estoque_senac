import { Router } from "express";
import UsuarioAutorizadoController from "../controllers/usuarioAutorizadoController.js";
import { verificarApoio } from "../middlewares/verificarApoio.js";

const router = Router();

router.use(verificarApoio);

router.get("/", (req, res) => UsuarioAutorizadoController.listar(req, res));
router.post("/", (req, res) => UsuarioAutorizadoController.cadastrar(req, res));
router.put("/:emailOriginal", (req, res) => UsuarioAutorizadoController.atualizar(req, res));
router.delete("/:email", (req, res) => UsuarioAutorizadoController.remover(req, res));

export default router;