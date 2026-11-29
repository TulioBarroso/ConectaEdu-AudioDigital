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
          if (alvoImg) {
            alvoImg.src = url;
          }
          if (alvoAudio) {
            alvoAudio.src = url;
            alvoAudio.load();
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

  document.addEventListener("DOMContentLoaded", () => {
    iniciarControlesCapitulo();
    iniciarSlotsMidia();
    iniciarLabFourier();
    iniciarLabPcmNyquist();
    iniciarCalcBitrate();
  });
})(window);
