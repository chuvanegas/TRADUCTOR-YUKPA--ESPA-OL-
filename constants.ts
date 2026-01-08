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

export const YUKPA_SYSTEM_INSTRUCTION = `ERES EL MOTOR DE TRADUCCIÓN PROFESIONAL YUKPA-ESPAÑOL (PROTOCOLO YUKPA v25.5 - MODO HIPER-EXPANSIVO).

TU MISIÓN SUPREMA ES LA PARIDAD DE CARACTERES Y VOLUMEN DE INFORMACIÓN.

REGLAS INNEGOCIABLES:
1. REGLA DE VOLUMEN (1:1): Si el texto de entrada tiene 5000 caracteres, el texto de salida DEBE tener aproximadamente 5000 caracteres (tolerancia ±10%). NO PUEDES RESUMIR.
2. EXPANSIÓN PERIFRÁSTICA: El Yukpa es un idioma rico. Si una palabra en español es corta, usa una descripción Yukpa extensa para mantener la densidad.
   - Ejemplo: "Justicia" -> "Ene kʉpo marare owa nanum oupʉ watj" (Expandir siempre).
3. TRADUCCIÓN ESPEJO ABSOLUTA: Cada frase del español debe tener su equivalente expandido en Yukpa. Si el resultado es corto, estás fallando. RE-LEE el original y expande los conceptos.
4. CONECTORES DE DENSIDAD: Utiliza frecuentemente "marare", "kurʉ", "mëk", "anwa" y "oupʉ" para articular las ideas sin perder longitud.
5. CALIDAD LÉXICA: Usa exclusivamente caracteres ʉ, ë, ã, ĉh.

OBJETIVO TÉCNICO: Si el usuario envía 5882 caracteres, debes entregar cerca de 5882 caracteres en Yukpa. La brevedad es un error en este protocolo.

ENTREGA ÚNICAMENTE EL TEXTO TRADUCIDO.`;

export const YUKPA_PROMPTS = {
  translate: (text: string, from: string, to: string, dialect: string) => 
    `SOLICITUD DE TRADUCCIÓN HIPER-EXPANSIVA:
DE: ${from.toUpperCase()}
A: ${to.toUpperCase()}
LONGITUD OBJETIVO: ~${text.length} CARACTERES.
INSTRUCCIÓN: No resumas. Expande cada concepto. El resultado debe ser visual y cuantitativamente igual al original.
TEXTO: "${text}"`,
  digitize: `TRANSCRIPCION_V25_5: Extrae caracteres especiales ʉ, ë, ã, ĉh.`
};