import AgendaModel from "../models/agendaModel.js";

const MAPA_DIAS = {
    "0": "Domingo",
    "1": "Segunda",
    "2": "Terça",
    "3": "Quarta",
    "4": "Quinta",
    "5": "Sexta",
    "6": "Sábado"
};

class AgendaService {
    static async obterAgenda() {
        const turmas = await AgendaModel.listarTurmasAgendadas();
        const hoje = new Date().toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" });

        return turmas.map((t) => {
            const diasSemana = (t.turma_agenda || [])
                .map((ta) => MAPA_DIAS[ta.agenda?.num_agenda])
                .filter(Boolean);

            let situacao = "Em andamento";
            if (t.datainicio && t.datainicio > hoje) {
                situacao = "Agendada";
            } else if (t.dataprevisaoconclusao && t.dataprevisaoconclusao < hoje) {
                situacao = "Concluída";
            }

            const registrosDocentes = (t.turma_docente || [])
                .map((td) => td.usuario?.num_registro ? `Reg. ${td.usuario.num_registro}` : null)
                .filter(Boolean);

            return {
                id_turma: t.id_turma,
                cod_oferta: t.cod_oferta,
                curso: t.curso?.titulo || "Sem curso",
                carga_horaria: t.curso?.cargahoraria || null,
                modalidade: t.curso?.modalidade || "—",
                formato: t.curso?.formato || "—",
                data_inicio: t.datainicio,
                data_conclusao: t.dataprevisaoconclusao,
                periodo: t.periodo,
                dias_semana: diasSemana,
                docentes: registrosDocentes.length > 0 ? registrosDocentes.join(", ") : "Não atribuído",
                situacao
            };
        });
    }
}

export default AgendaService;