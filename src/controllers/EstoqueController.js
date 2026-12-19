function obterHeaders() {
    const token =
        localStorage.getItem("token") ||
        localStorage.getItem("access_token") ||
        sessionStorage.getItem("token") ||
        "";

    return {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {})
    };
}

function extrairMensagemErro(json, padrao) {
    return json.mensagem || json.erro || json.message || padrao;
}

export const EstoqueController = {
    dados: {
        indicadores: {},
        insumos: [],
        movimentacoes: [],
        locais: []
    },

    async carregarDados() {
        const headers = obterHeaders();

        const resInsumos = await fetch("/insumos", { headers });
        const jsonInsumos = await resInsumos.json().catch(() => ({}));
        if (!resInsumos.ok) {
            throw new Error(extrairMensagemErro(jsonInsumos, "Erro ao carregar insumos do servidor."));
        }

        let locais = [];
        try {
            const resLocais = await fetch("/locais", { headers });
            if (resLocais.ok) {
                const jsonLocais = await resLocais.json();
                locais = Array.isArray(jsonLocais) ? jsonLocais : jsonLocais.locais || [];
            }
        } catch {
            locais = [];
        }

        // Busca as movimentações recentes se a rota de relatório estiver acessível
        let movimentacoes = [];
        try {
            const resMov = await fetch("/relatorios/movimentacoes-recentes?limite=8", { headers });
            if (resMov.ok) {
                const jsonMov = await resMov.json();
                movimentacoes = Array.isArray(jsonMov) ? jsonMov : jsonMov.movimentacoes || [];
            }
        } catch {
            movimentacoes = [];
        }

        const listaInsumos = Array.isArray(jsonInsumos)
            ? jsonInsumos
            : jsonInsumos.insumos || [];

        const indicadores = jsonInsumos.indicadores || {
            totalInsumos: listaInsumos.length,
            totalItens: listaInsumos.reduce((acc, i) => {
                if (Array.isArray(i.itens)) return acc + i.itens.length;
                if (Array.isArray(i.estoqueItens)) return acc + i.estoqueItens.length;
                return acc + Number(i.quantidade_itens ?? 0);
            }, 0),
            abaixoMinimo: listaInsumos.filter((i) => {
                const disp = Number(i.quantidade_disponivel ?? 0);
                const min = Number(i.estoque_minimo ?? 0);
                return disp > 0 && disp < min;
            }).length,
            estoqueVazio: listaInsumos.filter((i) => {
                return Number(i.quantidade_disponivel ?? 0) <= 0;
            }).length
        };

        this.dados = {
            insumos: listaInsumos,
            movimentacoes,
            indicadores,
            locais
        };

        return this.dados;
    },

    obterDados() {
        return this.dados;
    },

    async listarItensInsumo(id) {
        const res = await fetch(`/insumos/${id}/itens`, { headers: obterHeaders() });
        const json = await res.json().catch(() => ({}));
        if (!res.ok) {
            throw new Error(extrairMensagemErro(json, "Erro ao carregar itens do insumo."));
        }
        return json;
    },

    async cadastrar(dados) {
        const res = await fetch("/cadastrar/insumo", {
            method: "POST",
            headers: obterHeaders(),
            body: JSON.stringify(dados)
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok) {
            throw new Error(extrairMensagemErro(json, "Erro ao cadastrar insumo."));
        }
        await this.carregarDados();
        return json;
    },

    async editar(id, dados) {
        const res = await fetch(`/insumos/${id}`, {
            method: "PUT",
            headers: obterHeaders(),
            body: JSON.stringify(dados)
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok) {
            throw new Error(extrairMensagemErro(json, "Erro ao editar insumo."));
        }
        await this.carregarDados();
        return json;
    },

    async registrarEntrada(id, payload) {
        const res = await fetch(`/insumos/${id}/entrada`, {
            method: "POST",
            headers: obterHeaders(),
            body: JSON.stringify(payload)
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok) {
            throw new Error(extrairMensagemErro(json, "Erro ao registrar entrada."));
        }
        await this.carregarDados();
        return json;
    },

    async registrarSaida(id, payload) {
        const res = await fetch(`/insumos/${id}/saida`, {
            method: "POST",
            headers: obterHeaders(),
            body: JSON.stringify(payload)
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok) {
            throw new Error(extrairMensagemErro(json, "Erro ao registrar saída."));
        }
        await this.carregarDados();
        return json;
    },

    async cadastrarCategoria(dados) {
        const res = await fetch("/cadastrar/categoria", {
            method: "POST",
            headers: obterHeaders(),
            body: JSON.stringify(dados)
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok) {
            throw new Error(extrairMensagemErro(json, "Erro ao cadastrar categoria."));
        }
        return json;
    },

    async cadastrarLocal(dados) {
        const res = await fetch("/cadastrar/local", {
            method: "POST",
            headers: obterHeaders(),
            body: JSON.stringify(dados)
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok) {
            throw new Error(extrairMensagemErro(json, "Erro ao cadastrar local."));
        }
        await this.carregarDados();
        return json;
    },

    filtrarInsumos(termo, status) {
        const lista = this.dados.insumos || [];
        const busca = (termo || "").toLowerCase();

        return lista.filter((item) => {
            const nome = String(item.nome || "").toLowerCase();
            const categoria = String(item.categoria?.nome || "").toLowerCase();
            const disp = Number(item.quantidade_disponivel ?? 0);
            const min = Number(item.estoque_minimo ?? 0);

            const correspondeBusca = nome.includes(busca) || categoria.includes(busca);

            let situacao = "normal";
            if (disp <= 0) situacao = "vazio";
            else if (disp < min) situacao = "abaixo";

            return correspondeBusca && (status === "todos" || situacao === status);
        });
    }
};

export default EstoqueController;