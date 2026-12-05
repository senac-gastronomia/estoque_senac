import conn from "../config/database.js";

class AuthMiddleware {
  static async validarToken(req, res, next) {
    try {
      const authHeader = req.headers.authorization || req.headers.Authorization;

      if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
          mensagem: "Token de autenticação não fornecido ou inválido."
        });
      }

      const tokenExtraction = authHeader.split(" ")[1]?.trim();

      if (!tokenExtraction) {
        return res.status(401).json({
          mensagem: "Token de autenticação ausente."
        });
      }

      const { data, error } = await conn.auth.getUser(tokenExtraction);

      if (error || !data?.user) {
        return res.status(401).json({
          mensagem: "Token inválido ou expirado."
        });
      }

      req.usuario = data.user;
      req.tokenExtraction = tokenExtraction;

      return next();
    } catch (error) {
      return res.status(500).json({
        mensagem: `Erro ao validar autenticação: ${error.message}`
      });
    }
  }
}

export default AuthMiddleware;