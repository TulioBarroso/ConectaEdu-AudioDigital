/* ==========================================================================
   ConectaEdu — Inicialização Global (Shell LMS, Tema, Perfil e Eventos)
   ========================================================================== */

(function (global) {
  const CHAVE_AUDIO_PENDENTE = "conectaedu_audio_nav_pendente";
  let audioNavAtual = null;

  function pararAudioAcessibilidade() {
    if (audioNavAtual) {
      try {
        audioNavAtual.pause();
        audioNavAtual.currentTime = 0;
      } catch (e) {}
      audioNavAtual = null;
    }
  }

  function tocarAudioAcessibilidade(src) {
    if (!src) return;
    pararAudioAcessibilidade();
    const audio = new Audio(src);
    audioNavAtual = audio;
    const promessa = audio.play();
    if (promessa && typeof promessa.catch === "function") {
      promessa.catch(() => {
        const retomar = () => {
          document.removeEventListener("pointerdown", retomar);
          document.removeEventListener("keydown", retomar);
          if (global.ConectaStorage.carregarEstado().acessibilidadeAudio) {
            const novo = new Audio(src);
            audioNavAtual = novo;
            novo.play().catch(() => {});
          }
        };
        document.addEventListener("pointerdown", retomar, { once: true });
        document.addEventListener("keydown", retomar, { once: true });
      });
    }
  }

  function obterAudioDaPagina(pagina) {
    const mapa = {
      "index.html": "assets/audio/audio_dashboard.wav",
      "modulos.html": "assets/audio/audio_modulos.wav",
      "capitulo1.html": "assets/audio/audio_capitulo1.wav",
      "capitulo2.html": "assets/audio/audio_capitulo2.wav",
      "capitulo3.html": "assets/audio/audio_capitulo3.wav",
      "capitulo4.html": "assets/audio/audio_capitulo4.wav",
      "quiz.html": "assets/audio/audio_quiz.wav"
    };
    return mapa[pagina] || null;
  }

  function aplicarTema(tema) {
    document.documentElement.setAttribute("data-theme", tema === "dark" ? "dark" : "light");
    document.dispatchEvent(new CustomEvent("conecta:tema-alterado", { detail: { tema } }));
  }

  function montarShell() {
    const pagina = document.body.dataset.page || "index.html";
    const titulo = document.body.dataset.title || "Dashboard";

    const sidebarSlot = document.getElementById("sidebar-slot");
    const topbarSlot = document.getElementById("topbar-slot");

    if (sidebarSlot) {
      sidebarSlot.innerHTML = global.ConectaUI.renderizarSidebar(pagina);
    }
    if (topbarSlot) {
      topbarSlot.innerHTML = global.ConectaUI.renderizarTopbar(titulo);
    }

    const sidebar = document.getElementById("app-sidebar");
    const backdrop = document.getElementById("sidebar-backdrop");
    const openBtn = document.getElementById("mobile-menu-btn");
    const closeBtn = document.getElementById("sidebar-close-btn");

    function fecharMenu() {
      if (sidebar) sidebar.classList.remove("is-open");
      if (backdrop) backdrop.classList.remove("is-open");
    }

    if (openBtn) {
      openBtn.addEventListener("click", () => {
        if (sidebar) sidebar.classList.add("is-open");
        if (backdrop) backdrop.classList.add("is-open");
      });
    }
    if (closeBtn) closeBtn.addEventListener("click", fecharMenu);
    if (backdrop) backdrop.addEventListener("click", fecharMenu);

    const temaBtn = document.getElementById("btn-alternar-tema");
    if (temaBtn) {
      temaBtn.addEventListener("click", () => {
        const novoTema = global.ConectaStorage.alternarTema();
        aplicarTema(novoTema);
        montarShell();
        global.ConectaUI.mostrarToast(
          novoTema === "dark" ? "Tema escuro ativado" : "Tema claro ativado",
          "Sua preferência visual foi salva.",
          novoTema === "dark" ? "moon" : "sun"
        );
      });
    }

    const editarBtn = document.getElementById("btn-editar-estudante");
    if (editarBtn) {
      editarBtn.addEventListener("click", () => {
        const estado = global.ConectaStorage.carregarEstado();
        global.ConectaUI.abrirModal({
          titulo: "Personalizar perfil do estudante",
          descricao: "Informe como gostaria de ser chamado(a) no ambiente educativo.",
          conteudoHtml: `
            <input
              type="text"
              class="modal-input"
              id="input-nome-estudante"
              maxlength="32"
              value="${estado.nomeEstudante.replace(/"/g, "&quot;")}"
              placeholder="Seu nome"
            />
          `,
          textoConfirmar: "Salvar nome",
          aoConfirmar: (dialog) => {
            const val = dialog.querySelector("#input-nome-estudante").value;
            global.ConectaStorage.definirNomeEstudante(val);
            montarShell();
            if (typeof global.atualizarDashboard === "function") {
              global.atualizarDashboard();
            }
            global.ConectaUI.mostrarToast("Perfil atualizado", "Saudação personalizada com sucesso.", "user");
          }
        });
      });
    }

    const btnMensagemDia = document.getElementById("btn-mensagem-dia");
    if (btnMensagemDia) {
      btnMensagemDia.addEventListener("click", () => {
        global.ConectaUI.abrirModalImagemPortal();
      });
    }

    const btnAcess = document.getElementById("btn-acessibilidade-audio");
    if (btnAcess) {
      btnAcess.addEventListener("click", () => {
        const ativo = global.ConectaStorage.alternarAcessibilidadeAudio();
        montarShell();
        if (ativo) {
          tocarAudioAcessibilidade(obterAudioDaPagina(pagina));
          global.ConectaUI.mostrarToast(
            "Acessibilidade por áudio ativada",
            "Os botões da barra lateral agora narram cada seção.",
            "earOff"
          );
        } else {
          pararAudioAcessibilidade();
          try {
            sessionStorage.removeItem(CHAVE_AUDIO_PENDENTE);
          } catch (e) {}
          global.ConectaUI.mostrarToast(
            "Acessibilidade por áudio desativada",
            "A narração automática de navegação foi desligada.",
            "earOff"
          );
        }
      });
    }

    if (sidebar) {
      sidebar.querySelectorAll("a[data-audio]").forEach((link) => {
        link.addEventListener("click", (e) => {
          const estadoAtual = global.ConectaStorage.carregarEstado();
          if (!estadoAtual.acessibilidadeAudio) return;

          const audioSrc = link.getAttribute("data-audio");
          const rota = link.getAttribute("data-rota");
          if (!audioSrc) return;

          if (rota === pagina) {
            e.preventDefault();
            fecharMenu();
            tocarAudioAcessibilidade(audioSrc);
            return;
          }

          try {
            sessionStorage.setItem(CHAVE_AUDIO_PENDENTE, audioSrc);
          } catch (err) {}
        });
      });
    }
  }

  function vincularVideoIntrodutorio() {
    document.querySelectorAll("[data-abrir-video-intro]").forEach((btn) => {
      if (btn.dataset.videoIntroBound === "1") return;
      btn.dataset.videoIntroBound = "1";
      btn.addEventListener("click", () => {
        global.ConectaUI.abrirModalVideoIntrodutorio(() => {
          montarShell();
          if (typeof global.atualizarDashboard === "function") {
            global.atualizarDashboard();
          }
          if (typeof global.atualizarPaginaModulos === "function") {
            global.atualizarPaginaModulos();
          }
        });
      });
    });
  }

  function vincularLeituraCapitulo() {
    const { icone } = global.ConectaIcones;
    let leituraAtual = null;

    document.querySelectorAll("[data-leitura-audio]").forEach((btn) => {
      if (btn.dataset.leituraBound === "1") return;
      btn.dataset.leituraBound = "1";

      const src = btn.getAttribute("data-leitura-audio");
      if (!src) return;

      let audioCap = null;

      function atualizarBotao(tocando) {
        btn.classList.toggle("is-playing", tocando);
        btn.setAttribute("aria-pressed", tocando ? "true" : "false");
        btn.innerHTML = tocando
          ? `${icone("pause", 16)} <span>Pausar leitura</span>`
          : `${icone("volume2", 16)} <span>Leitura</span>`;
      }

      btn.addEventListener("click", () => {
        pararAudioAcessibilidade();

        if (!audioCap) {
          audioCap = new Audio(src);
          audioCap.preload = "none";
          audioCap.addEventListener("ended", () => {
            audioCap.currentTime = 0;
            atualizarBotao(false);
          });
          audioCap.addEventListener("error", () => {
            atualizarBotao(false);
            global.ConectaUI.mostrarToast(
              "Áudio de leitura indisponível",
              "Verifique se o arquivo de narração está na pasta assets/audio/.",
              "volume2"
            );
          });
        }

        if (leituraAtual && leituraAtual.audio !== audioCap) {
          leituraAtual.audio.pause();
          leituraAtual.atualizar(false);
        }

        if (audioCap.paused) {
          leituraAtual = { audio: audioCap, atualizar: atualizarBotao };
          audioCap
            .play()
            .then(() => atualizarBotao(true))
            .catch(() => {
              atualizarBotao(false);
              global.ConectaUI.mostrarToast(
                "Não foi possível iniciar o áudio",
                "Tente clicar novamente no botão Leitura.",
                "volume2"
              );
            });
        } else {
          audioCap.pause();
          atualizarBotao(false);
        }
      });
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    const estado = global.ConectaStorage.carregarEstado();
    aplicarTema(estado.tema);
    montarShell();
    vincularVideoIntrodutorio();
    vincularLeituraCapitulo();
    global.ConectaUI.aplicarSpotlightCards();

    if (estado.acessibilidadeAudio) {
      try {
        const pendente = sessionStorage.getItem(CHAVE_AUDIO_PENDENTE);
        if (pendente) {
          sessionStorage.removeItem(CHAVE_AUDIO_PENDENTE);
          tocarAudioAcessibilidade(pendente);
        }
      } catch (e) {}
    }
  });

  global.ConectaPrincipal = { montarShell, aplicarTema };
})(window);
