import InventarioModel from "../models/inventarioModel.js";
import InsumoModel from "../models/insumoModel.js";
import MovEstoqueModel from "../models/movEstoqueModel.js";

class InventarioService {
    static async listarInventarios() {
        const registros = await InventarioModel.listarTodos();

        return registros.map((inv) => {
            const dataRef = inv.data_fim || inv.data_inicio;
            const dataObj = dataRef ? new Date(dataRef) : new Date();

            const hora = dataObj.toLocaleTimeString("pt-BR", {
                hour: "2-digit",
                minute: "2-digit"
            });
            const data = `${dataObj.getDate()}/${dataObj.getMonth() + 1}/${dataObj.getFullYear()}`;
            const dataISO = dataObj.toLocaleDateString("sv-SE");

            const itens = Array.isArray(inv.itens) ? inv.itens : [];
            const total = itens.length;
            const conferidos = itens.filter((it) => it.contagem_fisica !== null).length;

            // Conta quantos itens tiveram diferença entre contagem_fisica e saldo atual ou observação de divergência
            const diferencas = itens.filter((it) => {
                if (it.obs && String(it.obs).trim() !== "") return true;
                const saldoAtual = Number(it.insumo?.quantidade_disponivel ?? it.contagem_fisica);
                return Number(it.contagem_fisica) !== saldoAtual;
            }).length;

            const responsavel =
                inv.usuario?.nome ||
                inv.usuario?.email?.split("@")[0] ||
                "Auxiliar";

            return {
                id: inv.id_inventario,
                hora,
                data,
                dataISO,
                local: inv.local,
                conferidos,
                total,
                diferencas,
                situacao: inv.situacao || "Concluído",
                responsavel
            };
        });
    }

    static async concluirInventario(id_usuario, payload) {
        const {
            local = "Todos os locais",
            data_inicio = null,
            itens = [],
            atualizarSaldoDigital = true
        } = payload;

        if (!Array.isArray(itens) || itens.length === 0) {
            throw new Error("Nenhum item foi enviado para o inventário.");
        }

        const inventarioCriado = await InventarioModel.criar({
            data_inicio: data_inicio || new Date().toISOString(),
            data_fim: new Date().toISOString(),
            local,
            situacao: "Concluído",
            id_usuario: id_usuario || null
        });

        const itensParaInserir = itens.map((item) => {
            const saldoDigital = Number(item.saldoDigital || 0);
            const contagemFisica = Number(item.contagemFisica ?? 0);
            const diferenca = Number((contagemFisica - saldoDigital).toFixed(4));

            let obsFinal = item.observacao ? String(item.observacao).trim() : null;
            if (diferenca !== 0 && !obsFinal) {
                obsFinal = `Divergência de ${diferenca > 0 ? "+" : ""}${diferenca}`;
            }

            return {
                fk_inventario: inventarioCriado.id_inventario,
                fk_insumo: Number(item.id_insumo),
                contagem_fisica: contagemFisica,
                obs: obsFinal
            };
        });

        await InventarioModel.inserirItens(itensParaInserir);

        // Atualiza saldo digital e registra movimentação quando houver diferença
        if (atualizarSaldoDigital) {
            for (const item of itens) {
                const saldoDigital = Number(item.saldoDigital || 0);
                const contagemFisica = Number(item.contagemFisica ?? 0);
                const diferenca = Number((contagemFisica - saldoDigital).toFixed(4));

                if (diferenca === 0) continue;

                await InsumoModel.atualizar(Number(item.id_insumo), {
                    quantidade_disponivel: contagemFisica
                });

                try {
                    const tipoMov = diferenca > 0 ? "Entrada" : "Saida";
                    const motivo = item.observacao
                        ? `Ajuste de inventário: ${String(item.observacao).trim()}`
                        : "Ajuste de inventário";

                    await MovEstoqueModel.criar({
                        fk_insumo: Number(item.id_insumo),
                        tipo_mov: tipoMov,
                        quantidade: Math.abs(diferenca),
                        motivo,
                        id_usuario: id_usuario || null
                    });
                } catch (erroMov) {
                    console.warn("Aviso ao registrar movimentação de ajuste:", erroMov.message);
                }
            }
        }

        return inventarioCriado;
    }
}

export default InventarioService;