import { connAdmin } from "../config/database.js";

class InsumoModel {
    static async criar(id_usuario, dados) {
        const {
            data,
            error
        } = await connAdmin
            .from("insumo")
            .insert({
                nome: dados.nome,
                descricao: dados.descricao,
                unidade_medida: dados.unidade_medida,
                estoque_minimo: dados.estoque_minimo,
                perecivel: dados.perecivel,
                quantidade_recebida: dados.quantidade_recebida,
                quantidade_disponivel: dados.quantidade_disponivel,
                fk_categoria: dados.fk_categoria,
                id_usuario: id_usuario
            })
            .select()
            .single();

        if (error) throw error;
        return data;
    }
}

export default InsumoModel;