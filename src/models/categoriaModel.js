import { connAdmin } from "../config/database.js";

class CategoriaModel {

    static async criar(id_usuario, dados) {
        const {
            data,
            error
        } = await connAdmin
            .from("categoria")
            .insert({
                nome: dados.nome,
                descricao: dados.descricao,
                id_usuario: id_usuario
            })
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    static async buscarPorId(id_categoria) {
        const {
            data,
            error
        } = await connAdmin
            .from("categoria")
            .select("*")
            .eq("id_categoria", id_categoria)
            .maybeSingle();

        if (error) throw error;
        return data;
    }

    static async buscarPorNome(nome) {
        const {
            data,
            error
        } = await connAdmin
            .from("categoria")
            .select("*")
            .eq("nome", nome)
            .maybeSingle();

        if (error) throw error;
        return data;
    }
}

export default CategoriaModel;