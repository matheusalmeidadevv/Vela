const API_URL = "http://localhost:3000";

let habitos = [
  {
    id: 1,
    nome: "Estudar backend",
    prioridade: "ALTA",
    tipoMeta: "VEZES",
    valorMeta: 3,
    duracaoNormal: 60,
    duracaoMinima: 20,
    horarioPreferido: "09:00",
    tipoBloco: "VARIAVEL",
    observacao: "Treinar Express e Prisma no projeto.",
    feito: false,
  },
  {
    id: 2,
    nome: "Ler",
    prioridade: "MEDIA",
    tipoMeta: "TEMPO",
    valorMeta: 30,
    duracaoNormal: 30,
    duracaoMinima: 10,
    horarioPreferido: "12:30",
    tipoBloco: "VARIAVEL",
    observacao: "Ler 30 minutos de um livro.",
    feito: false,
  },
  {
    id: 3,
    nome: "Treino",
    prioridade: "BAIXA",
    tipoMeta: "VEZES",
    valorMeta: 2,
    duracaoNormal: 45,
    duracaoMinima: 15,
    horarioPreferido: "18:00",
    tipoBloco: "VARIAVEL",
    observacao: "Treino de força.",
    feito: false,
  },
];

const fixos = [
  { nome: "Curso SENAI", horario: "13:30 – 17:30", tipo: "f" },
  { nome: "Dormir", horario: "23:00 – 06:30", tipo: "e" },
];

const metas = [
  ["Estudar backend", 2, 3],
  ["Ler", 1, 3],
  ["Treino", 1, 2],
];

const diasSemana = ["D", "S", "T", "Q", "Q", "S", "S"];

let diaSelecionado = new Date().getDate();
let tipoCadastroAtual = "Variável";
let modoAuth = "login";
let horasExtras = 0;

function $(id) {
  return document.getElementById(id);
}

function fecharModais() {
  document.querySelectorAll(".modal").forEach((m) => m.classList.remove("on"));
}

function abrirModal(id) {
  fecharModais();
  if (id === "mTodas") renderListaTodas();
  const el = $(id);
  if (el) el.classList.add("on");
}

function mostrarAviso(titulo, mensagem) {
  fecharModais();
  if ($("okt")) $("okt").textContent = titulo;
  if ($("okp")) $("okp").textContent = mensagem;
  if ($("mOk")) $("mOk").classList.add("on");
}

async function carregarHabitosDaApi() {
  try {
    const resposta = await fetch(`${API_URL}/habitos`);
    if (!resposta.ok) return;
    const lista = await resposta.json();
    if (Array.isArray(lista) && lista.length > 0) {
      habitos = lista.map((item) => ({ ...item, feito: Boolean(item.feito) }));
    }
  } catch {
    // Segue com os dados locais caso a API esteja desligada
  }
}

