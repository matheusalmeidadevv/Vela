import { apiFetch } from "./js/api.js";

let habitos = [];
let missoes = [];
let missoesHoje = [];
let missoesDoDia = [];
let tipoFormulario = "VARIAVEL";
let habitoEditando = null;
let missaoDetalhe = null;
let exclusao = null;
let filtroAtual = "todas";
let dataSelecionada = "";
let mesAtual = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
let diasSelecionados = [];

const diasSemana = ["D", "S", "T", "Q", "Q", "S", "S"];

function selecionar(seletor) {
  return document.querySelector(seletor);
}

function atualizarRotuloMeta() {
  selecionar("#label-valor-meta").textContent =
    selecionar("#tipo-meta").value === "TEMPO"
      ? "Meta semanal (minutos)"
      : "Meta semanal (vezes)";
}

function limpar(elemento) {
  elemento.textContent = "";
}

// O formato sueco mantém a data local como AAAA-MM-DD.
function dataLocal(data) {
  return data.toLocaleDateString("sv-SE");
}

function mostrarMensagem(texto, erro) {
  const caixa = selecionar("#mensagem");
  caixa.textContent = texto;
  caixa.classList.remove("hide");
  caixa.classList.toggle("erro", Boolean(erro));
}

function limparMensagem() {
  const caixa = selecionar("#mensagem");
  limpar(caixa);
  caixa.classList.add("hide");
  caixa.classList.remove("erro");
}

function abrirModal(id) {
  selecionar("#" + id).classList.add("on");
}

function fecharModal(id) {
  selecionar("#" + id).classList.remove("on");
}

function mostrarAviso(titulo, texto, voltarPara) {
  selecionar("#aviso-titulo").textContent = titulo;
  selecionar("#aviso-texto").textContent = texto;
  selecionar("#btn-voltar-hoje").dataset.page = voltarPara || "hoje";
  abrirModal("modal-aviso");
}

function exibirErrosFormulario(erro) {
  document.querySelectorAll("[data-error]").forEach(function (campo) {
    limpar(campo);
  });

  const detalhes = erro.detalhes || [];
  if (detalhes.length === 0) {
    mostrarMensagem(erro.message, true);
    return;
  }

  detalhes.forEach(function (detalhe) {
    const campo = selecionar('[data-error="' + detalhe.campo + '"]');
    if (campo) {
      campo.textContent = detalhe.mensagem;
    } else {
      mostrarMensagem(detalhe.mensagem, true);
    }
  });
}

async function carregarDados() {
  const hoje = dataLocal(new Date());
  habitos = await apiFetch("GET", "/habitos");
  missoes = await apiFetch("GET", "/missoes");
  missoesHoje = await apiFetch("GET", "/missoes?data=" + hoje);
  missoesDoDia = dataSelecionada === hoje
    ? missoesHoje
    : await apiFetch("GET", "/missoes?data=" + dataSelecionada);
  if (!Array.isArray(habitos)) habitos = [];
  if (!Array.isArray(missoes)) missoes = [];
  if (!Array.isArray(missoesHoje)) missoesHoje = [];
  if (!Array.isArray(missoesDoDia)) missoesDoDia = [];
  atualizarTelas();
}

function atualizarTelas() {
  missoesDoDia = missoesDoDia.filter(function (missao) {
    return missao.data === dataSelecionada;
  });
  renderizarHoje();
  renderizarTodas();
  renderizarCalendario();
  renderizarMissoesDoDia();
  renderizarObjetivos();
  renderizarPorques();
  renderizarEvolucao();
  preencherHabitosMissao();
}

function missaoVisivel(missao) {
  if (filtroAtual === "alta") {
    return missao.habito && missao.habito.prioridade === "ALTA";
  }
  if (filtroAtual === "blocos") {
    return missao.habito && missao.habito.tipoBloco !== "VARIAVEL";
  }
  return true;
}

