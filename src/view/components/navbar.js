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

  atualizarDataHora();
  setInterval(atualizarDataHora, 1000);
  carregarDadosUsuarioNavbar();
});