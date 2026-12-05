import RequisicaoModel from "../models/requisicaoModel.js";

const STATUS_PERMITIDOS = ["Pendente", "Em análise", "Aprovada", "Rejeitada"];
const PRIORIDADES_PERMITIDAS = ["Baixa", "Média", "Alta"];

class RequisicaoService {
  static async cadastrar(idUsuario, dados = {}) {
    if (!idUsuario) {
      throw new Error("Identificação do docente autenticado é obrigatória.");
    }

    const {
      data_solicitacao,
      data_prevista_uso,
      status,
      prioridade,
      obs
    } = dados;

    const dataSolicitacaoLimpa =
      typeof data_solicitacao === "string" && data_solicitacao.trim()
        ? data_solicitacao.trim()
        : new Date().toISOString().split("T")[0];

    const dataPrevistaLimpa =
      typeof data_prevista_uso === "string" ? data_prevista_uso.trim() : "";

    if (!dataPrevistaLimpa) {
      throw new Error("A data prevista de uso é obrigatória.");
    }

    if (dataPrevistaLimpa < dataSolicitacaoLimpa) {
      throw new Error("A data prevista de uso não pode ser anterior à data da solicitação.");
    }

    const statusFinal =
      typeof status === "string" && status.trim() ? status.trim() : "Pendente";

    if (!STATUS_PERMITIDOS.includes(statusFinal)) {
      throw new Error(
        `Status inválido. Valores permitidos: ${STATUS_PERMITIDOS.join(", ")}.`
      );
    }

    const prioridadeLimpa =
      typeof prioridade === "string" ? prioridade.trim() : "";

    if (!prioridadeLimpa || !PRIORIDADES_PERMITIDAS.includes(prioridadeLimpa)) {
      throw new Error(
        `Prioridade inválida. Valores permitidos: ${PRIORIDADES_PERMITIDAS.join(", ")}.`
      );
    }

    const obsLimpa =
      typeof obs === "string" && obs.trim() ? obs.trim() : null;

    const payload = {
      data_solicitacao: dataSolicitacaoLimpa,
      data_prevista_uso: dataPrevistaLimpa,
      status: statusFinal,
      prioridade: prioridadeLimpa,
      obs: obsLimpa
    };

    return await RequisicaoModel.criar(idUsuario, payload);
  }
}

export default RequisicaoService;