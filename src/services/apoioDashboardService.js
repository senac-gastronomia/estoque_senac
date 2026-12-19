import ApoioDashboardModel from "../models/apoioDashboardModel.js";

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

class ApoioDashboardService {
    static async obterResumo() {
        const { inicioMesISO, inicioProximoMesISO } = obterLimitesMesAtualSP();

        const [
            totalUsuarios,
            pendentesTotal,
            realizadasMes,
            aprovadasMes,
            pendentesMes
        ] = await Promise.all([
            ApoioDashboardModel.contarUsuariosCadastrados(),
            ApoioDashboardModel.contarRequisicoesPendentesTotal(),
            ApoioDashboardModel.contarRequisicoesDoMes(inicioMesISO, inicioProximoMesISO),
            ApoioDashboardModel.contarRequisicoesDoMes(inicioMesISO, inicioProximoMesISO, "Aprovada"),
            ApoioDashboardModel.contarRequisicoesDoMes(inicioMesISO, inicioProximoMesISO, "Pendente")
        ]);

        return {
            cards: {
                pedidosPendentes: pendentesTotal,
                usuariosCadastrados: totalUsuarios
            },
            resumoMes: {
                realizadas: realizadasMes,
                aprovadas: aprovadasMes,
                pendentes: pendentesMes
            }
        };
    }
}

export default ApoioDashboardService;