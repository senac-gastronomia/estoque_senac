import MovEstoqueModel from "../models/movEstoqueModel.js";
import { connAdmin } from "../config/database.js";
import InsumoModel from "../models/insumoModel.js";

class RelatorioService {
    static calcularDataInicio(periodo) {
        const agora = new Date();
        const inicio = new Date(agora);

        if (periodo === "week") {
            inicio.setDate(agora.getDate() - 7);
            return inicio.toISOString();
        }
        if (periodo === "year") {
            inicio.setFullYear(agora.getFullYear() - 1);
            return inicio.toISOString();
        }

        inicio.setDate(agora.getDate() - 30);
        return inicio.toISOString();
    }

    static formatarDiaMes(dataISO) {
        const data = new Date(dataISO);
        const dia = String(data.getDate()).padStart(2, "0");
        const mes = String(data.getMonth() + 1).padStart(2, "0");
        return `${dia}/${mes}`;
    }

    static async obterMapaUsuarios() {
        const mapa = new Map();
        try {
            const { data, error } = await connAdmin.auth.admin.listUsers();
            if (!error && data?.users) {
                for (const u of data.users) {
                    const nome =
                        u.user_metadata?.nome ||
                        u.user_metadata?.full_name ||
                        u.user_metadata?.name ||
                        (u.email ? u.email.split("@")[0] : "Utilizador");
                    mapa.set(u.id, nome);
                }
            }
        } catch (erro) {
            console.error("Erro ao mapear utilizadores do Auth:", erro);
        }
        return mapa;
    }

    static async obterSerieEntradaSaida(periodo = "month") {
        const dataInicio = this.calcularDataInicio(periodo);
        const movimentacoes = await MovEstoqueModel.listarPorPeriodo(dataInicio);

        const mapaDias = new Map();

        for (const mov of movimentacoes) {
            if (!mov.data_hora) continue;
            const chave = this.formatarDiaMes(mov.data_hora);

            if (!mapaDias.has(chave)) {
                mapaDias.set(chave, {
                    data: chave,
                    entrada: 0,
                    saida: 0
                });
            }

            const registro = mapaDias.get(chave);
            const tipo = String(mov.tipo_mov || "").trim().toLowerCase();
            const qtd = Number(mov.quantidade || 0);

            if (tipo === "entrada") {
                registro.entrada = Number((registro.entrada + qtd).toFixed(4));
            } else if (tipo === "saida" || tipo === "saída") {
                registro.saida = Number((registro.saida + qtd).toFixed(4));
            }
        }

        const serie = Array.from(mapaDias.values());

        return {
            periodo,
            labels: serie.map((item) => item.data),
            entradas: serie.map((item) => item.entrada),
            saidas: serie.map((item) => item.saida)
        };
    }

    static async obterMovimentacoesRecentes(limite = 5) {
        const [registros, mapaUsuarios] = await Promise.all([
            MovEstoqueModel.listarRecentes(limite),
            this.obterMapaUsuarios()
        ]);

        return registros.map((mov) => {
            const dataObj = mov.data_hora ? new Date(mov.data_hora) : null;
            let dataHoraFormatada = "-";

            if (dataObj) {
                const dia = String(dataObj.getDate()).padStart(2, "0");
                const mes = String(dataObj.getMonth() + 1).padStart(2, "0");
                const hora = dataObj.toLocaleTimeString("pt-BR", {
                    hour: "2-digit",
                    minute: "2-digit"
                });
                dataHoraFormatada = `${dia}/${mes} - ${hora}`;
            }

            const tipoBruto = String(mov.tipo_mov || "").trim().toLowerCase();
            const motivoBruto = String(mov.motivo || "").trim().toLowerCase();

            let movimentacaoExibida = mov.tipo_mov || "-";
            if (tipoBruto === "descarte" || motivoBruto.includes("descarte")) {
                movimentacaoExibida = "Descarte";
            }

            const unidade = mov.insumo?.unidade_medida || "";
            const responsavel = mapaUsuarios.get(mov.id_usuario) || "Auxiliar";

            return {
                id: mov.id_mov_estoque,
                product: mov.insumo?.nome || "Insumo removido",
                movement: movimentacaoExibida,
                quantity: `${mov.quantidade} ${unidade}`.trim(),
                responsible: responsavel,
                time: dataHoraFormatada
            };
        });
    }

    static async obterDistribuicao(periodo = "month") {
        const dataInicio = this.calcularDataInicio(periodo);
        const movimentacoes = await MovEstoqueModel.listarPorPeriodo(dataInicio);

        let entrada = 0;
        let saida = 0;
        let descarte = 0;

        for (const mov of movimentacoes) {
            const tipo = String(mov.tipo_mov || "").trim().toLowerCase();
            const motivo = String(mov.motivo || "").trim().toLowerCase();
            const qtd = Number(mov.quantidade || 0);

            if (tipo === "descarte" || motivo.includes("descarte")) {
                descarte = Number((descarte + qtd).toFixed(4));
            } else if (tipo === "entrada") {
                entrada = Number((entrada + qtd).toFixed(4));
            } else if (tipo === "saida" || tipo === "saída") {
                saida = Number((saida + qtd).toFixed(4));
            }
        }

        const total = entrada + saida + descarte;

        return {
            periodo,
            entrada,
            saida,
            descarte,
            total
        };
    }

