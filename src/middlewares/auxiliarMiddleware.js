import AuthService from "../services/authService.js"

class auxiliarMiddleware {
    static async validarPerfil(req, res) {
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
                    return res.status(403).json ({
                        erro: `Acesso permitido apenas para o perfil Auxiliar`
                    });
                }
                req.usuario = perfil;
        }
        catch (erro) {
            return res.status(500).json({
                erro: `Erro ao validar perfil de auxiliar: ${erro.message}`
            })
        }
    }
}
export default auxiliarMiddleware;