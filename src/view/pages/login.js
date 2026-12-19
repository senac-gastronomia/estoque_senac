const CHAVE_TEMA = 'tema-aplicacao';
const temaSalvo = localStorage.getItem(CHAVE_TEMA) === 'dark'
    ? 'dark'
    : 'light';
document.documentElement.setAttribute('data-theme', temaSalvo);
document.body.classList.toggle('dark-theme', temaSalvo === 'dark');

const hashParams = new URLSearchParams(window.location.hash.substring(1));
const accessToken = hashParams.get('access_token');

if (accessToken) {
    window.history.replaceState({}, document.title, window.location.pathname);

    fetch('/autenticacao/microsoft/validar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ access_token: accessToken })
    })
        .then(async (res) => {
            const dados = await res.json();
            if (!res.ok) {
                throw new Error(dados.erro || 'Erro ao validar acesso.');
            }
            localStorage.setItem('token', accessToken);
            localStorage.setItem('usuario', JSON.stringify(dados.dadosUsuario));
            window.location.href = dados.destino;
        })
        .catch((err) => {
            alert(err.message);
        });
}

const params = new URLSearchParams(window.location.search);
const erroOAuth = params.get('error_description') || params.get('erro');
if (erroOAuth) {
    alert(decodeURIComponent(erroOAuth.replace(/\+/g, ' ')));
    window.history.replaceState({}, document.title, window.location.pathname);
}

const app = document.getElementById('app');

const background = document.createElement('div');
background.className = 'background';

const divison = document.createElement('div');
divison.className = 'division';

const loginScreen = document.createElement('div');
loginScreen.className = 'loginScreen';

// --- LADO ESQUERDO ---
const containerLeft = document.createElement('div');
containerLeft.className = 'containerLeft';

const logoSenacContainer = document.createElement('div');
logoSenacContainer.className = 'logoSenacContainer';

const senacLogo = document.createElement('img');
senacLogo.className = 'senacLogo';
senacLogo.src = '/public/assets/senac.colorido.png';
senacLogo.alt = 'Logo Senac';

const textLogo1 = document.createElement('p');
textLogo1.innerHTML = '<b class="textLogoB">EDUCAÇÃO</b> QUE TRANSFORMA';
const textLogo2 = document.createElement('p');
textLogo2.innerHTML = '<b class="textLogoB">ESTOQUE</b> QUE ORGANIZA.';

const estoqueCard = document.createElement('div');
estoqueCard.className = 'estoqueCard';

const estoqueImgContainer = document.createElement('div');
estoqueImgContainer.className = 'imgContainer';

const estoqueImg = document.createElement('img');
estoqueImg.src = '/public/assets/caixa_preta.png';
estoqueImg.alt = 'Caixa Estoque';

const estoqueText = document.createElement('p');
estoqueText.innerHTML = '<u class="textEstoqueB">ESTOQUE</u>';

const suportContainer = document.createElement('div');
suportContainer.className = 'suportContainer';

const suportContainerImg = document.createElement('div');
suportContainerImg.className = 'suportContainerImg';
const suportImg = document.createElement('img');
suportImg.src = '/public/assets/suporte.png';
suportImg.alt = 'Suporte';

const suportTextos = document.createElement('div');
suportTextos.className = 'suportTextos';
const suportTxt1 = document.createElement('b');
suportTxt1.textContent = 'Precisa de ajuda?';
const suportTxt2 = document.createElement('p');
suportTxt2.textContent = 'Entre em contato com o suporte do Senac.';
suportTextos.append(suportTxt1, suportTxt2);

app.appendChild(loginScreen);
loginScreen.appendChild(background);
loginScreen.appendChild(divison);
divison.appendChild(containerLeft);

containerLeft.appendChild(logoSenacContainer);
logoSenacContainer.appendChild(senacLogo);
logoSenacContainer.appendChild(textLogo1);
logoSenacContainer.appendChild(textLogo2);

containerLeft.appendChild(estoqueCard);
estoqueCard.appendChild(estoqueImgContainer);
estoqueImgContainer.appendChild(estoqueImg);
estoqueCard.appendChild(estoqueText);

containerLeft.appendChild(suportContainer);
suportContainer.appendChild(suportContainerImg);
suportContainerImg.appendChild(suportImg);
suportContainer.appendChild(suportTextos);

// --- LADO DIREITO (CARD DE LOGIN) ---
const containerRight = document.createElement('div');
containerRight.className = 'containerRight';

const loginContainer = document.createElement('div');
loginContainer.className = 'loginContainer';

const loginImgContainer = document.createElement('div');
loginImgContainer.className = 'loginImgContainer';

const loginImg = document.createElement('img');
loginImg.className = 'loginAvatarImg';
loginImg.src = '/public/assets/icone.login.png';
loginImg.alt = 'Usuário';

