import React, { useState, useRef, useEffect } from 'react';
import { estimateWeights, AnalysisResult } from './lib/gemini';
import { UploadCloud, Loader2, Weight, AlertCircle, Image as ImageIcon, Scale, CheckCircle2, Ruler, Package, ZoomIn, ZoomOut, Maximize, Wand2, Bike, Car, Truck as TruckIcon, Caravan, Copy, ShieldAlert, DollarSign, Box, Check, Volume2, VolumeX, Download, Github, WifiOff, Globe } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const LANGUAGES = {
  en: { id: 'en', name: 'English', code: 'en-US' },
  es: { id: 'es', name: 'Español', code: 'es-ES' },
  fr: { id: 'fr', name: 'Français', code: 'fr-FR' },
  de: { id: 'de', name: 'Deutsch', code: 'de-DE' },
  zh: { id: 'zh', name: '中文', code: 'zh-CN' }
};

const T: Record<string, Record<string, string>> = {
  en: { 
    title: "Object Analyzer", sub: "AI-powered visual weight & dimension analysis", src: "Open Source", 
    upTitle: "Upload an image", drop: "Drag and drop an image here, or click to browse. We'll analyze the objects and estimate their weight and dimensions.", btn: "Select Image", 
    res: "Analysis Results", load: "Analyzing objects...", read: "Read Aloud", stop: "Stop", copy: "Copy Report", copied: "Copied!", dl: "JSON",
    itm: "Items", wt: "Total Weight", trs: "Pickup Transport", cost: "Estimated Base Cost", ai: "AI Recommendation", 
    conf: "Confidence", pkg: "Packaging Recommendation", dim: "Dim", rsn: "Reasoning", frag: "Fragile",
    newImg: "New Image", enh: "Enhance", enhd: "Enhanced", off: "Offline", errImg: "Please upload an image file.", errOff: "You are currently offline. Analysis requires an active internet connection.", errFail: "Failed to analyze the image. Please try again.", noImg: "No distinct objects identified.", noImgSub: "Try uploading a clearer image."
  },
  es: {
    title: "Analizador de Objetos", sub: "Análisis visual de peso y dimensión con IA", src: "Código Abierto",
    upTitle: "Sube una imagen", drop: "Arrastre y suelte una imagen aquí, o haga clic para buscar. Analizaremos los objetos estimando peso y dimensiones.", btn: "Seleccionar Imagen",
    res: "Resultados de Análisis", load: "Analizando...", read: "Leer Voz", stop: "Detener", copy: "Copiar", copied: "¡Copiado!", dl: "JSON",
    itm: "Artículos", wt: "Peso Total", trs: "Transporte de Recogida", cost: "Costo Base Estimado", ai: "Recomendación IA",
    conf: "Confianza", pkg: "Recomendación de Embalaje", dim: "Dim", rsn: "Razonamiento", frag: "Frágil",
    newImg: "Nueva Imagen", enh: "Mejorar", enhd: "Mejorado", off: "Desconectado", errImg: "Por favor, suba un archivo de imagen.", errOff: "Estás sin conexión. El análisis requiere internet.", errFail: "Error al analizar la imagen. Inténtelo de nuevo.", noImg: "No se identificaron objetos.", noImgSub: "Intente con una imagen más clara."
  },
  fr: {
    title: "Analyseur d'Objets", sub: "Analyse visuelle du poids et des dimensions par IA", src: "Open Source",
    upTitle: "Télécharger une image", drop: "Glissez et déposez une image ici ou parcourez. Nous analyserons les objets pour estimer leur poids.", btn: "Choisir une image",
    res: "Résultats d'Analyse", load: "Analyse...", read: "Lire", stop: "Arrêter", copy: "Copier", copied: "Copié !", dl: "JSON",
    itm: "Articles", wt: "Poids Total", trs: "Transport de ramassage", cost: "Coût de Base Estimé", ai: "Recommandation IA",
    conf: "Confiance", pkg: "Emballage Recommandé", dim: "Dim", rsn: "Raisonnement", frag: "Fragile",
    newImg: "Nouv. Image", enh: "Améliorer", enhd: "Amélioré", off: "Hors Ligne", errImg: "Veuillez télécharger une image.", errOff: "Vous êtes hors ligne. L'analyse nécessite internet.", errFail: "L'analyse a échoué. Veuillez réessayer.", noImg: "Aucun objet identifié.", noImgSub: "Essayez une image plus claire."
  },
  de: {
    title: "Objektanalysator", sub: "KI-gestützte Gewichts- und Maßanalyse", src: "Open Source",
    upTitle: "Lade ein Bild hoch", drop: "Ziehen und ablegen oder klicken. Wir schätzen Gewicht und Größe.", btn: "Bild auswählen",
    res: "Analyseergebnisse", load: "Analysieren...", read: "Vorlesen", stop: "Stopp", copy: "Kopieren", copied: "Kopiert!", dl: "JSON",
    itm: "Artikel", wt: "Gesamtgewicht", trs: "Abholtransport", cost: "Geschätzte Grundkosten", ai: "KI-Empfehlung",
    conf: "Vertrauen", pkg: "Verpackung", dim: "Dim", rsn: "Begründung", frag: "Zerbrechlich",
    newImg: "Neues Bild", enh: "Verbessern", enhd: "Verbessert", off: "Offline", errImg: "Bitte ein Bild hochladen.", errOff: "Offline. Analyse erfordert Internet.", errFail: "Fehler, bitte erneut versuchen.", noImg: "Keine Objekte erkannt.", noImgSub: "Ein klareres Bild versuchen."
  },
  zh: {
    title: "物体分析仪", sub: "AI驱动的视觉重量和尺寸分析", src: "开源",
    upTitle: "上传图片", drop: "将图片拖放到此处或点击浏览。我们将分析物体并估算它们的重量和尺寸。", btn: "选择图片",
    res: "分析结果", load: "分析中...", read: "朗读", stop: "停止", copy: "复制", copied: "已复制！", dl: "JSON",
    itm: "物品数量", wt: "总重量", trs: "建议取货工具", cost: "预计基础费用", ai: "AI 推荐",
    conf: "可信度", pkg: "包装建议", dim: "尺寸", rsn: "推理", frag: "易碎",
    newImg: "新图片", enh: "增强", enhd: "已增强", off: "离线", errImg: "请上传图像文件。", errOff: "当前离线，分析需要可用网络。", errFail: "图像分析失败，请重试。", noImg: "未识别出清晰物体。", noImgSub: "请尝试更清晰的图片。"
  }
};
import { TransformWrapper, TransformComponent } from "react-zoom-pan-pinch";

