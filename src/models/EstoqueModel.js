const CHAVE_INSUMOS = "senac_estoque_insumos_v1";
const CHAVE_MOVIMENTACOES = "senac_estoque_movimentacoes_v1";

const insumosIniciais = [
    {
        id: 1,
        nome: "Farinha de trigo",
        descricao: "Farinha de trigo tipo 1",
        categoria: "Farináceos",
        itens: 2,
        saldo: 40,
        unidade: "kg",
        minimo: 10,
        estoqueItens: [
            { id: 101, marca: "Dona Benta", validade: "2027-01-20", local: "Despensa 01", disponivel: 20 },
            { id: 102, marca: "Renata", validade: "2027-03-15", local: "Despensa 02", disponivel: 20 }
        ]
    },
    {
        id: 2,
        nome: "Açúcar refinado",
        descricao: "",
        categoria: "Confeitaria",
        itens: 0,
        saldo: 0,
        unidade: "kg",
        minimo: 5,
        estoqueItens: []
    },
    {
        id: 3,
        nome: "Leite integral",
        descricao: "",
        categoria: "Laticínios",
        itens: 1,
        saldo: 6,
        unidade: "L",
        minimo: 10,
        estoqueItens: [
            { id: 301, marca: "Piracanjuba", validade: "2026-12-30", local: "Refrigerador 01", disponivel: 6 }
        ]
    },
    {
        id: 4,
        nome: "Manteiga sem sal",
        descricao: "",
        categoria: "Laticínios",
        itens: 1,
        saldo: 8,
        unidade: "kg",
        minimo: 3,
        estoqueItens: [
            { id: 401, marca: "Aviação", validade: "2027-02-10", local: "Refrigerador 01", disponivel: 8 }
        ]
    },
    {
        id: 5,
        nome: "Achocolatado em pó",
        descricao: "",
        categoria: "Confeitaria",
        itens: 1,
        saldo: 2,
        unidade: "kg",
        minimo: 5,
        estoqueItens: [
            { id: 501, marca: "Nescau", validade: "2027-05-01", local: "Despensa 01", disponivel: 2 }
        ]
    },
    {
        id: 6,
        nome: "Óleo de soja",
        descricao: "",
        categoria: "Óleos e Gorduras",
        itens: 1,
        saldo: 18,
        unidade: "L",
        minimo: 10,
        estoqueItens: [
            { id: 601, marca: "Soya", validade: "2027-08-15", local: "Despensa 02", disponivel: 18 }
        ]
    }
];

const movimentacoesIniciais = [
    {
        id: 1,
        data: "17/06/2026",
        hora: "14:20",
        tipo: "Entrada",
        insumo: "Manteiga sem sal",
        motivo: "Reposição de mercadoria",
        quantidade: 8,
        unidade: "kg"
    },
    {
        id: 2,
        data: "16/06/2026",
        hora: "09:10",
        tipo: "Saída",
        insumo: "Leite integral",
        motivo: "Aula prática de confeitaria",
        quantidade: 4,
        unidade: "L"
    }
];

function carregar(chave, padrao) {
    try {
        const salvo = localStorage.getItem(chave);
        return salvo ? JSON.parse(salvo) : JSON.parse(JSON.stringify(padrao));
    } catch {
        return JSON.parse(JSON.stringify(padrao));
    }
}

let insumos = carregar(CHAVE_INSUMOS, insumosIniciais);
let movimentacoes = carregar(CHAVE_MOVIMENTACOES, movimentacoesIniciais);

function salvar() {
    localStorage.setItem(CHAVE_INSUMOS, JSON.stringify(insumos));
    localStorage.setItem(CHAVE_MOVIMENTACOES, JSON.stringify(movimentacoes));
}

function formatarDataBR(dataISO) {
    if (!dataISO) return new Date().toLocaleDateString("pt-BR");
    if (dataISO.includes("/")) return dataISO;
    const [ano, mes, dia] = dataISO.split("-");
    return ano && mes && dia ? `${dia}/${mes}/${ano}` : dataISO;
}

function recalcularInsumo(insumo) {
    insumo.estoqueItens = (insumo.estoqueItens || []).filter(i => Number(i.disponivel) > 0);
    insumo.itens = insumo.estoqueItens.length;
    insumo.saldo = Number(
        insumo.estoqueItens.reduce((acc, i) => acc + Number(i.disponivel || 0), 0).toFixed(3)
    );
}

function gerarProximoId(lista) {
    return lista.length ? Math.max(...lista.map(i => Number(i.id) || 0)) + 1 : 1;
}

