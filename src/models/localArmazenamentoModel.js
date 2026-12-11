import { connAdmin } from "../config/database.js";

class LocalArmazenamentoModel {
    static async criar(id_usuario, dados) {
        const { data, error } = await connAdmin
            .from("local_armazenamento")
            .insert({
                nome: dados.nome,
                tipo: dados.tipo,
                temperatura_referencia: dados.temperatura_referencia,
                descricao: dados.descricao,
                ativo: dados.ativo ?? true,
                id_usuario: id_usuario
            })
            .select()
            .single();

        if (error) throw error;
        return data;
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

    static async buscarPorNome(nome) {
        const { data, error } = await connAdmin
            .from("local_armazenamento")
            .select("*")
            .eq("nome", nome)
            .maybeSingle();

        if (error) throw error;
        return data;
    }

    static async listarTodos() {
        const { data, error } = await connAdmin
            .from("local_armazenamento")
            .select("*")
            .eq("ativo", true)
            .order("nome", { ascending: true });

        if (error) throw error;
        return data;
    }
}

export default LocalArmazenamentoModel;