import { renderSaida } from "./renderSaida.js";
import { editar } from "./editar.js";

export function criarAcoesRapidas() {
    const wrapper = document.createElement('div');
    wrapper.className = 'acoes-rapidas-wrapper';

    wrapper.innerHTML = `
        <style>
            .acoes-rapidas-card {
                background: #ffffff;
                border: 1px solid #e5e5e5;
                border-radius: 12px;
                padding: 24px;
                font-family: Arial, sans-serif;
                box-shadow: 0 2px 4px rgba(0,0,0,0.02);
                box-sizing: border-box;
                width: 100%;
                max-width: 400px;
            }
            .acoes-rapidas-card h2 {
                margin: 0 0 20px 0;
                font-size: 18px;
                color: #111111;
                font-weight: bold;
            }
            .acao-btn-group {
                display: flex;
                flex-direction: column;
                gap: 16px;
            }
            .acao-btn-custom {
                display: flex;
                align-items: center;
                gap: 16px;
                padding: 16px 20px;
                border-radius: 8px;
                border: none;
                cursor: pointer;
                text-align: left;
                transition: transform 0.1s ease, filter 0.2s ease;
                width: 100%;
            }
            .acao-btn-custom:active {
                transform: scale(0.98);
            }
            .acao-btn-custom:hover {
                filter: brightness(0.95);
            }
            
            /* Estilo Laranja (Entrada) */
            .btn-laranja {
                background-color: #ffedd5;
            }
            .btn-laranja .acao-title {
                color: #ea580c;
            }

            /* Estilo Azul (Saída) */
            .btn-azul {
                background-color: #dbeafe;
            }
            .btn-azul .acao-title {
                color: #2563eb;
            }

            .acao-icon-wrapper {
                display: flex;
                align-items: center;
                justify-content: center;
            }
            
            .acao-icon-img {
                width: 32px;
                height: 32px;
                object-fit: contain;
            }

            .acao-text-group {
                display: flex;
                flex-direction: column;
                gap: 4px;
            }
            .acao-title {
                font-size: 16px;
                font-weight: bold;
                margin: 0;
            }
            .acao-subtitle {
                font-size: 13px;
                color: #666666;
                margin: 0;
            }
        </style>

        <div class="acoes-rapidas-card">
            <h2>Ações Rápidas</h2>
            
            <div class="acao-btn-group">
                <!-- Botão Laranja: Registrar entrada -->
                <button type="button" id="registrar-entrada" class="acao-btn-custom btn-laranja">
                    <div class="acao-icon-wrapper">
                        <img src="/public/assets/entrada.laranja.png" alt="Entrada" class="acao-icon-img" onerror="this.style.display='none'">
                    </div>
                    <div class="acao-text-group">
                        <span class="acao-title">Registrar entrada</span>
                        <span class="acao-subtitle">Registrar entrada no estoque</span>
                    </div>
                </button>

                <!-- Botão Azul: Registrar saída -->
                <button type="button" id="registrar-saida" class="acao-btn-custom btn-azul">
                    <div class="acao-icon-wrapper">
                        <img src="/public/assets/saida.azul.png" alt="Saída" class="acao-icon-img" onerror="this.style.display='none'">
                    </div>
                    <div class="acao-text-group">
                        <span class="acao-title">Registrar saída</span>
                        <span class="acao-subtitle">Retirar produto do estoque</span>
                    </div>
                </button>
                <!-- Botão roxo: Editar -->
                <button type="button" id="editar" class="btnEditar">
                    <div class="acao-icon-wrapper">
                       
                    </div>
                    <div class="acao-text-group">
                        <span class="acao-title">Editar</span>
                        <span class="acao-subtitle">edite produto do estoque</span>
                    </div>
                </button>
            </div>
        </div>
    `;

    // Evento do botão Registrar Entrada
    const buttonEntrada = wrapper.querySelector("#registrar-entrada");
    buttonEntrada.addEventListener("click", (e) => {
        e.preventDefault();
        alert("Abrir modal de Registrar Entrada");
    });

    // Evento do botão Registrar Saída
    const buttonSaida = wrapper.querySelector("#registrar-saida");
    buttonSaida.addEventListener("click", (e) => {
        e.preventDefault();

        // Remove modal anterior caso já esteja aberto para não duplicar
        const modalExistente = document.querySelector('.modal-saida-container');
        if (modalExistente) modalExistente.remove();

        // Cria e injeta o modal na tela
        const modalSaida = renderSaida();
        if (modalSaida) {
            document.body.appendChild(modalSaida);
        }
    });

    // Evento do botão Registrar Saída
    const btnEditar = wrapper.querySelector("#editar");
    btnEditar.addEventListener("click", (e) => {
        e.preventDefault();

        // Remove modal anterior caso já esteja aberto para não duplicar
        const modalExistencia = document.querySelector('.modal-fechar-container');
        if (modalExistencia) modalExistencia.remove();

        // Cria e injeta o modal na tela
        const modalEditar = editar();
        if (modalEditar) {
            document.body.appendChild(modalEditar);
        }
    });



    return wrapper;
}

// Função exportada para ser chamada pelo roteador da SPA
export function montarAcoesRapidas() {
    const container = document.getElementById('acoes-rapidas-container');
    if (container) {
        container.innerHTML = '';
        container.appendChild(criarAcoesRapidas());
    }
}

// Executa tanto no carregamento inicial quanto se o script for injetado dinamicamente
if (document.readyState === 'loading') {
    document.addEventListener("DOMContentLoaded", montarAcoesRapidas);
} else {
    montarAcoesRapidas();
}
