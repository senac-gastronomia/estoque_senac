import DocenteDashboardModel from "../models/docenteDashboardModel.js";

function obterLimitesMesAtualSP() {
    const hojeSP = new Date().toLocaleDateString("en-CA", {
        timeZone: "America/Sao_Paulo"
    });
    const [anoStr, mesStr] = hojeSP.split("-");
    const ano = Number(anoStr);
    const mes = Number(mesStr);

    const proxAno = mes === 12 ? ano + 1 : ano;
    const proxMesStr = String(mes === 12 ? 1 : mes + 1).padStart(2, "0");

    return {
        inicioMesISO: `${anoStr}-${mesStr}-01T00:00:00-03:00`,
        inicioProximoMesISO: `${proxAno}-${proxMesStr}-01T00:00:00-03:00`
    };
}

class DocenteDashboardService {
    static async obterResumo(idUsuario) {
        const { inicioMesISO, inicioProximoMesISO } = obterLimitesMesAtualSP();

        const [
            insumosDisponiveis,
            insumosIndisponiveis,
            pendentesTotal,
            aprovadasTotal,
            realizadasMes,
            aprovadasMes,
            pendentesMes,
            solicitacoesRecentes
        ] = await Promise.all([
            DocenteDashboardModel.contarInsumosDisponiveis(),
            DocenteDashboardModel.contarInsumosIndisponiveis(),
            DocenteDashboardModel.contarRequisicoesPorStatus(idUsuario, "Pendente"),
            DocenteDashboardModel.contarRequisicoesPorStatus(idUsuario, "Aprovada"),
            DocenteDashboardModel.contarRequisicoesDoMes(idUsuario, inicioMesISO, inicioProximoMesISO),
            DocenteDashboardModel.contarRequisicoesDoMes(idUsuario, inicioMesISO, inicioProximoMesISO, "Aprovada"),
            DocenteDashboardModel.contarRequisicoesDoMes(idUsuario, inicioMesISO, inicioProximoMesISO, "Pendente"),
            DocenteDashboardModel.listarSolicitacoesRecentes(idUsuario, 5)
        ]);

        return {
            cards: {
                produtosEstoque: insumosDisponiveis,
                solicitacoesPendentes: pendentesTotal,
                solicitacoesAprovadas: aprovadasTotal,
                itensIndisponiveis: insumosIndisponiveis
            },
            resumoMes: {
                realizadas: realizadasMes,
                aprovadas: aprovadasMes,
                pendentes: pendentesMes
            },
            solicitacoesRecentes,
        };
    }
}

export default DocenteDashboardService;