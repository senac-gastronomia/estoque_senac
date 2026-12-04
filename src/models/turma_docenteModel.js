import { connAdmin } from "../config/database.js";

class Turma_Docente {
    static async vincular(fk_turma, fk_docente) {
        const { data, error } = await connAdmin
            .from("turma_docente")
            .insert({ fk_turma, fk_docente })
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    static async listarVinculos() {
        const { data, error } = await connAdmin
            .from("turma_docente")
            .select("fk_turma, fk_docente");

        if (error) throw error;
        return data;
    }

    static async removerPorTurma(fk_turma) {
        const { error } = await connAdmin
            .from("turma_docente")
            .delete()
            .eq("fk_turma", fk_turma);

        if (error) throw error;
    }
}

export default Turma_Docente;