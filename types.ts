
export enum Language {
  Spanish = 'Spanish',
  Yukpa = 'Yukpa'
}

export enum Dialect {
  General = 'General',
  Central = 'Central (Iroka/Menkwe)',
  North = 'Norte (La Paz)',
  South = 'Sur (Becerril)'
}

export interface TranslationResult {
  originalText: string;
  translatedText: string;
  detectedLanguage: Language;
}

export interface DigitizedContent {
  text: string;
  confidence?: string;
}
