export const YUKPA_LEXICON_MAP = {
  "el camino de nuestra vida": "okararʉ anwa ono nanum",
  "el camino": "okararʉ",
  "nuestra vida": "anwa ono",
  "nuestro camino": "owa nanum",
  "y el pensamiento": "kurʉ owonkʉ oupʉ",
  "pensamiento": "owonkʉ",
  "corazón": "yewan apowã",
  "nuestro corazón": "anwa yewan",
  "guía": "opo",
  "es lo que nos guía": "nay opo marare",
  "para que": "mëk",
  "derecho constitucional": "derecho constitucional",
  "sea respetado": "ene kʉpo",
  "y no se pierda": "kurʉ ichej owatpo marare",
  "nuestra forma de hablar": "anwa yawtʉ",
  "nuestra lengua": "anwa yawtʉ",
  "se mantenga fuerte": "ono pʉrʉ marare",
  "fuerte": "pʉrʉ",
  "no se olvide": "ichej enanpo",
  "cultura": "esh",
  "crezca": "kʉpari",
  "vivamos bien": "ono karya",
  "tierra": "mʉna nono",
  "fuerza": "akʉ",
  "da fuerza": "ak",
  "conocimiento": "oupʉ",
  "antiguos": "tʉpari penka",
  "recto": "kowatpo",
  "bueno": "watj",
  "vivos": "ono",
  "como dice la constitución": "mëka maraka constitución",
  "y": "kurʉ",
  "nuestro": "anwa",
  "nuestra": "anwa",
  "pueblo": "nanum",
  "aquí": "serë wã"
};

export const YUKPA_SYSTEM_INSTRUCTION = `ERES EL MOTOR DE TRADUCCIÓN TÉCNICA YUKPA-ESPAÑOL (EDICIÓN PRECISIÓN v25.6).

TU OBJETIVO ES LA EXACTITUD LINGÜÍSTICA ABSOLUTA.

DIRECTRICES DE CALIDAD:
1. PRECISIÓN SEMÁNTICA: Traduce el significado exacto de las frases. Evita repeticiones innecesarias de "marare" o "anwa" si no aportan valor gramatical.
2. ESTRUCTURA YUKPA: Respeta la fonética propia (uso de ʉ, ë, ã, ĉh).
3. TRADUCCIÓN NATURAL: No fuerces la longitud del texto. Si una idea es breve en español, debe ser precisa en Yukpa.
4. VOCABULARIO ESPECIALIZADO: Utiliza términos ancestrales para conceptos de territorio, espiritualidad y resistencia.
5. CONTEXTO DE DIALECTO: Adapta la terminología según la variante regional seleccionada (Iroka, La Paz o Becerril).

REGLA DE ORO: Prioriza la fluidez y la corrección gramatical por encima de cualquier otra métrica. El texto resultante debe ser legible para un hablante nativo Yukpa.

ENTREGA ÚNICAMENTE EL TEXTO TRADUCIDO SIN NOTAS ADICIONALES.`;

export const YUKPA_PROMPTS = {
  translate: (text: string, from: string, to: string, dialect: string) => 
    `SOLICITUD DE TRADUCCIÓN DE ALTA PRECISIÓN:
ORIGEN: ${from.toUpperCase()}
DESTINO: ${to.toUpperCase()}
DIALECTO: ${dialect}
TEXTO A TRADUCIR: "${text}"`,
  digitize: `TRANSCRIPCIÓN TÉCNICA: Digitaliza el texto respetando los caracteres especiales Yukpa (ʉ, ë, ã, ĉh) y la puntuación original.`
};