export const EstoqueModel = {

    listarInsumos() {
        return [...insumos];
    },

    listarMovimentacoes() {
        return [...movimentacoes];
    },

    buscarInsumo(id) {
        return insumos.find(item => String(item.id) === String(id) || item.nome === String(id));
    },

    adicionarInsumo(dados) {
        const estoqueItens = dados.lotes.map((lote, idx) => ({
            id: Date.now() + idx,
            marca: lote.marca,
            validade: lote.validade,
            local: lote.local,
            disponivel: Number(lote.quantidade)
        }));

        const novoInsumo = {
            id: gerarProximoId(insumos),
            nome: dados.nome,
            descricao: dados.descricao || "",
            categoria: dados.categoria,
            itens: estoqueItens.length,
            saldo: dados.quantidadeTotal,
            unidade: dados.unidade,
            minimo: Number(dados.minimo) || 0,
            estoqueItens
        };

        insumos.push(novoInsumo);

        const horaAtual = new Date().toLocaleTimeString("pt-BR", {
            hour: "2-digit",
            minute: "2-digit"
        });

        movimentacoes.unshift({
            id: gerarProximoId(movimentacoes),
            data: formatarDataBR(dados.dataRecebimento),
            hora: horaAtual,
            tipo: "Entrada",
            insumo: dados.nome,
            motivo: dados.motivo || "Recebimento de mercadoria",
            quantidade: dados.quantidadeTotal,
            unidade: dados.unidade
        });

        salvar();
        return novoInsumo;
    },

    atualizarInsumo(id, dados) {
        const indice = insumos.findIndex(item => String(item.id) === String(id));
        if (indice === -1) return false;

        insumos[indice] = {
            ...insumos[indice],
            nome: dados.nome ?? insumos[indice].nome,
            descricao: dados.descricao ?? insumos[indice].descricao,
            categoria: dados.categoria ?? insumos[indice].categoria,
            unidade: dados.unidade ?? insumos[indice].unidade,
            minimo: Number(dados.minimo ?? insumos[indice].minimo)
        };

        salvar();
        return true;
    },

    registrarEntrada(id, payload) {
        const insumo = this.buscarInsumo(id);
        if (!insumo) throw new Error("Insumo não encontrado.");

        if (!Array.isArray(insumo.estoqueItens)) {
            insumo.estoqueItens = [];
        }

        payload.itens.forEach((item, idx) => {
            insumo.estoqueItens.push({
                id: Date.now() + idx,
                marca: item.marca,
                validade: item.validade,
                local: item.local_armazenamento,
                disponivel: Number(item.quantidade)
            });
        });

        recalcularInsumo(insumo);

        movimentacoes.unshift({
            id: gerarProximoId(movimentacoes),
            data: formatarDataBR(payload.data_recebimento),
            hora: new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
            tipo: "Entrada",
            insumo: insumo.nome,
            motivo: payload.motivo || "Reposição de estoque",
            quantidade: payload.entrada_total,
            unidade: insumo.unidade
        });

        salvar();
        return true;
    },

    registrarSaida(id, payload) {
        const insumo = this.buscarInsumo(id);
        if (!insumo) throw new Error("Insumo não encontrado.");

        if (!Array.isArray(insumo.estoqueItens)) {
            insumo.estoqueItens = [];
        }

        payload.itens.forEach((retirada) => {
            const itemEncontrado = insumo.estoqueItens.find(
                (i) => String(i.id) === String(retirada.id)
            );
            if (itemEncontrado) {
                itemEncontrado.disponivel = Math.max(
                    0,
                    Number((itemEncontrado.disponivel - retirada.quantidade_retirada).toFixed(3))
                );
            }
        });

        recalcularInsumo(insumo);

        movimentacoes.unshift({
            id: gerarProximoId(movimentacoes),
            data: formatarDataBR(payload.data_retirada),
            hora: new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
            tipo: "Saída",
            insumo: insumo.nome,
            motivo: payload.motivo || "Retirada de estoque",
            quantidade: payload.total_retirar,
            unidade: insumo.unidade
        });

        salvar();
        return true;
    },

    obterIndicadores() {
        return {
            cadastrados: insumos.length,
            itensFisicos: insumos.reduce((total, item) => total + Number(item.itens || 0), 0),
            abaixoMinimo: insumos.filter(item => item.saldo > 0 && item.saldo < item.minimo).length,
            estoqueVazio: insumos.filter(item => item.saldo <= 0).length
        };
    }
};

export default EstoqueModel;