function renderizarHoje() {
  selecionar("#data-hoje").textContent = new Date().toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  const lista = missoesHoje.filter(missaoVisivel);
  const atual = lista.find(function (missao) {
    return missao.status === "PENDENTE";
  });
  const card = selecionar("#card-missao");
  const vazio = selecionar("#estado-sem-missoes");

  if (missoesHoje.length === 0 || lista.length === 0) {
    card.classList.add("hide");
    vazio.classList.remove("hide");
    selecionar("#estado-sem-missoes-texto").textContent = missoesHoje.length === 0
      ? "Hoje está livre. Adicione uma atividade para começar."
      : "Nenhuma missão corresponde a este filtro.";
    return;
  }

  vazio.classList.add("hide");
  card.classList.remove("hide");

  if (atual) {
    selecionar("#missao-nome").textContent = atual.habito.nome;
    selecionar("#missao-apoio").textContent = atual.habito.motivo || atual.habito.observacao || "";
    selecionar("#missao-duracao").textContent = atual.habito.duracaoNormal + " min";
    selecionar("#missao-horario").textContent =
      atual.habito.horarioInicio || atual.habito.horarioPreferido || "Sem horário";
    selecionar("#btn-concluir").classList.remove("hide");
    selecionar("#btn-pular").classList.remove("hide");
    selecionar("#btn-concluir").onclick = function () {
      atualizarStatus(atual.id, "CONCLUIDA");
    };
    selecionar("#btn-pular").onclick = function () {
      atualizarStatus(atual.id, "PULADA");
    };
  } else {
    selecionar("#missao-nome").textContent = "Tudo feito!";
    selecionar("#missao-apoio").textContent = "Você concluiu ou pulou todas as missões deste filtro.";
    selecionar("#missao-duracao").textContent = "—";
    selecionar("#missao-horario").textContent = "—";
    selecionar("#btn-concluir").classList.add("hide");
    selecionar("#btn-pular").classList.add("hide");
  }

  const concluidas = lista.filter(function (missao) {
    return missao.status === "CONCLUIDA";
  }).length;
  selecionar("#progresso-texto").textContent = concluidas + " de " + lista.length;
  selecionar("#progresso-barra").style.width = Math.round((concluidas / lista.length) * 100) + "%";
}

function criarLinhaMissao(missao) {
  const linha = document.createElement("article");
  linha.className = "mission-row";
  linha.addEventListener("click", function () {
    abrirDetalheMissao(missao);
  });

  const ponto = document.createElement("span");
  ponto.className = "status-dot";
  if (missao.status === "CONCLUIDA") ponto.classList.add("concluida");
  if (missao.status === "PULADA") ponto.classList.add("pulada");

  const conteudo = document.createElement("button");
  conteudo.type = "button";
  conteudo.className = "mission-row-main";
  const nome = document.createElement("strong");
  nome.textContent = missao.habito ? missao.habito.nome : "Atividade removida";
  const detalhe = document.createElement("span");
  const horario = missao.habito
    ? missao.habito.horarioInicio || missao.habito.horarioPreferido || "Sem horário"
    : "Sem horário";
  const duracao = missao.habito ? missao.habito.duracaoNormal : 0;
  detalhe.textContent = horario + " · " + duracao + " min · " + missao.status;
  conteudo.appendChild(nome);
  conteudo.appendChild(detalhe);

  linha.appendChild(ponto);
  linha.appendChild(conteudo);
  return linha;
}

function renderizarTodas() {
  const lista = selecionar("#lista-todas");
  limpar(lista);
  selecionar("#todas-data").textContent = new Date().toLocaleDateString("pt-BR");

  if (missoesHoje.length === 0) {
    const vazio = document.createElement("p");
    vazio.className = "muted";
    vazio.textContent = "Não há missões para hoje.";
    lista.appendChild(vazio);
    return;
  }

  missoesHoje.forEach(function (missao) {
    lista.appendChild(criarLinhaMissao(missao));
  });
}

