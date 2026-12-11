import LocalArmazenamentoModel from "../models/localArmazenamentoModel.js";

class LocalArmazenamentoService {
    static async cadastrar(idUsuario, dados) {
        const nomeLimpo = dados.nome?.trim();
        const tipoLimpo = dados.tipo?.trim();

        if (!nomeLimpo || !tipoLimpo) {
            throw new Error("Nome e tipo do local de armazenamento são obrigatórios.");
        }

        const payload = {
            nome: nomeLimpo,
            tipo: tipoLimpo,
            temperatura_referencia: dados.temperatura_referencia ?? null,
            descricao: dados.descricao?.trim() || null,
            ativo: true,
            id_usuario: idUsuario
        };

        return await LocalArmazenamentoModel.cadastrar(payload);
    }

    static async listarAtivos() {
        return await LocalArmazenamentoModel.listarAtivos();
    }
}

export default LocalArmazenamentoService;