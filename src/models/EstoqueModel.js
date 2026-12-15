const insumosIniciais = [
    {
        id: 1,
        nome: "Farinha de trigo",
        categoria: "Farináceos",
        itens: 8,
        saldo: 40,
        unidade: "kg",
        minimo: 10
    },
    {
        id: 2,
        nome: "Açúcar refinado",
        categoria: "Confeitaria",
        itens: 0,
        saldo: 0,
        unidade: "kg",
        minimo: 5
    },
    {
        id: 3,
        nome: "Leite integral",
        categoria: "Laticínios",
        itens: 6,
        saldo: 6,
        unidade: "L",
        minimo: 10
    },
    {
        id: 4,
        nome: "Manteiga sem sal",
        categoria: "Laticínios",
        itens: 8,
        saldo: 8,
        unidade: "kg",
        minimo: 3
    },
    {
        id: 5,
        nome: "Achocolatado em pó",
        categoria: "Confeitaria",
        itens: 2,
        saldo: 2,
        unidade: "kg",
        minimo: 5
    },
    {
        id: 6,
        nome: "Óleo de soja",
        categoria: "Óleos e gorduras",
        itens: 20,
        saldo: 18,
        unidade: "L",
        minimo: 10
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

let insumos = [...insumosIniciais];
let movimentacoes = [...movimentacoesIniciais];

let proximoIdInsumo = 7;
let proximoIdMovimentacao = 3;

export const EstoqueModel = {

    listarInsumos() {
        return [...insumos];
    },

    listarMovimentacoes() {
        return [...movimentacoes];
    },

    buscarInsumo(id) {
        return insumos.find(item => item.id === Number(id));
    },

    adicionarInsumo(dados) {

        const novoInsumo = {
            id: proximoIdInsumo++,
            nome: dados.nome,
            categoria: dados.categoria,
            itens: dados.lotes.length,
            saldo: dados.quantidadeTotal,
            unidade: dados.unidade,
            minimo: dados.minimo
        };

        insumos.push(novoInsumo);

        dados.lotes.forEach(lote => {

            movimentacoes.unshift({
                id: proximoIdMovimentacao++,
                data: dados.dataRecebimento,
                hora: new Date().toLocaleTimeString("pt-BR", {
                    hour: "2-digit",
                    minute: "2-digit"
                }),
                tipo: "Entrada",
                insumo: dados.nome,
                motivo: dados.motivo,
                quantidade: lote.quantidade,
                unidade: dados.unidade
            });

        });

        return novoInsumo;
    },

    atualizarInsumo(id, dados) {

        const indice = insumos.findIndex(
            item => item.id === Number(id)
        );

        if (indice === -1) return false;

        insumos[indice] = {
            ...insumos[indice],
            ...dados
        };

        return true;
    },

    registrarMovimentacao(id, tipo, quantidade, motivo) {

        const insumo = this.buscarInsumo(id);

        if (!insumo || quantidade <= 0) return false;

        if (tipo === "Saída" && quantidade > insumo.saldo) {
            throw new Error("Quantidade superior ao saldo disponível.");
        }

        if (tipo === "Entrada") {
            insumo.saldo += quantidade;
            insumo.itens += 1;
        } else {
            insumo.saldo -= quantidade;
            insumo.itens = Math.max(0, insumo.itens - 1);
        }

        movimentacoes.unshift({
            id: proximoIdMovimentacao++,
            data: new Date().toLocaleDateString("pt-BR"),
            hora: new Date().toLocaleTimeString("pt-BR", {
                hour: "2-digit",
                minute: "2-digit"
            }),
            tipo,
            insumo: insumo.nome,
            motivo,
            quantidade,
            unidade: insumo.unidade
        });

        return true;
    },

    obterIndicadores() {

        return {
            cadastrados: insumos.length,

            itensFisicos: insumos.reduce(
                (total, item) => total + item.itens,
                0
            ),

            abaixoMinimo: insumos.filter(
                item => item.saldo > 0 && item.saldo < item.minimo
            ).length,

            estoqueVazio: insumos.filter(
                item => item.saldo <= 0
            ).length
        };
    }
};

export default EstoqueModel;