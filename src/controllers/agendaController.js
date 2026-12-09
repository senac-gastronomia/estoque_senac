import AgendaService from "../services/agendaService.js";

class AgendaController {
    static async listar(req, res) {
        try {
            const agenda = await AgendaService.obterAgenda();
            return res.status(200).json({ agenda });
        } catch (error) {
            return res.status(500).json({
                mensagem: `Erro ao carregar agenda: ${error.message}`
            });
        }
    }
}

export default AgendaController;