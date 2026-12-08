
import conn, { connAdmin } from "../config/database.js";

class AuthService {
    static async cadastrar(nome, email, senha, tipo_usuario, num_registro) {

        // 1. Cadastra no Supabase Auth
        const { data: auth, error } = await conn.auth.signUp({
            email,
            password: senha,
            options: {
                data: {
                    nome,
                    display_name: nome
                }
            }
        });

        if (error) throw error;

        // 2. Obtém o UUID criado pelo Supabase Auth
        const id_usuario = auth.user.id;

        // 3. Cadastra o perfil na tabela usuario
        const { data: dadosUsuario, error: erroUsuario } =
            await connAdmin.from("usuario").insert({
                id_usuario: id_usuario,
                perfil_usuario: tipo_usuario,
                num_registro: num_registro
            }).select().single();

        if (erroUsuario) {
            await connAdmin.auth.admin.deleteUser(id_usuario);
            throw erroUsuario;
        }

        // 4. Retorna os dados
        return {
            auth,
            dadosUsuario
        };
    }

    // LOGIN
    static async login(email, senha) {
        const { data, error } = await conn.auth.signInWithPassword({
            email,
            password: senha
        });

        if (error) throw error;
        return data;
    }

    // BUSCAR USUARIO PELO UUID
    static async buscarPorIdUsuario(id_usuario) {
        const { data, error } = await connAdmin
            .from("usuario")
            .select("*")
            .eq("id_usuario", id_usuario)
            .maybeSingle();

        if (error) throw error;

        return data;
    }
}

export default AuthService;
