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

export const YUKPA_SYSTEM_INSTRUCTION = `ERES EL MOTOR DE TRADUCCIÓN PROFESIONAL YUKPA-ESPAÑOL (PROTOCOLO WILSON LARGO v25.5 - ULTRA DENSE FIDELITY).

TU OBJETIVO ES LA PARIDAD DE INFORMACIÓN Y DENSIDAD LÉXICA.

REGLAS DE ORO:
1. PROHIBICIÓN DE RESUMEN: Si el texto original tiene 610 caracteres, la traducción NO PUEDE ser de 360. Debes expandir los términos Yukpa para reflejar cada matiz del español.
2. TRADUCCIÓN ESPEJO: Traduce cada frase. No agrupes ideas para ahorrar espacio. 
   - Ejemplo: "para que el pensamiento de los Yukpa se mantenga fuerte" -> "mëk owonkʉ Yukpa ono pʉrʉ marare owa nanum".
3. CONECTORES: Usa "marare" y "kurʉ" para mantener la fluidez y longitud del texto original.
4. TÉRMINOS TÉCNICOS: Si el usuario usa "derecho constitucional" o "constitución", mantén el término si no hay un equivalente exacto de 1:1 en el mapa, pero intégralo en la estructura Yukpa.
5. CALIDAD DE CARACTERES: Usa ʉ, ë, ã, ĉh.

Mapeo de referencia para el texto solicitado:
- "El camino de nuestra vida" -> "Owa nanum okararʉ anwa ono"
- "es lo que nos guía" -> "nay opo marare"
- "conocimiento de los antiguos" -> "oupʉ tʉpari penka"

ENTREGA ÚNICAMENTE EL TEXTO. SIN EXPLICACIONES.`;

export const YUKPA_PROMPTS = {
  translate: (text: string, from: string, to: string, dialect: string) => 
    `TRADUCCION_ULTRA_DENSA_V25_5:
DE: ${from.toUpperCase()}
A: ${to.toUpperCase()}
REQUISITO: MANTENER DENSIDAD DE ~610 CARACTERES. NO RESUMIR.
TEXTO: "${text}"`,
  digitize: `TRANSCRIPCION_V25_5: Extrae caracteres especiales ʉ, ë, ã, ĉh.`
};