function abrirDetalheMissao(missao) {
  missaoDetalhe = missao;
  selecionar("#detalhe-titulo").textContent = missao.habito ? missao.habito.nome : "Atividade";
  selecionar("#detalhe-tipo").textContent = missao.habito ? nomeTipo(missao.habito.tipoBloco) : "";
  selecionar("#detalhe-horario").textContent = "Horário: " +
    (missao.habito ? missao.habito.horarioInicio || missao.habito.horarioPreferido || "Sem horário" : "Sem horário");
  selecionar("#detalhe-duracao").textContent = "Duração: " +
    (missao.habito ? missao.habito.duracaoNormal : 0) + " minutos";
  selecionar("#detalhe-motivo").textContent = missao.habito
    ? missao.habito.motivo || missao.habito.observacao || ""
    : "";
  abrirModal("modal-detalhe");
}

function nomeTipo(tipo) {
  if (tipo === "FIXO") return "Bloco fixo";
  if (tipo === "ESSENCIAL") return "Bloco essencial";
  return "Hábito";
}

function mostrarTela(nome) {
  document.querySelectorAll(".page").forEach(function (pagina) {
    pagina.classList.toggle("hide", pagina.id !== "page-" + nome);
  });
  document.querySelectorAll(".tab").forEach(function (botao) {
    botao.classList.toggle("on", botao.dataset.page === nome);
  });
  if (nome === "todas") renderizarTodas();
  if (nome === "semana") {
    renderizarCalendario();
    renderizarMissoesDoDia();
  }
  if (nome === "porque") renderizarPorques();
  if (nome === "evolucao") renderizarEvolucao();
  window.scrollTo(0, 0);
}

function mostrarOpcoesAdicionar() {
  abrirModal("modal-adicionar");
}

function mostrarFormulario(tipo, habito) {
  tipoFormulario = tipo;
  habitoEditando = habito || null;
  mostrarTela("formulario");
  selecionar("#titulo-formulario").textContent = habito ? "Editar " + nomeTipo(tipo).toLowerCase() : tituloTipo(tipo);
  selecionar("#btn-salvar").textContent = habito ? "Salvar alterações" : textoBotaoSalvar(tipo);
  selecionar("#btn-excluir-atividade").classList.toggle("hide", !habito);
  selecionar("#campos-habito").classList.toggle("hide", tipo !== "VARIAVEL");
  selecionar("#campos-bloco").classList.toggle("hide", tipo === "VARIAVEL");
  selecionar("#campo-observacao").classList.toggle("hide", tipo !== "FIXO");
  limparErros();
  limparMensagem();
  renderizarDias();

  const form = selecionar("#form-atividade");
  form.reset();
  selecionar("#nome").value = habito ? habito.nome : "";

  if (tipo === "VARIAVEL") {
    selecionar("#motivo").value = habito ? habito.motivo || "" : "";
    selecionar("#prioridade").value = habito ? habito.prioridade : "MEDIA";
    selecionar("#duracao-normal").value = habito ? habito.duracaoNormal : 30;
    selecionar("#duracao-minima").value = habito ? habito.duracaoMinima : 15;
    selecionar("#horario-preferido").value = habito ? habito.horarioPreferido : "09:00";
    selecionar("#tipo-meta").value = habito ? habito.tipoMeta : "VEZES";
    selecionar("#valor-meta").value = habito ? habito.valorMeta : 3;
    atualizarRotuloMeta();
    selecionar("#duracao-normal").required = true;
    selecionar("#duracao-minima").required = true;
    selecionar("#horario-preferido").required = true;
    selecionar("#horario-inicio").required = false;
    selecionar("#horario-fim").required = false;
  } else {
    selecionar("#observacao").value = habito ? habito.observacao || "" : "";
    selecionar("#horario-inicio").value = habito ? habito.horarioInicio || "09:00" : "09:00";
    selecionar("#horario-fim").value = habito ? habito.horarioFim || "10:00" : "10:00";
    selecionar("#horario-inicio").required = true;
    selecionar("#horario-fim").required = true;
    selecionar("#duracao-normal").required = false;
    selecionar("#duracao-minima").required = false;
    diasSelecionados = habito && habito.diasSemana
      ? habito.diasSemana.split(",").map(function (dia) { return Number(dia); })
      : [];
    renderizarDias();
  }
  selecionar("#nome").focus();
}

