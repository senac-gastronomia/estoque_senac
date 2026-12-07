import AuthService from "../services/authService.js";
class ApoioMiddleware {
    static async validarPerfil(req, res, next) {
        try {
            const perfil = await AuthService
                .buscarPorIdUsuario(req.usuario.id);
            if (!perfil) {
                return res.status(403).json({
                    erro: `Usuário não encontrado no sistema, portanto,
                    não possui um perfil`
                });
            }
            if (perfil.perfil_usuario !== "Apoio") {
                return res.status(403).json({
                    erro: "Acesso permitido apenas para o perfil Apoio"
                });
            }
            req.usuarioPerfil = perfil;
            next();
        }
        catch (erro) {
            return res.status(500).json({
                erro: `Erro ao validar perfil de apoio: ${erro.message}`
            });
        }
    }
}
export default ApoioMiddleware;