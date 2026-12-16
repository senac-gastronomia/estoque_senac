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
            fk_docente,
            diasSemana
        } = dados;
        const periodoLimpo = periodo?.trim();

        if (!cod_oferta || !dataInicio || !dataPrevisaoConclusao || !periodoLimpo || !fk_curso) {
            throw new Error("Todos os campos são obrigatórios!");
        }

        if (dataPrevisaoConclusao < dataInicio) {
            throw new Error("A data de previsão de conclusão não pode ser anterior à data de início!");
        }

        if (!Array.isArray(diasSemana) || diasSemana.length === 0) {
            throw new Error("Selecione pelo menos um dia da semana para a turma!");
        }

        const turma = await TurmaModel.criar(id_usuario, {
            cod_oferta,
            dataInicio,
            dataPrevisaoConclusao,
            periodo: periodoLimpo,
            fk_curso
        });

        if (turma?.id_turma) {
            await TurmaModel.vincularAgenda(turma.id_turma, diasSemana);

            if (fk_docente) {
                await Turma_Docente.vincular(turma.id_turma, fk_docente);
            }
        }

        return turma;
    }

    static async listar() {
        const turmas = await TurmaModel.listarTodas();
        return (turmas || []).map((t) => ({
            ...t,
            dias_semana: (t.turma_agenda || [])
                .map((ta) => ta.agenda?.num_agenda)
                .filter(Boolean)
        }));
    }

    static async editar(id_turma, dados) {
        const {
            cod_oferta,
            dataInicio,
            dataPrevisaoConclusao,
            periodo,
            fk_curso,
            fk_docente,
            diasSemana
        } = dados;
        const periodoLimpo = periodo?.trim();

        if (!cod_oferta || !dataInicio || !dataPrevisaoConclusao || !periodoLimpo || !fk_curso) {
            throw new Error("Todos os campos são obrigatórios!");
        }

        if (dataPrevisaoConclusao < dataInicio) {
            throw new Error("A data de previsão de conclusão não pode ser anterior à data de início!");
        }

        if (!Array.isArray(diasSemana) || diasSemana.length === 0) {
            throw new Error("Selecione pelo menos um dia da semana para a turma!");
        }

        const turma = await TurmaModel.atualizar(id_turma, {
            cod_oferta,
            dataInicio,
            dataPrevisaoConclusao,
            periodo: periodoLimpo,
            fk_curso
        });

        await TurmaModel.removerAgendaPorTurma(id_turma);
        await TurmaModel.vincularAgenda(id_turma, diasSemana);

        await Turma_Docente.removerPorTurma(id_turma);
        if (fk_docente) {
            await Turma_Docente.vincular(id_turma, fk_docente);
        }

        return turma;
    }

    static async remover(id_turma) {
        await TurmaModel.removerAgendaPorTurma(id_turma);
        await Turma_Docente.removerPorTurma(id_turma);
        return await TurmaModel.remover(id_turma);
    }
}

export default TurmaService;