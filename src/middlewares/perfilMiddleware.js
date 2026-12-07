import AuthService from "../services/authService.js"

class perfilMiddleware {
    static async validarPerfilApoio(req, res, next) {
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
                    erro: `Acesso permitido apenas para o perfil Apoio`
                });
            }
            req.usuario = perfil;
            next();
        }
        catch (erro) {
            return res.status(500).json({
                erro: `Erro ao validar perfil de apoio: ${erro.message}`
            })
        }
    }
    static async validarPerfilDocente(req, res, next) {
        try {
            const perfil = await AuthService
                .buscarPorIdUsuario(req.usuario.id);
            if (!perfil) {
                return res.status(403).json({
                    erro: `Usuário não encontrado no sistema, portanto,
                    não possui um perfil`
                });
            }
            if (perfil.perfil_usuario !== "Docente") {
                return res.status(403).json({
                    erro: `Acesso permitido apenas para o perfil Docente`
                });
            }
            req.usuario = perfil;
            next();
        }
        catch (erro) {
            return res.status(500).json({
                erro: `Erro ao validar perfil de docente: ${erro.message}`
            })
        }
    }
    static async validarPerfilAuxiliar(req, res, next) {
        try {
            const perfil = await AuthService
                .buscarPorIdUsuario(req.usuario.id);
            if (!perfil) {
                return res.status(403).json({
                    erro: `Usuário não encontrado no sistema, portanto,
                    não possui um perfil`
                });
            }
            if (perfil.perfil_usuario !== "Auxiliar") {
                return res.status(403).json({
                    erro: `Acesso permitido apenas para o perfil Auxiliar`
                });
            }
            req.usuario = perfil;
            next();
        }
        catch (erro) {
            return res.status(500).json({
                erro: `Erro ao validar perfil de auxiliar: ${erro.message}`
            })
        }
    }
}
export default perfilMiddleware;