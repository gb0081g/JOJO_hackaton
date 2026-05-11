function render_combats(combats) {
  const container = document.getElementById('Tcores');
  let conteudoHtml = '';

  for (let i = 0; i < combats.length; i++) {
    conteudoHtml += `
        <div class="combat">
            <div class="todasCombats">
                <img src="${combats[i].foto_joestar || 'https://via.placeholder.com/40'}"
                     style="width:40px; height:40px; border-radius:50%;"/>

                ${combats[i].nome_joestar} |
                ${combats[i].data_formatada} |
                ${combats[i].tipo_habilidade} |
                ${combats[i].inimigo} |
                ${combats[i].duracao_min} |
            </div>

            <div class="comentarios">
                <img class="iconComentarios" src="/imgs/comentario.svg">
                <p class="total-comentarios">${combats[i].total_comentarios}</p>

                <img class="iconLikes" src="/imgs/coracao.svg">
                <p class="total-likes">${combats[i].total_likes}</p>
            </div>
        </div>
        `;
  }

  container.innerHTML = conteudoHtml;
}

let todosCombats = [];
let filtrados = [];
let paginaAtual = 1;
const limite = 4;

async function carregarTudo() {
  const res = await fetch("http://localhost:3001/api/combats");
  todosCombats = await res.json();

  aplicarFiltro();
}

async function carregarPagina() {
  const res = await fetch(`http://localhost:3001/api/combats?page=${paginaAtual}&limit=${limite}`);
  const dados = await res.json();

  todosCombats = dados; 

  render_combats(dados);
  atualizarBotoes(dados.length);
}

function filtrarTipo(tipo) {
  if (!tipo) {
    render_combats(todosCombats);
    return;
  }

  const filtrados = todosCombats.filter(c => c.tipo_habilidade === tipo);

  render_combats(filtrados);
}

function atualizarBotoes(qtdRecebida) {
  const btnAnterior = document.getElementById('btnAnterior');
  const btnProximo = document.getElementById('btnProximo');

  btnAnterior.disabled = paginaAtual === 1;
  btnProximo.disabled = qtdRecebida < limite;
}

function proximaPagina() {
  paginaAtual++;
  carregarPagina();
}

function paginaAnterior() {
  if (paginaAtual > 1) {
    paginaAtual--;
    carregarPagina();
  }
}

carregarPagina();


function abrirLogin() {
  document.getElementById("overlay").style.display = "flex";
}

function fecharLogin() {
  document.getElementById("overlay").style.display = "none";
}

function atualizarUsuario(user) {
  document.getElementById("Username").innerText = user.nome;
  document.getElementById("logoImg").src = user.foto;
  document.getElementById("NumA").innerText = user.total_combates;
  document.getElementById("FraKg").innerText = user.stand;
}

async function fazerLogin() {
  const email = document.getElementById("email").value;
  const senha = document.getElementById("senha").value;

  try {
    const res = await fetch("http://localhost:3001/api/jojos/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ email, senha })
    });

    let data;
    try {
      data = await res.json();
    } catch {
      data = { error: "Erro ao ler resposta do servidor" };
    }

    if (res.ok) {
      console.log("Login sucesso:", data);

      localStorage.setItem("usuario", JSON.stringify(data));

      atualizarUsuario(data.user);
      atualizarBotaoAuth(data);
      fecharLogin();
    } else {
      console.error("Erro login:", data);
      alert(data.error || "Erro ao fazer login");
    }

  } catch (err) {
    console.error("Erro geral:", err);
    alert("Servidor não respondeu");
  }
}

function criarCombates() {
  console.log("CLICKOU CRIAR COMBATE");

  const usuarioStorage = localStorage.getItem("usuario");
  console.log("LOCALSTORAGE:", usuarioStorage);

  let usuario = null;

  try {
    usuario = JSON.parse(usuarioStorage);
  } catch (e) {
    usuario = null;
  }

  const id = usuario?.id || usuario?.user?.id;

  console.log("ID:", id);

  if (!id) {
    alert("Você precisa estar logado!");
    return;
  }

  document.getElementById("overlay2").style.display = "flex";
}


function fecharCombates() {
  document.getElementById("overlay2").style.display = "none";
}

function formatarData(dataInput) {
  const [data, hora] = dataInput.split("T");
  return data + " " + hora + ":00";
}

async function salvar() {
  const usuarioStorage = localStorage.getItem("usuario");

  if (!usuarioStorage) {
    alert("Você precisa estar logado!");
    return;
  }

  const usuario = JSON.parse(usuarioStorage);
  const id_joestar = usuario.user.id;

  const dataInput = document.getElementById("data").value;

  if (!dataInput) {
    alert("Preencha a data!");
    return;
  }

  const dataFormatada = formatarData(dataInput);

  const inimigo = document.getElementById("inimigo").value;
  const duracao = document.getElementById("duracao").value;
  const tipo = document.getElementById("tipo").value;

  console.log("USUARIO:", usuario);
  console.log("ID:", id_joestar);

  const res = await fetch("http://localhost:3001/api/combats", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      id_joestar,
      inimigo,
      tipo_habilidade: tipo,
      data: dataFormatada,
      duracao_min: duracao
    })
  });

  const text = await res.text();

  console.log("RESPOSTA BRUTA:", text);

  let resultado = {};

  try {
    resultado = text ? JSON.parse(text) : {};
  } catch (e) {
    console.log("Não é JSON:", text);
  }

  if (res.ok) {
    alert("Combate criado com sucesso!");
    fecharCombates();
    carregarPagina();
  } else {
    alert(resultado.error || text || "Erro ao criar combate");
  }
}

function authAction() {
  const usuario = JSON.parse(localStorage.getItem("usuario"));

  if (usuario?.user?.id) {

    deslogar();
  } else {

    abrirLogin();
  }
}

function deslogar() {
  localStorage.removeItem("usuario");

  atualizarBotaoAuth(null);

  alert("Você saiu da conta!");
}

function atualizarBotaoAuth(usuario) {
  const btn = document.getElementById("btnLogin");

  if (usuario?.user?.id) {
    btn.innerText = "Logout";
  } else {
    btn.innerText = "Login";
  }
}