import InsumoService from "../services/insumoService.js";

class InsumoController {
    static async cadastrar(req, res) {
        try {
            const resultado = await InsumoService.cadastrar(
                req.usuario.id,
                req.body
            );

            return res.status(201).json({
                mensagem: `Insumo cadastrado com sucesso`,
                insumo: resultado
            });
        }
        catch (error) {
            return res.status(400).json({
                mensagem: `Falha ao cadastrar insumo: ${error.message}`
            });
        }
    }
}

export default InsumoController;