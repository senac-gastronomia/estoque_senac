import { connAdmin } from "../config/database.js";

class ItemModel {
    static async criar(id_usuario, dados) {
        const { data, error } = await connAdmin
            .from("item")
            .insert({
                marca: dados.marca,
                data_validade: dados.data_validade || null,
                lacrado: dados.lacrado ?? true,
                quant_medida: dados.quant_medida,
                fk_local: dados.fk_local,
                id_usuario: id_usuario
            })
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    static async vincularInsumo(fk_insumo, fk_item) {
        const { data, error } = await connAdmin
            .from("insumo_item")
            .insert({
                fk_insumo: fk_insumo,
                fk_item: fk_item
            })
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    static async buscarPorId(id_item) {
        const { data, error } = await connAdmin
            .from("item")
            .select("*")
            .eq("id_item", id_item)
            .maybeSingle();

        if (error) throw error;
        return data;
    }

    static async atualizar(id_item, dados) {
        const { data, error } = await connAdmin
            .from("item")
            .update(dados)
            .eq("id_item", id_item)
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    static async listarPorInsumo(id_insumo) {
        const { data, error } = await connAdmin
            .from("insumo_item")
            .select(`
                fk_insumo,
                item:fk_item (
                    id_item,
                    marca,
                    data_validade,
                    lacrado,
                    quant_medida,
                    fk_local,
                    local_armazenamento:fk_local (
                        id_local,
                        nome,
                        tipo
                    )
                )
            `)
            .eq("fk_insumo", id_insumo);

        if (error) throw error;
        return data.map((registro) => registro.item);
    }
}

export default ItemModel;