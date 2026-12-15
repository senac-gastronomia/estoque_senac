import InventarioService from "../services/inventarioService.js";

class InventarioController {
    static async listar(req, res) {
        try {
            const dados = await InventarioService.listarInventarios();
            return res.status(200).json(dados);
        } catch (error) {
            return res.status(500).json({
                mensagem: `Erro ao listar inventários: ${error.message}`
            });
        }
    }

    static async concluir(req, res) {
        try {
            const idUsuario = req.usuario?.id || req.user?.id || null;
            const criado = await InventarioService.concluirInventario(idUsuario, req.body);
            return res.status(201).json({
                mensagem: "Inventário concluído e salvo com sucesso!",
                inventario: criado
            });
        } catch (error) {
            return res.status(400).json({
                mensagem: error.message || "Erro ao concluir inventário."
            });
        }
    }
}

export default InventarioController;