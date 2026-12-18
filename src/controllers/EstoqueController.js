import { EstoqueModel } from "../models/estoqueModel.js";

export const EstoqueController = {

    obterDados() {
        return {
            indicadores: EstoqueModel.obterIndicadores(),
            insumos: EstoqueModel.listarInsumos(),
            movimentacoes: EstoqueModel.listarMovimentacoes()
        };
    },

    cadastrar(dados) {
        if (!dados.nome || !dados.categoria || !dados.unidade) {
            throw new Error("Preencha os campos obrigatórios.");
        }

        if (!dados.lotes.length) {
            throw new Error("Adicione pelo menos um item.");
        }

        const quantidadeTotal = dados.lotes.reduce(
            (total, lote) => total + Number(lote.quantidade),
            0
        );

        if (quantidadeTotal <= 0) {
            throw new Error("A quantidade deve ser maior que zero.");
        }

        return EstoqueModel.adicionarInsumo({
            ...dados,
            quantidadeTotal
        });
    },

    editar(id, dados) {
        return EstoqueModel.atualizarInsumo(id, dados);
    },

    registrarEntrada(id, payload) {
        if (!payload.itens || payload.entrada_total <= 0) {
            throw new Error("Informe uma quantidade válida para entrada.");
        }
        return EstoqueModel.registrarEntrada(id, payload);
    },

    registrarSaida(id, payload) {
        if (!payload.itens || payload.total_retirar <= 0) {
            throw new Error("Selecione pelo menos um item e informe a quantidade a retirar.");
        }
        return EstoqueModel.registrarSaida(id, payload);
    },

    buscar(id) {
        return EstoqueModel.buscarInsumo(id);
    },

    filtrarInsumos(termo, status) {
        const lista = EstoqueModel.listarInsumos();

        return lista.filter(item => {
            const correspondeBusca =
                item.nome.toLowerCase().includes(termo.toLowerCase()) ||
                item.categoria.toLowerCase().includes(termo.toLowerCase());

            let situacao = "normal";

            if (item.saldo <= 0) {
                situacao = "vazio";
            } else if (item.saldo < item.minimo) {
                situacao = "abaixo";
            }

            return correspondeBusca && (status === "todos" || situacao === status);
        });
    }
};

export default EstoqueController;