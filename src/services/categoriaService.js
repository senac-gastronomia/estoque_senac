import CategoriaModel from "../models/categoriaModel.js";

class CategoriaService {

    static async cadastrar(id_usuario, dados) {

        const {
            nome,
            descricao
        } = dados;

        if (!nome || !descricao) {
            throw new Error(`Todos os campos são obrigatórios!`);
        }

        const nomeLimpo = nome.trim();
        const descricaoLimpa = descricao.trim();

        if (!nomeLimpo || !descricaoLimpa) {
            throw new Error(`Todos os campos são obrigatórios!`);
        }

        const categoriaExistente =
            await CategoriaModel.buscarPorNome(nomeLimpo);

        if (categoriaExistente) {
            throw new Error(`Já existe uma Categoria com esse nome!`);
        }

        return await CategoriaModel.criar(
            id_usuario,
            {
                nome: nomeLimpo,
                descricao: descricaoLimpa
            }
        );
    }
}

export default CategoriaService;