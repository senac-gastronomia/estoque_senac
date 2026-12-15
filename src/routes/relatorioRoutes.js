import { Router } from "express";
import RelatorioController from "../controllers/relatorioController.js";
import AuthMiddleware from "../middlewares/authMiddleware.js";
import AuxiliarMiddleware from "../middlewares/auxiliarMiddleware.js";

const router = Router();

router.get(
    "/relatorios/entrada-saida",
    AuthMiddleware.validarToken,
    RelatorioController.graficoEntradaSaida
);

router.get(
    "/relatorios/movimentacoes-recentes",
    AuthMiddleware.validarToken,
    RelatorioController.movimentacoesRecentes
);

router.get(
    "/relatorios/distribuicao",
    AuthMiddleware.validarToken,
    RelatorioController.distribuicao
);

router.get(
    "/relatorios/produtos-mais-utilizados",
    AuthMiddleware.validarToken,
    AuxiliarMiddleware.validarPerfil,
    RelatorioController.produtosMaisUtilizados
);

router.get(
    "/relatorios/resumo-dashboard",
    AuthMiddleware.validarToken,
    RelatorioController.resumoDashboard
);

export default router;