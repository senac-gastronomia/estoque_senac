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

    static async listar(req, res) {
        try {
            const insumos = await InsumoService.listarTodos();
            return res.status(200).json(insumos);
        } catch (error) {
            return res.status(500).json({
                mensagem: `Falha ao listar insumos: ${error.message}`
            });
        }
    }

    static async listarItens(req, res) {
        try {
            const resultado = await InsumoService.listarItensPorInsumo(req.params.id);
            return res.status(200).json(resultado);
        } catch (error) {
            const status = error.message.includes("não encontrado") ? 404 : 400;
            return res.status(status).json({
                mensagem: `Falha ao listar itens do insumo: ${error.message}`
            });
        }
    }

    static async registrarEntrada(req, res) {
        try {
            const resultado = await InsumoService.registrarEntrada(
                req.usuario.id,
                req.params.id,
                req.body
            );

            return res.status(201).json({
                mensagem: "Entrada de estoque registrada com sucesso",
                resultado
            });
        } catch (error) {
            const status = error.message.includes("não encontrado") ? 404 : 400;
            return res.status(status).json({
                mensagem: `Falha ao registrar entrada: ${error.message}`
            });
        }
    }

    static async registrarSaida(req, res) {
        try {
            const resultado = await InsumoService.registrarSaida(
                req.usuario.id,
                req.params.id,
                req.body
            );

            return res.status(200).json({
                mensagem: "Saída de estoque registrada com sucesso",
                resultado
            });
        } catch (error) {
            const status = error.message.includes("não encontrado") ? 404 : 400;
            return res.status(status).json({
                mensagem: `Falha ao registrar saída: ${error.message}`
            });
        }
    }

    static async editar(req, res) {
        try {
            const insumo = await InsumoService.editar(
                req.usuario.id,
                req.params.id,
                req.body
            );

            return res.status(200).json({
                mensagem: "Insumo atualizado com sucesso",
                insumo
            });
        } catch (error) {
            const status = error.message.includes("não encontrado") ? 404 : 400;
            return res.status(status).json({
                mensagem: `Falha ao atualizar insumo: ${error.message}`
            });
        }
    }
}

export default InsumoController;