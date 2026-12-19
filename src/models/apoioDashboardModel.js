import { connAdmin } from "../config/database.js";

class ApoioDashboardModel {
    static async contarUsuariosCadastrados() {
        const { count, error } = await connAdmin
            .from("usuario")
            .select("id_usuario", { count: "exact", head: true })
            .eq("ativo", true);

        if (error) throw error;
        return count ?? 0;
    }

    static async contarRequisicoesPendentesTotal() {
        const { count, error } = await connAdmin
            .from("requisicao")
            .select("id_requisicao", { count: "exact", head: true })
            .eq("status", "Pendente");

        if (error) throw error;
        return count ?? 0;
    }

    static async contarRequisicoesDoMes(inicioMesISO, inicioProximoMesISO, status = null) {
        let query = connAdmin
            .from("requisicao")
            .select("id_requisicao", { count: "exact", head: true })
            .gte("data_solicitacao", inicioMesISO)
            .lt("data_solicitacao", inicioProximoMesISO);

        if (status) {
            query = query.eq("status", status);
        }

        const { count, error } = await query;
        if (error) throw error;
        return count ?? 0;
    }
}

export default ApoioDashboardModel;