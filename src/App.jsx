import React, { useState } from 'react';

function App() {
  const [file, setFile] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleUpload = () => {
    if (!file) {
      setError("Lütfen önce bir dosya seçin!");
      return;
    }
    
    // Format Kontrolü (Belge Kriteri 3.4)
    if (!['image/jpeg', 'image/png'].includes(file.type)) {
      setError("Hata: Sadece JPEG ve PNG formatları desteklenmektedir.");
      return;
    }

    setLoading(true);
    setError("");
    
    // DEMO MODU SİMÜLASYONU (Dosya ismine göre sonuç değişir)
    setTimeout(() => {
      setLoading(false);
      const fileName = file.name.toLowerCase();

      if (fileName.includes("hasta")) {
        // Senaryo 1: Pnömoni (Hasta)
        setAnalysis({
          label: "Pnömoni (Zatürre) Belirtileri",
          confidence: 89.2,
          gradCam: "https://via.placeholder.com/400x400/FF0000/FFFFFF?text=HASTA_GÖRÜNTÜ_ISI_HARİTASI"
        });
      } else if (fileName.includes("normal")) {
        // Senaryo 2: Sağlıklı (Normal)
        setAnalysis({
          label: "Normal / Sağlıklı",
          confidence: 94.5,
          gradCam: "https://via.placeholder.com/400x400/00FF00/FFFFFF?text=NORMAL_GÖRÜNTÜ_TEMİZ"
        });
      } else {
        // Senaryo 3: Düşük Güven (Hata Yönetimi Testi - Kriter 3.4)
        setAnalysis({
          label: "Belirsiz Analiz",
          confidence: 42.1, 
          gradCam: "https://via.placeholder.com/400x400/FFA500/FFFFFF?text=BELİRSİZ_VAKA_UYARISI"
        });
      }
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white font-sans p-8">
      <div className="max-w-4xl mx-auto">
        <header className="text-center mb-12">
          <h1 className="text-5xl font-black text-blue-500 mb-2 tracking-tighter">MedScan AI</h1>
          <p className="text-slate-400 italic">Yalnızca Demonstrasyon Amaçlıdır</p>
        </header>

        <section className="bg-slate-800 rounded-3xl p-8 shadow-2xl border border-slate-700 mb-8 text-center">
          <h2 className="text-xl font-bold mb-4 italic uppercase tracking-widest text-blue-200">Görüntü Analiz Laboratuvarı</h2>
          <div className="flex flex-col items-center">
            <input 
              type="file" 
              className="mb-6 block w-full text-sm text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:bg-blue-600 file:text-white hover:file:bg-blue-700 cursor-pointer"
              onChange={(e) => {setFile(e.target.files[0]); setError("");}}
            />
            <button 
              onClick={handleUpload}
              disabled={loading}
              className="bg-blue-600 w-full py-4 rounded-xl font-black uppercase tracking-widest hover:bg-blue-500 transition-all active:scale-95 disabled:bg-gray-700"
            >
              {loading ? "Analiz Ediliyor..." : "Analizi Başlat"}
            </button>
          </div>
          {error && <p className="mt-4 text-red-500 font-bold bg-red-900/20 p-2 rounded-lg border border-red-500/50">⚠️ {error}</p>}
        </section>

        {analysis && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-in fade-in zoom-in duration-500">
            <div className="bg-slate-800 p-6 rounded-3xl border border-slate-700 shadow-xl">
              <p className="text-slate-400 uppercase text-xs font-bold mb-2 tracking-widest">Tahmin Sonucu</p>
              <h3 className="text-3xl font-black mb-4 text-blue-100">{analysis.label}</h3>
              <div className="flex items-center justify-between border-t border-slate-700 pt-4">
                <span className="text-slate-400">Güven Skoru:</span>
                <span className={`text-2xl font-black ${analysis.confidence < 60 ? 'text-orange-500' : 'text-green-500'}`}>
                  %{analysis.confidence}
                </span>
              </div>
              {analysis.confidence < 60 && (
                <div className="mt-6 p-4 bg-orange-900/30 border border-orange-500 text-orange-400 rounded-xl text-sm leading-relaxed">
                  ⚠️ <strong>Düşük Güven Uyarısı (Kriter 3.4):</strong> Model tahmini eşik değerin altındadır. Uzman incelemesi şiddetle önerilir.
                </div>
              )}
            </div>

            <div className="bg-slate-800 p-6 rounded-3xl border border-slate-700 shadow-xl">
              <p className="text-slate-400 uppercase text-xs font-bold mb-4 tracking-widest text-center">Grad-CAM Açıklanabilirlik Haritası</p>
              <img src={analysis.gradCam} alt="Grad-CAM" className="w-full rounded-xl shadow-lg border border-slate-600 grayscale-0 hover:grayscale transition-all duration-300" />
              <p className="text-[10px] text-slate-500 mt-4 text-center italic">Modelin odaklandığı patolojik bölgeler ısı haritası ile işaretlenmiştir.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;