async function entrarNoApp() {
  const auth = $("auth");
  const app = $("app");
  if (auth) auth.classList.add("hide");
  if (app) app.classList.remove("hide");
  await carregarHabitosDaApi();
  irParaPagina("hoje");
  renderHoje();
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
    const secao = $(`p-${chave}`);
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
  const mins = minutosRestantes % 60;
  if ($("livre")) $("livre").textContent = mins > 0 ? `${horas}h ${mins}min` : `${horas}h`;
  if ($("barra-livre")) {
    const percentual = Math.min(100, Math.round((minutosRestantes / 210) * 35));
    $("barra-livre").style.width = `${percentual}%`;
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

  const atual = habitos.find((item) => !item.feito);
  const semTempo = $("semtempo");
  if (semTempo && !semTempo.classList.contains("hide")) {
    if ($("missao")) $("missao").classList.add("hide");
    if ($("fim")) $("fim").classList.add("hide");
    return;
  }

  if ($("missao")) $("missao").classList.toggle("hide", !atual);
  if ($("fim")) $("fim").classList.toggle("hide", Boolean(atual));

  if (atual) {
    if ($("mtit")) $("mtit").textContent = atual.nome;
    if ($("mtag")) $("mtag").textContent = `Prioridade ${String(atual.prioridade || "MEDIA").toLowerCase()}`;
    if ($("mdesc")) {
      const motivo = atual.observacao ? `${atual.observacao} ` : "";
      $("mdesc").textContent = `${motivo}Horário preferido: ${atual.horarioPreferido || "09:00"}.`;
    }
    if ($("mdur")) $("mdur").textContent = `${atual.duracaoNormal || 30} min`;
  }
}

function concluirMissaoAtual() {
  const atual = habitos.find((item) => !item.feito);
  if (!atual) return;
  atual.feito = true;
  renderHoje();
  renderSemana();
}

function pularHoje() {
  if ($("missao")) $("missao").classList.add("hide");
  if ($("semtempo")) $("semtempo").classList.remove("hide");
}

function voltarParaHoje() {
  if ($("semtempo")) $("semtempo").classList.add("hide");
  renderHoje();
}

function confirmarHoras() {
  const extras = Number($("hx")?.value || 0);
  horasExtras += extras;
  atualizarTempoLivre();
  mostrarAviso("Ajustado", `O trabalho agora ocupa mais ${extras}h. Suas missões foram reorganizadas.`);
}

function renderListaTodas() {
  if (!$("tl")) return;
  const itensHabitos = habitos
    .map(
      (item) => `
      <div class="item">
        <span class="dot"></span>
        <div style="flex:1">
          <b style="${item.feito ? "text-decoration:line-through;color:var(--soft)" : ""}">${item.nome}</b>
          <div class="mut">${item.horarioPreferido || "09:00"} · ${item.duracaoNormal || 30} min</div>
        </div>
        <button type="button" class="btn sec sm btn-editar" data-nome="${item.nome}">Editar</button>
      </div>
    `
    )
    .join("");

  const itensFixos = fixos
    .map(
      (fixo) => `
      <div class="item">
        <span class="dot ${fixo.tipo}"></span>
        <div style="flex:1">
          <b>${fixo.nome}</b>
          <div class="mut">${fixo.horario}</div>
        </div>
        <button type="button" class="btn sec sm btn-pedir-exc">Excluir</button>
      </div>
    `
    )
    .join("");

  $("tl").innerHTML = itensHabitos + itensFixos;

  document.querySelectorAll(".btn-editar").forEach((btn) => {
    btn.onclick = () => abrirFormulario("Variável", btn.dataset.nome);
  });
  document.querySelectorAll(".btn-pedir-exc").forEach((btn) => {
    btn.onclick = () => abrirModal("mExc");
  });
}

function abrirFormulario(tipo, nomeExistente = "") {
  tipoCadastroAtual = tipo;
  if ($("ft")) $("ft").textContent = nomeExistente ? "Editar hábito" : `Novo ${tipo.toLowerCase()}`;
  if ($("fn")) {
    $("fn").value = nomeExistente;
    $("fn").style.borderColor = "";
    $("fn").focus();
  }
  if ($("fv")) $("fv").classList.toggle("hide", tipo !== "Variável");
  abrirModal("mForm");
}

async function salvarFormulario() {
  const campoNome = $("fn");
  const nome = campoNome ? campoNome.value.trim() : "";
  if (!nome) {
    if (campoNome) {
      campoNome.style.borderColor = "#E0A94A";
      campoNome.focus();
    }
    return;
  }

  if (campoNome) campoNome.style.borderColor = "";
  const duracaoNormal = Number($("f-dur")?.value || 30);
  const duracaoMinima = Number($("f-min")?.value || 15);
  const horarioPreferido = $("f-ini")?.value || "09:00";
  const prioridade = $("f-prio")?.value || "MEDIA";
  const tipoMeta = $("f-meta")?.value || "VEZES";
  const observacao = $("f-pq")?.value.trim() || "Bloco criado no Vela.";

  if (tipoCadastroAtual === "Variável") {
    const payload = {
      nome,
      prioridade,
      tipoMeta,
      valorMeta: tipoMeta === "VEZES" ? 3 : 5,
      duracaoNormal,
      duracaoMinima,
      horarioPreferido,
      tipoBloco: "ESSENCIAL",
      observacao,
    };

    try {
      const resposta = await fetch(`${API_URL}/habitos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (resposta.ok) {
        const criado = await resposta.json();
        habitos.push({ ...criado, feito: false });
      } else {
        habitos.push({ id: Date.now(), ...payload, feito: false });
      }
    } catch {
      habitos.push({ id: Date.now(), ...payload, feito: false });
    }

    renderHoje();
    renderPorques();
    renderSemana();
  }

  mostrarAviso("Salvo", `"${nome}" foi adicionado. Vale a partir de amanhã.`);
}

function confirmarExclusao() {
  mostrarAviso("Excluído", "Removido a partir de amanhã.");
}

function responderIa(aprovou) {
  if (!$("ia")) return;
  $("ia").innerHTML = aprovou
    ? '<span class="tag">Ajuste aprovado</span><p style="margin-top:10px">Pronto! A leitura vai para terça à noite.</p>'
    : '<span class="tag">Sem mudanças</span><p style="margin-top:10px">Tudo bem, nada foi alterado.</p>';
}

function renderSemana() {
  if (!$("cal")) return;
  const agora = new Date();
  const ano = agora.getFullYear();
  const mes = agora.getMonth();
  const primeiroDia = new Date(ano, mes, 1).getDay();
  const totalDias = new Date(ano, mes + 1, 0).getDate();

  let html = diasSemana.map((dia) => `<span class="h">${dia}</span>`).join("");
  for (let i = 0; i < primeiroDia; i += 1) html += "<span></span>";
  for (let dia = 1; dia <= totalDias; dia += 1) {
    const classes = ["d"];
    if (dia === diaSelecionado) classes.push("sel");
    if (dia % 2 === 1) classes.push("m");
    html += `<span class="${classes.join(" ")}" data-dia="${dia}">${dia}</span>`;
  }

  $("cal").innerHTML = html;
  if ($("sdt")) $("sdt").textContent = `Dia ${diaSelecionado}`;

  document.querySelectorAll("#cal .d").forEach((celula) => {
    celula.onclick = () => {
      diaSelecionado = Number(celula.dataset.dia);
      renderSemana();
    };
  });

  if ($("slist")) {
    $("slist").innerHTML = habitos
      .map(
        (item) => `
        <div class="item">
          <span class="dot"></span>
          <div>
            <b>${item.nome}</b>
            <div class="mut">${item.horarioPreferido || "09:00"} · ${item.duracaoNormal || 30} min</div>
          </div>
        </div>
      `
      )
      .join("");
  }

  if ($("metas")) {
    $("metas").innerHTML = metas
      .map(([titulo, atual, alvo]) => {
        const pct = Math.round((atual / alvo) * 100);
        return `
          <div style="margin-top:14px">
            <div class="row"><span>${titulo}</span><span class="mut">${atual} de ${alvo} · ${pct}%</span></div>
            <div class="bar"><i style="width:${pct}%"></i></div>
          </div>
        `;
      })
      .join("");
  }
}

function renderPorques() {
  if (!$("pq")) return;
  $("pq").innerHTML = habitos
    .map(
      (item) => `
      <div class="card">
        <h3 style="color:var(--ac)">${item.nome}</h3>
        <p style="margin-top:6px">${item.observacao || "Hábito importante na sua rotina."}</p>
      </div>
    `
    )
    .join("");
}

$("btn-entrar")?.addEventListener("click", entrarNoApp);
$("btn-google")?.addEventListener("click", entrarNoApp);
$("btn-sair")?.addEventListener("click", sairDoApp);
$("al")?.addEventListener("click", (e) => {
  e.preventDefault();
  modoAuth = modoAuth === "login" ? "novo" : "login";
  if ($("at")) $("at").textContent = modoAuth === "login" ? "Entrar" : "Criar conta";
  if ($("al")) $("al").textContent = modoAuth === "login" ? "Criar conta" : "Já tenho conta";
});

document.querySelectorAll(".tab").forEach((aba) => {
  aba.addEventListener("click", () => irParaPagina(aba.dataset.p));
});

$("btn-abrir-mais")?.addEventListener("click", () => abrirModal("mMais"));
$("btn-concluir")?.addEventListener("click", concluirMissaoAtual);
$("btn-pular")?.addEventListener("click", pularHoje);
$("btn-voltar-hoje")?.addEventListener("click", voltarParaHoje);
$("btn-ver-todas")?.addEventListener("click", () => abrirModal("mTodas"));
$("btn-add-horas")?.addEventListener("click", () => abrirModal("mHoras"));
$("btn-confirmar-horas")?.addEventListener("click", confirmarHoras);
$("btn-salvar-form")?.addEventListener("click", salvarFormulario);
$("btn-confirmar-exc")?.addEventListener("click", confirmarExclusao);
$("btn-ia-recusar")?.addEventListener("click", () => responderIa(false));
$("btn-ia-aprovar")?.addEventListener("click", () => responderIa(true));

document.querySelectorAll("#mMais .opt").forEach((opcao) => {
  opcao.addEventListener("click", () => abrirFormulario(opcao.dataset.tipo));
});

document.querySelectorAll(".btn-fechar").forEach((btn) => {
  btn.addEventListener("click", fecharModais);
});

document.querySelectorAll(".modal").forEach((modal) => {
  modal.addEventListener("click", (event) => {
    if (event.target === modal) fecharModais();
  });
});