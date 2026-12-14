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

    static async listarTodos() {
        const { data, error } = await connAdmin
            .from("insumo")
            .select(`
                id_insumo,
                nome,
                descricao,
                unidade_medida,
                estoque_minimo,
                perecivel,
                quantidade_recebida,
                quantidade_disponivel,
                fk_categoria,
                categoria:fk_categoria (
                    id_categoria,
                    nome,
                    descricao
                )
            `)
            .order("nome", { ascending: true });

        if (error) throw error;
        return data || [];
    }

    static async buscarPorId(id_insumo) {
        const { data, error } = await connAdmin
            .from("insumo")
            .select(`
                id_insumo,
                nome,
                descricao,
                unidade_medida,
                estoque_minimo,
                perecivel,
                quantidade_recebida,
                quantidade_disponivel,
                fk_categoria,
                categoria:fk_categoria (
                    id_categoria,
                    nome,
                    descricao
                )
            `)
            .eq("id_insumo", id_insumo)
            .maybeSingle();

        if (error) throw error;
        return data;
    }

    static async atualizar(id_insumo, dados) {
        const { data, error } = await connAdmin
            .from("insumo")
            .update(dados)
            .eq("id_insumo", id_insumo)
            .select(`
                id_insumo,
                nome,
                descricao,
                unidade_medida,
                estoque_minimo,
                perecivel,
                quantidade_recebida,
                quantidade_disponivel,
                fk_categoria,
                categoria:fk_categoria (
                    id_categoria,
                    nome,
                    descricao
                )
            `)
            .single();

        if (error) throw error;
        return data;
    }
}

export default InsumoModel;