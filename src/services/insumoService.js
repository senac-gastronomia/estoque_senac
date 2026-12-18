import InsumoModel from "../models/insumoModel.js";
import CategoriaModel from "../models/categoriaModel.js";
import LocalArmazenamentoModel from "../models/localArmazenamentoModel.js";
import ItemModel from "../models/itemModel.js";
import MovEstoqueModel from "../models/movEstoqueModel.js";

class InsumoService {
    static calcularStatusEstoque(quantidadeDisponivel, estoqueMinimo) {
        const disp = Number(quantidadeDisponivel ?? 0);
        const min = Number(estoqueMinimo ?? 0);

        if (disp <= 0) return "Em falta";
        if (disp <= min) return "Próximo do mínimo";
        return "Disponível";
    }

    static normalizarPerecivel(perecivel, valorPadrao = false) {
        if (perecivel === undefined || perecivel === null || perecivel === "") {
            return valorPadrao;
        }
        if (typeof perecivel === "boolean") {
            return perecivel;
        }
        const val = String(perecivel).trim().toLowerCase();
        if (["true", "sim", "1"].includes(val)) return true;
        if (["false", "não", "nao", "0"].includes(val)) return false;
        throw new Error("O campo perecível deve ser verdadeiro ou falso!");
    }

    static async resolverCategoria(id_usuario, { fk_categoria, categoria }) {
        if (categoria && typeof categoria === "object" && categoria.nome) {
            const nomeCat = String(categoria.nome).trim();
            const descCat = categoria.descricao ? String(categoria.descricao).trim() : nomeCat;

            if (!nomeCat) {
                throw new Error("O nome da categoria é obrigatório!");
            }

            const categoriaExistente = await CategoriaModel.buscarPorNome(nomeCat);
            if (categoriaExistente) {
                return categoriaExistente.id_categoria;
            }

            const novaCategoria = await CategoriaModel.criar(id_usuario, {
                nome: nomeCat,
                descricao: descCat
            });
            return novaCategoria.id_categoria;
        }

        if (fk_categoria !== undefined && fk_categoria !== null) {
            const idCatNum = Number(fk_categoria);
            if (!Number.isInteger(idCatNum) || idCatNum <= 0) {
                throw new Error("Identificador da categoria inválido!");
            }
            const categoriaExistente = await CategoriaModel.buscarPorId(idCatNum);
            if (!categoriaExistente) {
                throw new Error("Categoria informada não foi encontrada!");
            }
            return idCatNum;
        }

        return null;
    }

    static async normalizarListaItens(listaBruta) {
        const listaItens = Array.isArray(listaBruta) ? listaBruta : [];
        const itensNormalizados = [];
        let total = 0;

        for (const [index, it] of listaItens.entries()) {
            const linha = index + 1;
            const marcaLimpa = it.marca ? String(it.marca).trim() : "";
            const quantNum = Number(it.quant_medida ?? it.quantidade);
            const idLocalNum = Number(it.fk_local);

            if (!marcaLimpa) {
                throw new Error(`A marca é obrigatória no item ${linha}!`);
            }
            if (Number.isNaN(quantNum) || quantNum <= 0) {
                throw new Error(`A quantidade deve ser maior que zero no item ${linha}!`);
            }
            if (!Number.isInteger(idLocalNum) || idLocalNum <= 0) {
                throw new Error(`O local de armazenamento é obrigatório no item ${linha}!`);
            }

            const localExiste = await LocalArmazenamentoModel.buscarPorId(idLocalNum);
            if (!localExiste) {
                throw new Error(`Local de armazenamento não encontrado no item ${linha}!`);
            }

            total += quantNum;
            itensNormalizados.push({
                marca: marcaLimpa,
                data_validade: it.data_validade || null,
                lacrado: it.lacrado !== undefined ? Boolean(it.lacrado) : true,
                quant_medida: quantNum,
                fk_local: idLocalNum
            });
        }

        return { itensNormalizados, total };
    }

