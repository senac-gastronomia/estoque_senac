import UsuarioAutorizadoService from "../services/usuarioAutorizadoService.js";

class UsuarioAutorizadoController {
    static async listar(req, res) {
        try {
            const lista = await UsuarioAutorizadoService.listar();
            return res.status(200).json(lista);
        } catch (erro) {
            return res.status(400).json({ erro: erro.message });
        }
    }

    static async cadastrar(req, res) {
        try {
            const { email, perfil, num_registro } = req.body;
            const registro = await UsuarioAutorizadoService.cadastrar({ email, perfil, num_registro });
            return res.status(201).json(registro);
        } catch (erro) {
            return res.status(400).json({ erro: erro.message });
        }
    }

    static async atualizar(req, res) {
        try {
            const { emailOriginal } = req.params;
            const { email, perfil, num_registro } = req.body;
            const registro = await UsuarioAutorizadoService.atualizar(emailOriginal, { email, perfil, num_registro });
            return res.status(200).json(registro);
        } catch (erro) {
            return res.status(400).json({ erro: erro.message });
        }
    }

    static async remover(req, res) {
        try {
            const { email } = req.params;
            await UsuarioAutorizadoService.remover(email);
            return res.status(200).json({ mensagem: "Acesso removido com sucesso." });
        } catch (erro) {
            return res.status(400).json({ erro: erro.message });
        }
    }
}

export default UsuarioAutorizadoController;