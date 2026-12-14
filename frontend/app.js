import { apiFetch } from "./js/api.js";

let habitos = [];
let missoesHoje = [];
let missoesDia = [];
let habitoEditandoId = null;
let habitoExcluindoId = null;
let diaSelecionado = new Date().getDate();
let tipoCadastroAtual = "Variável";
let modoAuth = "login";
let horasExtras = 0;

const diasSemana = ["D", "S", "T", "Q", "Q", "S", "S"];

function $(id) {
  return document.getElementById(id);
}

// Monta AAAA-MM-DD no horário local; não usa UTC para não mudar o dia.
function dataLocal(data) {
  const ano = data.getFullYear();
  const mes = data.getMonth() + 1;
  const dia = data.getDate();
  let mesTexto = String(mes);
  let diaTexto = String(dia);
  if (mes < 10) mesTexto = "0" + mes;
  if (dia < 10) diaTexto = "0" + dia;
  return ano + "-" + mesTexto + "-" + diaTexto;
}

function fecharModais() {
  document.querySelectorAll(".modal").forEach((modal) => {
    modal.classList.remove("on");
  });
}

function abrirModal(id) {
  fecharModais();
  const elemento = $(id);
  if (elemento) elemento.classList.add("on");
  if (id === "mTodas") renderListaTodas();
}

function mostrarAviso(titulo, mensagem) {
  fecharModais();
  if ($("okt")) $("okt").textContent = titulo;
  if ($("okp")) $("okp").textContent = mensagem;
  if ($("mOk")) $("mOk").classList.add("on");
}

function mostrarErroApi(erro) {
  let mensagem = erro.message || "Não foi possível conectar à API.";
  const detalhes = erro.detalhes || [];
  if (detalhes.length > 0) {
    const textos = detalhes.map((item) => item.campo + ": " + item.mensagem);
    mensagem = mensagem + " " + textos.join(". ");
  }
  mostrarAviso("Erro na API", mensagem);
}

function mostrarErrosFormulario(erro) {
  const elemento = $("form-erros");
  if (!elemento) return;
  elemento.replaceChildren();

  const detalhes = erro.detalhes || [];
  if (detalhes.length === 0) {
    const paragrafo = document.createElement("p");
    paragrafo.textContent = erro.message || "Não foi possível conectar à API.";
    elemento.appendChild(paragrafo);
    return;
  }

  detalhes.forEach((item) => {
    const paragrafo = document.createElement("p");
    paragrafo.textContent = item.campo + ": " + item.mensagem;
    elemento.appendChild(paragrafo);
  });
}

async function carregarHabitos() {
  try {
    const lista = await apiFetch("GET", "/habitos");
    habitos = Array.isArray(lista) ? lista : [];
  } catch (erro) {
    habitos = [];
    mostrarErroApi(erro);
  }
  renderTodasTelas();
}

async function carregarMissoesHoje() {
  try {
    const hoje = dataLocal(new Date());
    const lista = await apiFetch("GET", "/missoes?data=" + hoje);
    missoesHoje = Array.isArray(lista) ? lista : [];
  } catch (erro) {
    missoesHoje = [];
    mostrarErroApi(erro);
  }
  renderHoje();
  renderListaTodas();
}

async function entrarNoApp() {
  const auth = $("auth");
  const app = $("app");
  if (auth) auth.classList.add("hide");
  if (app) app.classList.remove("hide");
  await carregarHabitos();
  await carregarMissoesHoje();
  irParaPagina("hoje");
  renderSemana();
  renderPorques();
}

function sairDoApp() {
  const auth = $("auth");
  const app = $("app");
  if (app) app.classList.add("hide");
  if (auth) auth.classList.remove("hide");
}

function irParaPagina(pagina) {
  ["hoje", "semana", "porques", "evolucao"].forEach((chave) => {
    const secao = $("p-" + chave);
    if (secao) secao.classList.toggle("hide", chave !== pagina);
  });

  document.querySelectorAll(".tab").forEach((aba) => {
    aba.classList.toggle("on", aba.dataset.p === pagina);
  });
  window.scrollTo(0, 0);
}