const LoginTxt = document.createElement('div');
LoginTxt.className = 'LoginTxt';

const titulo = document.createElement('h1');
titulo.className = 'titulo';
titulo.textContent = 'Acesse sua conta';

const subTitulo = document.createElement('h3');
subTitulo.className = 'subTitulo';
subTitulo.innerHTML = 'Entre com suas <span class="subTituloP">credenciais</span> para continuar';

// Botão único: Logar com Microsoft
const microsoftWrapper = document.createElement('div');
microsoftWrapper.className = 'microsoftBtnWrapper';

const btnMicrosoft = document.createElement('button');
btnMicrosoft.type = 'button';
btnMicrosoft.className = 'btn-microsoft';
btnMicrosoft.innerHTML = `
    <svg width="20" height="20" viewBox="0 0 21 21" xmlns="http://www.w3.org/2000/svg">
        <rect x="1" y="1" width="9" height="9" fill="#f25022"/>
        <rect x="1" y="11" width="9" height="9" fill="#00a4ef"/>
        <rect x="11" y="1" width="9" height="9" fill="#7fba00"/>
        <rect x="11" y="11" width="9" height="9" fill="#ffb900"/>
    </svg>
    <span>Logar com Microsoft</span>
`;

btnMicrosoft.addEventListener('click', () => {
    window.location.assign('/autenticacao/microsoft');
});

microsoftWrapper.appendChild(btnMicrosoft);

// Rodapé exclusivo para colaboradores
const alertaExclusivo = document.createElement('div');
alertaExclusivo.className = 'alertaExclusivo';

const imgAlerta = document.createElement('img');
imgAlerta.src = '/public/assets/certo.png';
imgAlerta.alt = 'Acesso exclusivo';

const alertaTxt = document.createElement('p');
alertaTxt.textContent = 'Acesso exclusivo para colaboradores.';

divison.appendChild(containerRight);
containerRight.appendChild(loginContainer);

loginContainer.appendChild(loginImgContainer);
loginImgContainer.appendChild(loginImg);
loginImgContainer.appendChild(LoginTxt);
LoginTxt.appendChild(titulo);
LoginTxt.appendChild(subTitulo);

loginContainer.appendChild(microsoftWrapper);

loginContainer.appendChild(alertaExclusivo);
alertaExclusivo.appendChild(imgAlerta);
alertaExclusivo.appendChild(alertaTxt);

const botaoTema = document.createElement('button');
botaoTema.type = 'button';
botaoTema.className = 'login-theme-toggle';

const iconeTema = document.createElement('span');
iconeTema.className = 'login-theme-icon';
iconeTema.setAttribute('aria-hidden', 'true');
iconeTema.innerHTML = `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
        <path class="bulb-glass" d="M9 17h6c0-1.3.5-2.3 1.4-3.1a5.8 5.8 0 1 0-8.8 0C8.5 14.7 9 15.7 9 17Z" />
        <path d="M9 17h6m-5.5 2.5h5m-3.5 2.5h2" />
        <path class="bulb-filament" d="m10 10.5 2 2 2-2" />
        <path class="bulb-rays" d="M12 1.5v2m-7.2 1.3 1.4 1.4M2 12h2m16 0h2m-4.2-5.8 1.4-1.4" />
    </svg>
`;

const textoTema = document.createElement('span');
textoTema.className = 'login-theme-label';

botaoTema.append(iconeTema, textoTema);
loginScreen.appendChild(botaoTema);

function atualizarBotaoTema(tema) {
    const temaClaroAtivo = tema !== 'dark';

    iconeTema.classList.toggle('is-on', temaClaroAtivo);
    textoTema.textContent = temaClaroAtivo ? 'Tema escuro' : 'Tema claro';
    botaoTema.setAttribute(
        'aria-label',
        temaClaroAtivo ? 'Ativar tema escuro' : 'Ativar tema claro'
    );
    botaoTema.title = temaClaroAtivo ? 'Ativar tema escuro' : 'Ativar tema claro';
}

function alternarTemaLogin() {
    const novoTema = document.documentElement.getAttribute('data-theme') === 'dark'
        ? 'light'
        : 'dark';

    localStorage.setItem(CHAVE_TEMA, novoTema);
    document.documentElement.setAttribute('data-theme', novoTema);
    document.body.classList.toggle('dark-theme', novoTema === 'dark');
    atualizarBotaoTema(novoTema);
}

botaoTema.addEventListener('click', alternarTemaLogin);
atualizarBotaoTema(temaSalvo);

window.addEventListener('storage', evento => {
    if (evento.key !== CHAVE_TEMA) return;

    const tema = evento.newValue === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', tema);
    document.body.classList.toggle('dark-theme', tema === 'dark');
    atualizarBotaoTema(tema);
});