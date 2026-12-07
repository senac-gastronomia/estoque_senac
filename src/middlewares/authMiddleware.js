import conn from "../config/database.js";

class AuthMiddleware {
    static async validarToken(req, res, next) {
        try {
            const authorization = req.headers.authorization;

            if (!authorization?.startsWith("Bearer ")) {
                return res.status(401).json({
                    erro: "Token não informado no cabeçalho Authorization."
                });
            }

            const tokenExtraction = authorization.slice(7);
            const { data, error } = await conn.auth.getUser(tokenExtraction);

            if (error || !data?.user) {
                return res.status(401).json({
                    erro: `Token inválido ou expirado: ${error?.message || "Sessão inválida"}`
                });
            }

            req.usuario = data.user;
            req.tokenExtraction = tokenExtraction;
            next();
        } catch (erro) {
            return res.status(500).json({
                erro: `Erro ao validar autenticação: ${erro.message}`
            });
        }
    }
}

export default AuthMiddleware;