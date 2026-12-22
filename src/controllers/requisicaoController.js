import RequisicaoService from "../services/requisicaoService.js";

class RequisicaoController {

    static async listarInsumos(req, res) {
        try {
            const insumos = await RequisicaoService.listarInsumos();
            return res.status(200).json({ insumos });
        } catch (error) {
            return res.status(500).json({
                mensagem: `Erro ao listar insumos: ${error.message}`
            });
        }
    }

    static async cadastrar(req, res) {
        try {
            const requisicao = await RequisicaoService.cadastrar(
                req.usuario.id,
                req.body
            );

            return res.status(201).json({
                mensagem: "Requisição cadastrada com sucesso",
                requisicao
            });
        } catch (error) {
            return res.status(400).json({
                mensagem: `Falha ao cadastrar requisição: ${error.message}`
            });
        }
    }

    static async listarMinhas(req, res) {
        try {
            const requisicoes = await RequisicaoService.listarMinhas(req.usuario.id);
            return res.status(200).json({ requisicoes });
        } catch (error) {
            return res.status(error.statusCode || 500).json({
                mensagem: `Erro ao listar suas requisições: ${error.message}`
            });
        }
    }

    static async listarTodas(req, res) {
        try {
            const status = req.query.status || null;
            const requisicoes = await RequisicaoService.listarTodas(status);
            return res.status(200).json({ requisicoes });
        } catch (error) {
            return res.status(error.statusCode || 400).json({
                mensagem: `Erro ao listar requisições: ${error.message}`
            });
        }
    }

    static async atualizarStatus(req, res) {
        try {
            const requisicao = await RequisicaoService.atualizarStatus(
                req.params.id,
                req.body?.status
            );

            return res.status(200).json({
                mensagem: "Status da requisição atualizado com sucesso.",
                requisicao
            });
        } catch (error) {
            return res.status(error.statusCode || 400).json({
                mensagem: `Erro ao atualizar status da requisição: ${error.message}`
            });
        }
    }

}

export default RequisicaoController;