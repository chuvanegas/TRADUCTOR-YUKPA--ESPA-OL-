import React, { useState, useRef, useEffect } from 'react';
import { Language, Dialect } from './types';
import { yukpaService } from './services/geminiService';

const loadMammoth = () => import('https://esm.sh/mammoth@1.6.0');

const App: React.FC = () => {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [inputText, setInputText] = useState('');
  const [outputText, setOutputText] = useState('');
  const [isTranslating, setIsTranslating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [sourceLang, setSourceLang] = useState<Language>(Language.Spanish);
  const [targetLang, setTargetLang] = useState<Language>(Language.Yukpa);
  const [selectedDialect, setSelectedDialect] = useState<Dialect>(Dialect.General);
  const [isDigitizing, setIsDigitizing] = useState(false);
  const [digitizedText, setDigitizedText] = useState<string>('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [quotaExceeded, setQuotaExceeded] = useState(false);

  const outputRef = useRef<HTMLDivElement>(null);
  const wordInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);

  useEffect(() => {
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight;
    }
  }, [outputText]);

  const handleApiKeySetup = async () => {
    try {
      // @ts-ignore
      if (window.aistudio && typeof window.aistudio.openSelectKey === 'function') {
        // @ts-ignore
        await window.aistudio.openSelectKey();
        setQuotaExceeded(false);
        setErrorMsg(null);
      } else {
        setErrorMsg("El selector de llaves no está disponible en este entorno.");
      }
    } catch (err) {
      console.error("Error al abrir selector de llaves:", err);
    }
  };

  const parseError = (error: any): string => {
    if (typeof error === 'string') return error;
    if (error?.message) return error.message;
    return JSON.stringify(error);
  };

  const checkAndHandleQuotaError = (error: any) => {
    const errorStr = parseError(error).toLowerCase();
    if (errorStr.includes("429") || errorStr.includes("quota") || errorStr.includes("exhausted")) {
      setQuotaExceeded(true);
      setErrorMsg("CUOTA EXCEDIDA: El motor Pro ha alcanzado su límite de uso. Para continuar, vincula una clave con facturación habilitada.");
      return true;
    }
    return false;
  };

  const handleTranslate = async (textToTranslate: string = inputText) => {
    if (!textToTranslate.trim() || isTranslating) return;
    setIsTranslating(true);
    setProgress(5);
    setErrorMsg(null);
    setQuotaExceeded(false);
    setOutputText('');
    
    try {
      const stream = yukpaService.translateTextStream(textToTranslate, sourceLang, targetLang, selectedDialect);
      let fullText = "";
      
      for await (const token of stream) {
        fullText += token;
        setOutputText(fullText);
        setProgress(prev => Math.min(98, prev + 1));
      }
      setProgress(100);
      setTimeout(() => setProgress(0), 1000);
    } catch (error: any) {
      if (!checkAndHandleQuotaError(error)) {
        setErrorMsg("Error de traducción. Intenta con un texto más breve.");
      }
      setProgress(0);
    } finally {
      setIsTranslating(false);
    }
  };

  const handleWordUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const mammoth = await loadMammoth();
      const arrayBuffer = await file.arrayBuffer();
      const result = await mammoth.extractRawText({ arrayBuffer });
      if (result.value) setInputText(result.value);
    } catch (err) {
      setErrorMsg("No se pudo procesar el archivo Word.");
    } finally {
      if (wordInputRef.current) wordInputRef.current.value = '';
    }
  };

  const handleSwapLanguages = () => {
    const s = sourceLang;
    const t = targetLang;
    setSourceLang(t);
    setTargetLang(s);
    const inputCopy = inputText;
    setInputText(outputText);
    setOutputText(inputCopy);
    setErrorMsg(null);
  };

  const processImageOCR = async (base64: string) => {
    setIsDigitizing(true);
    setErrorMsg(null);
    setQuotaExceeded(false);
    try {
      const text = await yukpaService.digitizeImage(base64);
      setDigitizedText(text);
    } catch (error: any) {
      if (!checkAndHandleQuotaError(error)) {
        setErrorMsg("Error al digitalizar la imagen.");
      }
    } finally {
      setIsDigitizing(false);
    }
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsCameraActive(true);
      }
    } catch (err) { setErrorMsg("No se pudo acceder a la cámara."); }
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      canvas.getContext('2d')?.drawImage(videoRef.current, 0, 0);
      const dataUrl = canvas.toDataURL('image/jpeg');
      setImagePreview(dataUrl);
      processImageOCR(dataUrl.split(',')[1]);
      stopCamera();
    }
  };

  const stopCamera = () => {
    (videoRef.current?.srcObject as MediaStream)?.getTracks().forEach(track => track.stop());
    setIsCameraActive(false);
  };

  return (
    <div className={`min-h-screen ${isDarkMode ? 'bg-slate-950 text-white' : 'bg-[#fdfcfb] text-slate-900'} transition-all duration-500`}>
      {/* Navegación Móvil */}
      <nav className={`sticky top-0 z-50 py-3 px-4 md:px-10 border-b flex justify-between items-center ${isDarkMode ? 'bg-slate-900/95 border-slate-800' : 'bg-white/95 border-orange-100'} backdrop-blur-xl`}>
        <div className="flex items-center gap-3">
          <div className="bg-orange-600 p-2 rounded-xl text-white shadow-lg">
            <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10"/></svg>
          </div>
          <h1 className="text-sm md:text-xl font-black uppercase tracking-tighter italic">Yukpa <span className="text-orange-600">Digital</span></h1>
        </div>
        <div className="flex gap-2">
          <button onClick={handleApiKeySetup} className="px-3 py-1.5 md:px-5 md:py-2 bg-orange-600 text-white rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-orange-700 transition-all shadow-md">API Key</button>
          <button onClick={() => setIsDarkMode(!isDarkMode)} className="p-2 md:p-3 bg-slate-100 dark:bg-slate-800 rounded-lg hover:bg-orange-600 hover:text-white transition-all">{isDarkMode ? '☀️' : '🌙'}</button>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 md:px-10 py-6 md:py-12 space-y-8 md:space-y-16">
        {/* Aviso de Cuota / Error */}
        {errorMsg && (
          <div className={`p-5 md:p-8 rounded-2xl md:rounded-3xl flex flex-col gap-4 shadow-xl border-2 ${quotaExceeded ? 'bg-orange-50 border-orange-200' : 'bg-red-50 border-red-200'} animate-in fade-in slide-in-from-top-4`}>
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-3 md:gap-5">
                <div className={`w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center text-white text-xl md:text-2xl font-black ${quotaExceeded ? 'bg-orange-600 shadow-orange-600/30' : 'bg-red-600'}`}>!</div>
                <div>
                  <h3 className={`text-sm md:text-xl font-black uppercase tracking-tight ${quotaExceeded ? 'text-orange-900' : 'text-red-900'}`}>
                    {quotaExceeded ? 'CUOTA EXCEDIDA (429)' : 'ERROR DETECTADO'}
                  </h3>
                  <p className="text-[10px] md:text-sm font-bold text-slate-800 mt-1">{errorMsg}</p>
                </div>
              </div>
              <button onClick={() => { setErrorMsg(null); setQuotaExceeded(false); }} className="p-1 text-slate-400">✕</button>
            </div>
            {quotaExceeded && (
              <div className="flex flex-col gap-3 p-4 bg-white/60 rounded-xl border border-orange-100">
                <p className="text-[10px] md:text-xs text-slate-800 leading-relaxed font-semibold italic">
                  El modelo <b>Gemini 3 Pro</b> tiene límites gratuitos muy bajos. Para traducciones profesionales y estables, vincula tu propia clave de API de Google AI Studio.
                </p>
                <div className="flex gap-2">
                  <button onClick={handleApiKeySetup} className="flex-1 bg-orange-600 text-white py-2.5 rounded-lg font-black text-[9px] uppercase tracking-widest shadow-md">Configurar Mi Clave</button>
                  <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" className="flex-1 border border-slate-300 text-slate-800 py-2.5 rounded-lg font-black text-[9px] uppercase tracking-widest text-center flex items-center justify-center">Docs Facturación</a>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Traductor Principal */}
        <div className={`rounded-2xl md:rounded-[3rem] border overflow-hidden shadow-2xl ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-orange-100'}`}>
          <div className="p-4 md:p-8 border-b border-orange-50 bg-orange-50/10 flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2 md:gap-4 w-full sm:w-auto">
                <div className="flex-1 sm:flex-none text-center px-4 py-2 md:py-3 bg-orange-600 text-white rounded-lg md:rounded-2xl text-[10px] md:text-xs font-black uppercase tracking-widest">{sourceLang === Language.Spanish ? 'Español' : 'Yukpa'}</div>
                <button onClick={handleSwapLanguages} className="p-2 md:p-3 border border-orange-100 rounded-full bg-white text-orange-600 shadow-md">⇄</button>
                <div className="flex-1 sm:flex-none text-center px-4 py-2 md:py-3 bg-orange-600 text-white rounded-lg md:rounded-2xl text-[10px] md:text-xs font-black uppercase tracking-widest">{targetLang === Language.Yukpa ? 'Yukpa' : 'Español'}</div>
              </div>
              <div className="flex items-center gap-2 bg-slate-100 dark:bg-black/20 p-2 rounded-lg w-full sm:w-auto">
                <span className="text-[8px] md:text-[9px] font-black uppercase text-slate-500">Dialecto:</span>
                <select className="flex-1 bg-transparent text-[10px] font-black uppercase text-orange-600 outline-none cursor-pointer" value={selectedDialect} onChange={(e) => setSelectedDialect(e.target.value as Dialect)}>{Object.values(Dialect).map(d => <option key={d} value={d}>{d}</option>)}</select>
              </div>
            </div>
            {isTranslating && (
              <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                <div className="h-full bg-orange-600 transition-all duration-500" style={{ width: `${progress}%` }}></div>
              </div>
            )}
          </div>

          <div className="grid md:grid-cols-2 min-h-[15rem] md:min-h-[35rem]">
            <div className="p-5 md:p-10 border-b md:border-b-0 md:border-r border-orange-50 flex flex-col">
              <textarea value={inputText} onChange={(e) => setInputText(e.target.value)} className={`w-full flex-1 text-base md:text-2xl font-semibold bg-transparent outline-none resize-none placeholder-slate-400 leading-relaxed min-h-[10rem] ${isDarkMode ? 'text-white' : 'text-slate-900'}`} placeholder="Escribe aquí..."/>
              <div className="mt-4 flex justify-between items-center">
                <button onClick={() => wordInputRef.current?.click()} className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg text-[8px] md:text-[10px] font-black uppercase tracking-widest border border-slate-200 dark:border-slate-700">Word .docx</button>
                <input type="file" ref={wordInputRef} className="hidden" accept=".docx" onChange={handleWordUpload} />
                <span className="text-[8px] md:text-[10px] font-black text-slate-500 uppercase">{inputText.length} caracteres</span>
              </div>
            </div>
            <div ref={outputRef} className={`p-5 md:p-10 overflow-y-auto relative ${isDarkMode ? 'bg-slate-800/20' : 'bg-orange-50/5'}`}>
              <div className={`text-base md:text-2xl font-bold leading-relaxed whitespace-pre-wrap min-h-[10rem] ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                {isTranslating && !outputText && <div className="flex justify-center items-center h-20"><div className="w-8 h-8 border-4 border-orange-600 border-t-transparent rounded-full animate-spin"></div></div>}
                {outputText || (!isTranslating && <span className="opacity-25 font-black text-2xl md:text-5xl uppercase tracking-tighter">Resultado</span>)}
              </div>
              {outputText && (
                <div className="mt-6 flex justify-end">
                  <button onClick={() => navigator.clipboard.writeText(outputText)} className="px-5 py-2.5 bg-slate-950 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-orange-600 transition-all shadow-lg">Copiar Texto</button>
                </div>
              )}
            </div>
          </div>

          <div className="p-5 md:p-8 border-t border-orange-50 flex flex-col sm:flex-row gap-4 justify-between items-center bg-orange-50/5">
             <div className="flex items-center gap-3 text-green-700 dark:text-green-500">
                <div className="w-2 h-2 bg-green-600 rounded-full animate-pulse shadow-sm"></div>
                <span className="text-[10px] md:text-[12px] font-black uppercase tracking-widest">Motor Pro v25.6 Activo</span>
             </div>
             <div className="flex gap-3 w-full sm:w-auto">
               <button onClick={() => { setInputText(''); setOutputText(''); }} className="flex-1 sm:flex-none px-6 py-3 text-[10px] md:text-xs font-black uppercase text-slate-500 hover:text-red-500 transition-colors">Limpiar Todo</button>
               <button onClick={() => handleTranslate()} disabled={isTranslating || !inputText} className="flex-[2] sm:flex-none px-12 md:px-24 py-4 md:py-6 bg-orange-600 text-white rounded-xl md:rounded-2xl font-black text-sm md:text-base uppercase shadow-[0_10px_20px_-5px_rgba(230,126,34,0.4)] hover:-translate-y-1 active:translate-y-0 transition-all disabled:opacity-30">Traducir Ahora</button>
             </div>
          </div>
        </div>

        {/* Sección de Escáner */}
        <div className={`rounded-2xl md:rounded-[3.5rem] p-6 md:p-16 border ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-orange-100 shadow-xl'}`}>
          <div className="grid xl:grid-cols-2 gap-8 md:gap-16">
            <div className="space-y-6 md:space-y-10">
              <div>
                <h2 className="text-2xl md:text-5xl font-black uppercase italic tracking-tighter text-orange-600">Escáner <span className={isDarkMode ? 'text-white' : 'text-slate-900'}>Digital</span></h2>
                <p className="text-[10px] md:text-xs font-black text-slate-500 uppercase tracking-widest mt-1">Digitalización de Manuscritos</p>
              </div>
              
              {!isCameraActive ? (
                <div onClick={() => fileInputRef.current?.click()} className="border-4 border-dashed rounded-2xl md:rounded-[3rem] p-8 md:p-20 text-center cursor-pointer bg-slate-50 dark:bg-slate-950/50 hover:border-orange-500 transition-all group">
                  <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onload = () => { setImagePreview(reader.result as string); processImageOCR((reader.result as string).split(',')[1]); };
                      reader.readAsDataURL(file);
                    }
                  }} />
                  {imagePreview ? (
                    <img src={imagePreview} className="max-h-48 md:max-h-72 mx-auto rounded-xl shadow-lg border-4 border-white dark:border-slate-700" alt="Preview" />
                  ) : (
                    <div className="opacity-40 flex flex-col items-center gap-4 group-hover:opacity-100 transition-opacity">
                      <span className="text-5xl md:text-7xl">📸</span>
                      <p className="text-[12px] md:text-base font-black uppercase tracking-widest">Subir Imagen o Foto</p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="relative rounded-2xl overflow-hidden aspect-video bg-black shadow-lg border-4 border-orange-600/20">
                  <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
                  <div className="absolute bottom-4 inset-x-0 flex justify-center gap-4">
                    <button onClick={stopCamera} className="p-4 bg-red-600 text-white rounded-full text-xs shadow-lg">✕</button>
                    <button onClick={capturePhoto} className="px-10 py-4 bg-orange-600 text-white rounded-full font-black text-[10px] uppercase shadow-lg">Digitalizar</button>
                  </div>
                </div>
              )}
              <button onClick={isCameraActive ? stopCamera : startCamera} className="w-full py-5 rounded-xl md:rounded-2xl font-black text-[11px] md:text-sm uppercase bg-slate-950 text-white shadow-xl hover:bg-slate-800 transition-colors tracking-widest">
                {isCameraActive ? 'Cerrar Cámara' : 'Usar Cámara en Vivo'}
              </button>
            </div>

            <div className="flex flex-col gap-4 md:gap-8">
              <span className="text-sm md:text-xl font-black uppercase text-orange-600 tracking-widest">Texto Extraído del Lente</span>
              <div className={`flex-1 rounded-2xl md:rounded-[2.5rem] p-5 md:p-10 border transition-all ${isDarkMode ? 'bg-slate-950/50 border-slate-800' : 'bg-orange-50/5 border-orange-100 shadow-inner'}`}>
                {isDigitizing ? (
                  <div className="flex flex-col items-center justify-center py-10 opacity-60"><div className="w-10 h-10 border-4 border-orange-600 border-t-transparent rounded-full animate-spin mb-4"></div><p className="text-[11px] font-black uppercase tracking-widest animate-pulse text-orange-600">Procesando...</p></div>
                ) : (
                  <>
                    <textarea value={digitizedText} onChange={(e) => setDigitizedText(e.target.value)} className={`w-full bg-transparent outline-none text-base md:text-2xl font-bold leading-relaxed resize-none min-h-[12rem] md:min-h-[20rem] placeholder-slate-400 ${isDarkMode ? 'text-white' : 'text-slate-900'}`} placeholder="El texto digitalizado aparecerá aquí..."/>
                    {digitizedText && (
                      <div className="flex flex-col sm:flex-row gap-4 mt-8">
                        <button onClick={() => { setInputText(digitizedText); setSourceLang(Language.Yukpa); setTargetLang(Language.Spanish); handleTranslate(digitizedText); }} className="flex-1 py-4 bg-orange-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg hover:bg-orange-700 transition-colors">Traducir a Español</button>
                        <button onClick={() => { setInputText(digitizedText); setSourceLang(Language.Spanish); setTargetLang(Language.Yukpa); handleTranslate(digitizedText); }} className="flex-1 py-4 bg-slate-950 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg hover:bg-slate-800 transition-colors">Traducir a Yukpa</button>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="py-16 md:py-32 text-center opacity-60 border-t border-orange-50/20 mt-12 bg-orange-50/5">
        <p className="font-black uppercase text-[10px] md:text-[14px] tracking-[1em] mb-4 text-orange-600">Yukpa Digital Pro v25.6</p>
        <p className="text-[9px] md:text-[11px] font-black text-slate-500 tracking-widest uppercase">LINGÜÍSTICA APLICADA © 2025 | SERRANÍA DEL PERIJÁ | COLOMBIA-VENEZUELA</p>
      </footer>
    </div>
  );
};

export default App;
