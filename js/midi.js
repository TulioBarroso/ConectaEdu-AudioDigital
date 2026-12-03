/* ==========================================================================
   ConectaEdu — Parser e Sintetizador MIDI Compartilhado (SMF + Web Audio API)
   ========================================================================== */

(function (global) {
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

  function reproduzirMidi(midi, opcoes) {
    const cfg = opcoes || {};
    const AudioContext = global.AudioContext || global.webkitAudioContext;
    const ctx = cfg.audioCtx || new AudioContext();
    if (ctx.state === "suspended") ctx.resume();

    const inicioAudioTime = ctx.currentTime + 0.04;
    const ganhoBase = cfg.ganhoBase || 0.14;
    const osciladores = [];

    midi.eventos.forEach((ev) => {
      const freq = 440 * Math.pow(2, (ev.nota - 69) / 12);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = cfg.timbre || (ev.nota < 55 ? "triangle" : "sine");
      osc.frequency.setValueAtTime(freq, inicioAudioTime + ev.inicioSeg);

      const amp = (ev.vel / 127) * ganhoBase;
      const t0 = inicioAudioTime + ev.inicioSeg;
      const tFim = t0 + ev.durSeg + 0.05;
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(amp, t0 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0005, tFim);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(tFim + 0.03);
      osciladores.push({ osc, gain });
    });

    let timerFim = null;
    if (typeof cfg.onFim === "function") {
      timerFim = setTimeout(cfg.onFim, (midi.duracaoTotal + 0.25) * 1000);
    }

    function parar() {
      if (timerFim) {
        clearTimeout(timerFim);
        timerFim = null;
      }
      osciladores.forEach(({ osc, gain }) => {
        try {
          osc.stop();
          osc.disconnect();
          gain.disconnect();
        } catch (e) {}
      });
    }

    return { audioCtx: ctx, inicioAudioTime, parar };
  }

  global.ConectaMidi = {
    decodificarBase64Bytes,
    parsearArquivoMidi,
    nomeNotaMidi,
    reproduzirMidi
  };
})(window);