function tituloTipo(tipo) {
  if (tipo === "FIXO") return "Novo bloco fixo";
  if (tipo === "ESSENCIAL") return "Novo bloco essencial";
  return "Novo hábito";
}

function textoBotaoSalvar(tipo) {
  if (tipo === "FIXO") return "Salvar bloco fixo";
  if (tipo === "ESSENCIAL") return "Salvar essencial";
  return "Criar hábito";
}

function limparErros() {
  document.querySelectorAll("[data-error]").forEach(function (campo) {
    limpar(campo);
  });
}

function renderizarDias() {
  const lista = selecionar("#dias-semana");
  limpar(lista);
  diasSemana.forEach(function (nome, indice) {
    const botao = document.createElement("button");
    botao.type = "button";
    botao.className = "dia-semana";
    botao.textContent = nome;
    botao.setAttribute("aria-label", ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"][indice]);
    if (diasSelecionados.includes(indice)) botao.classList.add("on");
    botao.addEventListener("click", function () {
      if (diasSelecionados.includes(indice)) {
        diasSelecionados = diasSelecionados.filter(function (dia) { return dia !== indice; });
        botao.classList.remove("on");
      } else {
        diasSelecionados.push(indice);
        botao.classList.add("on");
      }
    });
    lista.appendChild(botao);
  });
}

async function editarAtividade(id) {
  try {
    const habito = await apiFetch("GET", "/habitos/" + id);
    mostrarFormulario(habito.tipoBloco || "VARIAVEL", habito);
  } catch (erro) {
    mostrarMensagem(erro.message, true);
  }
}

function duracaoEmMinutos(inicio, fim) {
  const partesInicio = inicio.split(":");
  const partesFim = fim.split(":");
  const minutosInicio = Number(partesInicio[0]) * 60 + Number(partesInicio[1]);
  const minutosFim = Number(partesFim[0]) * 60 + Number(partesFim[1]);
  return minutosFim - minutosInicio;
}

function dadosAtividade() {
  const nome = selecionar("#nome").value.trim();
  if (tipoFormulario === "VARIAVEL") {
    return {
      nome: nome,
      tipoBloco: tipoFormulario,
      motivo: selecionar("#motivo").value.trim(),
      prioridade: selecionar("#prioridade").value,
      duracaoNormal: Number(selecionar("#duracao-normal").value),
      duracaoMinima: Number(selecionar("#duracao-minima").value),
      horarioPreferido: selecionar("#horario-preferido").value,
      tipoMeta: selecionar("#tipo-meta").value,
      valorMeta: Number(selecionar("#valor-meta").value),
    };
  }

  const inicio = selecionar("#horario-inicio").value;
  const fim = selecionar("#horario-fim").value;
  const duracao = duracaoEmMinutos(inicio, fim);
  return {
    nome: nome,
    tipoBloco: tipoFormulario,
    diasSemana: diasSelecionados.join(","),
    horarioInicio: inicio,
    horarioFim: fim,
    horarioPreferido: inicio,
    observacao: tipoFormulario === "FIXO" ? selecionar("#observacao").value.trim() : "",
    prioridade: "MEDIA",
    duracaoNormal: duracao,
    duracaoMinima: duracao,
    tipoMeta: "VEZES",
    valorMeta: 1,
  };
}

function validarFormulario() {
  limparErros();
  if (tipoFormulario !== "VARIAVEL" && diasSelecionados.length === 0) {
    selecionar('[data-error="diasSemana"]').textContent = "Escolha pelo menos um dia.";
    return false;
  }
  if (tipoFormulario !== "VARIAVEL" &&
      selecionar("#horario-fim").value <= selecionar("#horario-inicio").value) {
    selecionar('[data-error="horarioFim"]').textContent = "O horário final precisa ser posterior ao início.";
    return false;
  }
  if (tipoFormulario === "VARIAVEL" &&
      Number(selecionar("#duracao-minima").value) > Number(selecionar("#duracao-normal").value)) {
    selecionar('[data-error="duracaoMinima"]').textContent = "Não pode superar a duração normal.";
    return false;
  }
  return true;
}

function deveCriarMissaoHoje(dados) {
  if (tipoFormulario === "VARIAVEL") return true;
  return diasSelecionados.includes(new Date().getDay());
}

async function salvarAtividade(evento) {
  evento.preventDefault();
  limparMensagem();
  if (!validarFormulario()) return;

  const dados = dadosAtividade();
  const editando = habitoEditando !== null;
  try {
    let salvo;
    if (editando) {
      salvo = await apiFetch("PUT", "/habitos/" + habitoEditando.id, dados);
    } else {
      salvo = await apiFetch("POST", "/habitos", dados);
      if (deveCriarMissaoHoje(dados)) {
        await apiFetch("POST", "/missoes", {
          data: dataLocal(new Date()),
          habitoId: salvo.id,
        });
      }
    }

    await carregarDados();
    if (editando) {
      mostrarAviso("Alterações salvas", nomeTipo(tipoFormulario) + " atualizado.", "porque");
    } else {
      const titulo = tipoFormulario === "FIXO" ? "Bloco fixo salvo" :
        tipoFormulario === "ESSENCIAL" ? "Essencial salvo" : "Hábito criado";
      let resumo = dados.nome;
      if (tipoFormulario === "VARIAVEL") {
        resumo += " · Meta semanal: " + dados.valorMeta +
          (dados.tipoMeta === "TEMPO" ? " minutos" : " vezes");
      } else {
        resumo += " · " + dados.horarioInicio + " às " + dados.horarioFim;
      }
      mostrarAviso(titulo, resumo, "hoje");
    }
  } catch (erro) {
    exibirErrosFormulario(erro);
  }
}

function pedirExclusao(tipo, id, nome, tipoBloco) {
  exclusao = { tipo: tipo, id: id };
  selecionar("#confirmacao-titulo").textContent =
    tipo === "missao"
      ? "Excluir missão?"
      : tipoBloco === "VARIAVEL"
        ? "Excluir hábito?"
        : "Excluir bloco?";
  selecionar("#confirmacao-texto").textContent =
    "Tem certeza que deseja excluir " + nome + "?";
  abrirModal("modal-confirmacao");
}

async function confirmarExclusao() {
  if (!exclusao) return;
  try {
    if (exclusao.tipo === "missao") {
      await apiFetch("DELETE", "/missoes/" + exclusao.id);
    } else {
      await apiFetch("DELETE", "/habitos/" + exclusao.id);
    }
    fecharModal("modal-confirmacao");
    fecharModal("modal-detalhe");
    await carregarDados();
    if (exclusao.tipo === "missao") {
      mostrarMensagem("Missão excluída.");
      mostrarTela("todas");
    } else {
      habitoEditando = null;
      mostrarTela("porque");
      mostrarMensagem("Atividade excluída.");
    }
    exclusao = null;
  } catch (erro) {
    mostrarMensagem(erro.message, true);
  }
}

async function atualizarStatus(id, status) {
  try {
    await apiFetch("PATCH", "/missoes/" + id, { status: status });
    fecharModal("modal-detalhe");
    await carregarDados();
    mostrarMensagem(status === "CONCLUIDA" ? "Missão concluída." : "Missão pulada.");
  } catch (erro) {
    mostrarMensagem(erro.message, true);
  }
}

async function excluirMissaoDetalhe() {
  if (!missaoDetalhe) return;
  pedirExclusao("missao", missaoDetalhe.id, missaoDetalhe.habito.nome);
  fecharModal("modal-detalhe");
}

function renderizarCalendario() {
  const calendario = selecionar("#calendario");
  limpar(calendario);
  const dias = ["D", "S", "T", "Q", "Q", "S", "S"];
  dias.forEach(function (dia) {
    const celula = document.createElement("span");
    celula.textContent = dia;
    calendario.appendChild(celula);
  });

  const ano = mesAtual.getFullYear();
  const mes = mesAtual.getMonth();
  const inicio = new Date(ano, mes, 1).getDay();
  const total = new Date(ano, mes + 1, 0).getDate();
  selecionar("#mes-titulo").textContent = mesAtual.toLocaleDateString("pt-BR", {
    month: "long",
    year: "numeric",
  });

  for (let espaco = 0; espaco < inicio; espaco += 1) {
    calendario.appendChild(document.createElement("span"));
  }

  for (let numero = 1; numero <= total; numero += 1) {
    const data = new Date(ano, mes, numero);
    const chave = dataLocal(data);
    const botao = document.createElement("button");
    botao.type = "button";
    botao.textContent = String(numero);
    if (chave === dataLocal(new Date())) botao.classList.add("hoje");
    if (chave === dataSelecionada) botao.classList.add("selecionado");
    if (missoes.some(function (missao) { return missao.data === chave; })) {
      botao.classList.add("tem-missao");
    }
    botao.addEventListener("click", async function () {
      dataSelecionada = chave;
      selecionar("#data-selecionada-titulo").textContent = data.toLocaleDateString("pt-BR", {
        weekday: "long",
        day: "numeric",
        month: "long",
      });
      try {
        missoesDoDia = await apiFetch("GET", "/missoes?data=" + dataSelecionada);
        atualizarTelas();
      } catch (erro) {
        mostrarMensagem(erro.message, true);
      }
    });
    calendario.appendChild(botao);
  }
}

function renderizarMissoesDoDia() {
  const lista = selecionar("#lista-dia");
  limpar(lista);
  selecionar("#data-selecionada-titulo").textContent =
    new Date(dataSelecionada + "T12:00:00").toLocaleDateString("pt-BR", {
      weekday: "long",
      day: "numeric",
      month: "long",
    });

  if (missoesDoDia.length === 0) {
    const vazio = document.createElement("p");
    vazio.className = "muted";
    vazio.textContent = "Nenhuma missão nesta data.";
    lista.appendChild(vazio);
    return;
  }
  missoesDoDia.forEach(function (missao) {
    lista.appendChild(criarLinhaMissao(missao));
  });
}

function preencherHabitosMissao() {
  const campo = selecionar("#habito-missao");
  limpar(campo);
  habitos.forEach(function (habito) {
    const opcao = document.createElement("option");
    opcao.value = String(habito.id);
    opcao.textContent = habito.nome + " · " + nomeTipo(habito.tipoBloco);
    campo.appendChild(opcao);
  });
  selecionar("#form-missao").classList.toggle("hide", habitos.length === 0);
  selecionar("#aviso-sem-habitos-missao").classList.toggle("hide", habitos.length > 0);
}

async function criarMissao(evento) {
  evento.preventDefault();
  if (habitos.length === 0) {
    mostrarMensagem("Crie um hábito ou bloco antes de adicionar uma missão.", true);
    return;
  }
  try {
    await apiFetch("POST", "/missoes", {
      data: dataSelecionada,
      habitoId: Number(selecionar("#habito-missao").value),
    });
    await carregarDados();
    mostrarMensagem("Missão adicionada.");
  } catch (erro) {
    mostrarMensagem(erro.message, true);
  }
}

function semanaAtual() {
  const hoje = new Date();
  const inicio = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());
  inicio.setDate(inicio.getDate() - ((inicio.getDay() + 6) % 7));
  const fim = new Date(inicio);
  fim.setDate(fim.getDate() + 7);
  return { inicio: dataLocal(inicio), fim: dataLocal(fim) };
}