function atualizarTempoLivre() {
  const minutosRestantes = Math.max(0, 210 - horasExtras * 60);
  const horas = Math.floor(minutosRestantes / 60);
  const minutos = minutosRestantes % 60;
  if ($("livre")) $("livre").textContent = minutos > 0 ? horas + "h " + minutos + "min" : horas + "h";
  if ($("barra-livre")) {
    const percentual = Math.min(100, Math.round((minutosRestantes / 210) * 35));
    $("barra-livre").style.width = percentual + "%";
  }
}

function renderHoje() {
  const agora = new Date();
  if ($("data")) {
    $("data").textContent = agora.toLocaleDateString("pt-BR", {
      weekday: "long",
      day: "numeric",
      month: "long",
    });
  }
  atualizarTempoLivre();

  const atual = missoesHoje.find((missao) => missao.status === "PENDENTE");

  if ($("missao")) $("missao").classList.toggle("hide", !atual);
  if ($("fim")) $("fim").classList.toggle("hide", Boolean(atual));

  if (atual && atual.habito) {
    if ($("mtit")) $("mtit").textContent = atual.habito.nome;
    if ($("mtag")) {
      $("mtag").textContent = "Prioridade " + String(atual.habito.prioridade || "MEDIA").toLowerCase();
    }
    if ($("mdesc")) {
      const motivo = atual.habito.motivo ? atual.habito.motivo + " " : "";
      $("mdesc").textContent = motivo + "Horário preferido: " + (atual.habito.horarioPreferido || "09:00") + ".";
    }
    if ($("mdur")) $("mdur").textContent = (atual.habito.duracaoNormal || 30) + " min";
  }

  if (!atual) {
    if ($("fim")) $("fim").classList.remove("hide");
  }
  if (habitos.length === 0) {
    if ($("fim")) {
      $("fim").replaceChildren();
      const titulo = document.createElement("h2");
      titulo.textContent = "Nenhum hábito cadastrado";
      const texto = document.createElement("p");
      texto.className = "mut";
      texto.textContent = "Use o botão + para criar o primeiro hábito.";
      $("fim").appendChild(titulo);
      $("fim").appendChild(texto);
      $("fim").classList.remove("hide");
    }
  }
}

async function concluirMissaoAtual() {
  const atual = missoesHoje.find((missao) => missao.status === "PENDENTE");
  if (!atual) return;
  try {
    await apiFetch("PATCH", "/missoes/" + atual.id, { status: "CONCLUIDA" });
    await carregarMissoesHoje();
  } catch (erro) {
    mostrarErroApi(erro);
  }
}

async function pularMissaoAtual() {
  const atual = missoesHoje.find((missao) => missao.status === "PENDENTE");
  if (!atual) return;
  try {
    await apiFetch("PATCH", "/missoes/" + atual.id, { status: "PULADA" });
    await carregarMissoesHoje();
  } catch (erro) {
    mostrarErroApi(erro);
  }
}

function confirmarHoras() {
  const extras = Number($("hx") ? $("hx").value : 0);
  horasExtras += extras;
  atualizarTempoLivre();
  mostrarAviso("Ajustado", "O trabalho agora ocupa mais " + extras + "h. Suas missões foram reorganizadas.");
}

function criarItemMissao(missao, permitirExcluir) {
  const item = document.createElement("div");
  item.className = "item";

  const ponto = document.createElement("span");
  ponto.className = "dot";

  const conteudo = document.createElement("div");
  conteudo.style.flex = "1";

  const nome = document.createElement("b");
  nome.textContent = missao.habito ? missao.habito.nome : "Hábito";
  if (missao.status === "CONCLUIDA") {
    nome.style.textDecoration = "line-through";
    nome.style.color = "var(--soft)";
  }

  const detalhe = document.createElement("div");
  detalhe.className = "mut";
  const horario = missao.habito ? missao.habito.horarioPreferido : "09:00";
  const duracao = missao.habito ? missao.habito.duracaoNormal : 30;
  detalhe.textContent = horario + " · " + duracao + " min · " + missao.status;

  conteudo.appendChild(nome);
  conteudo.appendChild(detalhe);
  item.appendChild(ponto);
  item.appendChild(conteudo);

  if (permitirExcluir) {
    const botao = document.createElement("button");
    botao.type = "button";
    botao.className = "btn sec sm";
    botao.textContent = "Excluir";
    botao.addEventListener("click", async function () {
      try {
        await apiFetch("DELETE", "/missoes/" + missao.id);
        await carregarMissoesDia();
        await renderMetasSemana();
      } catch (erro) {
        mostrarErroApi(erro);
      }
    });
    item.appendChild(botao);
  }

  return item;
}

