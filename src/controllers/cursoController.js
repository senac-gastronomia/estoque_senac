import CursoService from "../services/cursoService.js";

class CursoController {
    static async cadastrar(req, res) {
        try {
            const requisicao = await CursoService.cadastrar(req.usuarioApoio.id, req.body);
            return res.status(201).json({
                mensagem: "Curso cadastrado com sucesso",
                curso: requisicao
            });
        } catch (erro) {
            return res.status(400).json({
                erro: `Falha ao cadastrar curso: ${erro.message}`
            });
        }
    }

    static async listar(req, res) {
        try {
            const cursos = await CursoService.listar();
            return res.status(200).json(cursos);
        } catch (erro) {
            return res.status(400).json({ erro: erro.message });
        }
    }

    static async editar(req, res) {
        try {
            const cursoAtualizado = await CursoService.editar(req.params.id, req.body);
            return res.status(200).json({
                mensagem: "Curso atualizado com sucesso",
                curso: cursoAtualizado
            });
        } catch (erro) {
            return res.status(400).json({
                erro: `Falha ao atualizar curso: ${erro.message}`
            });
        }
    }

    static async remover(req, res) {
        try {
            await CursoService.remover(req.params.id);
            return res.status(200).json({ mensagem: "Curso removido com sucesso" });
        } catch (erro) {
            return res.status(400).json({ erro: erro.message });
        }
    }
}

export default CursoController;