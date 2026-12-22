import RequisicaoModel from "../models/requisicaoModel.js";

const STATUS_PERMITIDOS = [
    "Pendente",
    "Aprovada",
    "Recusada",
    "Concluída"
];

const PRIORIDADES_PERMITIDAS = [
    "Baixa",
    "Média",
    "Alta"
];

class RequisicaoService {

    static async listarInsumos() {
        return await RequisicaoModel.listarInsumosDisponiveis();
    }

    static async cadastrar(id_usuario, dados) {
        const {
            data_prevista_uso,
            prioridade,
            obs,
            itens
        } = dados || {};

        if (!data_prevista_uso || !prioridade) {
            throw new Error("Data prevista de uso e prioridade são obrigatórias!");
        }

        if (
            typeof data_prevista_uso !== "string" ||
            !/^\d{4}-\d{2}-\d{2}$/.test(data_prevista_uso)
        ) {
            throw new Error("Data prevista de uso deve estar no formato YYYY-MM-DD!");
        }

        const dataValida = new Date(`${data_prevista_uso}T00:00:00Z`);

        if (
            Number.isNaN(dataValida.getTime()) ||
            dataValida.toISOString().slice(0, 10) !== data_prevista_uso
        ) {
            throw new Error("Data prevista de uso inválida!");
        }

        const hoje = new Date().toLocaleDateString("en-CA", {
            timeZone: "America/Sao_Paulo"
        });

        if (data_prevista_uso < hoje) {
            throw new Error("A data prevista de uso não pode ser anterior à data atual!");
        }

        if (
            typeof prioridade !== "string" ||
            !PRIORIDADES_PERMITIDAS.includes(prioridade)
        ) {
            throw new Error("Prioridade inválida!");
        }

        let obsLimpa = null;

        if (obs !== undefined && obs !== null) {
            if (typeof obs !== "string") {
                throw new Error("A observação deve ser um texto!");
            }
            obsLimpa = obs.trim() || null;
        }

        // Valida os ingredientes da requisição
        if (!Array.isArray(itens) || itens.length === 0) {
            throw new Error("Adicione pelo menos um ingrediente à solicitação!");
        }

        const idsVistos = new Set();
        const itensValidados = itens.map((item, indice) => {
            const fk_insumo = Number(item?.fk_insumo);
            const qtdBruta = Number(item?.quantidade);
            const quantidade = Number(qtdBruta.toFixed(2));

            if (!Number.isInteger(fk_insumo) || fk_insumo <= 0) {
                throw new Error(`Ingrediente inválido na linha ${indice + 1}.`);
            }

            if (idsVistos.has(fk_insumo)) {
                throw new Error("Há ingrediente repetido na lista. Ajuste a quantidade em uma única linha.");
            }
            idsVistos.add(fk_insumo);

            if (!Number.isFinite(qtdBruta) || quantidade <= 0 || quantidade > 99999999.99) {
                throw new Error(`Quantidade inválida para o ingrediente da linha ${indice + 1}.`);
            }

            let obsItem = null;
            if (item?.obs !== undefined && item?.obs !== null) {
                if (typeof item.obs !== "string") {
                    throw new Error(`A observação do ingrediente da linha ${indice + 1} deve ser texto.`);
                }
                obsItem = item.obs.trim() || null;
            }

            return { fk_insumo, quantidade, obs: obsItem };
        });

        const insumosExistentes = await RequisicaoModel.buscarInsumosPorIds([...idsVistos]);
        const mapaInsumos = new Map(insumosExistentes.map((ins) => [ins.id_insumo, ins]));

        const faltantes = [...idsVistos].filter((id) => !mapaInsumos.has(id));
        if (faltantes.length > 0) {
            throw new Error(`Um ou mais ingredientes não foram encontrados no estoque (IDs: ${faltantes.join(", ")}).`);
        }

        const requisicao = await RequisicaoModel.criar(id_usuario, {
            data_prevista_uso,
            status: "Pendente",
            prioridade,
            obs: obsLimpa
        });

        try {
            const itensInseridos = await RequisicaoModel.inserirItens(
                requisicao.id_requisicao,
                itensValidados
            );

            return {
                ...requisicao,
                itens: itensInseridos.map((it) => {
                    const ins = mapaInsumos.get(it.fk_insumo);
                    return {
                        fk_insumo: it.fk_insumo,
                        nome: ins?.nome || `Insumo #${it.fk_insumo}`,
                        descricao: ins?.descricao || "",
                        unidade_medida: ins?.unidade_medida || "",
                        quantidade: Number(it.quantidade),
                        obs: it.obs || ""
                    };
                })
            };
        } catch (erroItens) {
            await RequisicaoModel.remover(requisicao.id_requisicao).catch(() => {});
            throw erroItens;
        }
    }

