import AuthService from "../services/authService.js";

class DocenteMiddleware {
  static async validarPerfil(req, res, next) {
    try {
      const idUsuario = req.usuario?.id;

      if (!idUsuario) {
        return res.status(401).json({
          mensagem: "Usuário não autenticado."
        });
      }

      const perfil = await AuthService.buscarPorIdUsuario(idUsuario);

      if (!perfil) {
        return res.status(404).json({
          mensagem: "Perfil de usuário não encontrado."
        });
      }

      if (perfil.perfil_usuario !== "Docente") {
        return res.status(403).json({
          mensagem: "Acesso permitido apenas para usuários com perfil Docente."
        });
      }

      req.usuarioPerfil = perfil;
      return next();
    } catch (error) {
      return res.status(500).json({
        mensagem: `Erro ao validar perfil do usuário: ${error.message}`
      });
    }
  }
}

export default DocenteMiddleware;