function abrirFormulario(tipo, habito) {
  tipoCadastroAtual = tipo;
  habitoEditandoId = habito ? habito.id : null;
  if ($("ft")) $("ft").textContent = habito ? "Editar hábito" : "Novo " + tipo.toLowerCase();
  if ($("fn")) $("fn").value = habito ? habito.nome : "";
  if ($("f-ini")) $("f-ini").value = habito ? habito.horarioPreferido : "08:00";
  if ($("f-prio")) $("f-prio").value = habito ? habito.prioridade : "MEDIA";
  if ($("f-dur")) $("f-dur").value = habito ? habito.duracaoNormal : 60;
  if ($("f-min")) $("f-min").value = habito ? habito.duracaoMinima : 20;
  if ($("f-meta")) $("f-meta").value = habito ? habito.tipoMeta : "VEZES";
  if ($("f-pq")) $("f-pq").value = habito && habito.motivo ? habito.motivo : "";
  if ($("form-erros")) $("form-erros").replaceChildren();
  if ($("fv")) $("fv").classList.toggle("hide", tipo !== "Variável");
  abrirModal("mForm");
}

async function salvarFormulario() {
  if (tipoCadastroAtual !== "Variável") {
    mostrarAviso("Em breve", "Essenciais e fixos ficarão disponíveis em uma próxima versão.");
    return;
  }

  const campoNome = $("fn");
  const nome = campoNome ? campoNome.value.trim() : "";
  if (!nome) {
    if (campoNome) campoNome.style.borderColor = "#E0A94A";
    return;
  }

  const payload = {
    nome: nome,
    motivo: $("f-pq") ? $("f-pq").value.trim() : "",
    prioridade: $("f-prio") ? $("f-prio").value : "MEDIA",
    duracaoNormal: Number($("f-dur") ? $("f-dur").value : 30),
    duracaoMinima: Number($("f-min") ? $("f-min").value : 15),
    horarioPreferido: $("f-ini") ? $("f-ini").value : "09:00",
    tipoMeta: $("f-meta") ? $("f-meta").value : "VEZES",
  };
  if (habitoEditandoId) {
    const habitoAtual = habitos.find((habito) => habito.id === habitoEditandoId);
    payload.valorMeta = habitoAtual ? Number(habitoAtual.valorMeta) : 3;
  } else {
    payload.valorMeta = payload.tipoMeta === "TEMPO" ? 5 : 3;
  }

  try {
    let habitoCriado = null;
    const estavaEditando = Boolean(habitoEditandoId);
    if (habitoEditandoId) {
      await apiFetch("PUT", "/habitos/" + habitoEditandoId, payload);
    } else {
      habitoCriado = await apiFetch("POST", "/habitos", payload);
      if (habitoCriado && habitoCriado.id) {
        await apiFetch("POST", "/missoes", {
          data: dataLocal(new Date()),
          habitoId: habitoCriado.id,
        });
      }
    }

    await carregarHabitos();
    await carregarMissoesHoje();
    await renderMetasSemana();
    habitoEditandoId = null;
    mostrarAviso("Salvo", estavaEditando ? "O hábito foi atualizado." : "O hábito e a missão de hoje foram criados.");
  } catch (erro) {
    mostrarErrosFormulario(erro);
  }
}

function pedirExclusaoHabito(habito) {
  habitoExcluindoId = habito.id;
  abrirModal("mExc");
}

async function confirmarExclusao() {
  if (!habitoExcluindoId) {
    mostrarAviso("Excluído", "Nenhum hábito foi selecionado.");
    return;
  }
  try {
    await apiFetch("DELETE", "/habitos/" + habitoExcluindoId);
    habitoExcluindoId = null;
    await carregarHabitos();
    await carregarMissoesHoje();
    await renderMetasSemana();
    mostrarAviso("Excluído", "O hábito foi removido do banco.");
  } catch (erro) {
    habitoExcluindoId = null;
    mostrarErroApi(erro);
  }
}

function renderTodasTelas() {
  renderHoje();
  renderPorques();
  renderSemana();
  renderListaTodas();
  renderMetasSemana();
  preencherSelectSemana();
}

