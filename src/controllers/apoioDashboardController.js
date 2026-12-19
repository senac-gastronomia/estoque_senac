import ApoioDashboardService from "../services/apoioDashboardService.js";

class ApoioDashboardController {
    static async obterResumo(req, res) {
        try {
            const dados = await ApoioDashboardService.obterResumo();
            return res.status(200).json(dados);
        } catch (error) {
            return res.status(500).json({
                mensagem: `Erro ao carregar resumo do painel de apoio: ${error.message}`
            });
        }
    }
}

export default ApoioDashboardController;