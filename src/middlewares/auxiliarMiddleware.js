import AuthService from "../services/authService.js";

class auxiliarMiddleware {
    static async validarPerfil(req, res, next) {
        try {
            const perfil = await AuthService.obterPerfil(req.usuario);
            if (!perfil) {
                return res.status(403).json({
                    erro: "Usuário não encontrado no sistema, portanto, não possui um perfil"
                });
            }
            if (perfil.perfil_usuario !== "Auxiliar") {
                return res.status(403).json({
                    erro: "Acesso permitido apenas para o perfil Auxiliar"
                });
            }
            req.usuario = {
                ...req.usuario,
                ...perfil,
                id: perfil.id_usuario
            };
            return next();
        } catch (erro) {
            return res.status(500).json({
                erro: `Erro ao validar perfil de auxiliar: ${erro.message}`
            });
        }
    }
}

export default auxiliarMiddleware;