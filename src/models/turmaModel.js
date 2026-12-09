import { connAdmin } from "../config/database.js";

class TurmaModel {
    static async criar(id_usuario, dados) {
        const { data, error } = await connAdmin
            .from("turma")
            .insert({
                id_usuario: id_usuario,
                cod_oferta: dados.cod_oferta,
                datainicio: dados.dataInicio,
                dataprevisaoconclusao: dados.dataPrevisaoConclusao,
                periodo: dados.periodo,
                fk_curso: dados.fk_curso,
                ativo: true
            })
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    static async vincularAgenda(id_turma, diasSemana = []) {
        if (!Array.isArray(diasSemana) || diasSemana.length === 0) return;

        const diasUnicos = [...new Set(diasSemana.map(String))];

        const { data: agendas, error: erroBusca } = await connAdmin
            .from("agenda")
            .select("id_agenda, num_agenda")
            .in("num_agenda", diasUnicos);

        if (erroBusca) throw erroBusca;
        if (!agendas || agendas.length === 0) return;

        const registros = agendas.map((ag) => ({
            fk_turma: id_turma,
            fk_agenda: ag.id_agenda
        }));

        const { error: erroInsert } = await connAdmin
            .from("turma_agenda")
            .insert(registros);

        if (erroInsert) throw erroInsert;
    }

    static async removerAgendaPorTurma(id_turma) {
        const { error } = await connAdmin
            .from("turma_agenda")
            .delete()
            .eq("fk_turma", id_turma);

        if (error) throw error;
    }

    static async listarTodas() {
        const { data, error } = await connAdmin
            .from("turma")
            .select(`
                *,
                curso(id_curso, titulo),
                turma_agenda(agenda(num_agenda))
            `)
            .eq("ativo", true)
            .order("id_turma", { ascending: false });

        if (error) throw error;
        return data;
    }

    static async remover(id_turma) {
        const { error } = await connAdmin
            .from("turma")
            .delete()
            .eq("id_turma", id_turma);

        if (error) throw error;
    }
}

export default TurmaModel;