const menuItems = [
  { icon: '/public/assets/icons8-home-50.png', alt: 'Home Icon', text: 'Dashboard', className: 'btn-dashboard', url: '/src/view/auxiliar.dashboard.html' },
  { icon: '/public/assets/calendario.png', alt: 'Agenda Icon', text: 'Agenda', className: '', url: 'auxiliar.agenda.html' },
  { icon: '/public/assets/estoque.sem-fundo.png', alt: 'Estoque Icon', text: 'Estoque', className: '', url: 'estoque.html' },
  { icon: '/public/assets/carrinho_deposito.png', alt: 'Inventario Icon', text: 'Inventário', className: '', url: 'InventarioEstoque.html' },
  { icon: '/public/assets/transferir.preto.png', alt: 'Movimentações Icon', text: 'Movimentações', className: '', url: '/movimentacoes-recentes' },
  { icon: '/public/assets/icons8-clipboard-50.png', alt: 'Solicitacoes Icon', text: 'Solicitações', className: '', url: '/src/view/solicitacoes-cozinha.html' },
  { icon: '/public/assets/icons8-graph-axes-24.png', alt: 'Relatório Icon', text: 'Relatório', className: '', url: '/src/view/relatoriosAuxiliar.html' },
];

const aside = document.createElement('aside');
aside.className = 'sidebar collapsed';

const header = document.createElement('header');
header.className = 'sidebar-header';

const logo = document.createElement('img');
logo.className = 'logo-img';
logo.alt = 'Logo Senac';

function atualizarLogoSidebar() {
  const tema = document.documentElement.getAttribute('data-theme');
  logo.src = tema === 'dark'
    ? '/public/assets/logo-SENAC.png'
    : '/public/assets/senac.colorido.png';
}

atualizarLogoSidebar();

const observadorTema = new MutationObserver(atualizarLogoSidebar);
observadorTema.observe(document.documentElement, {
  attributes: true,
  attributeFilter: ['data-theme']
});

header.appendChild(logo);

const nav = document.createElement('nav');

menuItems.forEach(item => {
  const button = document.createElement('button');
  if (item.className) button.className = item.className;

  if (item.url) {
    const paginaAtual = window.location.pathname.split('/').pop().toLowerCase();
    const paginaItem = item.url.split('/').pop().toLowerCase();

    if (
      window.location.pathname === item.url ||
      (paginaItem && paginaAtual === paginaItem)
    ) {
      button.classList.add('active');
    }
  }

  button.addEventListener('click', () => {
    if (item.url) {
      window.location.href = item.url;
    } else {
      console.warn('URL não definida para este botão.');
    }
  });

  const outerSpan = document.createElement('span');

  const img = document.createElement('img');
  img.src = item.icon;
  img.alt = item.alt;

  const textSpan = document.createElement('span');
  textSpan.textContent = item.text;

  outerSpan.appendChild(img);
  outerSpan.appendChild(textSpan);
  button.appendChild(outerSpan);

  nav.appendChild(button);
});

const footer = document.createElement('div');
footer.className = 'sidebar-footer';

const chapeuImg = document.createElement('img');
chapeuImg.className = 'chapeu-img';
chapeuImg.src = '/public/assets/icons8-chapéu-de-chef-90.png';
chapeuImg.alt = 'Chapéu Chef';

const infoDiv = document.createElement('div');
infoDiv.className = 'info';

const span1 = document.createElement('span');
span1.innerHTML = '<strong>Cozinha Pedagógica Senac</strong>';

const span2 = document.createElement('span');
span2.textContent = 'Unidade: Senac Sorocaba';

const span3 = document.createElement('span');
span3.textContent = 'Setor: Cozinha Pedagógica';

infoDiv.appendChild(span1);
infoDiv.appendChild(span2);
infoDiv.appendChild(span3);

footer.appendChild(chapeuImg);
footer.appendChild(infoDiv);

aside.appendChild(header);
aside.appendChild(nav);
aside.appendChild(footer);

document.body.appendChild(aside);

const overlay = document.createElement('div');
overlay.className = 'sidebar-overlay';
document.body.appendChild(overlay);

document.addEventListener('DOMContentLoaded', () => {
  const menuBtn = document.querySelector('.navbar-menu-btn');

  if (menuBtn) {
    menuBtn.addEventListener('click', () => {
      aside.classList.toggle('collapsed');
      overlay.classList.toggle('active');
    });
  }

  overlay.addEventListener('click', () => {
    aside.classList.add('collapsed');
    overlay.classList.remove('active');
  });
});