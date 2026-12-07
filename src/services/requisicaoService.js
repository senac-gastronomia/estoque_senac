import RequisicaoModel from "../models/requisicaoModel.js";

class RequisicaoService {

    static async cadastrar(id_usuario, dados) {

        const {
            data_prevista_uso,
            status,
            prioridade,
            obs
        } = dados;

        // Verifica os campos obrigatórios
        if (!data_prevista_uso || !prioridade) {
            throw new Error(
                `Data prevista de uso e prioridade são obrigatórias!`
            );
        }

        // Verifica se a data possui formato válido
        if (
            typeof data_prevista_uso !== "string" ||
            !/^\d{4}-\d{2}-\d{2}$/.test(data_prevista_uso)
        ) {
            throw new Error(
                `Data prevista de uso deve estar no formato YYYY-MM-DD!`
            );
        }

        const dataValida = new Date(
            `${data_prevista_uso}T00:00:00Z`
        );

        if (
            Number.isNaN(dataValida.getTime()) ||
            dataValida.toISOString().slice(0, 10) !== data_prevista_uso
        ) {
            throw new Error(`Data prevista de uso inválida!`);
        }

        // Verifica se a data prevista não está no passado
        const hoje = new Date().toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" });

        if (data_prevista_uso < hoje) {
            throw new Error(
                `A data prevista de uso não pode ser anterior à data atual!`
            );
        }

        // Verifica os valores permitidos para status
        const statusPermitidos = [
            "Pendente",
            "Aprovada",
            "Recusada",
            "Concluída"
        ];

        const statusLimpo = status || "Pendente";

        if (!statusPermitidos.includes(statusLimpo)) {
            throw new Error(`Status inválido!`);
        }

        // Verifica os valores permitidos para prioridade
        const prioridadesPermitidas = [
            "Baixa",
            "Média",
            "Alta"
        ];

        if (
            typeof prioridade !== "string" ||
            !prioridadesPermitidas.includes(prioridade)
        ) {
            throw new Error(`Prioridade inválida!`);
        }

        // Trata a observação, que é opcional
        let obsLimpa = null;

        if (obs !== undefined && obs !== null) {
            if (typeof obs !== "string") {
                throw new Error(
                    `A observação deve ser um texto!`
                );
            }

            obsLimpa = obs.trim() || null;
        }

        // Encaminha os dados para o Model
        return await RequisicaoModel.criar(
            id_usuario,
            {
                data_prevista_uso,
                status: statusLimpo,
                prioridade,
                obs: obsLimpa
            }
        );
    }
}

export default RequisicaoService;