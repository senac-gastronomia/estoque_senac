import RelatorioService from "../services/relatorioService.js";

class RelatorioController {
    static async graficoEntradaSaida(req, res) {
        try {
            const periodo = req.query.periodo || "month";
            const dados = await RelatorioService.obterSerieEntradaSaida(periodo);
            return res.status(200).json(dados);
        } catch (error) {
            return res.status(500).json({
                mensagem: `Falha ao gerar dados do gráfico: ${error.message}`
            });
        }
    }
    static async movimentacoesRecentes(req, res) {
        try {
            const limite = Number(req.query.limite) || 5;
            const dados = await RelatorioService.obterMovimentacoesRecentes(limite);
            return res.status(200).json(dados);
        } catch (error) {
            return res.status(500).json({
                mensagem: `Falha ao carregar movimentações recentes: ${error.message}`
            });
        }
    }
    static async distribuicao(req, res) {
        try {
            const periodo = req.query.periodo || "month";
            const dados = await RelatorioService.obterDistribuicao(periodo);
            return res.status(200).json(dados);
        } catch (error) {
            return res.status(500).json({
                mensagem: `Falha ao carregar distribuição do relatório: ${error.message}`
            });
        }
    }
    static async produtosMaisUtilizados(req, res) {
        try {
            const periodo = req.query.periodo || "month";
            const limite = Number(req.query.limite) || 5;
            const dados = await RelatorioService.obterProdutosMaisUtilizados(periodo, limite);
            return res.status(200).json(dados);
        } catch (erro) {
            console.error("Erro ao buscar produtos mais utilizados:", erro);
            return res.status(500).json({ erro: "Erro ao obter produtos mais utilizados." });
        }
    }
    static async resumoDashboard(req, res) {
        try {
            const dados = await RelatorioService.obterResumoDashboard();
            return res.status(200).json(dados);
        } catch (error) {
            return res.status(500).json({
                mensagem: `Falha ao carregar resumo do dashboard: ${error.message}`
            });
        }
    }
}

export default RelatorioController;