    static async cadastrar(id_usuario, dados) {
        const {
            nome,
            descricao,
            unidade_medida,
            estoque_minimo,
            perecivel,
            fk_categoria,
            categoria,
            itens,
            item,
            movimentacao
        } = dados;

        if (
            !nome ||
            !unidade_medida ||
            estoque_minimo === undefined ||
            estoque_minimo === null ||
            estoque_minimo === ""
        ) {
            throw new Error("Nome, unidade de medida e estoque mínimo são obrigatórios!");
        }

        const nomeLimpo = String(nome).trim();
        const descricaoLimpa = descricao ? String(descricao).trim() : null;
        const unidadeMedidaLimpa = String(unidade_medida).trim();
        const estoqueMinimoNum = Number(estoque_minimo);

        if (
            !nomeLimpo ||
            !unidadeMedidaLimpa ||
            Number.isNaN(estoqueMinimoNum) ||
            estoqueMinimoNum < 0
        ) {
            throw new Error("Dados do insumo inválidos!");
        }

        const perecivelBool = this.normalizarPerecivel(perecivel, false);
        const idCategoriaFinal = await this.resolverCategoria(id_usuario, { fk_categoria, categoria });

        if (!idCategoriaFinal) {
            throw new Error("É obrigatório informar a categoria do insumo!");
        }

        const listaItens = Array.isArray(itens) ? itens : (Array.isArray(item) ? item : []);
        const { itensNormalizados, total } = await this.normalizarListaItens(listaItens);
        let totalRecebido = total;

        if (itensNormalizados.length === 0 && dados.quantidade_recebida !== undefined) {
            const qtdManual = Number(dados.quantidade_recebida);
            if (!Number.isNaN(qtdManual) && qtdManual >= 0) {
                totalRecebido = qtdManual;
            }
        }

        const novoInsumo = await InsumoModel.criar(id_usuario, {
            nome: nomeLimpo,
            descricao: descricaoLimpa,
            unidade_medida: unidadeMedidaLimpa,
            estoque_minimo: estoqueMinimoNum,
            perecivel: perecivelBool,
            quantidade_recebida: totalRecebido,
            quantidade_disponivel: totalRecebido,
            fk_categoria: idCategoriaFinal
        });

        const itensCriados = [];
        for (const it of itensNormalizados) {
            const itemCriado = await ItemModel.criar(id_usuario, it);
            await ItemModel.vincularInsumo(novoInsumo.id_insumo, itemCriado.id_item);
            itensCriados.push(itemCriado);
        }

        let movimentacaoCriada = null;
        if (totalRecebido > 0) {
            const dadosMov = movimentacao || {};
            const dataRecebimento = dadosMov.data_recebimento || dados.data_recebimento;

            movimentacaoCriada = await MovEstoqueModel.registrar(id_usuario, {
                tipo_mov: "Entrada",
                quantidade: totalRecebido,
                data_hora: dataRecebimento
                    ? new Date(`${dataRecebimento}T12:00:00Z`).toISOString()
                    : new Date().toISOString(),
                motivo: dadosMov.motivo || dados.motivo || "Recebimento de mercadoria",
                obs: dadosMov.observacao || dadosMov.obs || dados.observacao || null,
                fk_insumo: novoInsumo.id_insumo
            });
        }

        return {
            insumo: novoInsumo,
            itens: itensCriados,
            movimentacao: movimentacaoCriada
        };
    }

    static async listarTodos() {
        const insumos = await InsumoModel.listarTodos();

        const insumosComItens = await Promise.all(
            insumos.map(async (insumo) => {
                const itens = await ItemModel.listarPorInsumo(insumo.id_insumo);
                const itensValidos = (itens || []).filter(
                    (item) => item && Number(item.quant_medida) > 0
                );

                return {
                    ...insumo,
                    estoqueItens: itensValidos,
                    quantidade_itens: itensValidos.length,
                    status_estoque: this.calcularStatusEstoque(
                        insumo.quantidade_disponivel,
                        insumo.estoque_minimo
                    )
                };
            })
        );

        return insumosComItens;
    }

    static async listarItensPorInsumo(id_insumo) {
        const idNum = Number(id_insumo);
        if (!Number.isInteger(idNum) || idNum <= 0) {
            throw new Error("Identificador do insumo inválido!");
        }

        const insumo = await InsumoModel.buscarPorId(idNum);
        if (!insumo) {
            throw new Error("Insumo não encontrado!");
        }

        const itens = await ItemModel.listarPorInsumo(idNum);
        const itensValidos = itens
            .filter((item) => item && Number(item.quant_medida) > 0)
            .sort((a, b) => {
                if (!a.data_validade && !b.data_validade) return a.id_item - b.id_item;
                if (!a.data_validade) return 1;
                if (!b.data_validade) return -1;
                return new Date(a.data_validade) - new Date(b.data_validade);
            });

        return {
            insumo: {
                ...insumo,
                status_estoque: this.calcularStatusEstoque(
                    insumo.quantidade_disponivel,
                    insumo.estoque_minimo
                )
            },
            itens: itensValidos
        };
    }

