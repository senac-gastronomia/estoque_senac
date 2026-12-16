import conn, { connAdmin } from "../config/database.js";

const DOMINIOS_SENAC = ["sp.senac.br", "senacsp.edu.br"];

class AuthService {
    static validarDominioSenac(email) {
        const dominio = email?.toLowerCase().split("@")[1];
        return DOMINIOS_SENAC.includes(dominio);
    }

    static async obterOuCriarUsuarioPublico(id_usuario, email) {
        const emailLimpo = email.toLowerCase().trim();

        const { data: usuarioExistente, error: erroBusca } = await connAdmin
            .from("usuario")
            .select("*")
            .eq("id_usuario", id_usuario)
            .maybeSingle();

        if (erroBusca) throw erroBusca;

        if (usuarioExistente) {
            if (!usuarioExistente.ativo) {
                throw new Error("Usuário desativado no sistema.");
            }
            return usuarioExistente;
        }

        const { count: totalUsuarios, error: erroContagem } = await connAdmin
            .from("usuario")
            .select("*", { count: "exact", head: true });

        if (erroContagem) throw erroContagem;

        const { count: totalAutorizados, error: erroContagemAutorizados } = await connAdmin
            .from("usuarios_autorizados")
            .select("*", { count: "exact", head: true });

        if (erroContagemAutorizados) throw erroContagemAutorizados;

        if (totalUsuarios === 0 || totalAutorizados === 0) {
            const { error: erroAutorizadoInicial } = await connAdmin
                .from("usuarios_autorizados")
                .upsert(
                    {
                        email: emailLimpo,
                        perfil: "Apoio",
                        num_registro: 1001,
                    },
                    { onConflict: "email" }
                );

            if (erroAutorizadoInicial) throw erroAutorizadoInicial;

            const { data: primeiroApoio, error: erroPrimeiro } = await connAdmin
                .from("usuario")
                .insert({
                    id_usuario,
                    perfil_usuario: "Apoio",
                    num_registro: 1001,
                })
                .select()
                .single();

            if (erroPrimeiro) throw erroPrimeiro;
            return primeiroApoio;
        }

        const { data: autorizado, error: erroAutorizado } = await connAdmin
            .from("usuarios_autorizados")
            .select("*")
            .eq("email", emailLimpo)
            .maybeSingle();

        if (erroAutorizado) throw erroAutorizado;

        if (!autorizado) {
            await connAdmin.auth.admin.deleteUser(id_usuario);
            throw new Error("Seu e-mail ainda não foi cadastrado pelo setor de Apoio.");
        }

        const { data: novoUsuario, error: erroCriacao } = await connAdmin
            .from("usuario")
            .insert({
                id_usuario,
                perfil_usuario: autorizado.perfil,
                num_registro: autorizado.num_registro,
            })
            .select()
            .single();

        if (erroCriacao) throw erroCriacao;

        return novoUsuario;
    }

    static async loginMicrosoft() {
        const { data, error } = await conn.auth.signInWithOAuth({
            provider: "azure",
            options: {
                scopes: "email profile",
                redirectTo: "http://localhost:3600/autenticacao/callback",
                queryParams: {
                    prompt: "select_account",
                },
            },
        });

        if (error) throw error;
        return data;
    }

    static async handleCallback(code) {
        if (!code) {
            throw new Error("Código de autorização não fornecido.");
        }

        const { data, error } = await conn.auth.exchangeCodeForSession(code);

        if (error) throw error;

        const email = data?.user?.email || "";

        if (!this.validarDominioSenac(email)) {
            await conn.auth.signOut();
            throw new Error("Acesso permitido apenas com e-mail institucional do Senac.");
        }

        const dadosUsuario = await this.obterOuCriarUsuarioPublico(data.user.id, email);
        return { ...data, dadosUsuario };
    }

    static async autenticarComToken(accessToken) {
        if (!accessToken) {
            throw new Error("Token de acesso não fornecido.");
        }

        const { data, error } = await conn.auth.getUser(accessToken);

        if (error || !data?.user) {
            throw new Error("Sessão inválida ou expirada.");
        }

        const email = data.user.email || "";

        if (!this.validarDominioSenac(email)) {
            await connAdmin.auth.admin.deleteUser(data.user.id);
            throw new Error("Acesso permitido apenas com e-mail institucional do Senac.");
        }

        const dadosUsuario = await this.obterOuCriarUsuarioPublico(data.user.id, email);
        return { user: data.user, dadosUsuario };
    }

    static async obterPerfil(userAuth) {
        const { data: usuarioDb, error } = await connAdmin
            .from("usuario")
            .select("perfil_usuario, num_registro, ativo")
            .eq("id_usuario", userAuth.id)
            .maybeSingle();

        if (error || !usuarioDb) {
            throw new Error("Perfil do usuário não encontrado.");
        }

        const meta = userAuth.user_metadata || {};
        const nomeCompleto =
            meta.full_name ||
            meta.name ||
            userAuth.email?.split("@")[0]?.replace(".", " ") ||
            usuarioDb.perfil_usuario;

        const primeiroNome = nomeCompleto.trim().split(" ")[0];
        const nomeFormatado =
            primeiroNome.charAt(0).toUpperCase() + primeiroNome.slice(1).toLowerCase();

        return {
            id_usuario: userAuth.id,
            nome: nomeFormatado,
            nome_completo: nomeCompleto,
            email: userAuth.email,
            perfil_usuario: usuarioDb.perfil_usuario,
            num_registro: usuarioDb.num_registro,
        };
    }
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
