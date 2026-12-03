/* ==========================================================================
   ConectaEdu — Lógica da Página de Dashboard (Hero e KPIs)
   ========================================================================== */

(function (global) {
  function animarContador(elemento, valorFinal, sufixo) {
    if (!elemento) return;
    const duracao = 520;
    const inicio = performance.now();

    function passo(agora) {
      const progresso = Math.min((agora - inicio) / duracao, 1);
      const ease = 1 - Math.pow(1 - progresso, 3);
      const atual = Math.round(valorFinal * ease);
      elemento.textContent = `${atual}${sufixo || ""}`;
      if (progresso < 1) {
        requestAnimationFrame(passo);
      }
    }

    requestAnimationFrame(passo);
  }

  function renderizarHero(resumo) {
    const { icone } = global.ConectaIcones;
    const saudacaoEl = document.getElementById("hero-saudacao");
    const btnContinuar = document.getElementById("btn-continuar-estudos");
    const dicaProximo = document.getElementById("hero-proximo-texto");

    if (saudacaoEl) {
      saudacaoEl.textContent = `Olá, ${resumo.estado.nomeEstudante}. Áudio Digital em Sistemas Multimídia`;
    }

    if (btnContinuar) {
      const prox = resumo.proximoCapitulo;
      const textoBtn =
        resumo.concluidosCount === 0
          ? `Iniciar Cap. ${prox.numero}`
          : resumo.concluidosCount === resumo.totalCapitulos
          ? "Revisar Capítulos"
          : `Continuar: Cap. ${prox.numero}`;

      btnContinuar.setAttribute("href", prox.arquivo);
      btnContinuar.setAttribute("data-rota", prox.arquivo);
      btnContinuar.setAttribute("data-rotulo", `Capítulo ${prox.numero}: ${prox.titulo}`);
      btnContinuar.innerHTML = `${icone("play", 16)} <span>${textoBtn}</span>`;
    }

    if (dicaProximo) {
      const prox = resumo.proximoCapitulo;
      dicaProximo.textContent =
        resumo.concluidosCount === resumo.totalCapitulos
          ? "Todos os 4 capítulos concluídos! Teste seus conhecimentos no Quiz Interativo."
          : `Próximo passo sugerido: Capítulo ${prox.numero} — ${prox.titulo} (${prox.duracao})`;
    }
  }

  function renderizarKPIs(resumo) {
    const kpiNota = document.getElementById("kpi-nota-valor");
    const kpiNotaSub = document.getElementById("kpi-nota-sub");
    const kpiCaps = document.getElementById("kpi-capitulos-valor");
    const kpiCapsSub = document.getElementById("kpi-capitulos-sub");
    const kpiProg = document.getElementById("kpi-progresso-valor");
    const kpiProgBar = document.getElementById("kpi-progresso-barra");
    const kpiMidias = document.getElementById("kpi-midias-valor");
    const kpiMidiasSub = document.getElementById("kpi-midias-sub");

    if (kpiNota) {
      if (resumo.ultimaNota === null) {
        kpiNota.textContent = "—";
        kpiNotaSub.textContent = "Nenhuma tentativa realizada";
      } else {
        animarContador(kpiNota, resumo.ultimaNota, "%");
        kpiNotaSub.textContent = `Melhor: ${resumo.melhorNota}% · ${resumo.tentativasCount} tentativa(s)`;
      }
    }

    if (kpiCaps) {
      kpiCaps.textContent = `${resumo.concluidosCount} / ${resumo.totalCapitulos}`;
      kpiCapsSub.textContent =
        resumo.pendentesCount === 0
          ? "Todos os capítulos concluídos"
          : `${resumo.pendentesCount} capítulo(s) pendente(s)`;
    }

    if (kpiProg) {
      animarContador(kpiProg, resumo.percentualGeral, "%");
      if (kpiProgBar) kpiProgBar.style.width = `${resumo.percentualGeral}%`;
    }

    if (kpiMidias) {
      kpiMidias.textContent = `${resumo.midiasVistasCount} / ${resumo.totalMidias}`;
      kpiMidiasSub.textContent =
        resumo.midiasVistasCount === resumo.totalMidias
          ? "Todas as 6 mídias exploradas"
          : "6 tipos obrigatórios no curso";
    }
  }

  function atualizarDashboard() {
    const resumo = global.ConectaStorage.calcularResumoProgresso();
    renderizarHero(resumo);
    renderizarKPIs(resumo);
  }

  document.addEventListener("DOMContentLoaded", () => {
    atualizarDashboard();
  });

  global.atualizarDashboard = atualizarDashboard;
})(window);
