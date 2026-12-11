import LocalArmazenamentoService from "../services/localArmazenamentoService.js";

class LocalArmazenamentoController {
    static async cadastrar(req, res) {
        try {
            const resultado = await LocalArmazenamentoService.cadastrar(
                req.usuario.id,
                req.body
            );

            return res.status(201).json({
                mensagem: "Local de armazenamento cadastrado com sucesso",
                local: resultado
            });
        } catch (error) {
            return res.status(400).json({
                mensagem: `Falha ao cadastrar Local de Armazenamento: ${error.message}`
            });
        }
    }

    static async listar(req, res) {
        try {
            const locais = await LocalArmazenamentoService.listar();
            return res.status(200).json(locais);
        } catch (error) {
            return res.status(500).json({
                mensagem: `Falha ao listar Locais de Armazenamento: ${error.message}`
            });
        }
    }
}

export default LocalArmazenamentoController;