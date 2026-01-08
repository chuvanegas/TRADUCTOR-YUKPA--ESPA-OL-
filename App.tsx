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
      await window.aistudio.openSelectKey();
      setQuotaExceeded(false);
      setErrorMsg(null);
    } catch (err) {
      console.error("Error al abrir selector de llaves:", err);
    }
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
      const estimatedLength = textToTranslate.length * 0.9;
      
      for await (const token of stream) {
        fullText += token;
        setOutputText(fullText);
        const currentProgress = Math.min(95, 5 + (fullText.length / (estimatedLength || 1)) * 90);
        setProgress(currentProgress);
      }
      setProgress(100);
      setTimeout(() => setProgress(0), 1000);
    } catch (error: any) {
      const errorStr = JSON.stringify(error);
      if (errorStr.includes("429") || errorStr.includes("RESOURCE_EXHAUSTED")) {
        setQuotaExceeded(true);
        setErrorMsg("Cuota de API agotada. Para traducciones de gran volumen, por favor vincule una clave con facturación activa.");
      } else {
        setErrorMsg("Error de comunicación con el Motor Yukpa v25.5.");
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
      setErrorMsg("Error al leer el archivo Word.");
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
      const errorStr = JSON.stringify(error);
      if (errorStr.includes("429") || errorStr.includes("RESOURCE_EXHAUSTED")) {
        setQuotaExceeded(true);
        setErrorMsg("Cuota agotada para digitalización. Vincule una clave de pago.");
      } else {
        setErrorMsg("Error en el procesado del texto manuscrito.");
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
    } catch (err) { setErrorMsg("Sin permiso para la cámara."); }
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
      <nav className={`sticky top-0 z-50 py-4 px-10 border-b flex justify-between items-center ${isDarkMode ? 'bg-slate-900/95 border-slate-800' : 'bg-white/95 border-orange-100'} backdrop-blur-xl`}>
        <div className="flex items-center gap-5">
          <div className="bg-orange-600 p-2.5 rounded-2xl text-white shadow-2xl shadow-orange-600/30">
            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10"/></svg>
          </div>
          <h1 className="text-2xl font-black uppercase tracking-tighter italic">Yukpa <span className="text-orange-600">Digital</span> <span className="text-[8px] border px-1 rounded ml-1">v25.5</span></h1>
        </div>
        <div className="flex gap-4">
          <button onClick={() => setIsDarkMode(!isDarkMode)} className="p-3.5 bg-slate-100 dark:bg-slate-800 rounded-2xl hover:bg-orange-600 hover:text-white transition-all">{isDarkMode ? '☀️' : '🌙'}</button>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-10 py-12 space-y-20">
        {errorMsg && (
          <div className={`p-8 rounded-3xl flex flex-col gap-6 shadow-2xl ${quotaExceeded ? 'bg-orange-600' : 'bg-red-600'} text-white`}>
            <div className="flex justify-between items-center">
              <span className="text-xs font-black uppercase tracking-[0.2em]">{quotaExceeded ? '⚠️ ALERTA DE CUOTA EXCEDIDA' : '⚠️ ERROR CRÍTICO'}</span>
              <button onClick={() => { setErrorMsg(null); setQuotaExceeded(false); }} className="font-bold text-2xl hover:rotate-90 transition-transform">✕</button>
            </div>
            <p className="text-sm font-bold opacity-90">{errorMsg}</p>
            {quotaExceeded && (
              <div className="flex flex-col sm:flex-row gap-4 mt-2">
                <button onClick={handleApiKeySetup} className="bg-white text-orange-600 px-8 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-slate-100 transition-colors">Vincular Proyecto de Pago</button>
                <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" className="bg-orange-700/50 text-white border border-white/20 px-8 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest text-center hover:bg-orange-700 transition-colors">Guía de Facturación</a>
              </div>
            )}
          </div>
        )}

        <div className={`rounded-[4.5rem] border overflow-hidden shadow-2xl transition-all ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-orange-100'}`}>
          <div className="p-10 border-b border-orange-50 bg-orange-50/10 flex flex-col gap-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-6">
                <span className="px-10 py-3.5 bg-orange-600 text-white rounded-3xl text-xs font-black uppercase tracking-widest">{sourceLang === Language.Spanish ? 'Español' : 'Yukpa'}</span>
                <button onClick={handleSwapLanguages} className="p-4 border border-orange-100 rounded-full bg-white text-orange-600 shadow-xl hover:rotate-180 transition-all duration-700">⇄</button>
                <span className="px-10 py-3.5 bg-orange-600 text-white rounded-3xl text-xs font-black uppercase tracking-widest">{targetLang === Language.Yukpa ? 'Yukpa' : 'Español'}</span>
              </div>
              <div className="hidden md:flex items-center gap-4 bg-white/50 dark:bg-black/20 p-2 rounded-2xl px-6">
                <span className="text-[10px] font-black uppercase text-slate-400">Motor Pro v25.5</span>
                <select className="bg-transparent text-[10px] font-black uppercase text-orange-600 outline-none cursor-pointer" value={selectedDialect} onChange={(e) => setSelectedDialect(e.target.value as Dialect)}>{Object.values(Dialect).map(d => <option key={d} value={d}>{d}</option>)}</select>
              </div>
            </div>
            
            {/* BARRA DE PROGRESO */}
            {isTranslating && (
              <div className="flex flex-col gap-2">
                <div className="flex justify-between items-end px-2">
                  <span className="text-[10px] font-black uppercase text-orange-600 tracking-widest animate-pulse">Traduciendo en curso...</span>
                  <span className="text-[14px] font-black text-orange-600 tabular-nums">{Math.round(progress)}%</span>
                </div>
                <div className="w-full bg-slate-200 dark:bg-slate-800 h-3 rounded-full overflow-hidden relative shadow-inner">
                  <div 
                    className="h-full bg-gradient-to-r from-orange-400 to-orange-600 transition-all duration-300 ease-out" 
                    style={{ width: `${progress}%` }}
                  >
                    <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="grid md:grid-cols-2 min-h-[45rem]">
            <div className="p-16 border-b md:border-b-0 md:border-r border-orange-50 flex flex-col group">
              <textarea value={inputText} onChange={(e) => setInputText(e.target.value)} className="w-full flex-1 text-2xl font-medium bg-transparent outline-none resize-none placeholder-slate-200 leading-relaxed scrollbar-hide" placeholder="Escribe o pega texto aquí..."/>
              <div className="mt-10 flex justify-between items-center">
                <button onClick={() => wordInputRef.current?.click()} className="flex items-center gap-2 px-5 py-3 bg-slate-100 dark:bg-slate-800 rounded-2xl text-[9px] font-black uppercase tracking-widest hover:bg-blue-600 hover:text-white transition-all">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M12 10v6m3-3H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z"/></svg> Cargar .DOCX
                </button>
                <input type="file" ref={wordInputRef} className="hidden" accept=".docx" onChange={handleWordUpload} />
                <div className="bg-slate-950 text-white px-6 py-3 rounded-2xl flex items-center gap-4">
                  <span className="text-[11px] font-black uppercase tracking-widest text-orange-500">{inputText.length}</span>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Caracteres</span>
                </div>
              </div>
            </div>
            <div ref={outputRef} className={`p-16 overflow-y-auto relative ${isDarkMode ? 'bg-slate-800/30' : 'bg-orange-50/5'}`}>
              <div className="text-2xl font-bold leading-relaxed whitespace-pre-wrap italic text-orange-600/90">
                {isTranslating && !outputText && (
                  <div className="flex flex-col items-center justify-center h-full gap-12 opacity-50">
                    <div className="w-24 h-24 border-[10px] border-orange-600 border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-[12px] font-black uppercase tracking-[1em] text-orange-600 animate-pulse">Procesando v25.5...</p>
                  </div>
                )}
                {outputText}
                {!outputText && !isTranslating && <span className="opacity-5 font-normal text-6xl block mt-20 select-none uppercase tracking-tighter">Motor Yukpa Digital</span>}
              </div>
              {outputText && (
                <div className="sticky bottom-0 flex flex-col gap-4 bg-white/50 backdrop-blur p-4 rounded-3xl mt-10">
                   <div className="flex justify-between items-center">
                    <span className="text-[11px] font-black uppercase text-orange-600 tracking-widest">{outputText.length} CARACTERES RESULTANTES</span>
                    <button onClick={() => navigator.clipboard.writeText(outputText)} className="p-5 bg-slate-950 text-white rounded-[2.5rem] text-[9px] font-black uppercase tracking-[0.2em] hover:bg-orange-600 transition-all shadow-xl">Copiar Resultado</button>
                   </div>
                </div>
              )}
            </div>
          </div>

          <div className="p-12 border-t border-orange-50 flex flex-col lg:flex-row justify-between items-center gap-10">
            <div className="flex items-center gap-8 px-12 py-5 bg-green-600/5 rounded-3xl border border-green-600/10">
              <div className="w-4 h-4 bg-green-600 rounded-full animate-pulse shadow-[0_0_25px_green]"></div>
              <div>
                <p className="text-[11px] font-black uppercase text-green-600 tracking-widest">Motor Yukpa v25.5</p>
                <p className="text-[8px] font-bold text-slate-400 uppercase tracking-tighter">Hi-Fidelity Mirror Expansion</p>
              </div>
            </div>
            <div className="flex gap-6 w-full lg:w-auto">
              <button onClick={() => { setInputText(''); setOutputText(''); setProgress(0); }} className="px-16 py-8 text-[12px] font-black uppercase text-slate-400 hover:text-red-500 transition-colors tracking-widest">Limpiar</button>
              <button onClick={() => handleTranslate()} disabled={isTranslating || !inputText} className="flex-1 lg:flex-none px-32 py-8 bg-orange-600 text-white rounded-[3.5rem] font-black text-base uppercase shadow-[0_20px_40px_-15px_rgba(230,126,34,0.6)] hover:-translate-y-2 active:translate-y-0 transition-all disabled:opacity-30">Traducir Ahora</button>
            </div>
          </div>
        </div>

        <div className={`rounded-[5.5rem] p-16 lg:p-24 border ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-orange-100 shadow-2xl'}`}>
          <div className="grid xl:grid-cols-2 gap-24">
            <div className="space-y-14">
              <div>
                <h2 className="text-6xl font-black uppercase italic tracking-tighter mb-4 text-orange-600">Escáner <span className={isDarkMode ? 'text-white' : 'text-slate-900'}>Digital</span></h2>
                <p className="text-sm font-bold text-slate-400 uppercase tracking-[0.5em] ml-2">Análisis Estructural Yukpa</p>
              </div>
              
              {!isCameraActive ? (
                <div onClick={() => fileInputRef.current?.click()} className="group border-[6px] border-dotted rounded-[5rem] p-32 text-center cursor-pointer hover:border-orange-500 transition-all bg-slate-50 dark:bg-slate-950/50 relative overflow-hidden shadow-inner">
                  <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onload = () => { setImagePreview(reader.result as string); processImageOCR((reader.result as string).split(',')[1]); };
                      reader.readAsDataURL(file);
                    }
                  }} />
                  {imagePreview ? (
                    <img src={imagePreview} className="max-h-[30rem] mx-auto rounded-[3rem] shadow-2xl border-[15px] border-white dark:border-slate-800 rotate-1" alt="Preview" />
                  ) : (
                    <div className="opacity-20 flex flex-col items-center gap-14 group-hover:opacity-60 transition-opacity">
                      <div className="text-[12rem] animate-bounce">📱</div>
                      <p className="text-[18px] font-black uppercase tracking-[1em]">Cargar Manuscrito</p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="relative rounded-[5rem] overflow-hidden aspect-video bg-black shadow-2xl border-[10px] border-orange-600/30">
                  <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
                  <div className="absolute bottom-14 inset-x-0 flex justify-center gap-10">
                    <button onClick={stopCamera} className="p-8 bg-white/20 backdrop-blur-3xl text-white rounded-full hover:bg-red-600 transition-all">✕</button>
                    <button onClick={capturePhoto} className="px-24 py-8 bg-orange-600 text-white rounded-[3rem] font-black text-sm uppercase shadow-2xl hover:scale-105 transition-transform">Digitalizar Ahora</button>
                  </div>
                </div>
              )}
              <button onClick={isCameraActive ? stopCamera : startCamera} className="w-full py-9 rounded-[3rem] font-black text-sm uppercase bg-slate-950 text-white shadow-2xl hover:bg-orange-700 transition-all tracking-[0.2em]">
                {isCameraActive ? 'Desactivar Lente' : 'Iniciar Escáner en Vivo'}
              </button>
            </div>

            <div className="flex flex-col gap-12">
              <div className="flex justify-between items-center px-10">
                <span className="text-xl font-black uppercase text-orange-600 tracking-widest italic">Texto Extraído</span>
                <div className="flex gap-2">
                  {[1,2,3].map(i => <div key={i} className="w-2 h-2 bg-green-500 rounded-full animate-ping"></div>)}
                </div>
              </div>
              <div className={`flex-1 rounded-[5.5rem] p-24 flex flex-col border transition-all ${isDarkMode ? 'bg-slate-950/50 border-slate-800' : 'bg-orange-50/5 border-orange-100 shadow-inner'}`}>
                {isDigitizing ? (
                  <div className="flex-1 flex flex-col items-center justify-center h-full gap-14 opacity-30">
                    <div className="w-32 h-32 border-[8px] border-orange-600 border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-[16px] font-black uppercase tracking-[0.8em]">Analizando Mapas Estructurales...</p>
                  </div>
                ) : (
                  <>
                    <textarea value={digitizedText} onChange={(e) => setDigitizedText(e.target.value)} className="flex-1 bg-transparent outline-none text-4xl font-medium leading-relaxed resize-none min-h-[30rem]" placeholder="El resultado de la digitalización aparecerá aquí..."/>
                    {digitizedText && (
                      <div className="grid grid-cols-2 gap-8 mt-16">
                        <button onClick={() => { setInputText(digitizedText); setSourceLang(Language.Yukpa); setTargetLang(Language.Spanish); handleTranslate(digitizedText); }} className="py-9 bg-orange-600 text-white rounded-[3.5rem] text-xs font-black uppercase shadow-2xl hover:-translate-y-1 transition-all">Traducir a Español</button>
                        <button onClick={() => { setInputText(digitizedText); setSourceLang(Language.Spanish); setTargetLang(Language.Yukpa); handleTranslate(digitizedText); }} className="py-9 bg-slate-950 text-white rounded-[3.5rem] text-xs font-black uppercase shadow-2xl hover:-translate-y-1 transition-all">Traducir a Yukpa</button>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="py-40 text-center opacity-30 hover:opacity-100 transition-opacity border-t border-orange-50/10 mt-20">
        <p className="font-black uppercase text-[14px] tracking-[1.5em] mb-8">Yukpa Digital v25.5 Hiper-Fidelity Pro</p>
        <p className="text-[11px] font-bold text-slate-400">CIENCIA LINGÜÍSTICA © 2019-2025 | PERIJA - CESAR</p>
      </footer>
    </div>
  );
};

export default App;