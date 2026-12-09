async function carregarSaudacaoUsuario() {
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

        // 1. Atualiza o título "Olá, Nome!" nos dashboards
        const tituloSaudacao = document.getElementById('saudacao-usuario');
        if (tituloSaudacao) {
            tituloSaudacao.textContent = `Olá, ${nome}!`;
        }

        // 2. Atualiza o nome e o perfil no canto direito da Navbar
        const navNome = document.getElementById('navbar-nome-usuario');
        if (navNome) {
            navNome.textContent = nome;
        }

        const navPerfil = document.getElementById('navbar-perfil-usuario');
        if (navPerfil) {
            navPerfil.textContent = perfil;
        }
    } catch (erro) {
        console.error('Erro ao carregar dados do usuário:', erro);
    }
}

document.addEventListener('DOMContentLoaded', carregarSaudacaoUsuario);