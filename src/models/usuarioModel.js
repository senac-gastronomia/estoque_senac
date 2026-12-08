import { connAdmin } from "../config/database.js";

class UsuarioModel {
    static async criarUsuario(id_usuario, perfil_usuario, num_registro) {
        const { data, error } = await connAdmin
            .from("usuario")
            .insert({
                id_usuario: id_usuario,
                perfil_usuario: perfil_usuario,
                num_registro: num_registro,
                ativo: true
            })
            .select()
            .single();

        if (error) {
            throw error;
        }

        return data;
    }

    static async listarDocentesParaInserirTurmas() {
        const { data, error } = await connAdmin
            .from("usuario")
            .select("*")
            .eq("perfil_usuario", "Docente")
            .eq("ativo", true);

        if (error) {
            throw error;
        }

        return data;
    }
    static async listarAuxiliares() {
        const { data, error } = await connAdmin
            .from("usuario")
            .select("*")
            .eq("perfil_usuario", "Auxiliar")
        if (error) {
            throw error;
        }

        return data;
    }
}

export default UsuarioModel;