function renderPorques() {
  const container = $("pq");
  if (!container) return;
  container.replaceChildren();

  if (habitos.length === 0) {
    const vazio = document.createElement("p");
    vazio.className = "mut";
    vazio.textContent = "Nenhum hábito cadastrado.";
    container.appendChild(vazio);
    return;
  }

  habitos.forEach((habito) => {
    const card = document.createElement("div");
    card.className = "card";

    const titulo = document.createElement("h3");
    titulo.style.color = "var(--ac)";
    titulo.textContent = habito.nome;

    const motivo = document.createElement("p");
    motivo.style.marginTop = "6px";
    motivo.textContent = habito.motivo || "Nenhum motivo informado.";

    card.appendChild(titulo);
    card.appendChild(motivo);
    container.appendChild(card);
  });
}

function dataDoDia(dia) {
  const agora = new Date();
  const ano = agora.getFullYear();
  const mes = agora.getMonth();
  return dataLocal(new Date(ano, mes, dia));
}

async function carregarMissoesDia() {
  try {
    const lista = await apiFetch("GET", "/missoes?data=" + dataDoDia(diaSelecionado));
    missoesDia = Array.isArray(lista) ? lista : [];
  } catch (erro) {
    missoesDia = [];
    mostrarErroApi(erro);
  }

  const container = $("slist");
  if (!container) return;
  container.replaceChildren();

  if (missoesDia.length === 0) {
    const vazio = document.createElement("p");
    vazio.className = "mut";
    vazio.textContent = "Nenhuma missão neste dia.";
    container.appendChild(vazio);
    return;
  }

  missoesDia.forEach((missao) => {
    container.appendChild(criarItemMissao(missao, true));
  });
}

function preencherSelectSemana() {
  const select = $("s-habito");
  if (!select) return;
  select.replaceChildren();

  if (habitos.length === 0) {
    const opcao = document.createElement("option");
    opcao.textContent = "Cadastre um hábito primeiro";
    opcao.value = "";
    select.appendChild(opcao);
    return;
  }

  habitos.forEach((habito) => {
    const opcao = document.createElement("option");
    opcao.value = String(habito.id);
    opcao.textContent = habito.nome;
    select.appendChild(opcao);
  });
}

async function adicionarMissaoSelecionada() {
  const select = $("s-habito");
  if (!select || !select.value) {
    mostrarAviso("Cadastro necessário", "Crie um hábito antes de adicionar uma missão.");
    return;
  }

  try {
    await apiFetch("POST", "/missoes", {
      data: dataDoDia(diaSelecionado),
      habitoId: Number(select.value),
    });
    await carregarMissoesDia();
    await renderMetasSemana();
  } catch (erro) {
    mostrarErroApi(erro);
  }
}

function renderSemana() {
  if (!$("cal")) return;
  const agora = new Date();
  const ano = agora.getFullYear();
  const mes = agora.getMonth();
  const primeiroDia = new Date(ano, mes, 1).getDay();
  const totalDias = new Date(ano, mes + 1, 0).getDate();
  const calendario = $("cal");
  calendario.replaceChildren();

  diasSemana.forEach((dia) => {
    const texto = document.createElement("span");
    texto.className = "h";
    texto.textContent = dia;
    calendario.appendChild(texto);
  });

  for (let i = 0; i < primeiroDia; i += 1) {
    calendario.appendChild(document.createElement("span"));
  }

  for (let dia = 1; dia <= totalDias; dia += 1) {
    const celula = document.createElement("span");
    celula.className = "d";
    celula.dataset.dia = String(dia);
    celula.textContent = String(dia);
    if (dia === diaSelecionado) celula.classList.add("sel");
    if (dia % 2 === 1) celula.classList.add("m");
    celula.addEventListener("click", function () {
      diaSelecionado = Number(celula.dataset.dia);
      renderSemana();
    });
    calendario.appendChild(celula);
  }

  if ($("sdt")) $("sdt").textContent = "Dia " + diaSelecionado;
  preencherSelectSemana();
  carregarMissoesDia();
}

