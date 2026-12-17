import { connAdmin } from "../config/database.js";

const DOMINIOS_SENAC = ["sp.senac.br", "senacsp.edu.br"];
const PERFIS_VALIDOS = ["Apoio", "Docente", "Auxiliar"];

class UsuarioAutorizadoService {
    static async listar() {
        const { data, error } = await connAdmin
            .from("usuarios_autorizados")
            .select("*")
            .order("criado_em", { ascending: false });

        if (error) throw error;
        return data;
    }

    static async cadastrar({ email, perfil, num_registro }) {
        const emailLimpo = email?.toLowerCase().trim();
        const dominio = emailLimpo?.split("@")[1];

        if (!emailLimpo || !DOMINIOS_SENAC.includes(dominio)) {
            throw new Error("Informe um e-mail institucional válido (@sp.senac.br ou @senacsp.edu.br).");
        }

        if (!PERFIS_VALIDOS.includes(perfil)) {
            throw new Error("Perfil inválido. Escolha Apoio, Docente ou Auxiliar.");
        }

        const registroNumerico = Number(num_registro);
        if (!registroNumerico || registroNumerico <= 0) {
            throw new Error("Informe um número de registro válido.");
        }

        const { data, error } = await connAdmin
            .from("usuarios_autorizados")
            .upsert(
                {
                    email: emailLimpo,
                    perfil,
                    num_registro: registroNumerico,
                },
                { onConflict: "email" }
            )
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    static async atualizar(emailOriginal, { email, perfil, num_registro }) {
        const emailOrigemLimpo = emailOriginal?.toLowerCase().trim();
        const emailLimpo = email?.toLowerCase().trim();
        const dominio = emailLimpo?.split("@")[1];

        if (!emailOrigemLimpo) {
            throw new Error("E-mail original inválido para atualização.");
        }

        if (!emailLimpo || !DOMINIOS_SENAC.includes(dominio)) {
            throw new Error("Informe um e-mail institucional válido (@sp.senac.br ou @senacsp.edu.br).");
        }

        if (!PERFIS_VALIDOS.includes(perfil)) {
            throw new Error("Perfil inválido. Escolha Apoio, Docente ou Auxiliar.");
        }

        const registroNumerico = Number(num_registro);
        if (!registroNumerico || registroNumerico <= 0) {
            throw new Error("Informe um número de registro válido.");
        }

        const { data, error } = await connAdmin
            .from("usuarios_autorizados")
            .update({
                email: emailLimpo,
                perfil,
                num_registro: registroNumerico,
            })
            .eq("email", emailOrigemLimpo)
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    static async remover(email) {
        const emailLimpo = email?.toLowerCase().trim();

        const { error } = await connAdmin
            .from("usuarios_autorizados")
            .delete()
            .eq("email", emailLimpo);

        if (error) throw error;
    }
}

export default UsuarioAutorizadoService;