import { connAdmin } from "../config/database.js";

class InventarioModel {
    static async criar(dadosInventario) {
        const { data, error } = await connAdmin
            .from("inventario")
            .insert(dadosInventario)
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    static async inserirItens(itens) {
        if (!Array.isArray(itens) || itens.length === 0) return [];

        const { data, error } = await connAdmin
            .from("inventario_item")
            .insert(itens)
            .select();

        if (error) throw error;
        return data || [];
    }

    static async listarTodos() {
        const { data, error } = await connAdmin
            .from("inventario")
            .select(`
                id_inventario,
                data_inicio,
                data_fim,
                local,
                situacao,
                id_usuario,
                usuario:id_usuario (
                    nome,
                    email
                ),
                itens:inventario_item (
                    id_inventario_item,
                    fk_insumo,
                    contagem_fisica,
                    obs,
                    insumo:fk_insumo (
                        quantidade_disponivel
                    )
                )
            `)
            .order("data_fim", { ascending: false });

        if (error) throw error;
        return data || [];
    }
}

export default InventarioModel;