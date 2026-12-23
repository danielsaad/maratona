/* Maratonas DF — Retrospectiva 2026 (interatividade offline, sem dependências externas) */
(function () {
  "use strict";

  const EVENT_DATA = [
    { name: "II MDP Cerrado", short: "25/04", cat: "sbc", runs: 687, ac: 259, participants: 50, kind: "equipes" },
    { name: "VIII CFP UnB", short: "13/06", cat: "cfp", runs: 462, ac: 216, participants: 54, kind: "participantes" },
    { name: "XI MDP IFB", short: "20/06", cat: "ifb", runs: 417, ac: 151, participants: 32, kind: "equipes" },
    { name: "Seletiva UnB", short: "27/06", cat: "unb", runs: 542, ac: 216, participants: 32, kind: "equipes" },
    { name: "XIV MDP UnB", short: "25/09", cat: "unb", runs: 650, ac: 187, participants: 53, kind: "equipes" },
    { name: "I MDP Padawan", short: "17/10", cat: "ifb", runs: 226, ac: 80, participants: 17, kind: "equipes" },
    { name: "IX CFP UnB", short: "05/12", cat: "cfp", runs: 383, ac: 154, participants: 43, kind: "participantes" }
  ];

  const BALLOON_COLORS = [
    "#38bdf8", "#818cf8", "#f472b6", "#34d399", "#fbbf24", "#fb7185", "#2dd4bf", "#a78bfa"
  ];

  const slides = Array.from(document.querySelectorAll(".slide"));
  const dotsWrap = document.getElementById("dots");
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  const counterEl = document.getElementById("counter");
  const progressFill = document.getElementById("progressFill");
  let current = 0;

  // Christmas lightrope
  const lightrope = document.getElementById("lightrope");
  if (lightrope) {
    function buildLightrope() {
      const count = Math.max(12, Math.floor(window.innerWidth / 46));
      lightrope.innerHTML = Array.from({ length: count }, () => "<li></li>").join("");
    }
    buildLightrope();
    window.addEventListener("resize", buildLightrope);
  }

  // Ambient balloons
  const ambient = document.getElementById("ambientBg");
  if (ambient) {
    for (let i = 0; i < 14; i++) {
      const b = document.createElement("div");
      b.className = "balloon";
      const size = 34 + (i * 11) % 36;
      b.style.width = size + "px";
      b.style.height = Math.round(size * 1.18) + "px";
      b.style.left = (4 + (i * 7.2) % 92) + "%";
      b.style.background = BALLOON_COLORS[i % BALLOON_COLORS.length];
      b.style.animationDuration = (16 + (i * 3.1) % 16) + "s";
      b.style.animationDelay = (-i * 2.2) + "s";
      ambient.appendChild(b);
    }
  }

  // Build navigation dots
  slides.forEach((s, idx) => {
    const dot = document.createElement("button");
    dot.className = "dot" + (idx === 0 ? " active" : "");
    dot.type = "button";
    dot.setAttribute("aria-label", `Ir para slide ${idx + 1}`);
    dot.addEventListener("click", () => goTo(idx));
    dotsWrap.appendChild(dot);
  });

  // Render charts
  function renderRunsChart() {
    const target = document.getElementById("runsChart");
    if (!target) return;
    const maxRuns = Math.max(...EVENT_DATA.map(d => d.runs));
    target.innerHTML = EVENT_DATA.map(d => {
      const totPct = (d.runs / maxRuns * 100).toFixed(1);
      const acPct = (d.ac / maxRuns * 100).toFixed(1);
      const rate = Math.round((d.ac / d.runs) * 100);
      return `
        <div class="bar-row ${d.cat}" title="${d.name}: ${d.ac} aceitas de ${d.runs} submissões (${rate}%)">
          <div class="bar-label"><i class="cat-swatch ${d.cat}"></i>${d.name}</div>
          <div class="bar-track">
            <div class="bar-total" data-w="${totPct}" style="width: 0%"></div>
            <div class="bar-ac" data-w="${acPct}" style="width: 0%"></div>
          </div>
          <div class="bar-val"><strong>${d.ac}</strong>/${d.runs}</div>
        </div>`;
    }).join("");
  }

  function renderPartChart() {
    const target = document.getElementById("partChart");
    if (!target) return;
    const teams = EVENT_DATA.filter(d => d.kind === "equipes");
    const indiv = EVENT_DATA.filter(d => d.kind !== "equipes");
    const maxTeams = Math.max(...teams.map(d => d.participants));
    const maxIndiv = Math.max(...indiv.map(d => d.participants));

    const renderRows = (list, maxVal, unit) => list.map(d => {
      const pct = (d.participants / maxVal * 100).toFixed(1);
      return `
        <div class="bar-row ${d.cat}" title="${d.name}: ${d.participants} ${d.kind}">
          <div class="bar-label"><i class="cat-swatch ${d.cat}"></i>${d.name}</div>
          <div class="bar-track">
            <div class="bar-solid" data-w="${pct}" style="width: 0%"></div>
          </div>
          <div class="bar-val"><strong>${d.participants}</strong> ${unit}</div>
        </div>`;
    }).join("");

    target.innerHTML = `
      <div class="chart-subhead">Competições em equipe</div>
      ${renderRows(teams, maxTeams, "eq.")}
      <div class="chart-subhead" style="margin-top:0.85rem;">Competições femininas (individuais)</div>
      ${renderRows(indiv, maxIndiv, "part.")}
    `;
  }

  function animateBars(slide) {
    slide.querySelectorAll("[data-w]").forEach(el => {
      el.style.width = "0%";
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          el.style.width = el.getAttribute("data-w") + "%";
        });
      });
    });
  }

  function animateCounters(slide) {
    slide.querySelectorAll("[data-count]").forEach(el => {
      const target = Number(el.getAttribute("data-count"));
      const suffix = el.getAttribute("data-suffix") || "";
      const start = performance.now();
      const duration = 700;
      function step(now) {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        const val = Math.round(target * eased);
        el.textContent = val.toLocaleString("pt-BR") + suffix;
        if (t < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }

  function goTo(index) {
    const next = Math.max(0, Math.min(slides.length - 1, index));
    current = next;

    slides.forEach((s, idx) => {
      s.classList.toggle("active", idx === current);
    });

    dotsWrap.querySelectorAll(".dot").forEach((d, idx) => {
      d.classList.toggle("active", idx === current);
    });

    prevBtn.disabled = current === 0;
    nextBtn.disabled = current === slides.length - 1;
    counterEl.textContent = `${current + 1} / ${slides.length}`;
    progressFill.style.width = ((current + 1) / slides.length * 100).toFixed(2) + "%";

    const activeSlide = slides[current];
    animateCounters(activeSlide);
    animateBars(activeSlide);

    if (history.replaceState) {
      history.replaceState(null, "", `#slide-${current + 1}`);
    }
  }

  // Bind controls
  prevBtn.addEventListener("click", () => goTo(current - 1));
  nextBtn.addEventListener("click", () => goTo(current + 1));

  document.querySelectorAll("[data-go]").forEach(btn => {
    btn.addEventListener("click", () => goTo(Number(btn.getAttribute("data-go"))));
  });

  const AUTHOR_PROBLEMS = {
    "Adne Moretti": [
      { letter: "A", title: "Águas Claras", event: "II Maratona SBC do Cerrado" },
      { letter: "N", title: "Nibas e o Contador", event: "II Maratona SBC do Cerrado" }
    ],
    "Edson Alves": [
      { letter: "B", title: "Biscoitos Mineiros", event: "II Maratona SBC do Cerrado" },
      { letter: "E", title: "Engarrafamento na Estrutural", event: "II Maratona SBC do Cerrado" },
      { letter: "J", title: "Jacaré F. C.", event: "II Maratona SBC do Cerrado" },
      { letter: "K", title: "Kátia e as constelações", event: "XI Maratona do IFB" },
      { letter: "M", title: "Mudança", event: "XI Maratona do IFB" },
      { letter: "C", title: "Critical Hit!", event: "Seletiva UnB 2026" },
      { letter: "E", title: "Exemplos e Contraexemplos", event: "Seletiva UnB 2026" },
      { letter: "M", title: "Maior", event: "Seletiva UnB 2026" },
      { letter: "O", title: "Ovos", event: "Seletiva UnB 2026" },
      { letter: "H", title: "Hugo e o Jogo das Palavras", event: "XIV Maratona UnB" },
      { letter: "I", title: "Igualzim, não!", event: "XIV Maratona UnB" }
    ],
    "Daniel Saad": [
      { letter: "C", title: "Consulta ao Oráculo", event: "II Maratona SBC do Cerrado" },
      { letter: "B", title: "Bomberman", event: "XI Maratona do IFB" },
      { letter: "J", title: "Jogadores Icônicos", event: "XI Maratona do IFB" },
      { letter: "L", title: "Lógica dos Sinais", event: "XI Maratona do IFB" },
      { letter: "D", title: "Descompressão FoR", event: "Seletiva UnB 2026" },
      { letter: "F", title: "Figurinhas da Copa", event: "Seletiva UnB 2026" },
      { letter: "G", title: "Genomas Revertidos", event: "Seletiva UnB 2026" },
      { letter: "G", title: "Grande Desastre", event: "XIV Maratona UnB" },
      { letter: "A", title: "Alpinismo", event: "I Maratona Padawan do IFB" },
      { letter: "C", title: "Criptografia", event: "I Maratona Padawan do IFB" },
      { letter: "I", title: "Indo a Uberlândia", event: "I Maratona Padawan do IFB" },
      { letter: "L", title: "Leitura de Relatórios", event: "I Maratona Padawan do IFB" }
    ],
    "Ruan Petrus": [
      { letter: "D", title: "Dossiês de Brasília", event: "II Maratona SBC do Cerrado" },
      { letter: "K", title: "Kubtischek Monumentos", event: "II Maratona SBC do Cerrado" },
      { letter: "J", title: "Juan e o Dicionário", event: "Seletiva UnB 2026" }
    ],
    "Alberto Neto": [
      { letter: "F", title: "Fifibonacci", event: "II Maratona SBC do Cerrado" },
      { letter: "M", title: "Metrô Maluco", event: "II Maratona SBC do Cerrado" },
      { letter: "C", title: "Cores", event: "XI Maratona do IFB" },
      { letter: "F", title: "Formatura", event: "XI Maratona do IFB" },
      { letter: "B", title: "Buraco de Rato", event: "Seletiva UnB 2026" },
      { letter: "I", title: "Incrível Metrô", event: "Seletiva UnB 2026" },
      { letter: "K", title: "Kamzabek, o Kazakh", event: "Seletiva UnB 2026" },
      { letter: "L", title: "Longe de Casa", event: "XIV Maratona UnB" }
    ],
    "Guilherme Ramos": [
      { letter: "G", title: "Gama F. C.", event: "II Maratona SBC do Cerrado" },
      { letter: "A", title: "Alfabeto da Gamma", event: "XI Maratona do IFB" },
      { letter: "A", title: "Adelaide", event: "Seletiva UnB 2026" },
      { letter: "F", title: "Fada Quadrada", event: "XIV Maratona UnB" }
    ],
    "José Leite": [
      { letter: "H", title: "Hanoi", event: "II Maratona SBC do Cerrado" },
      { letter: "K", title: "Kolisão", event: "XIV Maratona UnB" }
    ],
    "Gustavo Leal": [
      { letter: "I", title: "Índice Ecológico", event: "II Maratona SBC do Cerrado" },
      { letter: "L", title: "Leis Contraditórias", event: "II Maratona SBC do Cerrado" }
    ],
    "João Carlos G. de Oliveira Filho": [
      { letter: "D", title: "Dia de Trote", event: "XI Maratona do IFB" },
      { letter: "H", title: "Herói das Cartas", event: "XI Maratona do IFB" },
      { letter: "I", title: "Asteroides", event: "IX Competição Feminina da UnB" }
    ],
    "Jeremias Moreira Gomes": [
      { letter: "E", title: "E.T.", event: "XI Maratona do IFB" },
      { letter: "G", title: "Gooool", event: "XI Maratona do IFB" },
      { letter: "H", title: "Horda de Gols", event: "Seletiva UnB 2026" },
      { letter: "L", title: "Lobotomia Mental", event: "Seletiva UnB 2026" }
    ],
    "Felipe Louza": [
      { letter: "I", title: "Império dos Bits", event: "XI Maratona do IFB" }
    ],
    "Pedro Pereira": [
      { letter: "N", title: "Noite Estrelada", event: "Seletiva UnB 2026" }
    ],
    "Wilson Guimarães Neto": [
      { letter: "A", title: "Árvore Six Seven", event: "XIV Maratona UnB" }
    ],
    "Arthur Menezes Botelho": [
      { letter: "B", title: "Bom Balanço de Divisores", event: "XIV Maratona UnB" },
      { letter: "C", title: "Campinho", event: "XIV Maratona UnB" },
      { letter: "E", title: "Encontrando Ocorrências", event: "XIV Maratona UnB" },
      { letter: "H", title: "Viagens por Unova", event: "IX Competição Feminina da UnB" }
    ],
    "Lucas Sala": [
      { letter: "D", title: "Desvendando as Formigas", event: "XIV Maratona UnB" }
    ],
    "Bruno Ribas": [
      { letter: "J", title: "Jogo da Memória", event: "XIV Maratona UnB" }
    ],
    "Eduardo Freire": [
      { letter: "M", title: "Malha de Amplificadores", event: "XIV Maratona UnB" }
    ],
    "Yuri Lavinas": [
      { letter: "N", title: "Nome de Usuário", event: "XIV Maratona UnB" }
    ],
    "Caio Lima": [
      { letter: "B", title: "Bodybuilder", event: "I Maratona Padawan do IFB" },
      { letter: "F", title: "Foos Contra Fighters", event: "I Maratona Padawan do IFB" }
    ],
    "Igor Moura": [
      { letter: "D", title: "Dança das Cadeiras", event: "I Maratona Padawan do IFB" },
      { letter: "E", title: "Estratégia de Pneus", event: "I Maratona Padawan do IFB" },
      { letter: "H", title: "Hertz para todos", event: "I Maratona Padawan do IFB" }
    ],
    "Arthur D'Olival": [
      { letter: "G", title: "Guerra nas Estrelas", event: "I Maratona Padawan do IFB" },
      { letter: "M", title: "Mentalista", event: "I Maratona Padawan do IFB" }
    ],
    "Gabriel Xavier": [
      { letter: "J", title: "Juntando os Dígitos", event: "I Maratona Padawan do IFB" },
      { letter: "K", title: "Kernel", event: "I Maratona Padawan do IFB" }
    ],
    "Emerson Luiz Cruz Junior": [
      { letter: "A", title: "Apollo", event: "IX Competição Feminina da UnB" }
    ],
    "Rafael Okahara": [
      { letter: "B", title: "Balada Sideral", event: "IX Competição Feminina da UnB" }
    ],
    "Cauê de Macedo B. T. de Souza": [
      { letter: "C", title: "Ces sabem o perimetro?", event: "IX Competição Feminina da UnB" }
    ],
    "Adrielly Medeiros Nunes": [
      { letter: "D", title: "Depois das Oito Torres", event: "IX Competição Feminina da UnB" }
    ],
    "Pedro Henrique Braga": [
      { letter: "E", title: "Crise de identidade visual", event: "IX Competição Feminina da UnB" }
    ],
    "Luisa Ribeiro de Oliveira": [
      { letter: "F", title: "Ficção Científica", event: "IX Competição Feminina da UnB" }
    ],
    "Samuel Silveira": [
      { letter: "G", title: "Problema em XORbita", event: "IX Competição Feminina da UnB" }
    ]
  };

  // Author problems modal
  const authorModal = document.getElementById("authorModal");
  const modalAuthorName = document.getElementById("modalAuthorName");
  const modalAuthorCount = document.getElementById("modalAuthorCount");
  const modalProblems = document.getElementById("modalProblems");
  const modalClose = document.getElementById("modalClose");

  const MOJ_IDS = {
    // XIV Maratona UnB (14)
    "XIV Maratona UnB|A": "mdp-unb-xiv#arvore-6-7",
    "XIV Maratona UnB|B": "mdp-unb-xiv#perfect-numbers",
    "XIV Maratona UnB|C": "mdp-unb-xiv#campinho",
    "XIV Maratona UnB|D": "mdp-unb-xiv#venician-ordered-set",
    "XIV Maratona UnB|E": "mdp-unb-xiv#string-matchings",
    "XIV Maratona UnB|F": "mdp-unb-xiv#fada-quadrada",
    "XIV Maratona UnB|G": "mdp-unb-xiv#grande-desastre",
    "XIV Maratona UnB|H": "mdp-unb-xiv#edson-1421",
    "XIV Maratona UnB|I": "mdp-unb-xiv#edson-1425",
    "XIV Maratona UnB|J": "mdp-unb-xiv#jogo-da-memoria",
    "XIV Maratona UnB|K": "mdp-unb-xiv#colisao",
    "XIV Maratona UnB|L": "mdp-unb-xiv#super-dash",
    "XIV Maratona UnB|M": "mdp-unb-xiv#multiplicar-e-somar",
    "XIV Maratona UnB|N": "mdp-unb-xiv#nome-usuario",
    // I Maratona Padawan do IFB (13)
    "I Maratona Padawan do IFB|A": "1-mdp-padawan-ifb#alpinismo",
    "I Maratona Padawan do IFB|B": "1-mdp-padawan-ifb#bodybuilder",
    "I Maratona Padawan do IFB|C": "1-mdp-padawan-ifb#criptografia",
    "I Maratona Padawan do IFB|D": "1-mdp-padawan-ifb#danca-das-cadeiras",
    "I Maratona Padawan do IFB|E": "1-mdp-padawan-ifb#estrategia-de-pneus",
    "I Maratona Padawan do IFB|F": "1-mdp-padawan-ifb#foos-contra-fighters",
    "I Maratona Padawan do IFB|G": "1-mdp-padawan-ifb#guerra-nas-estrelas",
    "I Maratona Padawan do IFB|H": "1-mdp-padawan-ifb#hertz-pra-todos",
    "I Maratona Padawan do IFB|I": "1-mdp-padawan-ifb#indo-a-uberlandia",
    "I Maratona Padawan do IFB|J": "1-mdp-padawan-ifb#juntando-os-digitos",
    "I Maratona Padawan do IFB|K": "1-mdp-padawan-ifb#kernel",
    "I Maratona Padawan do IFB|L": "1-mdp-padawan-ifb#leitura-de-relatorios",
    "I Maratona Padawan do IFB|M": "1-mdp-padawan-ifb#mentalista",
    // IX Competição Feminina da UnB (9)
    "IX Competição Feminina da UnB|A": "cfp-unb-9#apollo",
    "IX Competição Feminina da UnB|B": "cfp-unb-9#balada-sideral",
    "IX Competição Feminina da UnB|C": "cfp-unb-9#ces-sabem-o-perimetro",
    "IX Competição Feminina da UnB|D": "cfp-unb-9#depois-das-oito-torres",
    "IX Competição Feminina da UnB|E": "cfp-unb-9#crise-de-identidade-visual",
    "IX Competição Feminina da UnB|F": "cfp-unb-9#ficcao-cientifica",
    "IX Competição Feminina da UnB|G": "cfp-unb-9#problema-em-xorbita",
    "IX Competição Feminina da UnB|H": "cfp-unb-9#tree-5-paths",
    "IX Competição Feminina da UnB|I": "cfp-unb-9#asteroides"
  };

  const EVENT_LINKS = {
    "II Maratona SBC do Cerrado": {
      cf: letter => `https://codeforces.com/group/btcK4I5D5f/contest/689113/problem/${letter}`,
      stmt: () => "https://danielsaad.com/maratona/assets/2-mdp-cerrado/caderno-2-mdp-cerrado.pdf"
    },
    "XI Maratona do IFB": {
      cf: letter => `https://codeforces.com/group/btcK4I5D5f/contest/699730/problem/${letter}`,
      stmt: () => "https://danielsaad.com/maratona/assets/11-mdp-ifb/caderno-11-mdp-ifb.pdf"
    },
    "Seletiva UnB 2026": {
      cf: letter => `https://codeforces.com/group/btcK4I5D5f/contest/699730/problem/${letter}`,
      stmt: () => "https://danielsaad.com/maratona/assets/seletiva-unb-2026/caderno-seletiva-unb-2026.pdf"
    },
    "XIV Maratona UnB": {
      moj: letter => `https://moj.naquadah.com.br/treino/problema/?id=${encodeURIComponent(MOJ_IDS["XIV Maratona UnB|" + letter])}`,
      stmt: letter => `https://danielsaad.com/maratona/assets/14-mdp-unb/statements/${letter}.html`
    },
    "I Maratona Padawan do IFB": {
      moj: letter => `https://moj.naquadah.com.br/treino/problema/?id=${encodeURIComponent(MOJ_IDS["I Maratona Padawan do IFB|" + letter])}`,
      stmt: letter => `https://danielsaad.com/maratona/assets/1-mdp-padawan-ifb/relatorio-1_mdp_padawan_ifb/statements/${letter}.html`
    },
    "IX Competição Feminina da UnB": {
      moj: letter => `https://moj.naquadah.com.br/treino/problema/?id=${encodeURIComponent(MOJ_IDS["IX Competição Feminina da UnB|" + letter])}`,
      stmt: letter => `https://danielsaad.com/maratona/assets/9-cfp-unb/relatorio-ix-cfp-unb/statements/${letter}.html`
    }
  };

  function openAuthorModal(name) {
    const list = AUTHOR_PROBLEMS[name];
    if (!list || !authorModal) return;
    modalAuthorName.textContent = name;
    modalAuthorCount.textContent = list.length === 1
      ? "1 problema elaborado em 2026"
      : `${list.length} problemas elaborados em 2026`;
    modalProblems.innerHTML = list.map(p => {
      const cfg = EVENT_LINKS[p.event] || {};
      const actions = [];
      if (cfg.moj) {
        actions.push(`<a class="prob-link moj" href="${cfg.moj(p.letter)}" target="_blank" rel="noopener">MOJ ↗</a>`);
      }
      if (cfg.cf) {
        actions.push(`<a class="prob-link cf" href="${cfg.cf(p.letter)}" target="_blank" rel="noopener">Codeforces ↗</a>`);
      }
      if (cfg.stmt) {
        actions.push(`<a class="prob-link" href="${cfg.stmt(p.letter)}" target="_blank" rel="noopener">Enunciado ↗</a>`);
      }
      return `
      <div class="prob-item">
        <span class="prob-letter">${p.letter}</span>
        <div class="prob-info">
          <span class="prob-name">${p.title}</span>
          <span class="prob-event">${p.event}</span>
        </div>
        <div class="prob-actions">${actions.join("")}</div>
      </div>`;
    }).join("");
    authorModal.classList.add("open");
    authorModal.setAttribute("aria-hidden", "false");
    modalClose.focus();
  }

  function closeAuthorModal() {
    if (!authorModal) return;
    authorModal.classList.remove("open");
    authorModal.setAttribute("aria-hidden", "true");
  }

  document.querySelectorAll(".author-chip[data-author]").forEach(btn => {
    btn.addEventListener("click", () => openAuthorModal(btn.getAttribute("data-author")));
  });

  if (modalClose) modalClose.addEventListener("click", closeAuthorModal);
  if (authorModal) {
    authorModal.addEventListener("click", e => {
      if (e.target === authorModal) closeAuthorModal();
    });
  }

  // Keyboard navigation
  document.addEventListener("keydown", e => {
    if (authorModal && authorModal.classList.contains("open")) {
      if (e.key === "Escape") closeAuthorModal();
      return;
    }
    if (e.key === "ArrowRight" || e.key === "PageDown" || e.key === " ") {
      e.preventDefault();
      goTo(current + 1);
    } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
      e.preventDefault();
      goTo(current - 1);
    } else if (e.key === "Home") {
      goTo(0);
    } else if (e.key === "End") {
      goTo(slides.length - 1);
    }
  });

  // Touch swipe navigation
  let touchX = null;
  let touchY = null;
  document.addEventListener("touchstart", e => {
    if (e.touches.length !== 1) return;
    touchX = e.touches[0].clientX;
    touchY = e.touches[0].clientY;
  }, { passive: true });

  document.addEventListener("touchend", e => {
    if (touchX === null || touchY === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    const dy = e.changedTouches[0].clientY - touchY;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) goTo(current + 1);
      else goTo(current - 1);
    }
    touchX = null;
    touchY = null;
  }, { passive: true });

  // Init
  renderRunsChart();
  renderPartChart();

  const match = location.hash.match(/^#slide-(\d+)$/);
  const initial = match ? Number(match[1]) - 1 : 0;
  goTo(initial);
})();