export default function App() {
  const [image, setImage] = useState<{ url: string; base64: string; mimeType: string } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isEnhanced, setIsEnhanced] = useState(false);
  const [results, setResults] = useState<AnalysisResult | null>(null);
  const [selectedTransport, setSelectedTransport] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [lang, setLang] = useState('en');
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const t = T[lang];

  // Clean up speech synthesis on unmount and load offline data
  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Try to load cached analysis on initial load
    try {
      const saved = localStorage.getItem('offline_analysis');
      if (saved) {
        const data = JSON.parse(saved);
        if (data.image) setImage(data.image);
        if (data.results) setResults(data.results);
        if (data.selectedTransport) setSelectedTransport(data.selectedTransport);
      }
    } catch (e) {
      console.error("Failed to load offline data", e);
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.speechSynthesis.cancel();
    };
  }, []);

  const handleFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError(t.errImg);
      return;
    }

    setError(null);
    setResults(null);
    
    const reader = new FileReader();
    reader.onload = async (e) => {
      const result = e.target?.result as string;
      const base64Data = result.split(',')[1];
      
      setImage({
        url: result,
        base64: base64Data,
        mimeType: file.type
      });
      
      analyzeImage(base64Data, file.type, lang);
    };
    reader.readAsDataURL(file);
  };

  const analyzeImage = async (base64: string, mimeType: string, customLang?: string) => {
    if (isOffline) {
      setError(t.errOff);
      return;
    }
    
    setIsAnalyzing(true);
    setError(null);
    try {
      const currentLang = customLang || lang;
      const langName = LANGUAGES[currentLang as keyof typeof LANGUAGES].name;
      const estimates = await estimateWeights(base64, mimeType, false, langName);
      setResults(estimates);
      setSelectedTransport(estimates.recommendedTransport);
      
      // Save to localStorage for offline access
      try {
        const stateToSave = {
          image: { url: `data:${mimeType};base64,${base64}`, base64, mimeType },
          results: estimates,
          selectedTransport: estimates.recommendedTransport
        };
        localStorage.setItem('offline_analysis', JSON.stringify(stateToSave));
      } catch (e) {
        console.warn("Could not save full report to localStorage. Attempting without image.", e);
        try {
          localStorage.setItem('offline_analysis', JSON.stringify({
            results: estimates,
            selectedTransport: estimates.recommendedTransport
          }));
        } catch(e2) {
          console.error("Failed to save offline data.");
        }
      }
    } catch (err) {
      console.error(err);
      setError(t.errFail);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleLangChange = (newLang: string) => {
    setLang(newLang);
    if (image && !isAnalyzing) {
      analyzeImage(image.base64, image.mimeType, newLang);
    }
  };

  const reset = () => {
    setImage(null);
    setResults(null);
    setError(null);
    setSelectedTransport(null);
    setCopied(false);
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    localStorage.removeItem('offline_analysis');
  };

  const getEstimatedCost = () => {
    if (!results || !selectedTransport) return null;
    const rates = {
      'Motorbike': { base: 3, perKg: 0.5 },
      'Tricycle': { base: 8, perKg: 0.3 },
      'Taxi': { base: 15, perKg: 0.2 },
      'Truck': { base: 50, perKg: 0.1 }
    };
    const rate = rates[selectedTransport as keyof typeof rates] || rates['Taxi'];
    const cost = rate.base + (results.totalWeightKg * rate.perKg);
    return cost.toFixed(2);
  };

  const handleCopyReport = () => {
    if (!results) return;
    const report = `📦 ${t.title} Report\n\n` +
      `${t.itm}: ${results.totalItems}\n` +
      `${t.wt}: ${results.totalWeight}\n` +
      `${t.ai}: ${results.recommendedTransport}\n` +
      `${t.trs}: ${selectedTransport}\n` +
      `${t.cost}: $${getEstimatedCost()}\n\n` +
      `📋 Itemized List:\n` +
      results.items.map(item => `- ${item.name} (${item.estimatedWeight}, ${item.estimatedDimensions})\n   ${t.pkg}: ${item.packagingRecommendation}${item.isFragile ? ` [${t.frag.toUpperCase()}]` : ''}`).join('\n\n');
    
    navigator.clipboard.writeText(report);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadJSON = () => {
    if (!results) return;
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(results, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "analysis_report.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const toggleSpeech = () => {
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    if (!results) return;
    
    const transport = selectedTransport || results.recommendedTransport;
    const introText = `Analysis complete. Found ${results.totalItems} items. Total estimated weight is ${results.totalWeight}. Recommended transport is ${transport}. `;
    const itemsText = results.items.map(item => `Item: ${item.name}. Weight: ${item.estimatedWeight}. Dimensions: ${item.estimatedDimensions}. ${item.isFragile ? 'This item is fragile and requires careful packaging.' : ''}`).join(' ');
    
    const utterance = new SpeechSynthesisUtterance(introText + itemsText);
    utterance.lang = LANGUAGES[lang as keyof typeof LANGUAGES].code || 'en-US';
    utterance.onend = () => setIsSpeaking(false);
    
    window.speechSynthesis.speak(utterance);
    setIsSpeaking(true);
  };

  return (
    <div className="min-h-screen p-4 md:p-8 max-w-5xl mx-auto flex flex-col gap-8">
      <svg width="0" height="0" className="absolute">
        <filter id="sharpen">
          <feConvolveMatrix order="3 3" preserveAlpha="true" kernelMatrix="0 -1 0 -1 5 -1 0 -1 0" />
        </filter>
      </svg>

      <header className="flex flex-col sm:flex-row sm:items-center justify-between pt-4 gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-black text-white rounded-2xl flex items-center justify-center shadow-sm">
            <Scale size={24} aria-hidden="true" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-semibold tracking-tight text-gray-900">{t.title}</h1>
              {isOffline && (
                <span className="flex items-center gap-1 bg-amber-100 text-amber-800 text-xs font-semibold px-2 py-0.5 rounded-full border border-amber-200">
                  <WifiOff size={12} /> {t.off}
                </span>
              )}
            </div>
            <p className="text-muted text-sm">{t.sub}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative group">
            <button className="flex items-center gap-2 text-sm font-medium text-gray-700 bg-gray-100 px-3 py-1.5 rounded-full hover:bg-gray-200 transition-colors">
              <Globe size={16} />
              <span className="uppercase">{lang}</span>
            </button>
            <div className="absolute right-0 top-full mt-2 w-32 bg-white rounded-xl shadow-lg border border-gray-100 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 overflow-hidden">
              {Object.values(LANGUAGES).map(l => (
                <button 
                  key={l.id} 
                  onClick={() => handleLangChange(l.id)}
                  className={`w-full text-left px-4 py-2 text-sm transition-colors ${lang === l.id ? 'bg-black text-white' : 'text-gray-700 hover:bg-gray-50'}`}
                >
                  {l.name}
                </button>
              ))}
            </div>
          </div>
          <a 
            href="https://github.com" 
            target="_blank" 
            rel="noopener noreferrer" 
            className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-black transition-colors bg-gray-100 hover:bg-gray-200 px-3 py-1.5 rounded-full"
            aria-label="View Open Source Project on GitHub"
          >
            <Github size={16} />
            <span className="hidden sm:inline">{t.src}</span>
          </a>
        </div>
      </header>

      <main className="flex-1 flex flex-col gap-6">
        <AnimatePresence mode="wait">
          {!image ? (
            <motion.div
              key="upload"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className={`card flex flex-col items-center justify-center p-12 border-2 border-dashed transition-colors cursor-pointer min-h-[400px] ${
                isDragging ? 'border-black bg-gray-50' : 'border-gray-200 hover:border-gray-300'
              }`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                type="file"
                ref={fileInputRef}
                onChange={(e) => e.target.files && handleFile(e.target.files[0])}
                accept="image/*"
                className="hidden"
              />
              <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6">
                <UploadCloud size={32} className="text-gray-400" />
              </div>
              <h3 className="text-xl font-medium mb-2">{t.upTitle}</h3>
              <p className="text-muted text-center max-w-sm mb-6">
                {t.drop}
              </p>
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="bg-black text-white px-6 py-3 rounded-full font-medium hover:bg-gray-800 transition-colors focus:ring-4 focus:ring-gray-200 focus:outline-none"
                aria-label={t.btn}
              >
                {t.btn}
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="results"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6"
            >
              {/* Image Preview Panel */}
              <div className="lg:col-span-5 flex flex-col gap-4">
                <div className="card p-2 overflow-hidden relative group bg-gray-50/50 h-[500px]">
                  <TransformWrapper initialScale={1} minScale={0.5} maxScale={8} centerOnInit>
                    {({ zoomIn, zoomOut, resetTransform }) => (
                      <>
                        <div className="absolute top-4 left-4 z-10 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => zoomIn()} className="bg-white/90 backdrop-blur-sm p-2 rounded-full shadow-sm hover:bg-white transition-colors text-gray-700" title="Zoom In">
                            <ZoomIn size={18} />
                          </button>
                          <button onClick={() => zoomOut()} className="bg-white/90 backdrop-blur-sm p-2 rounded-full shadow-sm hover:bg-white transition-colors text-gray-700" title="Zoom Out">
                            <ZoomOut size={18} />
                          </button>
                          <button onClick={() => resetTransform()} className="bg-white/90 backdrop-blur-sm p-2 rounded-full shadow-sm hover:bg-white transition-colors text-gray-700" title="Reset View">
                            <Maximize size={18} />
                          </button>
                        </div>
                        <div className="absolute top-4 right-4 z-10 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button 
                            onClick={() => setIsEnhanced(!isEnhanced)}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium shadow-sm transition-colors ${isEnhanced ? 'bg-blue-600 text-white' : 'bg-white/90 backdrop-blur-sm text-gray-700 hover:bg-white'}`}
                            title={t.enh}
                          >
                            <Wand2 size={16} />
                            {isEnhanced ? t.enhd : t.enh}
                          </button>
                          <button 
                            onClick={reset}
                            className="bg-white/90 backdrop-blur-sm text-black px-4 py-1.5 rounded-full text-sm font-medium shadow-sm hover:bg-white transition-colors"
                          >
                            {t.newImg}
                          </button>
                        </div>
                        <TransformComponent wrapperClass="!w-full !h-full rounded-[16px]" contentClass="!w-full !h-full flex items-center justify-center">
                          <img 
                            src={image.url} 
                            alt="Uploaded" 
                            className="max-w-full max-h-full object-contain transition-all duration-300 cursor-grab active:cursor-grabbing"
                            style={isEnhanced ? { filter: 'url(#sharpen) contrast(1.2) saturate(1.1)' } : {}}
                            referrerPolicy="no-referrer"
                            draggable={false}
                          />
                        </TransformComponent>
                      </>
                    )}
                  </TransformWrapper>
                </div>
              </div>

              {/* Analysis Panel */}
              <div className="lg:col-span-7 flex flex-col gap-4" aria-live="polite">
                <div className="card p-6 md:p-8 min-h-[500px] flex flex-col">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
                    <div className="flex flex-col gap-1">
                      <h2 className="text-xl font-semibold">{t.res}</h2>
                      {isAnalyzing && (
                        <div className="flex items-center gap-2 text-sm font-medium text-blue-600 bg-blue-50 px-3 py-1.5 rounded-full w-fit">
                          <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                          <span>{t.load}</span>
                        </div>
                      )}
                    </div>
                    {results && !isAnalyzing && (
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          onClick={toggleSpeech}
                          className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all ${
                            isSpeaking ? 'bg-indigo-100 text-indigo-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                          }`}
                          aria-label={t.read}
                        >
                          {isSpeaking ? <VolumeX size={16} /> : <Volume2 size={16} />}
                          <span className="hidden sm:inline">{isSpeaking ? t.stop : t.read}</span>
                        </button>
                        <button
                          onClick={handleDownloadJSON}
                          className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium bg-gray-100 text-gray-700 hover:bg-gray-200 transition-all"
                          aria-label={t.dl}
                        >
                          <Download size={16} />
                          <span className="hidden sm:inline">{t.dl}</span>
                        </button>
                        <button
                          onClick={handleCopyReport}
                          className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all ${
                            copied ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                          }`}
                          aria-label={t.copy}
                        >
                          {copied ? <Check size={16} /> : <Copy size={16} />}
                          <span className="hidden sm:inline">{copied ? t.copied : t.copy}</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {error && (
                    <div className="bg-red-50 text-red-700 p-4 rounded-2xl flex items-start gap-3 mb-6">
                      <AlertCircle size={20} className="shrink-0 mt-0.5" />
                      <p className="text-sm">{error}</p>
                    </div>
                  )}

                  {results && (
                    <div className="flex flex-col gap-4 flex-1">
                      {/* Summary Tags */}
                      <div className="flex flex-wrap gap-3 mb-2">
                        <div className="flex items-center gap-2 bg-black text-white px-4 py-2 rounded-xl shadow-sm">
                          <Package size={18} className="text-gray-300" />
                          <span className="font-medium">{t.itm}: {results.totalItems}</span>
                        </div>
                        <div className="flex items-center gap-2 bg-black text-white px-4 py-2 rounded-xl shadow-sm">
                          <Weight size={18} className="text-gray-300" />
                          <span className="font-medium">{t.wt}: {results.totalWeight}</span>
                        </div>
                      </div>

                      {/* Transport Selection */}
                      <div className="mb-2">
                        <h3 className="text-sm font-semibold text-gray-900 mb-3 uppercase tracking-wider">{t.trs}</h3>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                          {[
                            { id: 'Motorbike', icon: Bike, label: 'Motorbike' },
                            { id: 'Tricycle', icon: Caravan, label: 'Tricycle' },
                            { id: 'Taxi', icon: Car, label: 'Taxi/Cab' },
                            { id: 'Truck', icon: TruckIcon, label: 'Truck' }
                          ].map(mode => {
                            const isSelected = selectedTransport === mode.id;
                            const isRecommended = results.recommendedTransport === mode.id;
                            return (
                              <button
                                key={mode.id}
                                onClick={() => setSelectedTransport(mode.id)}
                                className={`relative p-3 rounded-xl border flex flex-col items-center justify-center gap-2 transition-all ${
                                  isSelected 
                                    ? 'border-black bg-black text-white shadow-md' 
                                    : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300 hover:bg-gray-50'
                                }`}
                              >
                                {isRecommended && !isSelected && (
                                  <span className="absolute -top-2 -right-2 bg-blue-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm">
                                    Recommended
                                  </span>
                                )}
                                {isRecommended && isSelected && (
                                  <span className="absolute -top-2 -right-2 bg-white text-black text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm border border-black">
                                    Recommended
                                  </span>
                                )}
                                <mode.icon size={24} />
                                <span className="text-xs font-medium">{mode.label}</span>
                              </button>
                            );
                          })}
                        </div>
                        
                        {selectedTransport && (
                          <div className="mt-3 flex items-center justify-between bg-green-50/50 p-3 rounded-xl border border-green-100">
                            <div className="flex items-center gap-2">
                              <DollarSign size={18} className="text-green-600" />
                              <span className="font-semibold text-green-800 tracking-tight">{t.cost}</span>
                            </div>
                            <span className="text-lg font-bold text-green-700">${getEstimatedCost()}</span>
                          </div>
                        )}

                        <p className="text-sm text-gray-600 mt-3 bg-blue-50/50 p-3 rounded-xl border border-blue-100">
                          <span className="font-semibold text-blue-800">{t.ai}: </span>
                          {results.transportReasoning}
                        </p>
                      </div>

                      {results.items.length === 0 ? (
                        <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
                          <ImageIcon size={48} className="text-gray-300 mb-4" />
                          <p className="text-gray-500 font-medium">{t.noImg}</p>
                          <p className="text-muted text-sm mt-1">{t.noImgSub}</p>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {results.items.map((item, idx) => (
                            <motion.div 
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: idx * 0.1 }}
                              key={idx} 
                              className="p-5 rounded-2xl border border-gray-100 bg-gray-50/50 hover:bg-gray-50 transition-colors"
                            >
                              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-3">
                                <h3 className="font-semibold text-lg text-gray-900">{item.name}</h3>
                                <div className="flex flex-wrap gap-2">
                                  <div className="flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-lg shadow-sm border border-gray-200">
                                    <Weight size={14} className="text-gray-500" />
                                    <span className="font-medium text-gray-900 text-sm">{item.estimatedWeight}</span>
                                  </div>
                                  <div className="flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-lg shadow-sm border border-gray-200">
                                    <Ruler size={14} className="text-gray-500" />
                                    <span className="font-medium text-gray-900 text-sm">{t.dim}: {item.estimatedDimensions}</span>
                                  </div>
                                  {item.isFragile && (
                                    <div className="flex items-center gap-1.5 bg-red-50 px-3 py-1.5 rounded-lg shadow-sm border border-red-100">
                                      <ShieldAlert size={14} className="text-red-500" />
                                      <span className="font-medium text-red-700 text-sm">{t.frag}</span>
                                    </div>
                                  )}
                                </div>
                              </div>
                              <p className="text-sm text-gray-600 leading-relaxed mb-3">
                                {item.reasoning}
                              </p>
                              
                              <div className="bg-white rounded-lg p-3 border border-gray-100 mb-3 flex items-start gap-2 text-sm text-gray-700">
                                <Box size={16} className="text-blue-500 shrink-0 mt-0.5" />
                                <div>
                                  <span className="font-semibold block text-gray-900 mb-0.5">{t.pkg}</span>
                                  {item.packagingRecommendation}
                                </div>
                              </div>

                              <div className="flex items-center gap-1.5 text-xs font-medium">
                                <span className="text-gray-400">{t.conf}:</span>
                                <span className={`flex items-center gap-1 ${
                                  item.confidence === 'High' ? 'text-green-600' : 
                                  item.confidence === 'Medium' ? 'text-amber-600' : 'text-red-600'
                                }`}>
                                  {item.confidence === 'High' && <CheckCircle2 size={12} />}
                                  {item.confidence}
                                </span>
                              </div>
                            </motion.div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
