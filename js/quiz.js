/* ==========================================================================
   ConectaEdu — Motor do Quiz Interativo (Fisher-Yates + Feedback + % Acerto)
   ========================================================================== */

(function (global) {
  const LETRAS = ["A", "B", "C", "D"];
  // Bytes exatos de assets/midi/MUSICA DE ERRO.mid (142 bytes, E5+F5 em Piano)
  const MUSICA_ERRO_MIDI_B64 =
    "TVRoZAAAAAYAAQACAeBNVHJrAAAAWAD/AwVQaWFubwD/WAQEAhgIAP9ZAgAAAP9RAwehIACweQAAZAAAZQAABgwAZH8AZX8AwAAAsAdkAApAAFsAAF0AAP8hAQAAkExQAE1Qg19MAABNAAH/LwBNVHJrAAAAGAD/AwVQaWFubwD/WQIAAAD/IQEAAf8vAA==";
  // Bytes exatos de assets/midi/musica de acerto.mid (142 bytes, F6+A6 em Piano)
  const MUSICA_ACERTO_MIDI_B64 =
    "TVRoZAAAAAYAAQACAeBNVHJrAAAAWAD/AwVQaWFubwD/WAQEAhgIAP9ZAgAAAP9RAwehIACweQAAZAAAZQAABgwAZH8AZX8AwAAAsAdkAApAAFsAAF0AAP8hAQAAkFlQAF1Qhz9ZAABdAAH/LwBNVHJrAAAAGAD/AwVQaWFubwD/WQIAAAD/IQEAAf8vAA==";

  function embaralharFisherYates(lista) {
    const copia = lista.slice();
    for (let i = copia.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copia[i];
      copia[i] = copia[j];
      copia[j] = tmp;
    }
    return copia;
  }

  function sortearTentativa() {
    const dados = global.ConectaQuizDados;
    const qtd = dados.questoesPorTentativa || 5;
    const sorteadas = embaralharFisherYates(dados.questoes).slice(0, qtd);

    return sorteadas.map((q) => ({
      ...q,
      alternativas: embaralharFisherYates(q.alternativas)
    }));
  }

  function iniciarQuiz() {
    const raiz = document.getElementById("quiz-app");
    if (!raiz || !global.ConectaQuizDados) return;

    const { icone } = global.ConectaIcones;
    const { escaparHtml } = global.ConectaUI;

    let questoesAtuais = [];
    let indiceAtual = 0;
    let selecionadaIdx = null;
    let respondida = false;
    let registros = [];
    let somFeedbackAtivo = true;
    let quizAudioCtx = null;
    let execucaoFeedback = null;
    let midiErro = null;
    let midiAcerto = null;

    function carregarMidiB64(b64) {
      if (!global.ConectaMidi) return null;
      try {
        return global.ConectaMidi.parsearArquivoMidi(global.ConectaMidi.decodificarBase64Bytes(b64));
      } catch (e) {
        return null;
      }
    }

    midiErro = carregarMidiB64(MUSICA_ERRO_MIDI_B64);
    midiAcerto = carregarMidiB64(MUSICA_ACERTO_MIDI_B64);

    function tocarFeedbackMidi(acertou) {
      const midiAlvo = acertou ? midiAcerto : midiErro;
      if (!somFeedbackAtivo || !midiAlvo || !global.ConectaMidi) return;
      try {
        if (execucaoFeedback) {
          execucaoFeedback.parar();
          execucaoFeedback = null;
        }
        execucaoFeedback = global.ConectaMidi.reproduzirMidi(midiAlvo, {
          audioCtx: quizAudioCtx,
          timbre: acertou ? "sine" : "triangle",
          ganhoBase: acertou ? 0.16 : 0.22,
          onFim: () => {
            execucaoFeedback = null;
          }
        });
        quizAudioCtx = execucaoFeedback.audioCtx;
      } catch (e) {}
    }

    const btnSomErro = document.getElementById("btn-quiz-som-erro");
    if (btnSomErro) {
      btnSomErro.addEventListener("click", () => {
        somFeedbackAtivo = !somFeedbackAtivo;
        btnSomErro.setAttribute("aria-pressed", somFeedbackAtivo ? "true" : "false");
        btnSomErro.innerHTML = `${icone(somFeedbackAtivo ? "volume2" : "x", 14)} <span>Efeitos sonoros (MIDI): ${
          somFeedbackAtivo ? "Ligado" : "Desligado"
        }</span>`;
      });
      btnSomErro.innerHTML = `${icone("volume2", 14)} <span>Efeitos sonoros (MIDI): Ligado</span>`;
    }

    function novaTentativa() {
      questoesAtuais = sortearTentativa();
      indiceAtual = 0;
      selecionadaIdx = null;
      respondida = false;
      registros = [];
      renderizarQuestao();
    }

    function obterInfoCapitulo(capId) {
      return (
        global.ConectaDados.capitulos.find((c) => c.id === capId) || {
          numero: `0${capId}`,
          titulo: `Capítulo ${capId}`,
          arquivo: `capitulo${capId}.html`
        }
      );
    }

    function renderizarQuestao() {
      const q = questoesAtuais[indiceAtual];
      const total = questoesAtuais.length;
      const cap = obterInfoCapitulo(q.capitulo);
      const progressoPct = Math.round(((indiceAtual + (respondida ? 1 : 0)) / total) * 100);
      const corretaIdx = q.alternativas.findIndex((a) => a.correta);

      const opcoesHtml = q.alternativas
        .map((alt, idx) => {
          const classes = ["quiz-option-btn"];
          if (!respondida && selecionadaIdx === idx) {
            classes.push("is-selected");
          } else if (respondida) {
            if (idx === corretaIdx) classes.push("is-correct");
            else if (idx === selecionadaIdx) classes.push("is-wrong");
          }

          return `
            <button
              type="button"
              class="${classes.join(" ")}"
              data-quiz-opcao="${idx}"
              ${respondida ? "disabled" : ""}
              aria-pressed="${selecionadaIdx === idx ? "true" : "false"}"
            >
              <span class="quiz-option-letter">${LETRAS[idx]}</span>
              <span>${escaparHtml(alt.texto)}</span>
            </button>
          `;
        })
        .join("");

      let feedbackHtml = "";
      if (respondida) {
        const acertou = selecionadaIdx === corretaIdx;
        feedbackHtml = `
          <div class="quiz-feedback ${acertou ? "is-ok" : "is-err"}" role="status">
            <div class="quiz-feedback-title">
              ${acertou ? "Resposta correta" : `Resposta incorreta — alternativa correta: ${LETRAS[corretaIdx]}`}
            </div>
            <div>${escaparHtml(q.explicacao)}</div>
          </div>
        `;
      }

      const textoBotaoAcao = !respondida
        ? "Confirmar resposta"
        : indiceAtual === total - 1
        ? "Ver resultado"
        : "Próxima questão";

      raiz.innerHTML = `
        <section class="card quiz-question-card animate-in">
          <div class="quiz-status-bar">
            <span class="quiz-counter">Questão ${indiceAtual + 1} de ${total}</span>
            <span class="slide-ref">Cap. ${cap.numero}</span>
          </div>

          <div class="progress progress-sm" style="margin: 12px 0 18px;">
            <div class="progress-fill" style="width: ${progressoPct}%;"></div>
          </div>

          <h2 class="quiz-question-text">${escaparHtml(q.enunciado)}</h2>

          <div class="quiz-options-list" role="radiogroup" aria-label="Alternativas da questão">
            ${opcoesHtml}
          </div>

          ${feedbackHtml}

          <div class="quiz-actions-row">
            <span style="font-size:0.8rem; color:var(--text-muted);">
              ${!respondida ? "Selecione uma alternativa (teclas A–D ou 1–4) e confirme." : `${cap.titulo}`}
            </span>

            <button
              type="button"
              class="btn btn-primary"
              id="btn-quiz-acao"
              ${!respondida && selecionadaIdx === null ? "disabled" : ""}
            >
              <span>${textoBotaoAcao}</span>
              ${respondida ? icone("arrowRight", 15) : ""}
            </button>
          </div>
        </section>
      `;

      if (!respondida) {
        raiz.querySelectorAll("[data-quiz-opcao]").forEach((btn) => {
          btn.addEventListener("click", () => {
            selecionadaIdx = Number(btn.getAttribute("data-quiz-opcao"));
            renderizarQuestao();
          });
        });
      }

      const btnAcao = document.getElementById("btn-quiz-acao");
      if (btnAcao) {
        btnAcao.addEventListener("click", () => {
          if (!respondida) {
            if (selecionadaIdx === null) return;
            respondida = true;
            const cIdx = q.alternativas.findIndex((a) => a.correta);
            const acertou = selecionadaIdx === cIdx;
            tocarFeedbackMidi(acertou);
            registros.push({
              questao: q,
              escolhidaIdx: selecionadaIdx,
              corretaIdx: cIdx,
              acertou
            });
            renderizarQuestao();
          } else if (indiceAtual < questoesAtuais.length - 1) {
            indiceAtual++;
            selecionadaIdx = null;
            respondida = false;
            renderizarQuestao();
          } else {
            finalizarTentativa();
          }
        });
      }
    }

    function finalizarTentativa() {
      const total = questoesAtuais.length;
      const acertos = registros.filter((r) => r.acertou).length;
      const tentativa = global.ConectaStorage.registrarTentativaQuiz(acertos, total);
      const resumo = global.ConectaStorage.calcularResumoProgresso();
      const minimoAcertos = resumo.minimoAcertosQuiz || 3;
      const aprovouTentativa = acertos >= minimoAcertos;
      const statusProgressoQuiz = aprovouTentativa
        ? "Você atingiu o mínimo de 3 acertos e garantiu os 20% do quiz no progresso do curso."
        : resumo.quizAprovado
        ? "Abaixo de 3 acertos nesta tentativa, mas os 20% do quiz continuam garantidos por uma tentativa anterior."
        : `Acerte pelo menos ${minimoAcertos} de ${total} questões para completar os 20% do quiz no progresso do curso.`;

      global.ConectaPrincipal.montarShell();
      global.ConectaUI.mostrarToast(
        aprovouTentativa ? "Quiz concluído!" : "Tentativa registrada",
        aprovouTentativa
          ? `Você acertou ${acertos} de ${total} (${tentativa.percentual}%) e garantiu os 20% do progresso.`
          : `Você acertou ${acertos} de ${total} (${tentativa.percentual}%). Acerte ${minimoAcertos} ou mais para completar os 20%.`,
        "award"
      );

      const revisaoHtml = registros
        .map((reg, idx) => {
          const cap = obterInfoCapitulo(reg.questao.capitulo);
          const altMarcada = reg.questao.alternativas[reg.escolhidaIdx];
          const altCerta = reg.questao.alternativas[reg.corretaIdx];

          return `
            <article class="quiz-review-item ${reg.acertou ? "is-ok" : "is-err"}">
              <div class="quiz-review-head">
                <span class="badge ${reg.acertou ? "badge-success" : "badge-warning"}">
                  Questão ${idx + 1} · ${reg.acertou ? "Acertou" : "Errou"}
                </span>
                <a href="${cap.arquivo}" class="slide-ref" style="text-decoration:none;">
                  Revisar Cap. ${cap.numero}
                </a>
              </div>
              <p class="quiz-review-q">${escaparHtml(reg.questao.enunciado)}</p>
              <div class="quiz-review-ans">
                <div><strong>Sua resposta:</strong> ${LETRAS[reg.escolhidaIdx]}) ${escaparHtml(altMarcada.texto)}</div>
                ${
                  !reg.acertou
                    ? `<div style="margin-top:4px;"><strong>Correta:</strong> ${LETRAS[reg.corretaIdx]}) ${escaparHtml(altCerta.texto)}</div>`
                    : ""
                }
                <div style="margin-top:6px; color:var(--text-muted);">${escaparHtml(reg.questao.explicacao)}</div>
              </div>
            </article>
          `;
        })
        .join("");

      raiz.innerHTML = `
        <section class="card quiz-result-summary animate-in">
          <div>
            <span class="badge ${aprovouTentativa ? "badge-success" : "badge-warning"}">
              Resultado da Tentativa #${resumo.tentativasCount} · ${aprovouTentativa ? "Quiz concluído (+20%)" : "Mín. 3 acertos para +20%"}
            </span>
            <h2 class="chapter-title" style="margin-top:10px; font-size:1.45rem;">
              ${acertos} de ${total} questões corretas
            </h2>
            <p class="card-subtitle" style="margin-top:6px;">
              ${statusProgressoQuiz}
            </p>
            <p class="card-subtitle" style="margin-top:4px;">
              Melhor nota: ${resumo.melhorNota}% · Média geral: ${resumo.mediaNota}% · Progresso do curso: ${resumo.percentualGeral}%
            </p>
          </div>

          <div style="display:flex; flex-direction:column; align-items:flex-end; gap:10px;">
            <div class="quiz-score-big">${tentativa.percentual}%</div>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <button type="button" class="btn btn-primary" id="btn-quiz-refazer">
                ${icone("rotateCcw", 15)}
                <span>Refazer Quiz (Novo Sorteio)</span>
              </button>
              <a href="modulos.html" class="btn btn-outline">
                <span>Ver Progresso</span>
              </a>
            </div>
          </div>
        </section>

        <section class="card card-body animate-in delay-1">
          <div style="margin-bottom:14px;">
            <h3 class="card-title">Gabarito Comentado</h3>
            <p class="card-subtitle">Confira a justificativa de cada questão sorteada nesta tentativa.</p>
          </div>
          <div class="quiz-review-list">
            ${revisaoHtml}
          </div>
        </section>
      `;

      const btnRefazer = document.getElementById("btn-quiz-refazer");
      if (btnRefazer) {
        btnRefazer.addEventListener("click", novaTentativa);
      }
    }

    document.addEventListener("keydown", (e) => {
      const tag = (e.target && e.target.tagName) || "";
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (questoesAtuais.length === 0 || registros.length >= questoesAtuais.length) return;

      const tecla = e.key.toUpperCase();
      if (!respondida) {
        const mapa = { "1": 0, "2": 1, "3": 2, "4": 3, A: 0, B: 1, C: 2, D: 3 };
        if (tecla in mapa) {
          selecionadaIdx = mapa[tecla];
          renderizarQuestao();
          return;
        }
      }
      if (e.key === "Enter") {
        const btnAcao = document.getElementById("btn-quiz-acao");
        if (btnAcao && !btnAcao.disabled) {
          e.preventDefault();
          btnAcao.click();
        }
      }
    });

    novaTentativa();
  }

  document.addEventListener("DOMContentLoaded", iniciarQuiz);
})(window);
