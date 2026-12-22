import { connAdmin } from "../config/database.js";

class DocenteDashboardModel {
    static async contarInsumosDisponiveis() {
        const { count, error } = await connAdmin
            .from("insumo")
            .select("id_insumo", { count: "exact", head: true })
            .gt("quantidade_disponivel", 0);

        if (error) throw error;
        return count ?? 0;
    }

    static async contarInsumosIndisponiveis() {
        const { count, error } = await connAdmin
            .from("insumo")
            .select("id_insumo", { count: "exact", head: true })
            .lte("quantidade_disponivel", 0);

        if (error) throw error;
        return count ?? 0;
    }

    static async contarRequisicoesPorStatus(idUsuario, status) {
        const { count, error } = await connAdmin
            .from("requisicao")
            .select("id_requisicao", { count: "exact", head: true })
            .eq("id_usuario", idUsuario)
            .eq("status", status);

        if (error) throw error;
        return count ?? 0;
    }

    static async contarRequisicoesDoMes(idUsuario, inicioMesISO, inicioProximoMesISO, status = null) {
        let query = connAdmin
            .from("requisicao")
            .select("id_requisicao", { count: "exact", head: true })
            .eq("id_usuario", idUsuario)
            .gte("data_solicitacao", inicioMesISO)
            .lt("data_solicitacao", inicioProximoMesISO);

        if (status) {
            query = query.eq("status", status);
        }

        const { count, error } = await query;
        if (error) throw error;
        return count ?? 0;
    }

    static async listarSolicitacoesRecentes(idUsuario, limite = 5) {
        const { data, error } = await connAdmin
            .from("requisicao")
            .select("id_requisicao, data_solicitacao, data_prevista_uso, status, prioridade, obs")
            .eq("id_usuario", idUsuario)
            .order("data_solicitacao", { ascending: false })
            .limit(limite);

        if (error) throw error;
        return data ?? [];
    }
}

export default DocenteDashboardModel;