    static async obterProdutosMaisUtilizados(periodo = "month", limite = 5) {
        const dataInicio = this.calcularDataInicio(periodo);
        const registros = await MovEstoqueModel.listarPorPeriodo(dataInicio);

        const mapaConsumo = new Map();

        registros.forEach((mov) => {
            const tipo = String(mov.tipo_mov || "").trim().toLowerCase();
            const motivo = String(mov.motivo || "").trim().toLowerCase();

            const ehDescarte = tipo === "descarte" || motivo.includes("descarte");
            const ehSaida = tipo === "saida" || tipo === "saída";
            if (!ehSaida || ehDescarte) return;

            const nomeInsumo = mov.insumo?.nome || "Insumo removido";
            const unidade = mov.insumo?.unidade_medida || "";
            const chave = `${nomeInsumo}__${unidade}`;
            const qtd = Number(mov.quantidade || 0);

            if (!mapaConsumo.has(chave)) {
                mapaConsumo.set(chave, {
                    nome: nomeInsumo,
                    unidade,
                    total: 0
                });
            }

            const item = mapaConsumo.get(chave);
            item.total = Number((item.total + qtd).toFixed(4));
        });

        const ranking = Array.from(mapaConsumo.values())
            .sort((a, b) => b.total - a.total)
            .slice(0, limite);

        const maiorTotal = ranking.length > 0 ? ranking[0].total : 0;

        return ranking.map((item, index) => ({
            posicao: index + 1,
            nome: item.nome,
            quantidadeFormatada: `${item.total} ${item.unidade}`.trim(),
            total: item.total,
            percentual: maiorTotal > 0 ? Math.round((item.total / maiorTotal) * 100) : 0
        }));
    }
    static async obterResumoDashboard() {
        const inicioHoje = new Date();
        inicioHoje.setHours(0, 0, 0, 0);

        const [insumos, movimentacoesHoje, relacoesItensResult] = await Promise.all([
            InsumoModel.listarTodos(),
            MovEstoqueModel.listarPorPeriodo(inicioHoje.toISOString()),
            connAdmin
                .from("insumo_item")
                .select(`
                    insumo:fk_insumo (
                        id_insumo,
                        nome,
                        unidade_medida
                    ),
                    item:fk_item (
                        id_item,
                        marca,
                        data_validade,
                        quant_medida
                    )
                `)
        ]);

        if (relacoesItensResult.error) throw relacoesItensResult.error;
        const relacoesItens = relacoesItensResult.data || [];

        // 1. Abaixo do estoque mínimo & Total de produtos disponíveis
        let abaixoEstoqueMinimo = 0;
        let totalProdutosDisponiveis = 0;
        const alertasEstoque = [];

        for (const insumo of insumos) {
            const disp = Number(insumo.quantidade_disponivel || 0);
            const min = Number(insumo.estoque_minimo || 0);

            if (disp > 0) {
                totalProdutosDisponiveis += 1;
            }

            if (disp <= min) {
                abaixoEstoqueMinimo += 1;
                alertasEstoque.push({
                    tipo: "estoque",
                    severidade: disp === 0 ? "red" : "yellow",
                    titulo:
                        disp === 0
                            ? `${insumo.nome} esgotado no estoque`
                            : `${insumo.nome} abaixo do estoque mínimo (${disp} ${insumo.unidade_medida || ""})`.trim(),
                    detalhe: `Mínimo recomendado: ${min} ${insumo.unidade_medida || ""}`.trim()
                });
            }
        }

        // 2. Itens próximos da validade (vencidos ou vencem nos próximos 7 dias)
        const hoje = new Date();
        hoje.setHours(0, 0, 0, 0);
        const limiteValidade = new Date(hoje);
        limiteValidade.setDate(hoje.getDate() + 7);

        let itensProximosValidade = 0;
        const alertasValidade = [];

        for (const reg of relacoesItens) {
            const item = reg.item;
            const insumo = reg.insumo;
            if (!item || !item.data_validade || Number(item.quant_medida || 0) <= 0) continue;

            const [ano, mes, dia] = String(item.data_validade).split("T")[0].split("-").map(Number);
            const dataVal = new Date(ano, mes - 1, dia);
            dataVal.setHours(0, 0, 0, 0);

            if (dataVal <= limiteValidade) {
                itensProximosValidade += 1;

                const diffMs = dataVal.getTime() - hoje.getTime();
                const diasRestantes = Math.round(diffMs / (1000 * 60 * 60 * 24));
                const dataFormatada = `${String(dia).padStart(2, "0")}/${String(mes).padStart(2, "0")}/${ano}`;
                const nomeProduto = insumo?.nome || "Produto";

                let textoDias = "";
                if (diasRestantes < 0) {
                    textoDias = `${nomeProduto} venceu há ${Math.abs(diasRestantes)} dia(s)`;
                } else if (diasRestantes === 0) {
                    textoDias = `${nomeProduto} vence hoje`;
                } else if (diasRestantes === 1) {
                    textoDias = `${nomeProduto} vence amanhã`;
                } else {
                    textoDias = `${nomeProduto} vence em ${diasRestantes} dias`;
                }

                alertasValidade.push({
                    tipo: "validade",
                    severidade: diasRestantes <= 2 ? "red" : "yellow",
                    diasRestantes,
                    titulo: textoDias,
                    detalhe: `Data de validade ${dataFormatada}`
                });
            }
        }

        alertasValidade.sort((a, b) => a.diasRestantes - b.diasRestantes);

        let entradasHoje = 0;
        for (const mov of movimentacoesHoje) {
            const tipo = String(mov.tipo_mov || "").trim().toLowerCase();
            if (tipo === "entrada") {
                entradasHoje = Number((entradasHoje + Number(mov.quantidade || 0)).toFixed(4));
            }
        }

        const todosAlertas = [...alertasValidade, ...alertasEstoque];

        return {
            cards: {
                abaixoEstoqueMinimo,
                totalProdutosDisponiveis,
                itensProximosValidade,
                entradasHoje
            },
            alertasDestaque: todosAlertas.slice(0, 2),
            todosAlertas
        };
    }
}

export default RelatorioService;