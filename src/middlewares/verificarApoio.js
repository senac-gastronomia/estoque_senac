import conn, { connAdmin } from "../config/database.js";

export async function verificarApoio(req, res, next) {
    try {
        const authHeader = req.headers.authorization;
        const token = authHeader?.startsWith("Bearer ") ? authHeader.split(" ")[1] : null;

        if (!token) {
            return res.status(401).json({ erro: "Token de autenticação não fornecido." });
        }

        const { data: authData, error: authError } = await conn.auth.getUser(token);

        if (authError || !authData?.user) {
            return res.status(401).json({ erro: "Sessão inválida ou expirada." });
        }

        const { data: usuario, error: dbError } = await connAdmin
            .from("usuario")
            .select("perfil_usuario, ativo")
            .eq("id_usuario", authData.user.id)
            .maybeSingle();

        if (dbError || !usuario || !usuario.ativo) {
            return res.status(403).json({ erro: "Usuário não encontrado ou inativo." });
        }

        if (usuario.perfil_usuario !== "Apoio") {
            return res.status(403).json({ erro: "Acesso restrito ao setor de Apoio." });
        }

        req.usuarioApoio = authData.user;
        next();
    } catch (erro) {
        return res.status(500).json({ erro: "Erro interno ao validar permissão." });
    }
}