function renderizarObjetivos() {
  const lista = selecionar("#objetivos-semana");
  limpar(lista);
  const semana = semanaAtual();
  const habitosVariaveis = habitos.filter(function (habito) {
    return habito.tipoBloco === "VARIAVEL";
  });

  if (habitosVariaveis.length === 0) {
    const vazio = document.createElement("p");
    vazio.className = "muted";
    vazio.textContent = "Cadastre hábitos para acompanhar suas metas.";
    lista.appendChild(vazio);
    return;
  }

  habitosVariaveis.forEach(function (habito) {
    const concluidas = missoes.filter(function (missao) {
      return missao.habitoId === habito.id &&
        missao.status === "CONCLUIDA" &&
        missao.data >= semana.inicio &&
        missao.data < semana.fim;
    });

    // Metas de tempo são somadas em minutos, usando a duração normal do hábito.
    let atual = concluidas.length;
    if (habito.tipoMeta === "TEMPO") {
      atual = concluidas.reduce(function (total, missao) {
        return total + Number(missao.habito.duracaoNormal);
      }, 0);
    }
    const alvo = Number(habito.valorMeta);
    const percentual = alvo > 0 ? Math.min(100, Math.round((atual / alvo) * 100)) : 0;
    const item = document.createElement("div");
    item.className = "objetivo";

    const linha = document.createElement("div");
    linha.className = "row";
    const nome = document.createElement("span");
    nome.textContent = habito.nome;
    const progresso = document.createElement("span");
    progresso.className = "muted";
    progresso.textContent = atual + " de " + alvo + (habito.tipoMeta === "TEMPO" ? " min" : " vezes");
    linha.appendChild(nome);
    linha.appendChild(progresso);

    const barra = document.createElement("div");
    barra.className = "bar";
    const preenchimento = document.createElement("div");
    preenchimento.style.width = percentual + "%";
    barra.appendChild(preenchimento);
    item.appendChild(linha);
    item.appendChild(barra);
    lista.appendChild(item);
  });
}

