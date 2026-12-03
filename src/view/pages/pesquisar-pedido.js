import { PesquisarPedidoTable } from "../components/pesquisar.pedido.js";

const container = document.querySelector("#pesquisar-pedido-container");

const listaPedidos = [
    { numero: "000001", data: "20/04/2026", auxiliar: "Silvio Santos", status: "Comprado" },
    { numero: "000002", data: "25/04/2026", auxiliar: "Brasil H. Silva", status: "Pendente" },
    { numero: "000003", data: "27/04/2026", auxiliar: "Caramelo H. F. Carvalho", status: "Comprado" },
    { numero: "000004", data: "03/05/2026", auxiliar: "Coxinha S. Almeida", status: "Comprado" },
    { numero: "000005", data: "06/05/2026", auxiliar: "Feijoada Ferreira", status: "Pendente" },
    { numero: "000006", data: "10/05/2026", auxiliar: "Brigadeiro S. Costa", status: "Pendente" }
];

function renderizarPesquisarPedido(dadosFiltrados = listaPedidos, termoBusca = "") {
    container.innerHTML = `
        <div class="mp-page">

            <header class="mp-page-header">
                <div class="mp-page-icon">
                    <img src="/public/assets/lupa.png" alt="Pesquisar" class="mp-icon-img-lg">
                </div>

                <div>
                    <h1>Pesquisar pedido</h1>
                    <p>
                        Consulte e acompanhe o status das solicitações realizadas.
                    </p>
                </div>
            </header>

            ${PesquisarPedidoTable(dadosFiltrados)}

        </div>
    `;

    const inputBusca = container.querySelector("#busca-numero-pedido");
    if (inputBusca) {
        inputBusca.value = termoBusca;
        inputBusca.focus();
        inputBusca.setSelectionRange(termoBusca.length, termoBusca.length);
    }
}

renderizarPesquisarPedido();

container.addEventListener("input", (event) => {
    if (event.target.id !== "busca-numero-pedido") return;

    const termo = event.target.value;
    const filtrados = listaPedidos.filter(p =>
        p.numero.toLowerCase().includes(termo.toLowerCase()) ||
        p.auxiliar.toLowerCase().includes(termo.toLowerCase())
    );

    renderizarPesquisarPedido(filtrados, termo);
});

container.addEventListener("click", (event) => {
    const button = event.target.closest('[data-action="ver-pedido"]');
    if (!button) return;

    const numeroPedido = button.dataset.pedido;
    window.location.assign(`/ver-pedido?pedido=${encodeURIComponent(numeroPedido)}`);
});