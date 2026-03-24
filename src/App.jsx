import React, { useState, useEffect } from 'react';

function App() {
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);

  // Üye 3 (Reyyan) tarafından sağlanan güncel Ngrok adresi [cite: 72, 79]
  const API_URL = "https://spiflicated-commandless-gisela.ngrok-free.dev/predict_multiple";

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      // YENİ DOSYA SEÇİLDİĞİNDE HER ŞEYİ SIFIRLA
      setAnalysis(null); 
      setFile(selectedFile);
      
      if (previewUrl) URL.revokeObjectURL(previewUrl); 
      setPreviewUrl(URL.createObjectURL(selectedFile));
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    
    // ANALİZ BAŞLAMADAN ÖNCE ESKİ VERİLERİ ZORLA SIFIRLA
    setAnalysis(null);
    setLoading(true);

    const formData = new FormData();
    formData.append('files', file); // Üye 3'ün beklediği değişken ismi [cite: 77]

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        body: formData,
        headers: { "ngrok-skip-browser-warning": "69420" } 
      });

      if (!response.ok) throw new Error("Bağlantı hatası");

      const data = await response.json();
      console.log("Sunucudan Gelen Yeni Veri:", data);

      // Backend'den gelen en güncel sonucu al [cite: 15, 30]
      const result = data.results[0]; 

      const rawConfidence = result.confidence || 0;
      const formattedConfidence = (parseFloat(rawConfidence) * 100).toFixed(1);
      const hasHeatmap = result.gradcam_base64 && result.gradcam_base64.length > 20;

      // ÜYE 3 SIRALAMASI: 0: Normal, 1: Pneumonia, 2: Covid [cite: 14, 43]
      let finalLabel = "";
      let finalRisk = "";
      let finalColor = "";

      if (result.prediction === "NORMAL") {
        finalLabel = "NORMAL BULGU";
        finalRisk = "TEMİZ";
        finalColor = "#10B981";
      } else if (result.prediction === "PNEUMONIA") {
        finalLabel = "PNÖMONİ TESPİT EDİLDİ";
        finalRisk = "YÜKSEK RİSK";
        finalColor = "#EF4444";
      } else if (result.prediction === "COVID") {
        finalLabel = "COVID-19 TESPİT EDİLDİ";
        finalRisk = "KRİTİK RİSK";
        finalColor = "#F59E0B";
      }

      setAnalysis({
        label: finalLabel,
        confidence: formattedConfidence,
        risk: finalRisk,
        colorCode: finalColor,
        timestamp: new Date().toLocaleTimeString(),
        model: "EfficientNet-B4 v1.2", // [cite: 36, 39]
        cam: hasHeatmap ? `data:image/png;base64,${result.gradcam_base64}` : null // [cite: 54, 55]
      });

    } catch (err) {
      alert("Bağlantı Hatası: Üye 3'ün (Reyyan) sistemini kontrol edin.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    return () => { if (previewUrl) URL.revokeObjectURL(previewUrl); };
  }, [previewUrl]);

  return (
    <div style={{ backgroundColor: '#111827', color: 'white', minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', fontFamily: 'sans-serif', padding: '30px 20px', boxSizing: 'border-box' }}>
      
      {/* ÜST BAŞLIK */}
      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: 'bold', letterSpacing: '2px', margin: '0 0 5px 0' }}>MEDSCAN AI</h1>
        <p style={{ fontSize: '0.8rem', color: '#6B7280', letterSpacing: '1px', margin: 0 }}>DİJİTAL RADYOLOJİ TANI MERKEZİ [cite: 2, 3]</p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: '60px', width: '100%', maxWidth: '1150px', flex: 1 }}>
        
        {/* SOL: GÖRSEL PANELİ */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', justifyContent: 'center' }}>
          <div style={{ width: '224px', height: '224px', border: '3px solid #374151', borderRadius: '15px', backgroundColor: '#000', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', boxShadow: '0 20px 40px rgba(0,0,0,0.5)', flexShrink: 0 }}>
            <input type="file" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer', zIndex: 10 }} onChange={handleFileChange} />
            {!previewUrl && !analysis?.cam && (
              <div style={{ textAlign: 'center', color: '#9CA3AF' }}>
                <span style={{ fontSize: '3rem', display: 'block', marginBottom: '10px' }}>📥</span>
                <p style={{ fontSize: '1.2rem', fontWeight: 'bold', margin: '5px 0', letterSpacing: '2px' }}>DOSYA EKLE</p>
              </div>
            )}
            {(analysis?.cam || previewUrl) && (
              <img src={analysis?.cam || previewUrl} alt="X-Ray" style={{ width: '100%', height: '100%', objectFit: 'contain', zIndex: 5 }} />
            )}
          </div>
          
          <div style={{ padding: '12px', backgroundColor: '#1F2937', borderRadius: '12px', border: '1px solid #374151', width: '224px' }}>
             <p style={{ fontSize: '0.7rem', fontWeight: 'bold', color: '#9CA3AF', marginBottom: '8px' }}>Görüntü Modülasyonu:</p>
             <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                   <span style={{ width: '10px', height: '10px', backgroundColor: '#EF4444', borderRadius: '2px' }}></span>
                   <span style={{ fontSize: '0.7rem' }}>Risk</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                   <span style={{ width: '10px', height: '10px', backgroundColor: '#10B981', borderRadius: '2px' }}></span>
                   <span style={{ fontSize: '0.7rem' }}>Temiz</span>
                </div>
             </div>
          </div>
        </div>

        {/* SAĞ: RAPOR PANELİ */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '550px' }}>
          
          <div style={{ flex: 1, padding: '35px', backgroundColor: '#0f172a', borderRadius: '20px', border: '1px solid #374151', minHeight: '380px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            {!analysis && !loading ? (
              <div style={{ textAlign: 'center', color: '#6B7280', fontWeight: 'bold', fontSize: '1.2rem', letterSpacing: '2px' }}>ANALİZ BEKLENİYOR...</div>
            ) : loading ? (
              <div style={{ textAlign: 'center', color: '#3B82F6', fontWeight: 'bold', fontSize: '1.2rem', letterSpacing: '2px' }}>İŞLENİYOR...</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}> 
                <div>
                  <p style={{ fontSize: '1.1rem', color: '#9CA3AF', margin: 0 }}>Teşhis Sonucu [cite: 30]</p>
                  <p style={{ fontSize: '2.5rem', fontWeight: 'bold', margin: 0, color: analysis.colorCode, lineHeight: '1.2' }}>{analysis.label}</p>
                </div>
                <div>
                  <p style={{ fontSize: '4.5rem', fontWeight: 'bold', margin: 0, color: analysis.colorCode, lineHeight: '1' }}>%{analysis.confidence}</p>
                  <p style={{ fontSize: '1rem', color: '#6B7280', margin: '5px 0 0 0' }}>(Güven Derecesi) [cite: 30, 59]</p>
                </div>
                <div>
                  <p style={{ fontSize: '2.5rem', fontWeight: 'bold', margin: 0, color: analysis.colorCode }}>{analysis.risk}</p>
                </div>
                
                <div style={{ marginTop: '10px', padding: '15px', border: '1px solid #374151', borderRadius: '12px', background: '#1F2937' }}>
                   <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', color: '#9CA3AF', fontSize: '0.8rem' }}>
                      <p style={{ margin: 0 }}>✓ Model: EfficientNet-B4 | {analysis.timestamp}</p>
                      {parseFloat(analysis.confidence) < 60 && <p style={{ margin: 0, color: '#F59E0B', fontWeight: 'bold' }}>⚠️ [cite: 59] Düşük Güven: Manuel klinik inceleme önerilir.</p>}
                   </div>
                </div>
              </div>
            )}
          </div>

          <div style={{ textAlign: 'right', fontSize: '0.7rem', color: '#6B7280', lineHeight: '1.4' }}>
            <p style={{ margin: '0 0 4px 0', color: '#9CA3AF', fontWeight: 'bold' }}>Kural 9: Tıbbi teşhis garantisi içermez. [cite: 53, 93]</p>
            <p style={{ margin: 0 }}>
              For research and demonstration purposes only. Not for clinical use. [cite: 93]<br />
              Yalnızca araştırma ve tanıtım amaçlıdır. Klinik kullanım için uygun değildir. [cite: 93]
            </p>
          </div>

        </div>

      </div>

      {/* ALT: ANALİZ BUTONU */}
      <div style={{ width: '100%', display: 'flex', justifyContent: 'center', paddingBottom: '40px', marginTop: '30px' }}>
        <button 
          onClick={handleUpload} 
          disabled={loading || !file}
          style={{ padding: '18px 60px', fontSize: '1.3rem', fontWeight: 'bold', letterSpacing: '2px', borderRadius: '50px', border: 'none', backgroundColor: (loading || !file) ? '#374151' : '#3B82F6', color: 'white', cursor: (loading || !file) ? 'not-allowed' : 'pointer', boxShadow: '0 10px 30px rgba(59,130,246,0.2)' }}
        >
          {loading ? "İŞLENİYOR..." : "YAPAY ZEKAYI ÇALIŞTIR"}
        </button>
      </div>

    </div>
  );
}

export default App;