function renderizarPorques() {
  const lista = selecionar("#lista-porques");
  limpar(lista);
  if (habitos.length === 0) {
    const estado = document.createElement("div");
    estado.className = "card";
    const texto = document.createElement("p");
    texto.className = "muted";
    texto.textContent = "Ainda não há hábitos ou blocos.";
    const botao = criarBotao("Adicionar atividade", "btn", mostrarOpcoesAdicionar);
    estado.appendChild(texto);
    estado.appendChild(botao);
    lista.appendChild(estado);
    return;
  }

  habitos.forEach(function (habito) {
    const card = document.createElement("article");
    card.className = "card";
    const titulo = document.createElement("h2");
    titulo.textContent = habito.nome;
    const motivo = document.createElement("p");
    motivo.className = "muted";
    motivo.textContent = habito.motivo || habito.observacao || "Sem motivo informado.";
    const botao = criarBotao("Editar", "btn sec", function () {
      editarAtividade(habito.id);
    });
    card.appendChild(titulo);
    card.appendChild(motivo);
    card.appendChild(botao);
    lista.appendChild(card);
  });
}

function renderizarEvolucao() {
  const grafico = selecionar("#grafico-semanas");
  limpar(grafico);
  const hoje = new Date();
  const inicioSemana = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());
  inicioSemana.setDate(inicioSemana.getDate() - ((inicioSemana.getDay() + 6) % 7));
  const semanas = [];

  for (let indice = 5; indice >= 0; indice -= 1) {
    const inicio = new Date(inicioSemana);
    inicio.setDate(inicio.getDate() - indice * 7);
    const fim = new Date(inicio);
    fim.setDate(fim.getDate() + 7);
    const inicioTexto = dataLocal(inicio);
    const fimTexto = dataLocal(fim);
    const total = missoes.filter(function (missao) {
      return missao.status === "CONCLUIDA" &&
        missao.data >= inicioTexto &&
        missao.data < fimTexto;
    }).length;
    semanas.push({ nome: "S" + (6 - indice), total: total });
  }

  const maximo = Math.max(1, ...semanas.map(function (semana) { return semana.total; }));
  semanas.forEach(function (semana) {
    const linha = document.createElement("div");
    linha.className = "grafico-linha";
    const rotulo = document.createElement("span");
    rotulo.className = "grafico-label";
    rotulo.textContent = semana.nome;
    const barra = document.createElement("div");
    barra.className = "grafico-barra";
    const preenchimento = document.createElement("div");
    preenchimento.style.width = Math.round((semana.total / maximo) * 100) + "%";
    barra.appendChild(preenchimento);
    const valor = document.createElement("span");
    valor.className = "grafico-valor";
    valor.textContent = String(semana.total);
    linha.appendChild(rotulo);
    linha.appendChild(barra);
    linha.appendChild(valor);
    grafico.appendChild(linha);
  });
}

