// src/services/turmaService.js
import TurmaModel from "../models/turmaModel.js";
import Turma_Docente from "../models/turma_docenteModel.js";

class TurmaService {
    static async cadastrar(id_usuario, dados) {
        const {
            cod_oferta,
            dataInicio,
            dataPrevisaoConclusao,
            periodo,
            fk_curso,
            fk_docente
        } = dados;
        const periodoLimpo = periodo?.trim();

        if (!cod_oferta || !dataInicio || !dataPrevisaoConclusao || !periodoLimpo || !fk_curso) {
            throw new Error("Todos os campos são obrigatórios!");
        }

        if (dataPrevisaoConclusao < dataInicio) {
            throw new Error("A data de previsão de conclusão não pode ser anterior à data de início!");
        }

        const turma = await TurmaModel.criar(id_usuario, {
            cod_oferta,
            dataInicio,
            dataPrevisaoConclusao,
            periodo: periodoLimpo,
            fk_curso
        });

        if (fk_docente && turma?.id_turma) {
            await Turma_Docente.vincular(turma.id_turma, fk_docente);
        }

        return turma;
    }

    static async listar() {
        return await TurmaModel.listarTodas();
    }

    static async remover(id_turma) {
        await Turma_Docente.removerPorTurma(id_turma);
        return await TurmaModel.remover(id_turma);
    }
}

export default TurmaService;