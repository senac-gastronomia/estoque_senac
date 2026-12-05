import conn from "../config/database.js";

class RequisicaoModel {
  static async criar(idUsuario, dados) {
    const { data, error } = await conn
      .from("requisicao")
      .insert({
        id_usuario: idUsuario,
        data_solicitacao: dados.data_solicitacao,
        data_prevista_uso: dados.data_prevista_uso,
        status: dados.status,
        prioridade: dados.prioridade,
        obs: dados.obs
      })
      .select()
      .single();

    if (error) {
      throw error;
    }

    return data;
  }
}

export default RequisicaoModel;