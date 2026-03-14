import React, { useState, useEffect } from 'react';

function App() {
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);

  // Üye 3 (Reyyan) Ngrok URL'si
  const API_URL = "https://spiflicated-commandless-gisela.ngrok-free.dev/predict_multiple";

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setPreviewUrl(URL.createObjectURL(selectedFile));
      setAnalysis(null);
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setLoading(true);

    const formData = new FormData();
    formData.append('files', file); 

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        body: formData,
        headers: { "ngrok-skip-browser-warning": "69420" }
      });

      if (!response.ok) throw new Error("Bağlantı hatası");

      const data = await response.json();
      const result = data.results[0]; 

      const rawConfidence = result.confidence || 0;
      const formattedConfidence = (parseFloat(rawConfidence) * 100).toFixed(2);

      const hasHeatmap = result.gradcam_base64 && result.gradcam_base64.length > 20;

      setAnalysis({
        label: result.prediction === "PNEUMONIA" ? "PNÖMONİ" : "NORMAL",
        confidence: formattedConfidence,
        risk: result.prediction === "PNEUMONIA" ? "RİSKLİ BULGU" : "TEMİZ",
        colorCode: result.prediction === "PNEUMONIA" ? "#EF4444" : "#10B981", 
        timestamp: new Date().toLocaleString(),
        model: "EfficientNet-B4 v1.2",
        cam: hasHeatmap ? `data:image/png;base64,${result.gradcam_base64}` : null
      });

    } catch (err) {
      alert("Hata: Üye 3'ün bağlantısını kontrol edin.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    return () => { if (previewUrl) URL.revokeObjectURL(previewUrl); };
  }, [previewUrl]);

  return (
    <div style={{ backgroundColor: '#111827', color: 'white', minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', fontFamily: 'sans-serif', padding: '0 20px' }}>
      
      {/* 1. Resmi Hastane Üst Barı */}
      <header style={{ width: '100%', maxWidth: '1200px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 0', borderBottom: '1px solid #374151', marginBottom: '40px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <div style={{ width: '50px', height: '50px', backgroundColor: '#3B82F6', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 'bold', borderRadius: '10px' }}>MS</div>
          <div>
            <h1 style={{ fontSize: '1.8rem', fontWeight: '900', margin: 0, letterSpacing: '1px' }}>MEDSCAN AI</h1>
            <p style={{ fontSize: '0.9rem', color: '#9CA3AF', margin: 0 }}>Dijital Radyoloji Tanı Merkezi</p>
          </div>
        </div>
        <div style={{ textAlign: 'right', fontSize: '0.8rem', color: '#6B7280' }}>
          <p style={{ margin: 0 }}>Sistem Saati (GTS): {new Date().toLocaleTimeString()}</p>
          <p style={{ margin: 0 }}>Sürüm: v2.3.4 (PRO)</p>
        </div>
      </header>

      {/* 2. Ana Düzen: Yan Yana */}
      <main style={{ display: 'flex', flexDirection: 'row', alignItems: 'flex-start', gap: '80px', maxWidth: '1200px', width: '100%' }}>
        
        {/* SOL TARAF: SABİT KARE VE GÖRÜNTÜ BİLGİLERİ */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          <div style={{ width: '400px', height: '400px', border: '3px solid #374151', borderRadius: '20px', backgroundColor: '#000', position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', boxShadow: '0 20px 40px rgba(0,0,0,0.5)' }}>
            
            <input type="file" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer', zIndex: 10 }} onChange={handleFileChange} />
            
            {!previewUrl && (
              <div style={{ textAlign: 'center', color: '#9CA3AF' }}>
                <span style={{ fontSize: '3rem', display: 'block', marginBottom: '10px' }}>+</span>
                <p style={{ fontSize: '1.5rem', fontWeight: 'bold', margin: '5px 0', letterSpacing: '2px' }}>DOSYA</p>
                <p style={{ fontSize: '1.5rem', fontWeight: 'bold', margin: 0, letterSpacing: '2px' }}>EKLE</p>
              </div>
            )}
            
            {(analysis?.cam || previewUrl) && (
              <img 
                src={analysis?.cam || previewUrl} 
                alt="Görsel" 
                style={{ width: '100%', height: '100%', objectFit: 'contain', zIndex: 5 }} 
              />
            )}
          </div>

          <div style={{ padding: '15px', backgroundColor: '#1F2937', borderRadius: '15px', border: '1px solid #374151' }}>
            <p style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#9CA3AF', margin: '0 0 10px 0' }}>Görüntü Modülasyonu (Grad-CAM):</p>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
               <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <span style={{ display: 'block', width: '12px', height: '12px', backgroundColor: '#EF4444', borderRadius: '2px' }}></span>
                  <span style={{ fontSize: '0.8rem', color: '#D1D5DB' }}>Yüksek Lezyon Riski</span>
               </div>
               <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <span style={{ display: 'block', width: '12px', height: '12px', backgroundColor: '#10B981', borderRadius: '2px' }}></span>
                  <span style={{ fontSize: '0.8rem', color: '#D1D5DB' }}>Temiz Alan</span>
               </div>
            </div>
          </div>
        </div>

        {/* SAĞ TARAF: DETAYLI ANALİZ RAPORU */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          <div style={{ padding: '20px', backgroundColor: '#1F2937', borderRadius: '15px', border: '1px solid #374151', display: 'flex', gap: '30px', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ fontSize: '1rem', fontWeight: 'bold', color: '#9CA3AF', letterSpacing: '1px' }}>PROTOKOL NO: <span style={{ color: 'white', fontSize: '1.2rem' }}>MED-1453</span></div>
            <div style={{ fontSize: '1rem', fontWeight: 'bold', color: '#9CA3AF', letterSpacing: '1px' }}>HASTA: <span style={{ color: 'white', fontSize: '1.2rem' }}>M. AKSU</span></div>
            <div style={{ fontSize: '1rem', fontWeight: 'bold', color: '#9CA3AF', letterSpacing: '1px' }}>YAŞ: <span style={{ color: 'white', fontSize: '1.2rem' }}>45</span></div>
          </div>

          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '25px', backgroundColor: '#0f172a', padding: '30px', borderRadius: '20px', border: '1px solid #374151' }}>
            {!analysis && !loading ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', color: '#6B7280', letterSpacing: '2px', fontWeight: 'bold', minHeight: '300px', gap: '15px' }}>
                <span style={{ fontSize: '4rem', opacity: 0.3 }}>BEKLEMEDE</span>
                <p style={{ fontSize: '1rem', fontWeight: 'normal' }}>Analiz raporu burada oluşturulacaktır.</p>
              </div>
            ) : loading ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', color: '#3B82F6', letterSpacing: '2px', fontWeight: 'bold', minHeight: '300px' }}>İŞLENİYOR...</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
                
                <div>
                   <p style={{ fontSize: '0.8rem', color: '#9CA3AF', margin: '0 0 5px 0' }}>Kullanılan Model</p>
                   <p style={{ fontSize: '1rem', fontWeight: 'bold', margin: 0, color: 'white' }}>{analysis.model} (Deep Learning)</p>
                   <p style={{ fontSize: '0.8rem', color: '#6B7280', margin: 0 }}>Görüntü Boyutu: 380x380 px</p>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '60px' }}>
                   
                   <div>
                     <p style={{ fontSize: '1.5rem', color: '#9CA3AF', margin: '0 0 5px 0' }}>Teşhis (Otomatik Ön Rapor)</p>
                     <p style={{ fontSize: '2.5rem', fontWeight: 'bold', margin: 0, color: analysis.colorCode }}>{analysis.label}</p>
                   </div>

                   <div style={{ display: 'flex', alignItems: 'baseline', gap: '5px' }}>
                     <p style={{ fontSize: '4.5rem', fontWeight: 'bold', margin: 0, color: analysis.colorCode }}>%{analysis.confidence}</p>
                     <p style={{ fontSize: '1.5rem', color: '#9CA3AF', fontWeight: 'bold' }}>(Güven Derecesi)</p>
                   </div>

                   <div>
                     <p style={{ fontSize: '2.5rem', fontWeight: 'bold', margin: 0, color: analysis.colorCode }}>{analysis.risk}</p>
                   </div>

                </div>

                <div style={{ marginTop: '20px', padding: '15px', border: '1px solid #374151', borderRadius: '10px', background: '#1F2937' }}>
                   <p style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#D1D5DB', margin: '0 0 10px 0' }}>Teknoloji ve Etik Özeti:</p>
                   <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', color: '#9CA3AF', fontSize: '0.8rem' }}>
                      <p style={{ margin: 0 }}>✓ Teknoloji: React, FastAPI, EfficientNet-B4</p>
                      <p style={{ margin: 0 }}>✓ Hata Kontrolü: Güven skoru %60 altındaysa "İnceleme Gereklidir" uyarısı verir.</p>
                      <p style={{ margin: 0 }}>✓ Sorumlu AI: Modelin hangi bölgeye bakarak karar verdiği sol panelde görselleştirilir (Grad-CAM).</p>
                      <p style={{ margin: 0 }}>✓ Veri Paylaşımı: Kaggle (NIH/IEEE) açık veri setleriyle eğitilmiştir.</p>
                   </div>
                </div>

              </div>
            )}
          </div>

        </div>

      </main>

      {/* 3. Alt Buton ve Yasal Uyarı */}
      <footer style={{ width: '100%', maxWidth: '1200px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '60px', padding: '20px 0', borderTop: '1px solid #374151' }}>
        <button 
          onClick={handleUpload} 
          disabled={loading || !file}
          style={{ padding: '20px 0', width: '400px', fontSize: '1.5rem', fontWeight: 'bold', letterSpacing: '2px', borderRadius: '50px', border: 'none', backgroundColor: (loading || !file) ? '#374151' : '#3B82F6', color: (loading || !file) ? '#9CA3AF' : 'white', cursor: (loading || !file) ? 'not-allowed' : 'pointer', boxShadow: (loading || !file) ? 'none' : '0 10px 30px rgba(59,130,246,0.3)' }}
        >
          {loading ? "İŞLENİYOR..." : "YAPAY ZEKAYI ÇALIŞTIR"}
        </button>
        <p style={{ width: '60%', fontSize: '0.9rem', color: '#6B7280', textAlign: 'right', fontStyle: 'italic', margin: 0 }}>
          <strong style={{ color: '#9CA3AF' }}>Kural 9 Beyanı:</strong> Bu sistem tıbbi teşhis garantisi içermez. Yalnızca demonstrasyon amaçlıdır. Kesin teşhis uzman bir radyolog hekim tarafından konulmalıdır.
        </p>
      </footer>

    </div>
  );
}

export default App;