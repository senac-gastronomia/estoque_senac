import InsumoModel from "../models/insumoModel.js";
import CategoriaModel from "../models/categoriaModel.js";

class InsumoService {
    static async cadastrar(id_usuario, dados) {
        const {
            nome,
            descricao,
            unidade_medida,
            estoque_minimo,
            perecivel,
            quantidade_recebida,
            quantidade_disponivel,
            fk_categoria
        } = dados;

        // 1. Validar campos obrigatórios
        if (
            !nome ||
            !descricao ||
            !unidade_medida ||
            !estoque_minimo ||
            !perecivel ||
            !quantidade_recebida ||
            !quantidade_disponivel ||
            fk_categoria === undefined ||
            fk_categoria === null
        ) {
            throw new Error(`Todos os campos são obrigatórios!`);
        }

        // 2. Normalizar textos
        const nomeLimpo = nome.trim();
        const descricaoLimpa = descricao.trim();
        const unidadeMedidaLimpa = unidade_medida.trim();
        const estoqueMinimoLimpo = String(estoque_minimo).trim();
        const perecivelLimpo = String(perecivel).trim();
        const quantidadeRecebidaLimpa = String(quantidade_recebida).trim();
        const quantidadeDisponivelLimpa = String(quantidade_disponivel).trim();

        if (
            !nomeLimpo ||
            !descricaoLimpa ||
            !unidadeMedidaLimpa ||
            !estoqueMinimoLimpo ||
            !perecivelLimpo ||
            !quantidadeRecebidaLimpa ||
            !quantidadeDisponivelLimpa
        ) {
            throw new Error(`Todos os campos são obrigatórios!`);
        }

        // 3. Validar identificador da Categoria
        const idCategoria = Number(fk_categoria);

        if (
            !Number.isInteger(idCategoria) ||
            idCategoria <= 0
        ) {
            throw new Error(`Identificador da Categoria inválido!`);
        }

        // 4. Consultar se a Categoria existe
        const categoria =
            await CategoriaModel.buscarPorId(idCategoria);

        if (!categoria) {
            throw new Error(`Categoria informada não foi encontrada!`);
        }

        // 5. Cadastrar Insumo depois das validações
        return await InsumoModel.criar(
            id_usuario,
            {
                nome: nomeLimpo,
                descricao: descricaoLimpa,
                unidade_medida: unidadeMedidaLimpa,
                estoque_minimo: estoqueMinimoLimpo,
                perecivel: perecivelLimpo,
                quantidade_recebida: quantidadeRecebidaLimpa,
                quantidade_disponivel: quantidadeDisponivelLimpa,
                fk_categoria: idCategoria
            }
        );
    }
}

export default InsumoService;