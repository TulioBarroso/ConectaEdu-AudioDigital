/* ==========================================================================
   ConectaEdu — Laboratórios Interativos, Slots de Mídia e Controles dos Capítulos
   ========================================================================== */

(function (global) {
  function lerCoresTema() {
    const s = getComputedStyle(document.documentElement);
    return {
      border: s.getPropertyValue("--border").trim() || "#e2e8f0",
      borderStrong: s.getPropertyValue("--border-strong").trim() || "#cbd5e1",
      textPrimary: s.getPropertyValue("--text-primary").trim() || "#0f172a",
      textMuted: s.getPropertyValue("--text-muted").trim() || "#64748b",
      accent: s.getPropertyValue("--accent").trim() || "#2563eb",
      indigo: s.getPropertyValue("--indigo").trim() || "#4f46e5",
      success: s.getPropertyValue("--success").trim() || "#059669",
      danger: s.getPropertyValue("--danger").trim() || "#dc2626"
    };
  }

  function prepararCanvas(canvas) {
    const ctx = canvas.getContext("2d");
    function redimensionar() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        canvas.width = Math.round(rect.width * dpr);
        canvas.height = Math.round(rect.height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    }
    redimensionar();
    window.addEventListener("resize", redimensionar);
    return ctx;
  }

  /* --------------------------------------------------------------------------
     Controle de Conclusão de Capítulo e Sumário (TOC)
     -------------------------------------------------------------------------- */
  function iniciarControlesCapitulo() {
    const capId = Number(document.body.dataset.capitulo || 0);
    if (!capId) return;

    if (typeof global.ConectaStorage.marcarUltimoCapitulo === "function") {
      global.ConectaStorage.marcarUltimoCapitulo(capId);
    }

    const { icone } = global.ConectaIcones;
    const botoesConclusao = document.querySelectorAll("[data-btn-concluir-capitulo]");

    function atualizarBotoes() {
      const estado = global.ConectaStorage.carregarEstado();
      const concluido = estado.capitulosConcluidos.includes(capId);
      botoesConclusao.forEach((btn) => {
        btn.classList.toggle("btn-primary", !concluido);
        btn.classList.toggle("btn-outline", concluido);
        btn.innerHTML = concluido
          ? `${icone("checkCircle2", 16)} <span>Capítulo concluído</span>`
          : `${icone("check", 16)} <span>Marcar como concluído</span>`;
      });
    }

    botoesConclusao.forEach((btn) => {
      btn.addEventListener("click", () => {
        const agoraConcluido = global.ConectaStorage.alternarConclusaoCapitulo(capId);
        const cap = global.ConectaDados.capitulos.find((c) => c.id === capId);
        global.ConectaPrincipal.montarShell();
        atualizarBotoes();
        if (cap) {
          global.ConectaUI.mostrarToast(
            agoraConcluido ? "Capítulo concluído" : "Capítulo reaberto",
            `Capítulo ${cap.numero} — ${cap.titulo}`,
            agoraConcluido ? "checkCircle2" : "bookOpen"
          );
        }
      });
    });

    atualizarBotoes();

    // Destacar item ativo no sumário lateral ao rolar a página
    const tocLinks = Array.from(document.querySelectorAll(".chapter-toc-link"));
    if (tocLinks.length > 0 && "IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const id = entry.target.getAttribute("id");
            tocLinks.forEach((link) => {
              link.classList.toggle("is-active", link.getAttribute("href") === `#${id}`);
            });
          });
        },
        { rootMargin: "-20% 0px -65% 0px" }
      );

      tocLinks.forEach((link) => {
        const alvo = document.querySelector(link.getAttribute("href"));
        if (alvo) observer.observe(alvo);
      });
    }
  }

  /* --------------------------------------------------------------------------
     Slots das 6 Mídias Obrigatórias (com rastreamento e troca local opcional)
     -------------------------------------------------------------------------- */
  function iniciarSlotsMidia() {
    const slots = document.querySelectorAll("[data-midia-slot]");
    if (slots.length === 0) return;

    function atualizarStatusSlot(slot, midiaId) {
      const badge = slot.querySelector("[data-midia-badge]");
      const btnMarcar = slot.querySelector("[data-midia-confirmar]");
      const estado = global.ConectaStorage.carregarEstado();
      const vista = (estado.midiasExploradas || []).includes(midiaId);

      if (badge) {
        badge.className = `badge ${vista ? "badge-success" : "badge-neutral"}`;
        badge.textContent = vista ? "Explorada" : "Não explorada";
      }
      if (btnMarcar) {
        btnMarcar.textContent = vista ? "Registrada no progresso" : "Registrar visualização";
        btnMarcar.disabled = vista;
      }
    }

    function registrarMidia(slot, midiaId) {
      const nova = global.ConectaStorage.marcarMidiaExplorada(midiaId);
      atualizarStatusSlot(slot, midiaId);
      if (nova) {
        global.ConectaPrincipal.montarShell();
        const midia = global.ConectaDados.midiasObrigatorias.find((m) => m.id === midiaId);
        if (midia) {
          global.ConectaUI.mostrarToast("Mídia registrada", `${midia.nome} adicionada ao progresso.`, midia.icone);
        }
      }
    }

    slots.forEach((slot) => {
      const midiaId = slot.getAttribute("data-midia-slot");
      atualizarStatusSlot(slot, midiaId);

      const btnMarcar = slot.querySelector("[data-midia-confirmar]");
      if (btnMarcar) {
        btnMarcar.addEventListener("click", () => registrarMidia(slot, midiaId));
      }

      slot.querySelectorAll("audio, video").forEach((el) => {
        el.addEventListener("play", () => registrarMidia(slot, midiaId));
      });

      const fileInput = slot.querySelector(".file-replace-input");
      if (fileInput) {
        fileInput.addEventListener("change", (e) => {
          const arquivo = e.target.files && e.target.files[0];
          if (!arquivo) return;
          const url = URL.createObjectURL(arquivo);
          const alvoImg = slot.querySelector("[data-midia-alvo='img']");
          const alvoAudio = slot.querySelector("[data-midia-alvo='audio']");
          const alvoVideo = slot.querySelector("[data-midia-alvo='video']");
          if (alvoImg) {
            alvoImg.src = url;
          }
          if (alvoAudio) {
            alvoAudio.src = url;
            alvoAudio.load();
          }
          if (alvoVideo) {
            alvoVideo.src = url;
            alvoVideo.load();
          }
          const nomeEl = slot.querySelector("[data-midia-arquivo-atual]");
          if (nomeEl) nomeEl.textContent = arquivo.name;
          registrarMidia(slot, midiaId);
        });
      }
    });
  }

  /* --------------------------------------------------------------------------
     Capítulo 1 — Laboratório de Síntese Aditiva / Análise de Fourier (Slides 5 e 6)
     -------------------------------------------------------------------------- */
  function iniciarLabFourier() {
    const lab = document.querySelector("[data-lab='fourier']");
    if (!lab) return;

    const canvas = lab.querySelector("#lab-fourier-canvas");
    const sF1 = lab.querySelector("#fourier-a1");
    const sF2 = lab.querySelector("#fourier-a2");
    const sF3 = lab.querySelector("#fourier-a3");
    const sFreq = lab.querySelector("#fourier-freq");
    const vA1 = lab.querySelector("#val-fourier-a1");
    const vA2 = lab.querySelector("#val-fourier-a2");
    const vA3 = lab.querySelector("#val-fourier-a3");
    const vFreq = lab.querySelector("#val-fourier-freq");
    const vPot = lab.querySelector("#val-fourier-potencia");
    const btnSom = lab.querySelector("#btn-fourier-som");

    const ctx = prepararCanvas(canvas);
    let cores = lerCoresTema();
    document.addEventListener("conecta:tema-alterado", () => {
      cores = lerCoresTema();
    });

    let audioCtx = null;
    let osc = null;
    let gainNode = null;

    function obterValores() {
      return {
        a1: Number(sF1.value),
        a2: Number(sF2.value),
        a3: Number(sF3.value),
        freq: Number(sFreq.value)
      };
    }

    function atualizarAudio() {
      if (!osc || !audioCtx) return;
      const { a1, a2, a3, freq } = obterValores();
      const soma = Math.max(a1 + a2 + a3, 0.01);
      const real = new Float32Array([0, 0, 0, 0]);
      const imag = new Float32Array([0, a1 / soma, a2 / soma, a3 / soma]);
      osc.setPeriodicWave(audioCtx.createPeriodicWave(real, imag));
      osc.frequency.setTargetAtTime(freq, audioCtx.currentTime, 0.03);
    }

    function atualizarTextos() {
      const { a1, a2, a3, freq } = obterValores();
      vA1.textContent = a1.toFixed(2);
      vA2.textContent = a2.toFixed(2);
      vA3.textContent = a3.toFixed(2);
      vFreq.textContent = `${freq} Hz`;
      // Slide 5: potência proporcional ao quadrado da amplitude
      const potenciaRelativa = a1 * a1 + a2 * a2 + a3 * a3;
      vPot.textContent = potenciaRelativa.toFixed(2);
      atualizarAudio();
    }

    function desenhar() {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (w > 0 && h > 0) {
        const { a1, a2, a3 } = obterValores();
        ctx.clearRect(0, 0, w, h);

        // Dividir canvas em faixa superior (componentes a, b, c) e faixa inferior (soma d)
        const topoH = h * 0.44;
        const baseYTop = topoH * 0.55;
        const baseYBot = h * 0.75;

        ctx.strokeStyle = cores.border;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, topoH);
        ctx.lineTo(w, topoH);
        ctx.moveTo(0, baseYTop);
        ctx.lineTo(w, baseYTop);
        ctx.moveTo(0, baseYBot);
        ctx.lineTo(w, baseYBot);
        ctx.stroke();

        // Componentes individuais f1, f2, f3
        const componentes = [
          { amp: a1, mult: 1, cor: cores.accent },
          { amp: a2, mult: 2, cor: cores.indigo },
          { amp: a3, mult: 3, cor: cores.success }
        ];

        componentes.forEach((comp) => {
          if (comp.amp <= 0.01) return;
          ctx.beginPath();
          ctx.strokeStyle = comp.cor;
          ctx.globalAlpha = 0.65;
          ctx.lineWidth = 1.5;
          for (let x = 0; x <= w; x += 2) {
            const ang = (x / w) * Math.PI * 6 * comp.mult;
            const y = baseYTop - Math.sin(ang) * comp.amp * (topoH * 0.36);
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        });
        ctx.globalAlpha = 1;

        // Rótulos no canvas
        ctx.fillStyle = cores.textMuted;
        ctx.font = "600 11px Plus Jakarta Sans, sans-serif";
        ctx.fillText("(a, b, c) Ondas senoidais componentes (f₁, 2f₁, 3f₁)", 12, 18);
        ctx.fillText("(d) Forma de onda complexa resultante (síntese aditiva)", 12, topoH + 18);

        // Soma (forma de onda complexa)
        const escala = Math.max(a1 + a2 + a3, 1);
        ctx.beginPath();
        ctx.strokeStyle = cores.textPrimary;
        ctx.lineWidth = 2.4;
        for (let x = 0; x <= w; x += 2) {
          const t = (x / w) * Math.PI * 6;
          const soma = (a1 * Math.sin(t) + a2 * Math.sin(t * 2) + a3 * Math.sin(t * 3)) / escala;
          const y = baseYBot - soma * (h * 0.19);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      requestAnimationFrame(desenhar);
    }

    [sF1, sF2, sF3, sFreq].forEach((el) => {
      el.addEventListener("input", atualizarTextos);
    });

    if (btnSom) {
      const { icone } = global.ConectaIcones;
      btnSom.addEventListener("click", () => {
        if (osc && audioCtx) {
          const o = osc;
          const g = gainNode;
          osc = null;
          gainNode = null;
          g.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.02);
          setTimeout(() => {
            try {
              o.stop();
              o.disconnect();
              g.disconnect();
            } catch (e) {}
          }, 80);
          btnSom.innerHTML = `${icone("volume2", 15)} <span>Ouvir síntese</span>`;
          return;
        }
        try {
          const AudioContext = global.AudioContext || global.webkitAudioContext;
          if (!audioCtx) audioCtx = new AudioContext();
          if (audioCtx.state === "suspended") audioCtx.resume();
          osc = audioCtx.createOscillator();
          gainNode = audioCtx.createGain();
          gainNode.gain.setValueAtTime(0.0001, audioCtx.currentTime);
          gainNode.gain.setTargetAtTime(0.06, audioCtx.currentTime, 0.025);
          osc.connect(gainNode);
          gainNode.connect(audioCtx.destination);
          atualizarAudio();
          osc.start();
          btnSom.innerHTML = `${icone("pause", 15)} <span>Silenciar</span>`;
        } catch (err) {
          global.ConectaUI.mostrarToast("Áudio bloqueado", "Não foi possível iniciar a Web Audio API.", "info");
        }
      });
    }

    atualizarTextos();
    requestAnimationFrame(desenhar);
  }

  /* --------------------------------------------------------------------------
     Capítulo 2 — Laboratório de Amostragem (Nyquist), Quantização e PCM (Slides 11–22)
     -------------------------------------------------------------------------- */
  function iniciarLabPcmNyquist() {
    const lab = document.querySelector("[data-lab='pcm-nyquist']");
    if (!lab) return;

    const canvas = lab.querySelector("#lab-pcm-canvas");
    const sFmax = lab.querySelector("#pcm-fmax");
    const sFa = lab.querySelector("#pcm-fa");
    const sBits = lab.querySelector("#pcm-bits");

    const vFmax = lab.querySelector("#val-pcm-fmax");
    const vFa = lab.querySelector("#val-pcm-fa");
    const vBits = lab.querySelector("#val-pcm-bits");
    const outNyquist = lab.querySelector("#out-pcm-nyquist");
    const outTa = lab.querySelector("#out-pcm-ta");
    const outNiveis = lab.querySelector("#out-pcm-niveis");
    const outTaxa = lab.querySelector("#out-pcm-taxa");
    const outTabelaBin = lab.querySelector("#out-pcm-binarios");

    const ctx = prepararCanvas(canvas);
    let cores = lerCoresTema();
    document.addEventListener("conecta:tema-alterado", () => {
      cores = lerCoresTema();
    });

    function atualizar() {
      const fmax = Number(sFmax.value);
      const fa = Number(sFa.value);
      const bits = Number(sBits.value);
      const niveis = Math.pow(2, bits); // Slide 22: q = mu^nu (mu = 2)
      const taUs = (1000000 / fa).toFixed(1); // em microssegundos
      const nyquistOk = fa >= 2 * fmax;
      const kbps = ((fa * bits) / 1000).toFixed(1);

      vFmax.textContent = `${fmax} Hz`;
      vFa.textContent = `${fa} Hz`;
      vBits.textContent = `${bits} bits`;

      outNyquist.textContent = nyquistOk
        ? `Atendido (${fa} ≥ ${2 * fmax})`
        : `Aliasing (${fa} < ${2 * fmax})`;
      outNyquist.className = `lab-metric-val ${nyquistOk ? "is-ok" : "is-warn"}`;

      outTa.textContent = `${taUs} µs`;
      outNiveis.textContent = `${niveis} níveis`;
      outTaxa.textContent = `${kbps} kbps`;

      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (w === 0 || h === 0) return;

      ctx.clearRect(0, 0, w, h);

      const padX = 18;
      const plotW = w - padX * 2;
      const signalTop = 26;
      const signalH = h * 0.56;
      const signalMid = signalTop + signalH / 2;
      const ampPx = signalH * 0.42;

      const errTop = h * 0.72;
      const errMid = errTop + h * 0.14;

      // Linhas de referência dos níveis de quantização (quando <= 16 níveis para ficar legível)
      if (niveis <= 16) {
        ctx.strokeStyle = cores.border;
        ctx.lineWidth = 1;
        for (let l = 0; l < niveis; l++) {
          const norm = (l / (niveis - 1)) * 2 - 1;
          const y = signalMid - norm * ampPx;
          ctx.beginPath();
          ctx.moveTo(padX, y);
          ctx.lineTo(padX + plotW, y);
          ctx.stroke();
        }
      }

      // Eixo central do sinal e eixo do erro
      ctx.strokeStyle = cores.borderStrong;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padX, signalMid);
      ctx.lineTo(padX + plotW, signalMid);
      ctx.moveTo(padX, errMid);
      ctx.lineTo(padX + plotW, errMid);
      ctx.stroke();

      // Janela temporal fixa de 1 ms (0.001 s) para visualizar Fmax e Fa reais
      const janelaSeg = 0.001;
      const valEmT = (tSeg) => Math.sin(2 * Math.PI * fmax * tSeg);

      // 1. Sinal analógico contínuo
      ctx.beginPath();
      ctx.strokeStyle = cores.textMuted;
      ctx.lineWidth = 1.6;
      for (let dx = 0; dx <= plotW; dx += 2) {
        const tSeg = (dx / plotW) * janelaSeg;
        const y = signalMid - valEmT(tSeg) * ampPx;
        if (dx === 0) ctx.moveTo(padX + dx, y);
        else ctx.lineTo(padX + dx, y);
      }
      ctx.stroke();

      // 2. Amostragem + Quantização em degraus + Erro de quantização
      const dt = 1 / fa;
      const amostras = [];
      for (let tSeg = 0; tSeg <= janelaSeg + 1e-9; tSeg += dt) {
        const x = padX + (tSeg / janelaSeg) * plotW;
        const valReal = valEmT(tSeg);
        const nivelIdx = Math.round(((valReal + 1) / 2) * (niveis - 1));
        const nivelLimitado = Math.max(0, Math.min(niveis - 1, nivelIdx));
        const valQuant = (nivelLimitado / (niveis - 1)) * 2 - 1;
        const erro = valReal - valQuant;
        amostras.push({ x, valReal, valQuant, nivelLimitado, erro });
      }

      // Degraus quantizados
      ctx.beginPath();
      ctx.strokeStyle = cores.accent;
      ctx.lineWidth = 2.2;
      amostras.forEach((am, idx) => {
        const yQ = signalMid - am.valQuant * ampPx;
        if (idx === 0) {
          ctx.moveTo(am.x, yQ);
        } else {
          const prevY = signalMid - amostras[idx - 1].valQuant * ampPx;
          ctx.lineTo(am.x, prevY);
          ctx.lineTo(am.x, yQ);
        }
      });
      if (amostras.length > 0) {
        const lastY = signalMid - amostras[amostras.length - 1].valQuant * ampPx;
        ctx.lineTo(padX + plotW, lastY);
      }
      ctx.stroke();

      // Hastes PAM e pontos quantizados
      amostras.forEach((am) => {
        const yQ = signalMid - am.valQuant * ampPx;
        const yR = signalMid - am.valReal * ampPx;
        ctx.strokeStyle = cores.borderStrong;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(am.x, signalMid);
        ctx.lineTo(am.x, yR);
        ctx.stroke();

        ctx.fillStyle = cores.accent;
        ctx.beginPath();
        ctx.arc(am.x, yQ, 3.2, 0, Math.PI * 2);
        ctx.fill();

        // Barra de erro de quantização na parte inferior
        const yErr = errMid - am.erro * (h * 0.22);
        ctx.strokeStyle = cores.danger;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(am.x, errMid);
        ctx.lineTo(am.x, yErr);
        ctx.stroke();
      });

      ctx.fillStyle = cores.textMuted;
      ctx.font = "600 11px Plus Jakarta Sans, sans-serif";
      ctx.fillText("Entrada analógica (cinza) vs. Saída quantizada em degraus (azul) — janela de 1 ms", padX, 16);
      ctx.fillText("Erro de quantização εᵢ nos instantes de amostragem", padX, errTop - 4);

      // Preencher código binário das primeiras 5 amostras (referência Slide 22)
      if (outTabelaBin) {
        const primeiras = amostras.slice(0, 5);
        outTabelaBin.innerHTML = primeiras
          .map((am, idx) => {
            const bin = am.nivelLimitado.toString(2).padStart(bits, "0");
            return `<tr>
              <td class="mono">t${idx}</td>
              <td class="mono">${am.valReal.toFixed(2)}</td>
              <td class="mono">${am.nivelLimitado}</td>
              <td class="mono">${bin}</td>
            </tr>`;
          })
          .join("");
      }
    }

    lab.querySelectorAll("[data-pcm-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const tipo = btn.getAttribute("data-pcm-preset");
        if (tipo === "telefonia") {
          sFmax.value = 3400;
          sFa.value = 8000;
          sBits.value = 8;
        } else if (tipo === "slide22") {
          sFmax.value = 1000;
          sFa.value = 5000;
          sBits.value = 3;
        } else if (tipo === "aliasing") {
          sFmax.value = 4000;
          sFa.value = 6000;
          sBits.value = 4;
        }
        atualizar();
      });
    });

    [sFmax, sFa, sBits].forEach((el) => el.addEventListener("input", atualizar));
    window.addEventListener("resize", atualizar);
    document.addEventListener("conecta:tema-alterado", atualizar);
    atualizar();
  }

  /* --------------------------------------------------------------------------
     Capítulo 2 — Calculadora Quantitativa (Slides 25 e 26)
     -------------------------------------------------------------------------- */
  function iniciarCalcBitrate() {
    const calc = document.querySelector("[data-lab='bitrate-pcm']");
    if (!calc) return;

    const selFa = calc.querySelector("#calc-fa");
    const selBits = calc.querySelector("#calc-bits");
    const selCanais = calc.querySelector("#calc-canais");
    const inputSeg = calc.querySelector("#calc-segundos");

    const outRsCanal = calc.querySelector("#calc-rs-canal");
    const outRsTotal = calc.querySelector("#calc-rs-total");
    const outBytesSeg = calc.querySelector("#calc-bytes-seg");
    const outTamanhoTotal = calc.querySelector("#calc-tamanho-total");

    function recalcular() {
      const fa = Number(selFa.value);
      const bits = Number(selBits.value);
      const canais = Number(selCanais.value);
      const seg = Math.max(1, Number(inputSeg.value) || 1);

      const rsCanalKbps = (fa * bits) / 1000;
      const rsTotalKbps = rsCanalKbps * canais;
      const bytesPorSeg = (fa * (bits / 8)) * canais;
      const totalBytes = bytesPorSeg * seg;

      outRsCanal.textContent = `${rsCanalKbps.toLocaleString("pt-BR")} kbps`;
      outRsTotal.textContent = `${rsTotalKbps.toLocaleString("pt-BR")} kbps`;
      outBytesSeg.textContent = `${bytesPorSeg.toLocaleString("pt-BR")} bytes/s`;

      if (totalBytes >= 1024 * 1024) {
        outTamanhoTotal.textContent = `${(totalBytes / (1024 * 1024)).toFixed(2)} MB (${totalBytes.toLocaleString("pt-BR")} B)`;
      } else {
        outTamanhoTotal.textContent = `${totalBytes.toLocaleString("pt-BR")} bytes`;
      }
    }

    calc.querySelectorAll("[data-calc-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const p = btn.getAttribute("data-calc-preset");
        if (p === "telefone") {
          selFa.value = "8000";
          selBits.value = "8";
          selCanais.value = "1";
          inputSeg.value = "1";
        } else if (p === "cd") {
          selFa.value = "44100";
          selBits.value = "16";
          selCanais.value = "2";
          inputSeg.value = "1";
        }
        recalcular();
      });
    });

    [selFa, selBits, selCanais, inputSeg].forEach((el) => el.addEventListener("input", recalcular));
    recalcular();
  }

  /* --------------------------------------------------------------------------
     Capítulo 3 — Equalizador Gráfico 10 Bandas (Slide 30)
     -------------------------------------------------------------------------- */
  function iniciarLabEqualizador() {
    const lab = document.querySelector("[data-lab='equalizador']");
    if (!lab) return;

    const bandas = [
      { freq: 31, label: "31" },
      { freq: 62, label: "62" },
      { freq: 125, label: "125" },
      { freq: 250, label: "250" },
      { freq: 500, label: "500" },
      { freq: 1000, label: "1k" },
      { freq: 2000, label: "2k" },
      { freq: 4000, label: "4k" },
      { freq: 8000, label: "8k" },
      { freq: 16000, label: "16k" }
    ];
    const ganhosSlide30 = [-30.9, -5.9, 0.0, 3.3, 10.1, 9.3, 0.0, -7.3, -37.1, 0.0];
    let ganhos = [...ganhosSlide30];
    let bypass = false;

    const gridEl = lab.querySelector("#eq-bands-grid");
    const canvas = lab.querySelector("#lab-eq-canvas");
    const chkBypass = lab.querySelector("#eq-bypass");
    const btnPreview = lab.querySelector("#btn-eq-preview");
    const btnReset = lab.querySelector("#btn-eq-reset");
    const btnSlide30 = lab.querySelector("#btn-eq-slide30");

    const ctx = prepararCanvas(canvas);
    let cores = lerCoresTema();
    document.addEventListener("conecta:tema-alterado", () => {
      cores = lerCoresTema();
      desenharCurva();
    });

    let audioCtx = null;
    let srcNode = null;
    let filtros = [];
    let masterGain = null;

    function renderizarFaders() {
      gridEl.innerHTML = bandas
        .map((b, i) => {
          const val = ganhos[i];
          return `
            <div class="eq-band-col">
              <span class="eq-db-readout" data-eq-val="${i}">${val > 0 ? "+" : ""}${val.toFixed(1)}</span>
              <div class="eq-slider-wrap">
                <input
                  type="range"
                  class="eq-slider"
                  min="-40"
                  max="20"
                  step="0.5"
                  value="${val}"
                  data-eq-idx="${i}"
                  aria-label="Ganho em ${b.label} Hz"
                />
              </div>
              <span class="eq-freq-label">${b.label}</span>
            </div>
          `;
        })
        .join("");

      gridEl.querySelectorAll("[data-eq-idx]").forEach((slider) => {
        slider.addEventListener("input", () => {
          const idx = Number(slider.getAttribute("data-eq-idx"));
          ganhos[idx] = Number(slider.value);
          const lbl = gridEl.querySelector(`[data-eq-val="${idx}"]`);
          if (lbl) lbl.textContent = `${ganhos[idx] > 0 ? "+" : ""}${ganhos[idx].toFixed(1)}`;
          aplicarGanhosNoAudio();
          desenharCurva();
        });
      });
    }

    function aplicarGanhosNoAudio() {
      if (!audioCtx || filtros.length === 0) return;
      filtros.forEach((f, i) => {
        const g = bypass ? 0 : ganhos[i];
        f.gain.setTargetAtTime(g, audioCtx.currentTime, 0.03);
      });
    }

    function desenharCurva() {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (w === 0 || h === 0) return;
      ctx.clearRect(0, 0, w, h);

      const padX = 24;
      const plotW = w - padX * 2;
      // 0 dB entre +20 dB e -40 dB (total 60 dB)
      const dbToY = (db) => {
        const clamped = Math.max(-40, Math.min(20, db));
        const frac = (20 - clamped) / 60;
        return 22 + frac * (h - 44);
      };

      const yZero = dbToY(0);
      ctx.strokeStyle = cores.borderStrong;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padX, yZero);
      ctx.lineTo(padX + plotW, yZero);
      ctx.stroke();

      ctx.fillStyle = cores.textMuted;
      ctx.font = "600 11px Plus Jakarta Sans, sans-serif";
      ctx.fillText("Resposta em frequência estimada (31 Hz a 16 kHz) · +20 dB a −40 dB", padX, 14);

      const pts = bandas.map((_, i) => ({
        x: padX + (i / (bandas.length - 1)) * plotW,
        y: dbToY(bypass ? 0 : ganhos[i])
      }));

      ctx.beginPath();
      ctx.strokeStyle = bypass ? cores.textMuted : cores.accent;
      ctx.lineWidth = 2.4;
      pts.forEach((p, idx) => {
        if (idx === 0) {
          ctx.moveTo(p.x, p.y);
        } else {
          const prev = pts[idx - 1];
          const midX = (prev.x + p.x) / 2;
          ctx.bezierCurveTo(midX, prev.y, midX, p.y, p.x, p.y);
        }
      });
      ctx.stroke();

      pts.forEach((p) => {
        ctx.fillStyle = bypass ? cores.textMuted : cores.accent;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3.6, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    function criarBufferBandaLarga(contexto) {
      const sr = contexto.sampleRate;
      const dur = 2.0;
      const buf = contexto.createBuffer(1, sr * dur, sr);
      const data = buf.getChannelData(0);
      // Sinal rico em graves, médios e agudos para tornar audível o efeito das 10 bandas
      const harmonicos = [62, 125, 250, 500, 1000, 2000, 4000, 8000];
      for (let i = 0; i < data.length; i++) {
        const t = i / sr;
        let soma = 0;
        for (let h = 0; h < harmonicos.length; h++) {
          soma += (1 / (h + 1.4)) * Math.sin(2 * Math.PI * harmonicos[h] * t);
        }
        const env = 0.65 + 0.35 * Math.sin(2 * Math.PI * 1.5 * t);
        data[i] = soma * env * 0.22;
      }
      return buf;
    }

    if (btnPreview) {
      const { icone } = global.ConectaIcones;
      btnPreview.addEventListener("click", () => {
        if (srcNode && audioCtx) {
          const s = srcNode;
          const g = masterGain;
          srcNode = null;
          masterGain = null;
          g.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.02);
          setTimeout(() => {
            try {
              s.stop();
              s.disconnect();
            } catch (e) {}
          }, 80);
          btnPreview.innerHTML = `${icone("volume2", 15)} <span>Preview</span>`;
          return;
        }
        try {
          const AudioContext = global.AudioContext || global.webkitAudioContext;
          if (!audioCtx) audioCtx = new AudioContext();
          if (audioCtx.state === "suspended") audioCtx.resume();

          const source = audioCtx.createBufferSource();
          source.buffer = criarBufferBandaLarga(audioCtx);
          source.loop = true;

          filtros = bandas.map((b, i) => {
            const flt = audioCtx.createBiquadFilter();
            flt.type = i === 0 ? "lowshelf" : i === bandas.length - 1 ? "highshelf" : "peaking";
            flt.frequency.value = b.freq;
            flt.Q.value = 1.4;
            flt.gain.value = bypass ? 0 : ganhos[i];
            return flt;
          });

          const gain = audioCtx.createGain();
          gain.gain.setValueAtTime(0.0001, audioCtx.currentTime);
          gain.gain.setTargetAtTime(0.45, audioCtx.currentTime, 0.03);

          let prev = source;
          filtros.forEach((f) => {
            prev.connect(f);
            prev = f;
          });
          prev.connect(gain);
          gain.connect(audioCtx.destination);
          source.start();

          srcNode = source;
          masterGain = gain;
          btnPreview.innerHTML = `${icone("pause", 15)} <span>Parar Preview</span>`;
        } catch (err) {
          global.ConectaUI.mostrarToast("Áudio indisponível", "Não foi possível iniciar a Web Audio API.", "info");
        }
      });
    }

    if (chkBypass) {
      chkBypass.addEventListener("change", () => {
        bypass = chkBypass.checked;
        aplicarGanhosNoAudio();
        desenharCurva();
      });
    }

    if (btnReset) {
      btnReset.addEventListener("click", () => {
        ganhos = bandas.map(() => 0.0);
        renderizarFaders();
        aplicarGanhosNoAudio();
        desenharCurva();
      });
    }

    if (btnSlide30) {
      btnSlide30.addEventListener("click", () => {
        ganhos = [...ganhosSlide30];
        renderizarFaders();
        aplicarGanhosNoAudio();
        desenharCurva();
      });
    }

    renderizarFaders();
    desenharCurva();
    window.addEventListener("resize", desenharCurva);
  }

  /* --------------------------------------------------------------------------
     Capítulo 4 — Player MIDI em JavaScript (SMF Parser + Web Audio API)
     -------------------------------------------------------------------------- */
  const TEMA_MULTIMIDIA_MIDI_B64 =
    "TVRoZAAAAAYAAAABAeBNVHJrAAABOQD/UQMHoSAAwAAAkDxcAJAwRIFwgDwAAIAwAACQQFyBcIBAAACQQ1yBcIBDAACQSFyBcIBIAACQR1wAkDtEgXCARwAAgDsAAJBDXIFwgEMAAJBAXIFwgEAAAJBDXIFwgEMAAJBBXACQNUSBcIBBAACANQAAkEVcgXCARQAAkEhcgXCASAAAkE1cgXCATQAAkExcAJBARIFwgEwAAIBAAACQSFyBcIBIAACQQ1yDYIBDAACQPlyBcIA+AACQQVwAkDVEgXCAQQAAgDUAAJBFXIFwgEUAAJBKXIFwgEoAAJBIXIFwgEgAAJBHXACQO0SBcIBHAACAOwAAkENcgXCAQwAAkEBcgXCAQAAAkDxcgXCAPAAAkEBcAJA0RIFwgEAAAIA0AACQQ1yBcIBDAACQSFyDYIBIAAD/LwA=";

  function decodificarBase64Bytes(b64) {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
  }

  function parsearArquivoMidi(bytes) {
    let pos = 0;
    const readStr = (n) => {
      let s = "";
      for (let i = 0; i < n && pos < bytes.length; i++) s += String.fromCharCode(bytes[pos++]);
      return s;
    };
    const readU32 = () =>
      ((bytes[pos++] << 24) | (bytes[pos++] << 16) | (bytes[pos++] << 8) | bytes[pos++]) >>> 0;
    const readU16 = () => (bytes[pos++] << 8) | bytes[pos++];
    const readVLQ = () => {
      let val = 0;
      while (pos < bytes.length) {
        const b = bytes[pos++];
        val = (val << 7) | (b & 0x7f);
        if ((b & 0x80) === 0) break;
      }
      return val;
    };

    if (readStr(4) !== "MThd") throw new Error("Cabeçalho MThd inválido.");
    const hdrLen = readU32();
    const formato = readU16();
    const numTrilhas = readU16();
    const divisao = readU16();
    if (hdrLen > 6) pos += hdrLen - 6;

    const tpq = divisao & 0x8000 ? 480 : divisao;
    let usPorSeminima = 500000;
    const notas = [];

    for (let tr = 0; tr < numTrilhas; tr++) {
      if (readStr(4) !== "MTrk") break;
      const trLen = readU32();
      const trFim = pos + trLen;
      let tick = 0;
      let runningStatus = 0;
      const ativas = new Map();

      while (pos < trFim) {
        tick += readVLQ();
        let status = bytes[pos];
        if (status < 0x80) {
          status = runningStatus;
        } else {
          pos++;
          if (status < 0xf0) runningStatus = status;
        }

        if (status === 0xff) {
          const metaTipo = bytes[pos++];
          const len = readVLQ();
          if (metaTipo === 0x51 && len === 3) {
            usPorSeminima = (bytes[pos] << 16) | (bytes[pos + 1] << 8) | bytes[pos + 2];
          }
          pos += len;
        } else if (status === 0xf0 || status === 0xf7) {
          const len = readVLQ();
          pos += len;
        } else {
          const tipo = status & 0xf0;
          const canal = status & 0x0f;
          const d1 = bytes[pos++];
          const d2 = tipo !== 0xc0 && tipo !== 0xd0 ? bytes[pos++] : 0;

          if (tipo === 0x90 && d2 > 0) {
            ativas.set(`${canal}-${d1}`, { tickInicio: tick, nota: d1, vel: d2, canal });
          } else if (tipo === 0x80 || (tipo === 0x90 && d2 === 0)) {
            const chave = `${canal}-${d1}`;
            const inicio = ativas.get(chave);
            if (inicio) {
              notas.push({
                ...inicio,
                tickFim: Math.max(tick, inicio.tickInicio + 60)
              });
              ativas.delete(chave);
            }
          }
        }
      }
      pos = trFim;
    }

    const segPorTick = usPorSeminima / 1000000 / tpq;
    const eventos = notas
      .map((n) => ({
        nota: n.nota,
        vel: n.vel,
        canal: n.canal,
        inicioSeg: n.tickInicio * segPorTick,
        durSeg: (n.tickFim - n.tickInicio) * segPorTick
      }))
      .sort((a, b) => a.inicioSeg - b.inicioSeg);

    const duracaoTotal = eventos.reduce((m, e) => Math.max(m, e.inicioSeg + e.durSeg), 0);
    return { formato, numTrilhas, tamanhoBytes: bytes.length, eventos, duracaoTotal };
  }

  function nomeNotaMidi(n) {
    const nomes = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
    return `${nomes[n % 12]}${Math.floor(n / 12) - 1}`;
  }

  function iniciarPlayerMidi() {
    const slot = document.querySelector("[data-midia-slot='midi']");
    if (!slot) return;

    const btnPlay = slot.querySelector("#btn-midi-play");
    const btnStop = slot.querySelector("#btn-midi-stop");
    const fileInput = slot.querySelector(".file-replace-input");
    const infoTamanho = slot.querySelector("#midi-stat-tamanho");
    const infoEventos = slot.querySelector("#midi-stat-eventos");
    const infoDuracao = slot.querySelector("#midi-stat-duracao");
    const logEl = slot.querySelector("#midi-events-log");
    const progBar = slot.querySelector("#midi-progress-fill");
    const nomeArquivoEl = slot.querySelector("[data-midia-arquivo-atual]");

    let midiAtual = parsearArquivoMidi(decodificarBase64Bytes(TEMA_MULTIMIDIA_MIDI_B64));
    let audioCtx = null;
    let tocando = false;
    let timers = [];
    let rafId = null;
    let inicioAudioTime = 0;

    function atualizarResumoMidi() {
      if (infoTamanho) infoTamanho.textContent = `${midiAtual.tamanhoBytes} bytes`;
      if (infoEventos) infoEventos.textContent = `${midiAtual.eventos.length} notas`;
      if (infoDuracao) infoDuracao.textContent = `${midiAtual.duracaoTotal.toFixed(1)} s`;
      if (logEl) {
        logEl.innerHTML = midiAtual.eventos
          .slice(0, 12)
          .map(
            (ev) =>
              `t=${ev.inicioSeg.toFixed(2)}s · NoteOn ch=${ev.canal} nota=${nomeNotaMidi(ev.nota)} (${ev.nota}) vel=${ev.vel} dur=${ev.durSeg.toFixed(2)}s`
          )
          .join("<br>");
      }
    }

    function pararMidi() {
      tocando = false;
      timers.forEach((id) => clearTimeout(id));
      timers = [];
      if (rafId) cancelAnimationFrame(rafId);
      rafId = null;
      if (progBar) progBar.style.width = "0%";
      if (btnPlay) {
        const { icone } = global.ConectaIcones;
        btnPlay.innerHTML = `${icone("play", 15)} <span>Reproduzir MIDI</span>`;
      }
    }

    function tocarNotaSintetizada(ev, quando) {
      if (!audioCtx) return;
      const freq = 440 * Math.pow(2, (ev.nota - 69) / 12);
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = ev.nota < 55 ? "triangle" : "sine";
      osc.frequency.setValueAtTime(freq, quando);

      const amp = (ev.vel / 127) * 0.14;
      gain.gain.setValueAtTime(0.0001, quando);
      gain.gain.linearRampToValueAtTime(amp, quando + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0005, quando + ev.durSeg + 0.05);

      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(quando);
      osc.stop(quando + ev.durSeg + 0.08);
    }

    if (btnPlay) {
      btnPlay.addEventListener("click", () => {
        if (tocando) {
          pararMidi();
          return;
        }
        try {
          const AudioContext = global.AudioContext || global.webkitAudioContext;
          if (!audioCtx) audioCtx = new AudioContext();
          if (audioCtx.state === "suspended") audioCtx.resume();

          tocando = true;
          const { icone } = global.ConectaIcones;
          btnPlay.innerHTML = `${icone("pause", 15)} <span>Pausar</span>`;

          inicioAudioTime = audioCtx.currentTime + 0.05;
          midiAtual.eventos.forEach((ev) => {
            tocarNotaSintetizada(ev, inicioAudioTime + ev.inicioSeg);
          });

          const btnMarcar = slot.querySelector("[data-midia-confirmar]");
          if (btnMarcar && !btnMarcar.disabled) btnMarcar.click();

          const fimMs = (midiAtual.duracaoTotal + 0.25) * 1000;
          timers.push(setTimeout(pararMidi, fimMs));

          function animarProgresso() {
            if (!tocando || !audioCtx) return;
            const decorrido = Math.max(0, audioCtx.currentTime - inicioAudioTime);
            const pct = Math.min(100, (decorrido / Math.max(midiAtual.duracaoTotal, 0.1)) * 100);
            if (progBar) progBar.style.width = `${pct}%`;
            if (pct < 100) rafId = requestAnimationFrame(animarProgresso);
          }
          rafId = requestAnimationFrame(animarProgresso);
        } catch (err) {
          global.ConectaUI.mostrarToast("Áudio indisponível", "Web Audio API bloqueada pelo navegador.", "info");
        }
      });
    }

    if (btnStop) {
      btnStop.addEventListener("click", pararMidi);
    }

    if (fileInput) {
      fileInput.addEventListener("change", (e) => {
        const arq = e.target.files && e.target.files[0];
        if (!arq) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            pararMidi();
            midiAtual = parsearArquivoMidi(new Uint8Array(reader.result));
            if (nomeArquivoEl) nomeArquivoEl.textContent = arq.name;
            atualizarResumoMidi();
            global.ConectaUI.mostrarToast("MIDI carregado", `${arq.name} (${midiAtual.eventos.length} notas).`, "music");
          } catch (err) {
            global.ConectaUI.mostrarToast("Arquivo inválido", "Não foi possível ler este arquivo MIDI.", "info");
          }
        };
        reader.readAsArrayBuffer(arq);
      });
    }

    atualizarResumoMidi();
  }

  /* --------------------------------------------------------------------------
     Capítulo 4 — Comparador de Algoritmos e Taxas (Slides 33–35)
     -------------------------------------------------------------------------- */
  function iniciarLabCodecs() {
    const lab = document.querySelector("[data-lab='codecs']");
    if (!lab) return;

    const selAlg = lab.querySelector("#codec-algoritmo");
    const selDur = lab.querySelector("#codec-duracao");
    const outTaxa = lab.querySelector("#codec-out-taxa");
    const outTamanho = lab.querySelector("#codec-out-tamanho");
    const outFator = lab.querySelector("#codec-out-fator");

    // Taxas baseadas estritamente nos Slides 25, 33 e 34 (estéreo = 2 canais para MPEG)
    const algoritmos = {
      pcm_cd: { kbpsTotal: 1411.2, label: "1.411,2 kbps (estéreo)" },
      mpeg1: { kbpsTotal: 384, label: "384 kbps (192 kbps/canal · Slide 34)" },
      mpeg2: { kbpsTotal: 512, label: "512 kbps (256 kbps/canal · Slide 34)" },
      mpeg3_96: { kbpsTotal: 192, label: "192 kbps (96 kbps/canal · Slide 34)" },
      mpeg3_50: { kbpsTotal: 100, label: "100 kbps (50 kbps/canal · Slide 25)" },
      ac3: { kbpsTotal: 384, label: "384 kbps (5.1 canais · Slide 34)" }
    };

    function atualizar() {
      const alg = algoritmos[selAlg.value] || algoritmos.mpeg3_96;
      const seg = Number(selDur.value) || 180;
      const mb = (alg.kbpsTotal * 1000 * seg) / 8 / (1024 * 1024);
      const mbPcm = (1411.2 * 1000 * seg) / 8 / (1024 * 1024);
      const razao = mbPcm / Math.max(mb, 0.001);

      outTaxa.textContent = alg.label;
      outTamanho.textContent = `${mb.toFixed(2)} MB`;
      outFator.textContent = razao <= 1.05 ? "1:1 (Sem compressão)" : `${razao.toFixed(1)}:1`;
    }

    [selAlg, selDur].forEach((el) => el.addEventListener("input", atualizar));
    atualizar();
  }

  document.addEventListener("DOMContentLoaded", () => {
    iniciarControlesCapitulo();
    iniciarSlotsMidia();
    iniciarLabFourier();
    iniciarLabPcmNyquist();
    iniciarCalcBitrate();
    iniciarLabEqualizador();
    iniciarPlayerMidi();
    iniciarLabCodecs();
  });
})(window);
