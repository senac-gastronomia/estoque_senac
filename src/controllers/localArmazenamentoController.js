import LocalArmazenamentoService from "../services/localArmazenamentoService.js";

class LocalArmazenamentoController {
    static async cadastrar(req, res) {
        try {
            const local = await LocalArmazenamentoService.cadastrar(req.usuario.id, req.body);
            return res.status(201).json({
                mensagem: "Local de armazenamento cadastrado com sucesso",
                local
            });
        } catch (erro) {
            const status = erro.message.includes("obrigatórios") ? 400 : 500;
            return res.status(status).json({ erro: erro.message });
        }
    }

    static async listar(req, res) {
        try {
            const locais = await LocalArmazenamentoService.listarAtivos();
            return res.status(200).json(locais);
        } catch (erro) {
            return res.status(500).json({ erro: erro.message });
        }
    }
}

export default LocalArmazenamentoController;