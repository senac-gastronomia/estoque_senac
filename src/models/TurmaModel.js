import { connAdmin } from "../config/database.js";

class TurmaModel {
    static async criar(id_usuario, dados) {
        const { data, error } = await connAdmin.from("turma").insert({
            id_usuario: id_usuario,
            cod_oferta: dados.cod_oferta,
            datainicio: dados.dataInicio || dados.datainicio,
            dataprevisaoconclusao: dados.dataPrevisaoConclusao || dados.dataprevisaoconclusao || null,
            periodo: dados.periodo,
            fk_curso: dados.fk_curso,
            ativo: true
        }).select().single();

        if (error) throw error;
        return data;
    }

    static async atualizar(id_turma, dados) {
        const { data, error } = await connAdmin.from("turma").update({
            cod_oferta: dados.cod_oferta,
            datainicio: dados.dataInicio || dados.datainicio,
            dataprevisaoconclusao: dados.dataPrevisaoConclusao || dados.dataprevisaoconclusao || null,
            periodo: dados.periodo,
            fk_curso: dados.fk_curso
        })
        .eq("id_turma", id_turma)
        .select()
        .single();

        if (error) throw error;
        return data;
    }

    static async buscarPorCodOferta(cod_oferta) {
        const { data, error } = await connAdmin.from("turma")
            .select("*")
            .eq("cod_oferta", cod_oferta)
            .maybeSingle();

        if (error) throw error;
        return data;
    }

    static async listarTodas() {
        const { data, error } = await connAdmin.from("turma")
            .select("*, curso(titulo, modalidade, formato), turma_agenda(agenda(num_agenda))")
            .eq("ativo", true)
            .order("id_turma", { ascending: false });

        if (error) throw error;
        return data;
    }

    static async vincularAgenda(id_turma, diasSemana) {
        const { data: agendas, error: erroAgenda } = await connAdmin
            .from("agenda")
            .select("id_agenda, num_agenda")
            .in("num_agenda", diasSemana.map(String));

        if (erroAgenda) throw erroAgenda;
        if (!agendas || agendas.length === 0) return [];

        const registros = agendas.map((a) => ({
            fk_turma: id_turma,
            fk_agenda: a.id_agenda
        }));

        const { data, error } = await connAdmin
            .from("turma_agenda")
            .insert(registros)
            .select();

        if (error) throw error;
        return data;
    }

    static async removerAgendaPorTurma(id_turma) {
        const { error } = await connAdmin
            .from("turma_agenda")
            .delete()
            .eq("fk_turma", id_turma);

        if (error) throw error;
    }

    static async remover(id_turma) {
        const { error } = await connAdmin.from("turma")
            .delete()
            .eq("id_turma", id_turma);

        if (error) throw error;
        return true;
    }
}

export default TurmaModel;