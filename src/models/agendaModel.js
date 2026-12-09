import { connAdmin } from "../config/database.js";

class AgendaModel {
    static async listarTurmasAgendadas() {
        const { data, error } = await connAdmin
            .from("turma")
            .select(`
                id_turma,
                cod_oferta,
                datainicio,
                dataprevisaoconclusao,
                periodo,
                ativo,
                curso (
                    id_curso,
                    titulo,
                    cargahoraria,
                    modalidade,
                    formato
                ),
                turma_docente (
                    usuario (
                        id_usuario,
                        num_registro
                    )
                ),
                turma_agenda (
                    agenda (
                        id_agenda,
                        num_agenda
                    )
                )
            `)
            .eq("ativo", true)
            .order("datainicio", { ascending: true });

        if (error) throw error;
        return data || [];
    }
}

export default AgendaModel;