// src/services/cursoService.js
import CursoModel from "../models/cursoModel.js";

class CursoService {
    static async cadastrar(id_usuario, dados) {
        const { titulo, cargaHoraria, modalidade, formato } = dados;

        const tituloLimpo = titulo?.trim();
        const modalidadeLimpa = modalidade?.trim();
        const formatoLimpo = formato?.trim();

        if (!tituloLimpo || !cargaHoraria || !modalidadeLimpa || !formatoLimpo) {
            throw new Error("Todos os campos são obrigatórios!");
        }

        return await CursoModel.criar(id_usuario, {
            titulo: tituloLimpo,
            cargaHoraria,
            modalidade: modalidadeLimpa,
            formato: formatoLimpo
        });
    }

    static async editar(id_curso, dados) {
        const { titulo, cargaHoraria, modalidade, formato } = dados;

        const tituloLimpo = titulo?.trim();
        const modalidadeLimpa = modalidade?.trim();
        const formatoLimpo = formato?.trim();

        if (!tituloLimpo || !cargaHoraria || !modalidadeLimpa || !formatoLimpo) {
            throw new Error("Todos os campos são obrigatórios!");
        }

        return await CursoModel.atualizar(id_curso, {
            titulo: tituloLimpo,
            cargaHoraria,
            modalidade: modalidadeLimpa,
            formato: formatoLimpo
        });
    }

    static async listar() {
        return await CursoModel.listarTodos();
    }

    static async remover(id_curso) {
        return await CursoModel.remover(id_curso);
    }
}

export default CursoService;