    static async registrarEntrada(id_usuario, id_insumo, dados) {
        const idNum = Number(id_insumo);
        if (!Number.isInteger(idNum) || idNum <= 0) {
            throw new Error("Identificador do insumo inválido!");
        }

        const insumo = await InsumoModel.buscarPorId(idNum);
        if (!insumo) {
            throw new Error("Insumo não encontrado!");
        }

        const listaItens = Array.isArray(dados.itens) ? dados.itens : (Array.isArray(dados.item) ? dados.item : []);
        const { itensNormalizados, total } = await this.normalizarListaItens(listaItens);
        let quantidadeEntrada = total;

        if (itensNormalizados.length === 0) {
            const qtdManual = Number(dados.quantidade ?? dados.quantidade_recebida);
            if (Number.isNaN(qtdManual) || qtdManual <= 0) {
                throw new Error("Informe os itens recebidos ou uma quantidade válida maior que zero!");
            }
            quantidadeEntrada = qtdManual;
        }

        const itensCriados = [];
        for (const it of itensNormalizados) {
            const itemCriado = await ItemModel.criar(id_usuario, it);
            await ItemModel.vincularInsumo(idNum, itemCriado.id_item);
            itensCriados.push(itemCriado);
        }

        const novaRecebida = Number(insumo.quantidade_recebida || 0) + quantidadeEntrada;
        const novaDisponivel = Number(insumo.quantidade_disponivel || 0) + quantidadeEntrada;

        const insumoAtualizado = await InsumoModel.atualizar(idNum, {
            quantidade_recebida: novaRecebida,
            quantidade_disponivel: novaDisponivel
        });

        const dadosMov = dados.movimentacao || {};
        const dataRecebimento = dadosMov.data_recebimento || dados.data_recebimento;

        const movimentacaoCriada = await MovEstoqueModel.registrar(id_usuario, {
            tipo_mov: "Entrada",
            quantidade: quantidadeEntrada,
            data_hora: dataRecebimento
                ? new Date(`${dataRecebimento}T12:00:00Z`).toISOString()
                : new Date().toISOString(),
            motivo: dadosMov.motivo || dados.motivo || "Reposição de estoque",
            obs: dadosMov.observacao || dadosMov.obs || dados.observacao || dados.obs || null,
            fk_insumo: idNum
        });

        return {
            insumo: {
                ...insumoAtualizado,
                status_estoque: this.calcularStatusEstoque(
                    insumoAtualizado.quantidade_disponivel,
                    insumoAtualizado.estoque_minimo
                )
            },
            itens_adicionados: itensCriados,
            movimentacao: movimentacaoCriada
        };
    }

    static async registrarSaida(id_usuario, id_insumo, dados) {
        const idNum = Number(id_insumo);
        if (!Number.isInteger(idNum) || idNum <= 0) {
            throw new Error("Identificador do insumo inválido!");
        }

        const insumo = await InsumoModel.buscarPorId(idNum);
        if (!insumo) {
            throw new Error("Insumo não encontrado!");
        }

        const disponivelAtual = Number(insumo.quantidade_disponivel || 0);
        if (disponivelAtual <= 0) {
            throw new Error("Este insumo não possui saldo disponível em estoque!");
        }

        const itensVinculados = await ItemModel.listarPorInsumo(idNum);
        const mapaItens = new Map(
            itensVinculados
                .filter((it) => it && Number(it.quant_medida) > 0)
                .map((it) => [it.id_item, it])
        );

        const itensSolicitados = Array.isArray(dados.itens) ? dados.itens : [];
        const itensAtualizados = [];
        let totalSaida = 0;

        if (itensSolicitados.length > 0) {
            for (const [index, sol] of itensSolicitados.entries()) {
                const linha = index + 1;
                const idItemNum = Number(sol.id_item);
                const qtdRetirar = Number(sol.quantidade ?? sol.quant_medida);

                if (!Number.isInteger(idItemNum) || idItemNum <= 0) {
                    throw new Error(`Identificador do item inválido na linha ${linha}!`);
                }

                const itemEstoque = mapaItens.get(idItemNum);
                if (!itemEstoque) {
                    throw new Error(`Item ${idItemNum} não pertence a este insumo ou já está zerado!`);
                }

                if (Number.isNaN(qtdRetirar) || qtdRetirar <= 0) {
                    throw new Error(`A quantidade de saída deve ser maior que zero no item ${idItemNum}!`);
                }

                const saldoItem = Number(itemEstoque.quant_medida);
                if (qtdRetirar > saldoItem) {
                    throw new Error(`Saldo insuficiente no item ${idItemNum} (disponível: ${saldoItem})!`);
                }

                const novoSaldoItem = Number((saldoItem - qtdRetirar).toFixed(4));
                const novoLacrado = sol.lacrado !== undefined
                    ? Boolean(sol.lacrado)
                    : (novoSaldoItem > 0 ? false : itemEstoque.lacrado);

                const atualizado = await ItemModel.atualizar(idItemNum, {
                    quant_medida: novoSaldoItem,
                    lacrado: novoLacrado
                });

                itensAtualizados.push(atualizado);
                totalSaida += qtdRetirar;
            }
        } else {
            const qtdTotal = Number(dados.quantidade);
            if (Number.isNaN(qtdTotal) || qtdTotal <= 0) {
                throw new Error("Informe os itens específicos ou uma quantidade válida de saída!");
            }

            if (qtdTotal > disponivelAtual) {
                throw new Error(`Saldo insuficiente em estoque (disponível: ${disponivelAtual})!`);
            }

            let restante = qtdTotal;
            const ordenadosFefo = Array.from(mapaItens.values()).sort((a, b) => {
                if (!a.data_validade && !b.data_validade) return a.id_item - b.id_item;
                if (!a.data_validade) return 1;
                if (!b.data_validade) return -1;
                return new Date(a.data_validade) - new Date(b.data_validade);
            });

            for (const itemEstoque of ordenadosFefo) {
                if (restante <= 0) break;
                const saldoItem = Number(itemEstoque.quant_medida);
                const abater = Math.min(saldoItem, restante);
                const novoSaldoItem = Number((saldoItem - abater).toFixed(4));

                const atualizado = await ItemModel.atualizar(itemEstoque.id_item, {
                    quant_medida: novoSaldoItem,
                    lacrado: novoSaldoItem > 0 ? false : itemEstoque.lacrado
                });

                itensAtualizados.push(atualizado);
                restante = Number((restante - abater).toFixed(4));
            }

            totalSaida = qtdTotal;
        }

        if (totalSaida > disponivelAtual) {
            throw new Error(`A saída total (${totalSaida}) excede o saldo disponível (${disponivelAtual})!`);
        }

        const novaDisponivel = Number((disponivelAtual - totalSaida).toFixed(4));
        const insumoAtualizado = await InsumoModel.atualizar(idNum, {
            quantidade_disponivel: novaDisponivel
        });

        const dadosMov = dados.movimentacao || {};
        const movimentacaoCriada = await MovEstoqueModel.registrar(id_usuario, {
            tipo_mov: "Saida",
            quantidade: totalSaida,
            data_hora: new Date().toISOString(),
            motivo: dadosMov.motivo || dados.motivo || "Retirada para aula / preparo",
            obs: dadosMov.observacao || dadosMov.obs || dados.observacao || dados.obs || null,
            fk_insumo: idNum
        });

        return {
            insumo: {
                ...insumoAtualizado,
                status_estoque: this.calcularStatusEstoque(
                    insumoAtualizado.quantidade_disponivel,
                    insumoAtualizado.estoque_minimo
                )
            },
            itens_atualizados: itensAtualizados,
            movimentacao: movimentacaoCriada
        };
    }

