/* ==========================================================================
   ConectaEdu — Banco de Questões do Quiz (20 Questões baseadas nos 36 slides)
   ========================================================================== */

(function (global) {
  const QUESTOES = [
    /* ---------------- Capítulo 01 — Propriedades Físicas do Som (4) ---------------- */
    {
      id: "q01",
      capitulo: 1,
      slideRef: "Slide 3",
      enunciado: "Como os transdutores atuam na captura e na reprodução de vibrações sonoras?",
      alternativas: [
        {
          texto: "Microfones convertem energia acústica em elétrica; alto-falantes convertem energia elétrica em acústica.",
          correta: true
        },
        {
          texto: "Microfones convertem energia elétrica em magnética; alto-falantes convertem energia acústica em elétrica.",
          correta: false
        },
        {
          texto: "Ambos os dispositivos realizam apenas a amplificação da pressão atmosférica sem conversão elétrica.",
          correta: false
        },
        {
          texto: "Alto-falantes atuam na captação de ondas de pressão e microfones na emissão de ondas sonoras.",
          correta: false
        }
      ],
      explicacao: "Conforme o Slide 3, microfones são transdutores de acústico para elétrico, enquanto alto-falantes são transdutores de elétrico para acústico."
    },
    {
      id: "q02",
      capitulo: 1,
      slideRef: "Slide 5",
      enunciado: "Em relação às propriedades físicas das vibrações sonoras, qual é a relação entre potência e amplitude?",
      alternativas: [
        {
          texto: "A potência é proporcional ao quadrado da amplitude das vibrações.",
          correta: true
        },
        {
          texto: "A potência é inversamente proporcional à amplitude das vibrações.",
          correta: false
        },
        {
          texto: "A potência varia apenas com a frequência, mantendo-se independente da amplitude.",
          correta: false
        },
        {
          texto: "A potência cresce de forma logarítmica apenas em ondas senoidais puras.",
          correta: false
        }
      ],
      explicacao: "O Slide 5 estabelece que a potência sonora é proporcional ao quadrado da amplitude das vibrações (P ∝ A²)."
    },
    {
      id: "q03",
      capitulo: 1,
      slideRef: "Slides 5–6",
      enunciado: "De acordo com a Análise de Fourier e a Síntese Aditiva, como formas de onda sonoras complexas são representadas?",
      alternativas: [
        {
          texto: "Podem sempre ser analisadas e construídas como uma combinação de ondas senoidais (tons puros).",
          correta: true
        },
        {
          texto: "Podem ser decompostas apenas em pulsos binários, sem relação com ondas senoidais.",
          correta: false
        },
        {
          texto: "São formadas exclusivamente por ondas quadradas de mesma frequência fundamental.",
          correta: false
        },
        {
          texto: "Não podem ser decompostas quando a amplitude varia ao longo do tempo.",
          correta: false
        }
      ],
      explicacao: "Nos Slides 5 e 6, a onda senoidal é a forma mais simples e qualquer forma complexa pode ser decomposta em tons puros (Análise de Fourier) ou somada a partir deles (Síntese Aditiva)."
    },
    {
      id: "q04",
      capitulo: 1,
      slideRef: "Slide 7",
      enunciado: "Qual é a principal vulnerabilidade da representação analógica do som ao longo de transmissões e armazenamentos?",
      alternativas: [
        {
          texto: "Está sujeita à contaminação por ruído em todas as transformações do sinal.",
          correta: true
        },
        {
          texto: "Sofre erro de quantização por usar número finito de níveis discretos.",
          correta: false
        },
        {
          texto: "Exige amostragem em 44.100 Hz mesmo em gravações magnéticas simples.",
          correta: false
        },
        {
          texto: "Não permite propagação por meio de sinais elétricos contínuos.",
          correta: false
        }
      ],
      explicacao: "O Slide 7 destaca que o som analógico é propagado como sinais elétricos, armazenado como sinais magnéticos e fica sujeito à contaminação por ruído em todas as transformações."
    },

    /* ---------------- Capítulo 02 — Representação Digital do Som (8) ---------------- */
    {
      id: "q05",
      capitulo: 2,
      slideRef: "Slides 8–9",
      enunciado: "Na cadeia de digitalização do som, qual é a ordem correta dos blocos entre a entrada e a saída analógicas?",
      alternativas: [
        {
          texto: "Sinal analógico → ADC → Sistema digital → DAC → Sinal analógico.",
          correta: true
        },
        {
          texto: "Sinal analógico → DAC → Sistema digital → ADC → Sinal analógico.",
          correta: false
        },
        {
          texto: "Sinal digital → ADC → Filtro analógico → DAC → Sistema digital.",
          correta: false
        },
        {
          texto: "Sinal analógico → Quantizador → DAC → Sistema digital → Amostrador.",
          correta: false
        }
      ],
      explicacao: "Segundo o Slide 9, o ADC converte o sinal analógico para o sistema digital, e o DAC converte novamente os dados digitais para sinal analógico na reprodução."
    },
    {
      id: "q06",
      capitulo: 2,
      slideRef: "Slide 13",
      enunciado: "Quais são os quatro passos que compõem a modulação PCM (Pulse Code Modulation)?",
      alternativas: [
        {
          texto: "Filtragem, Amostragem, Quantização e Codificação.",
          correta: true
        },
        {
          texto: "Amplificação, Modulação FM, Compressão e Mixagem.",
          correta: false
        },
        {
          texto: "Transdução, Síntese Aditiva, Equalização e Armazenamento.",
          correta: false
        },
        {
          texto: "Codificação, Filtragem passa-altas, Interpolação e Descompactação.",
          correta: false
        }
      ],
      explicacao: "O Slide 13 lista exatamente os quatro passos da modulação PCM: Filtragem, Amostragem, Quantização e Codificação."
    },
    {
      id: "q07",
      capitulo: 2,
      slideRef: "Slide 14",
      enunciado: "Por que o 1º passo do sistema PCM em sinais de voz aplica um filtro passa-baixas de 300 Hz a 3400 Hz?",
      alternativas: [
        {
          texto: "Para limitar a frequência máxima presente no sinal, garantindo cerca de 85% da inteligibilidade da voz.",
          correta: true
        },
        {
          texto: "Para eliminar completamente todas as frequências abaixo de 3400 Hz antes da amostragem.",
          correta: false
        },
        {
          texto: "Para dobrar a amplitude das ondas complexas e evitar ruído de quantização.",
          correta: false
        },
        {
          texto: "Para converter o sinal de áudio estéreo diretamente em formato MP3.",
          correta: false
        }
      ],
      explicacao: "O Slide 14 mostra que a faixa de 300 Hz a 3400 Hz garante 85% da inteligibilidade da voz e que a filtragem passa-baixas limita a frequência máxima antes da amostragem."
    },
    {
      id: "q08",
      capitulo: 2,
      slideRef: "Slide 16",
      enunciado: "O que estabelece o Critério de Nyquist para que um sinal seja corretamente amostrado e reconstruído?",
      alternativas: [
        {
          texto: "A taxa de amostragem (Fa) deve ser maior ou igual ao dobro da maior frequência do sinal (Fa ≥ 2 · Fmax).",
          correta: true
        },
        {
          texto: "A maior frequência do sinal (Fmax) deve ser sempre igual ao dobro da taxa de amostragem.",
          correta: false
        },
        {
          texto: "A taxa de amostragem depende apenas do número de bits por amostra, não da frequência.",
          correta: false
        },
        {
          texto: "Quanto menor a taxa de amostragem, maior é a precisão da reconstrução do sinal.",
          correta: false
        }
      ],
      explicacao: "Pelo Slide 16, o Critério de Nyquist exige Fa ≥ 2 · Fmax, havendo um trade-off entre maior precisão e maior quantidade de informação armazenada."
    },
    {
      id: "q09",
      capitulo: 2,
      slideRef: "Slide 17",
      enunciado: "No PCM usado em telefonia (fm = 3400 Hz e fa = 8000 Hz), qual é o intervalo de tempo (Ta) entre duas amostras consecutivas?",
      alternativas: [
        {
          texto: "Ta = 125 µs (microssegundos).",
          correta: true
        },
        {
          texto: "Ta = 125 ms (milissegundos).",
          correta: false
        },
        {
          texto: "Ta = 3,4 ms (milissegundos).",
          correta: false
        },
        {
          texto: "Ta = 8,0 µs (microssegundos).",
          correta: false
        }
      ],
      explicacao: "Como Ta = 1 / fa e fa = 8000 Hz, tem-se 1 / 8000 = 0,000125 s = 125 µs, conforme indicado no Slide 17."
    },
    {
      id: "q10",
      capitulo: 2,
      slideRef: "Slides 18, 20 e 23",
      enunciado: "O que origina o erro (ou ruído) de quantização em um sistema PCM?",
      alternativas: [
        {
          texto: "A aproximação da amplitude contínua da amostra para o valor discreto pré-estabelecido mais próximo.",
          correta: true
        },
        {
          texto: "A interferência eletromagnética causada exclusivamente pelo cabo entre o microfone e o amplificador.",
          correta: false
        },
        {
          texto: "A reprodução de arquivos MIDI sem placa de áudio dedicada.",
          correta: false
        },
        {
          texto: "A variação aleatória da velocidade de rotação de fitas magnéticas.",
          correta: false
        }
      ],
      explicacao: "Os Slides 18, 20 e 23 explicam que um sinal analógico possui infinitos valores e precisa ser aproximado para valores discretos de decisão, gerando o erro εi percebido como ruído na recuperação."
    },
    {
      id: "q11",
      capitulo: 2,
      slideRef: "Slide 22",
      enunciado: "Na codificação binária PCM (q = μ^ν, com μ = 2), quantos níveis de quantização são obtidos ao utilizar ν = 3 bits por amostra?",
      alternativas: [
        {
          texto: "8 níveis de quantização.",
          correta: true
        },
        {
          texto: "6 níveis de quantização.",
          correta: false
        },
        {
          texto: "9 níveis de quantização.",
          correta: false
        },
        {
          texto: "16 níveis de quantização.",
          correta: false
        }
      ],
      explicacao: "No exemplo do Slide 22, substituindo μ = 2 e ν = 3 na fórmula q = μ^ν, obtêm-se q = 2³ = 8 níveis de quantização."
    },
    {
      id: "q12",
      capitulo: 2,
      slideRef: "Slides 25–26",
      enunciado: "Considerando um áudio estereofônico com qualidade de CD (44.100 amostras/s, 16 bits/amostra e 2 canais), quantos bytes ocupa 1 segundo de música sem compressão?",
      alternativas: [
        {
          texto: "176.400 bytes.",
          correta: true
        },
        {
          texto: "8.000 bytes.",
          correta: false
        },
        {
          texto: "88.200 bytes.",
          correta: false
        },
        {
          texto: "705.600 bytes.",
          correta: false
        }
      ],
      explicacao: "O Slide 26 calcula exatamente: 2 bytes/amostra × 44.100 amostras/s × 2 canais = 176.400 bytes por segundo (enquanto 1 s de voz em telefonia ocupa 8.000 bytes)."
    },

    /* ---------------- Capítulo 03 — Processamento Digital do Som (4) ---------------- */
    {
      id: "q13",
      capitulo: 3,
      slideRef: "Slide 27",
      enunciado: "Qual é a diferença fundamental entre processamento no domínio do tempo e no domínio da frequência?",
      alternativas: [
        {
          texto: "No domínio do tempo as operações atuam sobre amostras separadas; no da frequência requerem análise de sequências de amostras.",
          correta: true
        },
        {
          texto: "No domínio do tempo exige-se Transformada de Fourier; no da frequência alteram-se amostras individuais sem contexto.",
          correta: false
        },
        {
          texto: "O domínio do tempo aplica-se somente a sinais analógicos e o da frequência apenas a arquivos MIDI.",
          correta: false
        },
        {
          texto: "Não há diferença prática: ambos operam exclusivamente cortando e colando blocos de bytes.",
          correta: false
        }
      ],
      explicacao: "Conforme o Slide 27, o processamento no domínio do tempo realiza operações sobre amostras separadas, enquanto o da frequência requer a análise de sequências de amostras."
    },
    {
      id: "q14",
      capitulo: 3,
      slideRef: "Slide 28",
      enunciado: "Qual conjunto de tarefas pertence tipicamente ao processamento no domínio do tempo?",
      alternativas: [
        {
          texto: "Armazenar, recuperar, cortar, copiar, colar, realçar, atenuar e mixar segmentos de arquivos de som.",
          correta: true
        },
        {
          texto: "Identificação de voz, análise espectral e filtragem seletiva por bandas de frequência.",
          correta: false
        },
        {
          texto: "Codificação psicoacústica MP3 e conversão analógico-digital por aproximação sucessiva.",
          correta: false
        },
        {
          texto: "Decomposição automática em série de Fourier para reconhecimento de locutor.",
          correta: false
        }
      ],
      explicacao: "O Slide 28 lista como operações no domínio do tempo: armazenar/recuperar, cortar, copiar, colar, realçar, atenuar e mixar segmentos de áudio."
    },
    {
      id: "q15",
      capitulo: 3,
      slideRef: "Slide 29",
      enunciado: "Assinale a alternativa que apresenta apenas aplicações do processamento no domínio da frequência:",
      alternativas: [
        {
          texto: "Filtragem digital e recuperação de gravações, ajustes de duração/altura, síntese musical e reconhecimento de voz.",
          correta: true
        },
        {
          texto: "Apenas copiar, colar e inverter a polaridade de uma amostra isolada.",
          correta: false
        },
        {
          texto: "Exclusivamente o armazenamento bruto de amostras em discos magnéticos.",
          correta: false
        },
        {
          texto: "Conversão física da pressão atmosférica em tensão elétrica em microfones dinâmicos.",
          correta: false
        }
      ],
      explicacao: "O Slide 29 aponta quatro aplicações no domínio da frequência: filtragem digital e recuperação de gravações, ajustes de duração e altura, síntese musical e identificação/reconhecimento de voz."
    },
    {
      id: "q16",
      capitulo: 3,
      slideRef: "Slide 30",
      enunciado: "Em um equalizador gráfico multibanda (como o de 31 Hz a 16 kHz mostrado no material), o que cada controle deslizante ajusta?",
      alternativas: [
        {
          texto: "O ganho ou atenuação (em dB) aplicado em torno de uma frequência central específica.",
          correta: true
        },
        {
          texto: "A taxa de amostragem (Fa) utilizada pelo conversor ADC em cada segundo da faixa.",
          correta: false
        },
        {
          texto: "O número de canais físicos de saída entre mono, estéreo e 5.1.",
          correta: false
        },
        {
          texto: "A quantidade de bits usada para codificar o cabeçalho do arquivo WAV.",
          correta: false
        }
      ],
      explicacao: "No Slide 30, cada fader do equalizador gráfico controla o ganho (em dB) de uma faixa de frequência centrada em valores como 31, 62, 125, 250, 500, 1k, 2k, 4k, 8k e 16k Hz."
    },

    /* ---------------- Capítulo 04 — Compressão e Formatos de Áudio (4) ---------------- */
    {
      id: "q17",
      capitulo: 4,
      slideRef: "Slide 32",
      enunciado: "Na compressão de áudio, o que significa explorar a Redundância Temporal e as Propriedades do Sistema Humano de Audição?",
      alternativas: [
        {
          texto: "Aproveitar a correlação entre amostras vizinhas (inter-amostra) e otimizar a qualidade subjetiva percebida pelo ouvido humano.",
          correta: true
        },
        {
          texto: "Aumentar propositalmente a taxa de amostragem acima de 192 kHz para preservar ruídos inaudíveis.",
          correta: false
        },
        {
          texto: "Duplicar todas as amostras consecutivas para evitar perdas em transmissões analógicas.",
          correta: false
        },
        {
          texto: "Substituir todo o áudio digitalizado por partituras em texto puro sem uso de codecs.",
          correta: false
        }
      ],
      explicacao: "Conforme o Slide 32, a redundância temporal explora a correlação entre amostras vizinhas e as propriedades do sistema auditivo visam aumentar a qualidade subjetiva do sinal."
    },
    {
      id: "q18",
      capitulo: 4,
      slideRef: "Slide 33",
      enunciado: "Qual associação entre forma de codificação de áudio e sua definição está correta?",
      alternativas: [
        {
          texto: "PCM = áudio não comprimido; ADPCM = codificação diferencial adaptativa; MP3 = MPEG camada 3.",
          correta: true
        },
        {
          texto: "PCM = MPEG camada 3; ADPCM = áudio não comprimido; MP3 = modulação por amplitude de pulso.",
          correta: false
        },
        {
          texto: "PCM = compressão mu-law; ADPCM = áudio multicanal 5.1; MP3 = formato proprietário da Microsoft.",
          correta: false
        },
        {
          texto: "ADPCM = síntese por eventos musicais sem amostras; PCM = vídeo QuickTime.",
          correta: false
        }
      ],
      explicacao: "O Slide 33 define exatamente: PCM (áudio não comprimido), ADPCM (codificação diferencial adaptativa) e MP3 (MPEG camada 3)."
    },
    {
      id: "q19",
      capitulo: 4,
      slideRef: "Slide 34",
      enunciado: "Na tabela comparativa de algoritmos do material, qual padrão destaca-se por suportar boa qualidade a 384 Kbps em 5.1 canais para HDTV, Cabo e DVD?",
      alternativas: [
        {
          texto: "AC-3 Dolby.",
          correta: true
        },
        {
          texto: "MPEG Camada 1.",
          correta: false
        },
        {
          texto: "ADPCM de telefonia fixa.",
          correta: false
        },
        {
          texto: "Formato AU (mu-law).",
          correta: false
        }
      ],
      explicacao: "A tabela do Slide 34 registra o AC-3 Dolby com débito de 32–640 kb/seg, boa qualidade a 384 Kbps/5.1 canais e aplicação em HDTV, Cabo e DVD."
    },
    {
      id: "q20",
      capitulo: 4,
      slideRef: "Slide 35",
      enunciado: "Considerando os formatos de armazenamento listados no material, qual relação entre extensão e característica está correta?",
      alternativas: [
        {
          texto: "wav e aiff armazenam áudio não compactado (tipicamente 16 bits PCM); au usa compressão mu-law; ra/ram suporta áudio ao vivo na Internet.",
          correta: true
        },
        {
          texto: "wav usa compressão perceptual MPEG Camada 3; mp3 armazena áudio PCM não comprimido.",
          correta: false
        },
        {
          texto: "wma é o formato nativo sem perdas usado exclusivamente em plataformas Sun Unix.",
          correta: false
        },
        {
          texto: "aiff é um formato exclusivo de vídeo QuickTime proprietário da Microsoft.",
          correta: false
        }
      ],
      explicacao: "Conforme a tabela do Slide 35: aiff e wav são não compactados (16 bits/amostra), au usa compressão mu-law (Sun), ra/ram é da Real Networks com suporte a áudio ao vivo e wma é da Microsoft."
    }
  ];

  global.ConectaQuizDados = {
    totalBanco: QUESTOES.length,
    questoesPorTentativa: 5,
    questoes: QUESTOES
  };
})(window);
