import { connAdmin } from "../config/database.js";

class CursoModel {
    static async criar(id_usuario, dados) {
        const { data, error } = await connAdmin.from("curso").insert({
            id_usuario: id_usuario,
            titulo: dados.titulo,
            cargahoraria: dados.cargaHoraria || dados.cargahoraria,
            modalidade: dados.modalidade,
            formato: dados.formato
        }).select().single();

        if (error) throw error;
        return data;
    }

    static async buscarPorTitulo(titulo) {
        const { data, error } = await connAdmin.from("curso")
            .select("*")
            .eq("titulo", titulo)
            .maybeSingle();

        if (error) throw error;
        return data;
    }

    static async listarTodos() {
        const { data, error } = await connAdmin.from("curso")
            .select("*")
            .order("titulo", { ascending: true });

        if (error) throw error;
        return data;
    }

    static async atualizar(id_curso, dados) {
        const { data, error } = await connAdmin.from("curso").update({
            titulo: dados.titulo,
            cargahoraria: dados.cargaHoraria || dados.cargahoraria,
            modalidade: dados.modalidade,
            formato: dados.formato
        })
        .eq("id_curso", id_curso)
        .select()
        .single();

        if (error) throw error;
        return data;
    }

    static async remover(id_curso) {
        const { error } = await connAdmin.from("curso")
            .delete()
            .eq("id_curso", id_curso);

        if (error) throw error;
        return true;
    }

}

export default CursoModel;