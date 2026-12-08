import RequisicaoService from "../services/requisicaoService.js";

class RequisicaoController {

    static async cadastrar(req, res) {
        try {
            const requisicao = await RequisicaoService.cadastrar(
                req.usuario.id,
                req.body
            );

            return res.status(201).json({
                mensagem: `Requisição cadastrada com sucesso`,
                requisicao: requisicao
            });
        }
        catch (error) {
            return res.status(400).json({
                mensagem: `Falha ao cadastrar requisição: ${error.message}`
            });
        }
    }

}

export default RequisicaoController;