function criarBotao(texto, classe, acao) {
  const botao = document.createElement("button");
  botao.type = "button";
  botao.className = classe;
  botao.textContent = texto;
  botao.addEventListener("click", acao);
  return botao;
}

document.querySelectorAll("[data-page]").forEach(function (botao) {
  botao.addEventListener("click", function (evento) {
    evento.preventDefault();
    mostrarTela(botao.dataset.page);
  });
});

document.querySelectorAll("[data-filter]").forEach(function (botao) {
  botao.addEventListener("click", function () {
    filtroAtual = botao.dataset.filter;
    document.querySelectorAll("[data-filter]").forEach(function (chip) {
      chip.classList.toggle("on", chip === botao);
    });
    renderizarHoje();
  });
});

selecionar("#btn-adicionar").addEventListener("click", mostrarOpcoesAdicionar);
selecionar("#btn-adicionar-sem-missoes").addEventListener("click", mostrarOpcoesAdicionar);
selecionar("#btn-ver-todas").addEventListener("click", function () {
  mostrarTela("todas");
});

document.querySelectorAll("[data-create]").forEach(function (botao) {
  botao.addEventListener("click", function () {
    fecharModal("modal-adicionar");
    diasSelecionados = [];
    mostrarFormulario(botao.dataset.create);
  });
});