async function renderMetasSemana() {
  const container = $("metas");
  if (!container) return;
  container.replaceChildren();

  if (habitos.length === 0) {
    const vazio = document.createElement("p");
    vazio.className = "mut";
    vazio.textContent = "Nenhuma meta cadastrada.";
    container.appendChild(vazio);
    return;
  }

  const hoje = new Date();
  const inicio = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());
  inicio.setDate(inicio.getDate() - inicio.getDay());
  const missoesSemana = [];

  try {
    for (let i = 0; i < 7; i += 1) {
      const dia = new Date(inicio);
      dia.setDate(inicio.getDate() + i);
      const lista = await apiFetch("GET", "/missoes?data=" + dataLocal(dia));
      if (Array.isArray(lista)) missoesSemana.push(...lista);
    }
  } catch (erro) {
    mostrarErroApi(erro);
    return;
  }

  habitos.forEach((habito) => {
    const concluidas = missoesSemana.filter((missao) => {
      return missao.status === "CONCLUIDA" && missao.habitoId === habito.id;
    });

    // VEZES conta missões concluídas; TEMPO soma minutos da duração normal concluída.
    let atual = 0;
    if (habito.tipoMeta === "TEMPO") {
      atual = concluidas.reduce((total, missao) => {
        return total + Number(missao.habito ? missao.habito.duracaoNormal : 0);
      }, 0);
    } else {
      atual = concluidas.length;
    }

    const alvo = Number(habito.valorMeta);
    const pct = alvo > 0 ? Math.round((atual / alvo) * 100) : 0;
    const linha = document.createElement("div");
    linha.style.marginTop = "14px";

    const cabecalho = document.createElement("div");
    cabecalho.className = "row";
    const titulo = document.createElement("span");
    titulo.textContent = habito.nome;
    const progresso = document.createElement("span");
    progresso.className = "mut";
    progresso.textContent = atual + " de " + alvo + " · " + pct + "%";
    cabecalho.appendChild(titulo);
    cabecalho.appendChild(progresso);

    const barra = document.createElement("div");
    barra.className = "bar";
    const preenchimento = document.createElement("i");
    preenchimento.style.width = Math.min(100, pct) + "%";
    barra.appendChild(preenchimento);

    linha.appendChild(cabecalho);
    linha.appendChild(barra);
    container.appendChild(linha);
  });
}

function renderListaHabitos() {
  const container = $("tl");
  if (!container) return;
  container.replaceChildren();

  if (habitos.length === 0) {
    const vazio = document.createElement("p");
    vazio.className = "mut";
    vazio.textContent = "Nenhum hábito cadastrado.";
    container.appendChild(vazio);
  }

  habitos.forEach((habito) => {
    const item = document.createElement("div");
    item.className = "item";
    const ponto = document.createElement("span");
    ponto.className = "dot";
    const conteudo = document.createElement("div");
    conteudo.style.flex = "1";
    const nome = document.createElement("b");
    nome.textContent = habito.nome;
    const detalhe = document.createElement("div");
    detalhe.className = "mut";
    detalhe.textContent = (habito.horarioPreferido || "09:00") + " · " + (habito.duracaoNormal || 30) + " min";
    conteudo.appendChild(nome);
    conteudo.appendChild(detalhe);

    const editar = document.createElement("button");
    editar.type = "button";
    editar.className = "btn sec sm";
    editar.textContent = "Editar";
    editar.addEventListener("click", function () {
      abrirFormulario("Variável", habito);
    });

    const excluir = document.createElement("button");
    excluir.type = "button";
    excluir.className = "btn sec sm";
    excluir.textContent = "Excluir";
    excluir.addEventListener("click", function () {
      pedirExclusaoHabito(habito);
    });

    item.appendChild(ponto);
    item.appendChild(conteudo);
    item.appendChild(editar);
    item.appendChild(excluir);
    container.appendChild(item);

    missoesHoje.forEach((missao) => {
      if (missao.habitoId === habito.id) {
        container.appendChild(criarItemMissao(missao, false));
      }
    });
  });
}

