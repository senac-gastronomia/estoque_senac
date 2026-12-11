import InsumoModel from "../models/insumoModel.js";
import CategoriaModel from "../models/categoriaModel.js";
import LocalArmazenamentoModel from "../models/localArmazenamentoModel.js";
import ItemModel from "../models/itemModel.js";
import MovEstoqueModel from "../models/movEstoqueModel.js";

class InsumoService {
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

        // 1. Validar campos básicos do Insumo
        if (
            !nome ||
            !descricao ||
            !unidade_medida ||
            estoque_minimo === undefined ||
            estoque_minimo === null ||
            estoque_minimo === ""
        ) {
            throw new Error("Nome, descrição, unidade de medida e estoque mínimo são obrigatórios!");
        }

        const nomeLimpo = String(nome).trim();
        const descricaoLimpa = String(descricao).trim();
        const unidadeMedidaLimpa = String(unidade_medida).trim();
        const estoqueMinimoNum = Number(estoque_minimo);

        if (
            !nomeLimpo ||
            !descricaoLimpa ||
            !unidadeMedidaLimpa ||
            Number.isNaN(estoqueMinimoNum) ||
            estoqueMinimoNum < 0
        ) {
            throw new Error("Dados do insumo inválidos!");
        }

        // Normalizar perecivel (padrão false caso não venha informado)
        let perecivelBool = false;
        if (perecivel !== undefined && perecivel !== null && perecivel !== "") {
            if (typeof perecivel === "boolean") {
                perecivelBool = perecivel;
            } else {
                const val = String(perecivel).trim().toLowerCase();
                if (["true", "sim", "1"].includes(val)) perecivelBool = true;
                else if (["false", "não", "nao", "0"].includes(val)) perecivelBool = false;
                else throw new Error("O campo perecível deve ser verdadeiro ou falso!");
            }
        }

        // 2. Resolver Categoria (aceita fk_categoria existente OU objeto categoria aninhado)
        let idCategoriaFinal;
        if (categoria && typeof categoria === "object" && categoria.nome) {
            const nomeCat = String(categoria.nome).trim();
            const descCat = categoria.descricao ? String(categoria.descricao).trim() : nomeCat;

            if (!nomeCat) {
                throw new Error("O nome da categoria é obrigatório!");
            }

            const categoriaExistente = await CategoriaModel.buscarPorNome(nomeCat);
            if (categoriaExistente) {
                idCategoriaFinal = categoriaExistente.id_categoria;
            } else {
                const novaCategoria = await CategoriaModel.criar(id_usuario, {
                    nome: nomeCat,
                    descricao: descCat
                });
                idCategoriaFinal = novaCategoria.id_categoria;
            }
        } else if (fk_categoria !== undefined && fk_categoria !== null) {
            const idCatNum = Number(fk_categoria);
            if (!Number.isInteger(idCatNum) || idCatNum <= 0) {
                throw new Error("Identificador da categoria inválido!");
            }
            const categoriaExistente = await CategoriaModel.buscarPorId(idCatNum);
            if (!categoriaExistente) {
                throw new Error("Categoria informada não foi encontrada!");
            }
            idCategoriaFinal = idCatNum;
        } else {
            throw new Error("É obrigatório informar a categoria do insumo!");
        }

        // 3. Validar lista de Itens recebidos (aceita chave "itens" ou "item", fiel à modelagem sem lote)
        const listaItens = Array.isArray(itens) ? itens : (Array.isArray(item) ? item : []);
        const itensNormalizados = [];
        let totalRecebido = 0;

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

            totalRecebido += quantNum;
            itensNormalizados.push({
                marca: marcaLimpa,
                data_validade: it.data_validade || null,
                lacrado: it.lacrado !== undefined ? Boolean(it.lacrado) : true,
                quant_medida: quantNum,
                fk_local: idLocalNum
            });
        }

        // Caso não envie itens mas informe quantidade_recebida manualmente
        if (itensNormalizados.length === 0 && dados.quantidade_recebida !== undefined) {
            const qtdManual = Number(dados.quantidade_recebida);
            if (!Number.isNaN(qtdManual) && qtdManual >= 0) {
                totalRecebido = qtdManual;
            }
        }

        // 4. Criar o Insumo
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

        // 5. Criar cada Item e vincular em insumo_item
        const itensCriados = [];
        for (const it of itensNormalizados) {
            const itemCriado = await ItemModel.criar(id_usuario, it);
            await ItemModel.vincularInsumo(novoInsumo.id_insumo, itemCriado.id_item);
            itensCriados.push(itemCriado);
        }

        // 6. Registrar movimentação inicial em mov_estoque (se houver quantidade > 0)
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
}

export default InsumoService;