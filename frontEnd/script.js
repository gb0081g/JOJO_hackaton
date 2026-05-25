function render_combats(combats) {
  const container = document.getElementById("Tcores");

  if (!combats || combats.length === 0) {
    container.innerHTML = "<p>Nenhum combate encontrado</p>";
    return;
  }

  let conteudoHtml = "";

  for (let i = 0; i < combats.length; i++) {
    conteudoHtml += `
      <div class="combat">
        <div class="todasCombats">

          <img src="${combats[i].foto_joestar || 'https://via.placeholder.com/40'}"
               style="width:40px;height:40px;border-radius:50%;" />

          <span>${combats[i].nome_joestar}</span> |
          <span>${combats[i].data_formatada}</span> |
          <span>${combats[i].tipo_habilidade}</span> |
          <span>${combats[i].inimigo}</span> |
          <span>${combats[i].duracao_min}</span>

        </div>

        <div class="comentarios">
          <p>${combats[i].total_comentarios}</p>
          <p>${combats[i].total_likes}</p>
        </div>

      </div>
    `;
  }
console.log("COMBATS RECEBIDOS:", combats);
  container.innerHTML = conteudoHtml;
}

let paginaAtual = 1;
const limite = 4;

let todosCombats = 0;
let filtroAtual = "";


async function carregarPagina(pagina = 1) {
  paginaAtual = pagina;

  try {
    const resposta = await fetch(`http://localhost:3001/api/combats?page=${paginaAtual}&limit=${limite}&tipo=${filtroAtual}`);
    const dados = await resposta.json();

    console.log("DADOS:", dados);

    // 👉 ajuste conforme sua API
    const lista = dados.data || dados;

    if (dados.total) {
      todosCombats = dados.total;
    }
    render_combats(lista);
    atualizarBotoes();
    criarPaginas();

  } catch (erro) {
    console.error("Erro ao carregar:", erro);
  }
}

function atualizarBotoes() {
  const totalPaginas = Math.ceil(todosCombats / limite);

  const btnAnterior = document.getElementById("btnAnterior");
  const btnProximo = document.getElementById("btnProximo");

  if (!btnAnterior || !btnProximo) return;

  btnAnterior.disabled = paginaAtual === 1;
  btnProximo.disabled = paginaAtual === totalPaginas;
}

function criarPaginas() {
  const totalPaginas = Math.ceil(todosCombats / limite);
  const div = document.getElementById("paginacao");

  if (!div) return;

  div.innerHTML = "";

  for (let i = 1; i <= totalPaginas; i++) {
    const btn = document.createElement("button");

    btn.innerText = i;

    if (i === paginaAtual) {
      btn.classList.add("ativa");
    }

    btn.onclick = () => carregarPagina(i);

    div.appendChild(btn);
  }
}

function paginaAnterior() {
  if (paginaAtual > 1) {
    carregarPagina(paginaAtual - 1);
  }
}

function proximaPagina() {
  const totalPaginas = Math.ceil(todosCombats / limite);

  if (paginaAtual < totalPaginas) {
    carregarPagina(paginaAtual + 1);
  }
}

function filtrarTipo(tipo) {
  filtroAtual = tipo;
  carregarPagina(1);
}

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("btnAnterior").onclick = paginaAnterior;
  document.getElementById("btnProximo").onclick = proximaPagina;

  carregarPagina(1);
});