// A lista de hoje combina hábitos reais e missões reais.
function renderListaTodas() {
  const container = $("tl");
  if (!container) return;
  container.replaceChildren();

  if (habitos.length === 0) {
    const vazio = document.createElement("p");
    vazio.className = "mut";
    vazio.textContent = "Nenhum hábito cadastrado.";
    container.appendChild(vazio);
  }

  if (missoesHoje.length === 0 && habitos.length > 0) {
    const vazio = document.createElement("p");
    vazio.className = "mut";
    vazio.textContent = "Não há missões cadastradas para hoje.";
    container.appendChild(vazio);
  }

  missoesHoje.forEach((missao) => {
    container.appendChild(criarItemMissao(missao, false));
  });

  habitos.forEach((habito) => {
    const item = document.createElement("div");
    item.className = "item";
    const ponto = document.createElement("span");
    ponto.className = "dot";
    const conteudo = document.createElement("div");
    conteudo.style.flex = "1";
    const nome = document.createElement("b");
    nome.textContent = habito.nome;
    const detalhe = document.createElement("div");
    detalhe.className = "mut";
    const existente = missoesHoje.some((missao) => missao.habitoId === habito.id);
    detalhe.textContent = existente ? "Hábito e missão do dia" : "Hábito sem missão hoje";
    conteudo.appendChild(nome);
    conteudo.appendChild(detalhe);
    item.appendChild(ponto);
    item.appendChild(conteudo);

    const editar = document.createElement("button");
    editar.type = "button";
    editar.className = "btn sec sm";
    editar.textContent = "Editar";
    editar.addEventListener("click", function () {
      abrirFormulario("Variável", habito);
    });
    item.appendChild(editar);

    const excluir = document.createElement("button");
    excluir.type = "button";
    excluir.className = "btn sec sm";
    excluir.textContent = "Excluir";
    excluir.addEventListener("click", function () {
      pedirExclusaoHabito(habito);
    });
    item.appendChild(excluir);
    container.appendChild(item);
  });
}

function responderIa(aprovou) {
  if (!$("ia")) return;
  $("ia").replaceChildren();
  const tag = document.createElement("span");
  tag.className = "tag";
  tag.textContent = aprovou ? "Ajuste aprovado" : "Sem mudanças";
  const texto = document.createElement("p");
  texto.style.marginTop = "10px";
  texto.textContent = aprovou
    ? "Este protótipo visual não grava alterações."
    : "Tudo bem, nada foi alterado.";
  $("ia").appendChild(tag);
  $("ia").appendChild(texto);
}

$("btn-entrar")?.addEventListener("click", entrarNoApp);
$("btn-google")?.addEventListener("click", entrarNoApp);
$("btn-sair")?.addEventListener("click", sairDoApp);
$("al")?.addEventListener("click", function (evento) {
  evento.preventDefault();
  modoAuth = modoAuth === "login" ? "novo" : "login";
  if ($("at")) $("at").textContent = modoAuth === "login" ? "Entrar" : "Criar conta";
  if ($("al")) $("al").textContent = modoAuth === "login" ? "Criar conta" : "Já tenho conta";
});

document.querySelectorAll(".tab").forEach((aba) => {
  aba.addEventListener("click", function () {
    irParaPagina(aba.dataset.p);
  });
});

$("btn-abrir-mais")?.addEventListener("click", function () {
  abrirModal("mMais");
});
$("btn-concluir")?.addEventListener("click", concluirMissaoAtual);
$("btn-pular")?.addEventListener("click", pularMissaoAtual);
$("btn-ver-todas")?.addEventListener("click", function () {
  abrirModal("mTodas");
});
$("btn-add-horas")?.addEventListener("click", function () {
  abrirModal("mHoras");
});
$("btn-confirmar-horas")?.addEventListener("click", confirmarHoras);
$("btn-salvar-form")?.addEventListener("click", salvarFormulario);
$("btn-confirmar-exc")?.addEventListener("click", confirmarExclusao);
$("btn-adicionar-missao")?.addEventListener("click", adicionarMissaoSelecionada);
$("btn-ia-recusar")?.addEventListener("click", function () {
  responderIa(false);
});
$("btn-ia-aprovar")?.addEventListener("click", function () {
  responderIa(true);
});

document.querySelectorAll("#mMais .opt").forEach((opcao) => {
  opcao.addEventListener("click", function () {
    if (opcao.dataset.tipo !== "Variável") {
      mostrarAviso("Em breve", "Essenciais e fixos ficarão disponíveis em uma próxima versão.");
      return;
    }
    abrirFormulario("Variável");
  });
});

document.querySelectorAll(".btn-fechar").forEach((botao) => {
  botao.addEventListener("click", fecharModais);
});

document.querySelectorAll(".modal").forEach((modal) => {
  modal.addEventListener("click", function (evento) {
    if (evento.target === modal) fecharModais();
  });
});
