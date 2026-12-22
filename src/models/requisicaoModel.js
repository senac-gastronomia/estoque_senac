import { connAdmin } from "../config/database.js";

class RequisicaoModel {

    static async criar(id_usuario, dados) {
        const { data, error } = await connAdmin
            .from("requisicao")
            .insert({
                id_usuario,
                data_prevista_uso: dados.data_prevista_uso,
                status: dados.status,
                prioridade: dados.prioridade,
                obs: dados.obs
            })
            .select("id_requisicao, id_usuario, data_solicitacao, data_prevista_uso, status, prioridade, obs")
            .single();

        if (error) throw error;

        return data;
    }

    static async inserirItens(fk_requisicao, itens) {
        const linhas = itens.map((item) => ({
            fk_requisicao,
            fk_insumo: item.fk_insumo,
            quantidade: item.quantidade,
            obs: item.obs
        }));

        const { data, error } = await connAdmin
            .from("requisicao_insumo")
            .insert(linhas)
            .select("fk_requisicao, fk_insumo, quantidade, obs");

        if (error) throw error;

        return data ?? [];
    }

    static async remover(id_requisicao) {
        const { error } = await connAdmin
            .from("requisicao")
            .delete()
            .eq("id_requisicao", id_requisicao);

        if (error) throw error;
    }

    static async listarInsumosDisponiveis() {
        const { data, error } = await connAdmin
            .from("insumo")
            .select("id_insumo, nome, descricao, unidade_medida, quantidade_disponivel")
            .order("nome", { ascending: true });

        if (error) throw error;

        return data ?? [];
    }

    static async buscarInsumosPorIds(ids) {
        if (!Array.isArray(ids) || ids.length === 0) {
            return [];
        }

        const { data, error } = await connAdmin
            .from("insumo")
            .select("id_insumo, nome, descricao, unidade_medida")
            .in("id_insumo", ids);

        if (error) throw error;

        return data ?? [];
    }

    static async listarPorUsuario(id_usuario) {
        const { data, error } = await connAdmin
            .from("requisicao")
            .select("id_requisicao, id_usuario, data_solicitacao, data_prevista_uso, status, prioridade, obs")
            .eq("id_usuario", id_usuario)
            .order("data_solicitacao", { ascending: false });

        if (error) throw error;

        return data ?? [];
    }

    static async listarTodas(status = null) {
        let query = connAdmin
            .from("requisicao")
            .select("id_requisicao, id_usuario, data_solicitacao, data_prevista_uso, status, prioridade, obs")
            .order("data_solicitacao", { ascending: false });

        if (status) {
            query = query.eq("status", status);
        }

        const { data, error } = await query;

        if (error) throw error;

        return data ?? [];
    }

    static async listarItensPorRequisicoes(idsRequisicoes) {
        const mapa = new Map();

        if (!Array.isArray(idsRequisicoes) || idsRequisicoes.length === 0) {
            return mapa;
        }

        const { data: vinculos, error: erroVinculos } = await connAdmin
            .from("requisicao_insumo")
            .select("fk_requisicao, fk_insumo, quantidade, obs")
            .in("fk_requisicao", idsRequisicoes);

        if (erroVinculos) throw erroVinculos;

        if (!vinculos || vinculos.length === 0) {
            return mapa;
        }

        const idsInsumos = [...new Set(vinculos.map((v) => v.fk_insumo).filter(Boolean))];
        const insumos = await this.buscarInsumosPorIds(idsInsumos);
        const mapaInsumos = new Map(insumos.map((ins) => [ins.id_insumo, ins]));

        vinculos.forEach((v) => {
            const ins = mapaInsumos.get(v.fk_insumo);
            const lista = mapa.get(v.fk_requisicao) || [];

            lista.push({
                fk_insumo: v.fk_insumo,
                nome: ins?.nome || `Insumo #${v.fk_insumo}`,
                descricao: ins?.descricao || "",
                unidade_medida: ins?.unidade_medida || "",
                quantidade: Number(v.quantidade),
                obs: v.obs || ""
            });

            mapa.set(v.fk_requisicao, lista);
        });

        mapa.forEach((lista) => {
            lista.sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
        });

        return mapa;
    }

    static async buscarPorId(id_requisicao) {
        const { data, error } = await connAdmin
            .from("requisicao")
            .select("id_requisicao, id_usuario, data_solicitacao, data_prevista_uso, status, prioridade, obs")
            .eq("id_requisicao", id_requisicao)
            .maybeSingle();

        if (error) throw error;

        return data;
    }

    static async atualizarStatus(id_requisicao, status) {
        const { data, error } = await connAdmin
            .from("requisicao")
            .update({ status })
            .eq("id_requisicao", id_requisicao)
            .select("id_requisicao, id_usuario, data_solicitacao, data_prevista_uso, status, prioridade, obs")
            .single();

        if (error) throw error;

        return data;
    }

    static async listarUsuariosPorIds(ids) {
        if (!Array.isArray(ids) || ids.length === 0) {
            return [];
        }

        const { data, error } = await connAdmin
            .from("usuario")
            .select("id_usuario, perfil_usuario, num_registro")
            .in("id_usuario", ids);

        if (error) throw error;

        return data ?? [];
    }

    static async listarMapaAuthUsuarios() {
        const mapa = new Map();

        try {
            const { data, error } = await connAdmin.auth.admin.listUsers({
                page: 1,
                perPage: 1000
            });

            if (error || !Array.isArray(data?.users)) {
                return mapa;
            }

            data.users.forEach((user) => {
                const nomeMeta =
                    user.user_metadata?.full_name ||
                    user.user_metadata?.name ||
                    "";

                mapa.set(user.id, {
                    email: user.email || "",
                    nome: nomeMeta
                });
            });
        } catch {
            return mapa;
        }

        return mapa;
    }

}

export default RequisicaoModel;