    static async anexarItens(requisicoes) {
        if (!Array.isArray(requisicoes) || requisicoes.length === 0) {
            return [];
        }

        const ids = requisicoes.map((r) => r.id_requisicao).filter(Boolean);
        const mapaItens = await RequisicaoModel.listarItensPorRequisicoes(ids);

        return requisicoes.map((req) => ({
            ...req,
            itens: mapaItens.get(req.id_requisicao) || []
        }));
    }

    static async listarMinhas(id_usuario) {
        if (!id_usuario) {
            throw new Error("Usuário não identificado.");
        }

        const requisicoes = await RequisicaoModel.listarPorUsuario(id_usuario);
        return await this.anexarItens(requisicoes);
    }

    static async listarTodas(statusFiltro = null) {
        let statusValido = null;

        if (
            typeof statusFiltro === "string" &&
            statusFiltro.trim() &&
            statusFiltro !== "Todos"
        ) {
            const limpo = statusFiltro.trim();
            if (!STATUS_PERMITIDOS.includes(limpo)) {
                throw new Error("Filtro de status inválido!");
            }
            statusValido = limpo;
        }

        const requisicoes = await RequisicaoModel.listarTodas(statusValido);

        if (requisicoes.length === 0) {
            return [];
        }

        const idsRequisicoes = requisicoes.map((r) => r.id_requisicao).filter(Boolean);
        const idsUnicos = [...new Set(requisicoes.map((r) => r.id_usuario).filter(Boolean))];

        const [usuariosDb, mapaAuth, mapaItens] = await Promise.all([
            RequisicaoModel.listarUsuariosPorIds(idsUnicos),
            RequisicaoModel.listarMapaAuthUsuarios(),
            RequisicaoModel.listarItensPorRequisicoes(idsRequisicoes)
        ]);

        const mapaUsuarios = new Map(usuariosDb.map((u) => [u.id_usuario, u]));

        return requisicoes.map((req) => {
            const userDb = mapaUsuarios.get(req.id_usuario);
            const authInfo = mapaAuth.get(req.id_usuario);

            return {
                ...req,
                solicitante: {
                    id_usuario: req.id_usuario,
                    nome: authInfo?.nome || "",
                    email: authInfo?.email || "",
                    num_registro: userDb?.num_registro ?? null,
                    perfil_usuario: userDb?.perfil_usuario || null
                },
                itens: mapaItens.get(req.id_requisicao) || []
            };
        });
    }

    static async atualizarStatus(idRequisicao, novoStatus) {
        const idNum = Number(idRequisicao);

        if (!Number.isInteger(idNum) || idNum <= 0) {
            throw new Error("ID da requisição inválido!");
        }

        if (typeof novoStatus !== "string" || !STATUS_PERMITIDOS.includes(novoStatus)) {
            throw new Error("Status inválido! Use: Pendente, Aprovada, Recusada ou Concluída.");
        }

        const existente = await RequisicaoModel.buscarPorId(idNum);

        if (!existente) {
            const erro = new Error("Requisição não encontrada.");
            erro.statusCode = 404;
            throw erro;
        }

        return await RequisicaoModel.atualizarStatus(idNum, novoStatus);
    }
}

export default RequisicaoService;