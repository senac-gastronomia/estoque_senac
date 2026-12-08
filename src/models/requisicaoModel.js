import { connAdmin } from "../config/database.js";

class RequisicaoModel {

    static async criar(id_usuario, dados) {
        const {
            data,
            error
        } = await connAdmin
            .from("requisicao")
            .insert({
                id_usuario: id_usuario,
                data_prevista_uso: dados.data_prevista_uso,
                status: dados.status,
                prioridade: dados.prioridade,
                obs: dados.obs
            })
            .select()
            .single();

        if (error) throw error;

        return data;
    }

}

export default RequisicaoModel;