    static async editar(id_usuario, id_insumo, dados) {
        const idNum = Number(id_insumo);
        if (!Number.isInteger(idNum) || idNum <= 0) {
            throw new Error("Identificador do insumo inválido!");
        }

        const insumoAtual = await InsumoModel.buscarPorId(idNum);
        if (!insumoAtual) {
            throw new Error("Insumo não encontrado!");
        }

        const camposAtualizar = {};

        if (dados.nome !== undefined) {
            const nomeLimpo = String(dados.nome).trim();
            if (!nomeLimpo) throw new Error("O nome do insumo não pode ficar vazio!");
            camposAtualizar.nome = nomeLimpo;
        }

        if (dados.descricao !== undefined) {
            camposAtualizar.descricao = dados.descricao ? String(dados.descricao).trim() : null;
        }

        if (dados.unidade_medida !== undefined) {
            const unidadeLimpa = String(dados.unidade_medida).trim();
            if (!unidadeLimpa) throw new Error("A unidade de medida não pode ficar vazia!");
            camposAtualizar.unidade_medida = unidadeLimpa;
        }

        if (dados.estoque_minimo !== undefined) {
            const estoqueMin = Number(dados.estoque_minimo);
            if (Number.isNaN(estoqueMin) || estoqueMin < 0) {
                throw new Error("O estoque mínimo deve ser maior ou igual a zero!");
            }
            camposAtualizar.estoque_minimo = estoqueMin;
        }

        if (dados.perecivel !== undefined) {
            camposAtualizar.perecivel = this.normalizarPerecivel(dados.perecivel, insumoAtual.perecivel);
        }

        if (dados.fk_categoria !== undefined || dados.categoria !== undefined) {
            const novaCategoria = await this.resolverCategoria(id_usuario, {
                fk_categoria: dados.fk_categoria,
                categoria: dados.categoria
            });
            if (novaCategoria) {
                camposAtualizar.fk_categoria = novaCategoria;
            }
        }

        if (Object.keys(camposAtualizar).length === 0) {
            throw new Error("Nenhum campo válido foi informado para atualização!");
        }

        const insumoAtualizado = await InsumoModel.atualizar(idNum, camposAtualizar);

        return {
            ...insumoAtualizado,
            status_estoque: this.calcularStatusEstoque(
                insumoAtualizado.quantidade_disponivel,
                insumoAtualizado.estoque_minimo
            )
        };
    }
}

export default InsumoService;