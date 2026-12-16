import TurmaService from "../services/turmaService.js";
import Turma_Docente from "../models/turma_docenteModel.js";
import { connAdmin } from "../config/database.js";

class TurmaController {
    static async cadastrar(req, res) {
        try {
            const requisicao = await TurmaService.cadastrar(req.usuarioApoio.id, req.body);
            return res.status(201).json({
                mensagem: "Turma cadastrada com sucesso",
                turma: requisicao
            });
        } catch (erro) {
            return res.status(400).json({
                erro: `Falha ao cadastrar turma: ${erro.message}`
            });
        }
    }

    static async listar(req, res) {
        try {
            const [turmas, vinculos, { data: usuariosDocentes }, { data: autorizadosDocentes }] =
                await Promise.all([
                    TurmaService.listar(),
                    Turma_Docente.listarVinculos(),
                    connAdmin
                        .from("usuario")
                        .select("id_usuario, num_registro")
                        .eq("perfil_usuario", "Docente")
                        .eq("ativo", true),
                    connAdmin
                        .from("usuarios_autorizados")
                        .select("email, num_registro")
                        .eq("perfil", "Docente")
                ]);

            const mapaEmail = new Map((autorizadosDocentes || []).map((a) => [a.num_registro, a.email]));
            const docentes = (usuariosDocentes || []).map((u) => {
                const email = mapaEmail.get(u.num_registro);
                return {
                    id_usuario: u.id_usuario,
                    num_registro: u.num_registro,
                    rotulo: email ? `${email} (Reg. ${u.num_registro})` : `Docente Reg. ${u.num_registro}`
                };
            });

            const mapaDocente = new Map(docentes.map((d) => [d.id_usuario, d]));
            const mapaVinculo = new Map((vinculos || []).map((v) => [v.fk_turma, v.fk_docente]));

            const turmasFormatadas = (turmas || []).map((t) => {
                const fkDocente = mapaVinculo.get(t.id_turma) || null;
                const doc = fkDocente ? mapaDocente.get(fkDocente) : null;
                return {
                    ...t,
                    fk_docente: fkDocente,
                    docente_rotulo: doc ? doc.rotulo : "-"
                };
            });

            return res.status(200).json({ turmas: turmasFormatadas, docentes });
        } catch (erro) {
            return res.status(400).json({ erro: erro.message });
        }
    }

    static async editar(req, res) {
        try {
            const turmaAtualizada = await TurmaService.editar(req.params.id, req.body);
            return res.status(200).json({
                mensagem: "Turma atualizada com sucesso",
                turma: turmaAtualizada
            });
        } catch (erro) {
            return res.status(400).json({
                erro: `Falha ao atualizar turma: ${erro.message}`
            });
        }
    }

    static async remover(req, res) {
        try {
            await TurmaService.remover(req.params.id);
            return res.status(200).json({ mensagem: "Turma removida com sucesso" });
        } catch (erro) {
            return res.status(400).json({ erro: erro.message });
        }
    }
}

export default TurmaController;