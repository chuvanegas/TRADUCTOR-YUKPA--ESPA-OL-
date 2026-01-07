
import React, { useState, useRef } from 'react';
import { Language, Dialect } from './types';
import { yukpaService } from './services/geminiService';

const App: React.FC = () => {
  // Translation State
  const [inputText, setInputText] = useState('');
  const [outputText, setOutputText] = useState('');
  const [isTranslating, setIsTranslating] = useState(false);
  const [sourceLang, setSourceLang] = useState<Language>(Language.Spanish);
  const [targetLang, setTargetLang] = useState<Language>(Language.Yukpa);
  const [selectedDialect, setSelectedDialect] = useState<Dialect>(Dialect.General);

  // OCR/Digitalization State
  const [isDigitizing, setIsDigitizing] = useState(false);
  const [digitizedText, setDigitizedText] = useState<string>('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);

  const handleTranslate = async (textToTranslate: string = inputText, sLang: Language = sourceLang, tLang: Language = targetLang) => {
    if (!textToTranslate.trim()) return;
    setIsTranslating(true);
    try {
      const result = await yukpaService.translateText(
        textToTranslate,
        sLang,
        tLang,
        selectedDialect
      );
      setOutputText(result);
    } catch (error) {
      console.error(error);
      alert("Hubo un error al traducir.");
    } finally {
      setIsTranslating(false);
    }
  };

  const handleSwapLanguages = () => {
    setSourceLang(prev => prev === Language.Spanish ? Language.Yukpa : Language.Spanish);
    setTargetLang(prev => prev === Language.Yukpa ? Language.Spanish : Language.Yukpa);
    setInputText(outputText);
    setOutputText(inputText);
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsCameraActive(true);
      }
    } catch (err) {
      alert("No se pudo acceder a la cámara.");
    }
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(videoRef.current, 0, 0);
      const dataUrl = canvas.toDataURL('image/jpeg');
      setImagePreview(dataUrl);
      processImage(dataUrl.split(',')[1]);
      stopCamera();
    }
  };

  const stopCamera = () => {
    const stream = videoRef.current?.srcObject as MediaStream;
    stream?.getTracks().forEach(track => track.stop());
    setIsCameraActive(false);
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      setImagePreview(result);
      processImage(result.split(',')[1]);
    };
    reader.readAsDataURL(file);
  };

  const processImage = async (base64: string) => {
    setIsDigitizing(true);
    setDigitizedText('');
    try {
      const text = await yukpaService.digitizeImage(base64);
      setDigitizedText(text);
    } catch (error) {
      console.error(error);
      alert("No se pudo procesar la imagen.");
    } finally {
      setIsDigitizing(false);
    }
  };

  const sendToTranslator = (sLang: Language, tLang: Language) => {
    setInputText(digitizedText);
    setSourceLang(sLang);
    setTargetLang(tLang);
    handleTranslate(digitizedText, sLang, tLang);
  };

  return (
    <div className="min-h-screen yukpa-pattern pb-20 selection:bg-orange-200">
      {/* Header - Limpio y directo */}
      <header className="bg-[#e67e22] text-white py-6 px-6 shadow-xl sticky top-0 z-50">
        <div className="max-w-6xl mx-auto flex items-center gap-4">
          <div className="bg-white p-2 rounded-xl shadow-lg">
            <svg className="w-8 h-8 text-[#e67e22]" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12.87 15.07l-2.54-2.51.03-.03c1.74-1.94 2.98-4.17 3.71-6.53H17V4h-7V2H8v2H1v1.99h11.17C11.5 7.92 10.44 9.75 9 11.35 8.07 10.32 7.3 9.19 6.69 8h-2c.73 1.63 1.73 3.17 2.98 4.56l-5.09 5.02L4 19l5-5 3.11 3.11.76-2.04zM18.5 10h-2L12 22h2l1.12-3h4.75L21 22h2l-4.5-12zm-2.62 7l1.62-4.33L19.12 17h-3.24z"/>
            </svg>
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight leading-none">Yukpa Digital</h1>
            <p className="text-[10px] font-bold opacity-90 uppercase tracking-widest mt-1">Transcriptor y Traductor Inteligente</p>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 mt-8 grid gap-6">
        
        {/* Section: Traductor Principal */}
        <section className="bg-white rounded-3xl shadow-xl overflow-hidden border border-orange-200">
          <div className="bg-orange-50/50 border-b border-orange-100 p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4 flex-1 min-w-[300px]">
              <div className="flex flex-col">
                <span className="text-[9px] font-black text-orange-400 uppercase tracking-tighter mb-0.5">Desde</span>
                <div className="bg-white border border-orange-200 px-4 py-1.5 rounded-lg font-bold text-gray-900 text-sm shadow-sm">
                  {sourceLang === Language.Spanish ? 'Español' : 'Yukpa'}
                </div>
              </div>

              <button 
                onClick={handleSwapLanguages}
                className="mt-2 p-2 hover:bg-orange-100 rounded-full transition-all text-orange-600 active:scale-90 bg-white shadow-sm border border-orange-50"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                </svg>
              </button>

              <div className="flex flex-col">
                <span className="text-[9px] font-black text-orange-400 uppercase tracking-tighter mb-0.5">Hacia</span>
                <div className="bg-white border border-orange-200 px-4 py-1.5 rounded-lg font-bold text-gray-900 text-sm shadow-sm">
                  {targetLang === Language.Yukpa ? 'Yukpa' : 'Español'}
                </div>
              </div>
            </div>
            
            <div className="flex flex-col">
              <span className="text-[9px] text-orange-400 font-black uppercase tracking-tighter mb-0.5">Variante</span>
              <select 
                className="text-xs bg-white border border-orange-200 rounded-lg px-3 py-1.5 outline-none font-bold text-gray-800 shadow-sm"
                value={selectedDialect}
                onChange={(e) => setSelectedDialect(e.target.value as Dialect)}
              >
                {Object.values(Dialect).map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
          </div>

          <div className="grid md:grid-cols-2">
            {/* Input - ALTO CONTRASTE */}
            <div className="p-6 bg-white border-b md:border-b-0 md:border-r border-orange-50 group relative">
              <textarea
                className="w-full h-48 text-2xl resize-none outline-none placeholder-gray-300 font-semibold text-black leading-snug scrollbar-hide bg-white"
                placeholder="Escribe aquí..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
              />
              {inputText && (
                <button 
                  onClick={() => setInputText('')}
                  className="absolute top-2 right-2 p-1 text-gray-200 hover:text-red-500 transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
                </button>
              )}
            </div>
            
            {/* Output - ALTO CONTRASTE */}
            <div className="p-6 bg-orange-50/20 relative min-h-[12rem]">
              <div className="w-full h-full text-2xl text-black break-words whitespace-pre-wrap font-bold leading-snug">
                {isTranslating ? (
                  <div className="flex items-center gap-3 py-4 text-orange-600">
                    <div className="h-6 w-6 border-4 border-orange-100 border-t-orange-600 rounded-full animate-spin"></div>
                    <span className="text-sm font-black animate-pulse uppercase">Traduciendo...</span>
                  </div>
                ) : (
                  outputText || <span className="text-gray-300 italic font-medium">Resultado</span>
                )}
              </div>
              {outputText && !isTranslating && (
                <button 
                  onClick={() => {
                    navigator.clipboard.writeText(outputText);
                    alert("Copiado");
                  }}
                  className="absolute bottom-4 right-4 p-2 bg-white text-orange-600 rounded-lg shadow-md border border-orange-100 active:scale-95"
                  title="Copiar"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                </button>
              )}
            </div>
          </div>

          <div className="p-4 bg-white border-t border-orange-50 flex justify-end">
            <button 
              onClick={() => handleTranslate()}
              disabled={isTranslating || !inputText}
              className="bg-[#e67e22] hover:bg-[#d35400] text-white px-10 py-3 rounded-xl font-black shadow-lg disabled:opacity-50 transition-all transform active:scale-95 uppercase tracking-tighter"
            >
              Traducir
            </button>
          </div>
        </section>

        {/* Section: OCR */}
        <section className="bg-white rounded-3xl shadow-xl p-6 border border-orange-100">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-orange-600 rounded-lg text-white">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
            </div>
            <h2 className="text-xl font-black text-gray-800 tracking-tight uppercase">Digitalizador de Texto</h2>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            <div className="space-y-4">
              {!isCameraActive ? (
                <div className="flex flex-col gap-4">
                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="relative group cursor-pointer border-2 border-dashed border-orange-200 hover:border-orange-500 rounded-2xl p-8 transition-all bg-orange-50/10 hover:bg-orange-50/30 text-center"
                  >
                    <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileUpload} />
                    <div className="mb-2 inline-flex p-4 bg-white shadow-md text-orange-600 rounded-xl group-hover:scale-105 transition-transform">
                      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"/></svg>
                    </div>
                    <p className="text-sm font-black text-gray-800 uppercase">Subir Foto</p>
                  </div>
                  <button 
                    onClick={startCamera}
                    className="flex items-center justify-center gap-3 w-full py-4 bg-gray-900 hover:bg-black text-white rounded-xl font-black transition-all shadow-lg uppercase text-xs tracking-widest"
                  >
                    Usar Cámara
                  </button>
                </div>
              ) : (
                <div className="relative rounded-2xl overflow-hidden bg-black shadow-lg aspect-video">
                  <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
                  <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-4">
                    <button onClick={stopCamera} className="p-3 bg-red-600 text-white rounded-full shadow-lg hover:bg-red-700 transition-all"><svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg></button>
                    <button onClick={capturePhoto} className="p-4 bg-white text-orange-600 rounded-full shadow-lg active:scale-95 transition-all"><div className="w-6 h-6 bg-orange-600 rounded-full shadow-inner"></div></button>
                  </div>
                </div>
              )}

              {imagePreview && !isCameraActive && (
                <div className="relative rounded-xl overflow-hidden border-2 border-orange-100 shadow-lg">
                  <img src={imagePreview} alt="Captura" className="w-full h-32 object-cover" />
                  <button onClick={() => setImagePreview(null)} className="absolute top-2 right-2 bg-black/50 text-white p-1 rounded-full hover:bg-black transition-colors"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg></button>
                </div>
              )}
            </div>

            <div className="flex flex-col h-full bg-gray-50/50 rounded-2xl border border-gray-100 p-5 shadow-inner">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-[10px] font-black uppercase tracking-widest text-orange-600">Texto Reconocido</h3>
                  {isDigitizing && <span className="text-[10px] font-bold text-orange-500 animate-pulse">PROCESANDO...</span>}
                </div>
                
                <textarea
                  className={`flex-1 w-full bg-transparent resize-none outline-none font-bold text-xl text-black leading-tight placeholder-gray-300 transition-opacity ${isDigitizing ? 'opacity-30' : 'opacity-100'}`}
                  placeholder="Aquí aparecerá el texto..."
                  value={digitizedText}
                  onChange={(e) => setDigitizedText(e.target.value)}
                  disabled={isDigitizing}
                />

                {digitizedText && !isDigitizing && (
                  <div className="mt-4 pt-4 border-t border-gray-200 grid grid-cols-2 gap-2">
                    <button 
                      onClick={() => sendToTranslator(Language.Spanish, Language.Yukpa)}
                      className="py-3 bg-orange-600 text-white rounded-xl font-black hover:bg-orange-700 transition-all text-[10px] uppercase tracking-wider"
                    >
                      A Yukpa
                    </button>
                    <button 
                      onClick={() => sendToTranslator(Language.Yukpa, Language.Spanish)}
                      className="py-3 bg-gray-900 text-white rounded-xl font-black hover:bg-black transition-all text-[10px] uppercase tracking-wider"
                    >
                      A Español
                    </button>
                  </div>
                )}
            </div>
          </div>
        </section>
      </main>

      <footer className="max-w-6xl mx-auto px-6 mt-12 text-center text-[10px] font-black text-gray-400 uppercase tracking-[0.3em]">
        © {new Date().getFullYear()} Yukpa Parei • Preservación Lingüística
      </footer>
    </div>
  );
};

export default App;
