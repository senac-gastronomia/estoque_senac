import UsuarioModel from "../models/usuarioModel.js";
import { connAdmin } from "../config/database.js";

class UsuarioService {
    static async criarDocente(dados) {
        const { nome, email } = dados;

        const nomeLimpo = nome.trim();
        const emailLimpo = email.trim().toLowerCase();

        if (!nomeLimpo || !emailLimpo) {
            throw new Error(`Nome e e-mail são obrigatórios!`);
        }

        /*
        Cria o usuário no Supabase Auth.
        Não existe password.
        O Apoio NÃO cadastra senha do Docente.
        */
        const { data: auth, error: erroAuth } = await connAdmin.auth.admin.createUser({
            email: emailLimpo,
            user_metadata: { display_name: nomeLimpo }
        });

        if (erroAuth) {
            throw erroAuth;
        }

        const id_usuario = auth.user.id;

        try {
            const usuario = await UsuarioModel.criarUsuario(id_usuario, "Docente", num_registro);

            return {
                usuario: usuario,
                nome: nomeLimpo,
                email: emailLimpo
            };
        } catch (error) {
            /*
            Se falhou ao criar public.usuario,
            desfaz o Auth criado nesta operação.
            */
            await connAdmin.auth.admin.deleteUser(id_usuario);
            throw error;
        }
    }

    static async listarDocentes() {
        const docentes = await UsuarioModel.listarDocentesParaInserirTurmas();

        const docentesComDados = await Promise.all(
            docentes.map(async (itemDoc) => {
                const { data, error } = await connAdmin.auth.admin.getUserById(itemDoc.id_usuario);

                if (error) {
                    throw error;
                }

                return {
                    id_usuario: itemDoc.id_usuario,
                    nome: data.user.user_metadata?.display_name,
                    email: data.user.email,
                    num_registro: itemDoc.num_registro
                };
            })
        );

        return docentesComDados;
    }
}

export default UsuarioService;