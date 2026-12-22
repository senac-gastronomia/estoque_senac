import DocenteDashboardService from "../services/docenteDashboardService.js";

class DocenteDashboardController {
    static async obterResumo(req, res) {
        try {
            const idUsuario = req.usuario?.id;

            if (!idUsuario) {
                return res.status(401).json({
                    erro: "Não foi possível identificar o usuário autenticado."
                });
            }

            const dados = await DocenteDashboardService.obterResumo(idUsuario);
            return res.status(200).json(dados);
        } catch (error) {
            return res.status(500).json({
                erro: `Erro ao carregar resumo do painel do docente: ${error.message}`
            });
        }
    }
}

export default DocenteDashboardController;