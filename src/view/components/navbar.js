
function criarNavbar() {
  const navbar = document.createElement('header');
  navbar.className = 'navbar-container';

  navbar.innerHTML = `
    <!-- Lado Esquerdo: Menu e Logótipo/Título -->
    <div class="navbar-left">
      <button class="navbar-menu-btn" title="Menu">
        <img src="/public/assets/lista.png" alt="Menu" class="navbar-icon-img" />
      </button>
      <div class="navbar-brand">
        <img src="/public/assets/caixa.png" alt="Logo" class="navbar-logo-img" />
        <div class="navbar-titles">
          <span class="navbar-title">Controle de Estoque</span>
          <span class="navbar-subtitle">Cozinha Pedagógica Senac</span>
        </div>
      </div>
    </div>

    <!-- Centro: Calendário e Data/Hora -->
    <div class="navbar-center">
      <img src="/public/assets/calendario.png" alt="Calendário" class="navbar-icon-img" />
      <div class="navbar-date-info">
        <span id="data-atual" class="navbar-date-main"></span>
        <span id="hora-atual" class="navbar-date-sub"></span>
      </div>
    </div>

    <!-- Lado Direito: Perfil do Utilizador -->
    <div class="navbar-right">

      <!-- NOVO: Botão de alternância de tema -->
      <button
        class="navbar-theme-btn"
        id="navbar-theme-btn"
        type="button"
        title="Ativar tema escuro"
        aria-label="Ativar tema escuro"
      >
        <span class="theme-icon is-on" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <path class="bulb-glass" d="M9 17h6c0-1.3.5-2.3 1.4-3.1a5.8 5.8 0 1 0-8.8 0C8.5 14.7 9 15.7 9 17Z" />
            <path d="M9 17h6m-5.5 2.5h5m-3.5 2.5h2" />
            <path class="bulb-filament" d="m10 10.5 2 2 2-2" />
            <path class="bulb-rays" d="M12 1.5v2m-7.2 1.3 1.4 1.4M2 12h2m16 0h2m-4.2-5.8 1.4-1.4" />
          </svg>
        </span>
      </button>

      <div class="navbar-user-icon-box">
        <img src="/public/assets/icone.png" alt="Utilizador" class="navbar-user-img" />
      </div>
      <div class="navbar-user-info">
        <span id="navbar-nome-usuario" class="navbar-user-name">Carregando...</span>
        <span id="navbar-perfil-usuario" class="navbar-user-role"></span>
      </div>
    </div>
  `;

  return navbar;
}


// ============================================
// NOVO: CONTROLE GLOBAL DE TEMA
// ============================================

const CHAVE_TEMA = 'tema-aplicacao';

function atualizarTemaVisual(tema) {
  document.documentElement.setAttribute('data-theme', tema);

  if (document.body) {
    document.body.classList.toggle('dark-theme', tema === 'dark');
  }

  atualizarIconeTema(tema);
}

// Aplica o tema escolhido
function aplicarTema(tema) {

  localStorage.setItem(CHAVE_TEMA, tema);

  atualizarTemaVisual(tema);
}

// Atualiza o ícone do botão
function atualizarIconeTema(tema) {

  document.querySelectorAll('.navbar-theme-btn').forEach(botao => {

    const icone = botao.querySelector('.theme-icon');

    if (icone) {
      icone.classList.toggle('is-on', tema !== 'dark');
    }

    botao.title = tema === 'dark'
      ? 'Ativar tema claro'
      : 'Ativar tema escuro';

    botao.setAttribute('aria-label', botao.title);

  });
}

// Alterna entre os temas
function alternarTema() {

  const temaAtual = document.documentElement.getAttribute('data-theme');

  const novoTema = temaAtual === 'dark' ? 'light' : 'dark';

  aplicarTema(novoTema);
}

// Carrega o tema salvo
function carregarTema() {

  const temaSalvo = localStorage.getItem(CHAVE_TEMA) === 'dark'
    ? 'dark'
    : 'light';

  atualizarTemaVisual(temaSalvo);
}

// Disponibiliza as funções globalmente
window.aplicarTema = aplicarTema;
window.alternarTema = alternarTema;


// Sincroniza o tema entre abas
window.addEventListener('storage', (evento) => {

  if (evento.key === CHAVE_TEMA && evento.newValue) {
    atualizarTemaVisual(evento.newValue === 'dark' ? 'dark' : 'light');
  }

});


// Função para atualizar data e hora (sem segundos)
function atualizarDataHora() {
  const agora = new Date();

  const data = agora.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  });

  const diaSemanaRaw = agora.toLocaleDateString('pt-BR', {
    weekday: 'long'
  });
  const diaSemana = diaSemanaRaw.charAt(0).toUpperCase() + diaSemanaRaw.slice(1);

  const hora = agora.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  });

  const elData = document.getElementById('data-atual');
  const elHora = document.getElementById('hora-atual');

  if (elData && elHora) {
    elData.textContent = data;
    elHora.textContent = `${diaSemana} ${hora}`;
  }
}

// Preenche o nome e o perfil na Navbar (e a saudação nos Dashboards, se existir na página)
async function carregarDadosUsuarioNavbar() {
  const paramsUrl = new URLSearchParams(window.location.search);
  const tokenDaUrl = paramsUrl.get('token');
  if (tokenDaUrl) {
    localStorage.setItem('token', tokenDaUrl);
    window.history.replaceState({}, document.title, window.location.pathname);
  }

  const token = localStorage.getItem('token');
  if (!token) return;

  try {
    const res = await fetch('/autenticacao/perfil', {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (!res.ok) return;

    const dados = await res.json();
    const nome = dados.nome || 'Usuário';
    const perfil = dados.perfil_usuario || '';

    const navNome = document.getElementById('navbar-nome-usuario');
    if (navNome) navNome.textContent = nome;

    const navPerfil = document.getElementById('navbar-perfil-usuario');
    if (navPerfil) navPerfil.textContent = perfil;

    const tituloSaudacao = document.getElementById('saudacao-usuario');
    if (tituloSaudacao) tituloSaudacao.textContent = `Olá, ${nome}!`;
  } catch (erro) {
    console.error('Erro ao carregar dados do usuário:', erro);
  }
}

// Inicialização da Navbar
document.addEventListener("DOMContentLoaded", () => {

  document.body.insertBefore(
    criarNavbar(),
    document.body.firstChild
  );

  // NOVO: Carrega o tema salvo
  carregarTema();

  // NOVO: Configura o botão de tema
  const botaoTema = document.getElementById('navbar-theme-btn');

  if (botaoTema) {
    botaoTema.addEventListener('click', alternarTema);
  }

  atualizarDataHora();
  setInterval(atualizarDataHora, 1000);
  carregarDadosUsuarioNavbar();
});
