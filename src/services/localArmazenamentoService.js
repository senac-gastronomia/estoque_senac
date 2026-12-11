import LocalArmazenamentoModel from "../models/localArmazenamentoModel.js";

class LocalArmazenamentoService {
    static async cadastrar(id_usuario, dados) {
        const {
            nome,
            tipo,
            temperatura_referencia,
            descricao,
            ativo
        } = dados;

        if (!nome || !tipo) {
            throw new Error("Os campos nome e tipo são obrigatórios!");
        }

        const nomeLimpo = nome.trim();
        const tipoLimpo = tipo.trim();
        const descricaoLimpa = descricao ? descricao.trim() : null;

        if (!nomeLimpo || !tipoLimpo) {
            throw new Error("Os campos nome e tipo são obrigatórios!");
        }

        let temperaturaNum = null;
        if (
            temperatura_referencia !== undefined &&
            temperatura_referencia !== null &&
            String(temperatura_referencia).trim() !== ""
        ) {
            temperaturaNum = Number(temperatura_referencia);
            if (Number.isNaN(temperaturaNum)) {
                throw new Error("A temperatura de referência deve ser um valor numérico!");
            }
        }

        const localExistente = await LocalArmazenamentoModel.buscarPorNome(nomeLimpo);
        if (localExistente) {
            throw new Error("Já existe um Local de Armazenamento com esse nome!");
        }

        return await LocalArmazenamentoModel.criar(id_usuario, {
            nome: nomeLimpo,
            tipo: tipoLimpo,
            temperatura_referencia: temperaturaNum,
            descricao: descricaoLimpa,
            ativo: ativo !== undefined ? Boolean(ativo) : true
        });
    }

    static async listar() {
        return await LocalArmazenamentoModel.listarTodos();
    }
}

export default LocalArmazenamentoService;