import { connAdmin } from "../config/database.js";

class LocalArmazenamentoModel {
    static async cadastrar(dadosLocal) {
        const { data, error } = await connAdmin
            .from("local_armazenamento")
            .insert(dadosLocal)
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    static async listarAtivos() {
        const { data, error } = await connAdmin
            .from("local_armazenamento")
            .select("id_local, nome, tipo, temperatura_referencia, descricao")
            .eq("ativo", true)
            .order("nome", { ascending: true });

        if (error) throw error;
        return data || [];
    }

    static async buscarPorId(id_local) {
        const { data, error } = await connAdmin
            .from("local_armazenamento")
            .select("*")
            .eq("id_local", id_local)
            .maybeSingle();

        if (error) throw error;
        return data;
    }
}

export default LocalArmazenamentoModel;