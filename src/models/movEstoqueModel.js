import { connAdmin } from "../config/database.js";

class MovEstoqueModel {
    static async registrar(id_usuario, dados) {
        const { data, error } = await connAdmin
            .from("mov_estoque")
            .insert({
                tipo_mov: dados.tipo_mov,
                quantidade: dados.quantidade,
                data_hora: dados.data_hora || new Date().toISOString(),
                motivo: dados.motivo,
                obs: dados.obs || null,
                fk_insumo: dados.fk_insumo,
                id_usuario: id_usuario
            })
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    static async listarRecentes(limite = 10) {
        const { data, error } = await connAdmin
            .from("mov_estoque")
            .select(`
                id_mov_estoque,
                tipo_mov,
                quantidade,
                data_hora,
                motivo,
                obs,
                id_usuario,
                insumo:fk_insumo (
                    id_insumo,
                    nome,
                    unidade_medida
                )
            `)
            .order("data_hora", { ascending: false })
            .limit(limite);

        if (error) throw error;
        return data || [];
    }

    static async listarPorPeriodo(dataInicioISO) {
        let query = connAdmin
            .from("mov_estoque")
            .select(`
                id_mov_estoque,
                tipo_mov,
                quantidade,
                data_hora,
                motivo,
                fk_insumo,
                insumo:fk_insumo (
                    id_insumo,
                    nome,
                    unidade_medida
                )
            `)
            .order("data_hora", { ascending: true });

        if (dataInicioISO) {
            query = query.gte("data_hora", dataInicioISO);
        }

        const { data, error } = await query;
        if (error) throw error;
        return data || [];
    }
}

export default MovEstoqueModel;