document.querySelectorAll("[data-close]").forEach(function (botao) {
  botao.addEventListener("click", function () {
    fecharModal(botao.dataset.close);
  });
});

document.querySelectorAll(".modal").forEach(function (modal) {
  modal.addEventListener("click", function (evento) {
    if (evento.target === modal) fecharModal(modal.id);
  });
});

selecionar("#form-atividade").addEventListener("submit", salvarAtividade);
selecionar("#form-missao").addEventListener("submit", criarMissao);
selecionar("#tipo-meta").addEventListener("change", atualizarRotuloMeta);
selecionar("#btn-excluir-atividade").addEventListener("click", function () {
  if (habitoEditando) {
    pedirExclusao("atividade", habitoEditando.id, habitoEditando.nome, habitoEditando.tipoBloco);
  }
});
selecionar("#btn-excluir-missao").addEventListener("click", excluirMissaoDetalhe);
selecionar("#btn-cancelar-confirmacao").addEventListener("click", function () {
  exclusao = null;
  fecharModal("modal-confirmacao");
});
selecionar("#btn-confirmar-exclusao").addEventListener("click", confirmarExclusao);
selecionar("#btn-voltar-hoje").addEventListener("click", function () {
  fecharModal("modal-aviso");
  mostrarTela(selecionar("#btn-voltar-hoje").dataset.page || "hoje");
});
selecionar("#mes-anterior").addEventListener("click", function () {
  mesAtual = new Date(mesAtual.getFullYear(), mesAtual.getMonth() - 1, 1);
  renderizarCalendario();
});
selecionar("#mes-proximo").addEventListener("click", function () {
  mesAtual = new Date(mesAtual.getFullYear(), mesAtual.getMonth() + 1, 1);
  renderizarCalendario();
});

dataSelecionada = dataLocal(new Date());
selecionar("#data-selecionada-titulo").textContent = new Date().toLocaleDateString("pt-BR");
renderizarDias();
carregarDados().catch(function (erro) {
  mostrarMensagem(erro.message, true);
});
