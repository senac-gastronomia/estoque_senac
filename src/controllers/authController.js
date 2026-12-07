import AuthService from "../services/authService.js";

class AuthController {
  static async cadastrar(req, res) {
    try {
      const { nome, email, senha, tipo_usuario, num_registro } = req.body;

      if (!nome || !email || !senha || !tipo_usuario || num_registro === undefined || num_registro === null || num_registro === "") {
        return res.status(400).json({
          erro: "Preencha todos os campos obrigatórios (nome, email, senha, tipo_usuario e num_registro)"
        });
      }

      const tiposPermitidos = ["Apoio", "Auxiliar", "Docente"];

      if (!tiposPermitidos.includes(tipo_usuario)) {
        return res.status(400).json({
          erro: "Tipo de usuário inválido"
        });
      }

      const resultado = await AuthService.cadastrar(
        nome,
        email,
        senha,
        tipo_usuario,
        Number(num_registro)
      );

      return res.status(201).json({
        mensagem: "Cadastro feito com sucesso!",
        usuario: resultado.dadosUsuario,
        auth: resultado.auth.user,
        session: resultado.auth.session,
        requerConfirmacao: !resultado.session
      });
    } catch (erro) {
      return res.status(400).json({
        erro: `Falha ao cadastrar: ${erro.message}`
      });
    }
  }

  static async login(req, res) {
    try {
      const { email, senha } = req.body;

      if (!email || !senha) {
        return res.status(400).json({
          erro: "Preencha todos os campos obrigatórios"
        });
      }

      const resultado = await AuthService.login(email, senha);

      return res.status(200).json({
        mensagem: "Login feito com sucesso!",
        usuario: resultado.user,
        token: resultado.session.access_token
      });
    } catch (erro) {
      return res.status(400).json({
        erro: `Falha ao logar: ${erro.message}`
      });
    }
  }
}

export default AuthController;