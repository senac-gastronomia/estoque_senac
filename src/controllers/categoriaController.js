import CategoriaService from "../services/categoriaService.js";

class CategoriaController {

    static async cadastrar(req, res) {
        try {
            const resultado = await CategoriaService.cadastrar(
                req.usuario.id,
                req.body
            );

            return res.status(201).json({
                mensagem: `Categoria cadastrada com sucesso`,
                categoria: resultado
            });
        }
        catch (error) {
            return res.status(400).json({
                mensagem: `Falha ao cadastrar Categoria: ${error.message}`
            });
        }
    }
}

export default CategoriaController;