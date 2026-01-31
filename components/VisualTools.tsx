
import React, { useState, useRef } from 'react';
import { analyzeDesignImage, generateConceptImage, editConceptImage, getNearbyLocationInsights } from '../services/geminiService';
import { ImageSize } from '../types';

const VisualTools: React.FC<{ location: string }> = ({ location }) => {
  const [activeTab, setActiveTab] = useState<'analyze' | 'generate' | 'edit' | 'maps'>('analyze');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [mapSources, setMapSources] = useState<any[]>([]);
  const [prompt, setPrompt] = useState('');
  const [size, setSize] = useState<ImageSize>('1K');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: 'analyze' | 'edit') => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setResult(null);

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64 = (reader.result as string).split(',')[1];
      try {
        if (type === 'analyze') {
          const res = await analyzeDesignImage(base64, file.type, prompt || "分析此建筑图纸或现场照片的合规性及设计要点。");
          setResult(res);
        } else {
          const res = await editConceptImage(base64, file.type, prompt || "优化此设计方案。");
          setResult(res);
        }
      } catch (err) {
        setResult("处理失败，请重试。");
      } finally {
        setLoading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleGenerate = async () => {
    if (!prompt) return;

    const aistudio = (window as any).aistudio;
    if (aistudio && !(await aistudio.hasSelectedApiKey())) {
      await aistudio.openSelectKey();
    }

    setLoading(true);
    setResult(null);
    try {
      const res = await generateConceptImage(prompt, size);
      setResult(res);
    } catch (err) {
      setResult("生成图像失败，请重试。");
    } finally {
      setLoading(false);
    }
  };

  const handleMapsSearch = async () => {
    setLoading(true);
    setResult(null);
    setMapSources([]);
    try {
      const { text, sources } = await getNearbyLocationInsights(location);
      setResult(text);
      setMapSources(sources);
    } catch (err) {
      setResult("获取位置信息失败。");
    } finally {
      setLoading(false);
    }
  };

  const renderContent = () => {
    if (loading) {
      return (
        <div className="flex flex-col items-center justify-center p-12 animate-pulse">
          <div className="relative w-12 h-12 mb-4">
            <div className="absolute inset-0 border-4 border-blue-100 rounded-full"></div>
            <div className="absolute inset-0 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
          <p className="text-blue-600 font-bold text-xs tracking-widest uppercase">处理中...</p>
        </div>
      );
    }

    if (result) {
      return (
        <div className="space-y-4 animate-in fade-in zoom-in-95 duration-500">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <h4 className="text-xs font-black text-gray-800 uppercase tracking-widest flex items-center gap-2">
               <span className="w-1 h-3 bg-blue-600 rounded-full"></span>
               AI 输出
            </h4>
            <button 
              onClick={() => setResult(null)} 
              className="px-2 py-1 bg-gray-50 text-gray-400 rounded-md text-[10px] font-bold hover:bg-gray-100 transition-colors"
            >
              清空
            </button>
          </div>
          
          <div className="max-h-[400px] overflow-y-auto custom-scrollbar pr-2">
            {result.startsWith('data:image') ? (
              <div className="group relative rounded-2xl overflow-hidden border border-gray-200 shadow-lg bg-gray-50">
                <img src={result} alt="AI Generated" className="w-full h-auto object-contain max-h-[400px]" />
                <div className="absolute bottom-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <a href={result} download="ai-design.png" className="bg-white/90 backdrop-blur px-3 py-1.5 rounded-lg text-[10px] font-black shadow-sm hover:bg-white text-gray-800">下载</a>
                </div>
              </div>
            ) : (
              <div className="bg-gray-50/50 p-6 rounded-2xl border border-gray-100 text-xs text-gray-700 leading-relaxed whitespace-pre-wrap">
                {result}
                {mapSources.length > 0 && (
                  <div className="mt-6 pt-6 border-t border-gray-200">
                    <h5 className="text-[10px] font-black text-gray-400 uppercase mb-3 tracking-widest">地政参考信源 (Live Maps)</h5>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {mapSources.map((s, i) => s.maps?.uri && (
                        <a 
                          key={i} 
                          href={s.maps.uri} 
                          target="_blank" 
                          rel="noreferrer" 
                          className="flex items-center justify-between bg-white p-2.5 rounded-lg border border-gray-100 hover:border-blue-300 hover:shadow-sm transition-all group"
                        >
                          <span className="text-[10px] font-bold text-gray-600 truncate mr-2">{s.maps.title || "地点详情"}</span>
                          <svg className="w-3 h-3 text-blue-400 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-6 animate-in fade-in duration-500">
        <div className="bg-gray-50/80 rounded-2xl p-6 border border-gray-100 shadow-inner">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={
              activeTab === 'analyze' ? "输入分析重点 (可选)..." :
              activeTab === 'generate' ? "描述建筑概念..." :
              activeTab === 'edit' ? "输入修改指令..." :
              "输入地点详情..."
            }
            className="w-full h-20 bg-transparent outline-none text-sm placeholder:text-gray-300 resize-none text-gray-700"
          />
        </div>

        {activeTab === 'generate' && (
          <div className="flex items-center gap-4 px-2">
            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Res:</span>
            <div className="flex gap-1">
              {(['1K', '2K', '4K'] as ImageSize[]).map((s) => (
                <button
                  key={s}
                  onClick={() => setSize(s)}
                  className={`px-3 py-1 rounded-md text-[10px] font-bold transition-all border ${
                    size === s ? 'bg-white text-blue-600 border-blue-100 shadow-sm' : 'border-transparent text-gray-400 hover:bg-gray-50'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex gap-3">
          {(activeTab === 'analyze' || activeTab === 'edit') && (
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex-1 py-4 bg-gray-900 text-white rounded-xl font-bold text-sm hover:bg-black transition-all shadow-lg flex items-center justify-center gap-2"
            >
              <svg className="w-4 h-4 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"/></svg>
              上传并{activeTab === 'analyze' ? '分析' : '处理'}
            </button>
          )}
          {activeTab === 'generate' && (
            <button
              onClick={handleGenerate}
              className="flex-1 py-4 bg-blue-600 text-white rounded-xl font-bold text-sm hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 flex items-center justify-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
              生成图像
            </button>
          )}
          {activeTab === 'maps' && (
            <button
              onClick={handleMapsSearch}
              className="flex-1 py-4 bg-emerald-600 text-white rounded-xl font-bold text-sm hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-100 flex items-center justify-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/></svg>
              查询地政
            </button>
          )}
        </div>
        <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={(e) => handleFileUpload(e, activeTab === 'analyze' ? 'analyze' : 'edit')} />
      </div>
    );
  };

  return (
    <div className="mt-8 bg-white rounded-3xl border border-gray-100 shadow-xl overflow-hidden print:hidden">
      <div className="bg-gray-950 px-6 py-4 flex items-center justify-between border-b border-gray-800">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
          </div>
          <div>
            <h3 className="text-white font-black text-xs tracking-widest uppercase">
              AI 视觉助手
            </h3>
          </div>
        </div>
        
        <div className="flex bg-white/5 rounded-xl p-1 border border-white/5">
          {(['analyze', 'generate', 'edit', 'maps'] as const).map((t) => (
            <button
              key={t}
              onClick={() => { setActiveTab(t); setResult(null); }}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all ${
                activeTab === t ? 'bg-white text-gray-900 shadow-md' : 'text-gray-500 hover:text-white hover:bg-white/5'
              }`}
            >
              {t === 'analyze' ? '图纸' : t === 'generate' ? '生成' : t === 'edit' ? '编辑' : '地政'}
            </button>
          ))}
        </div>
      </div>
      
      <div className="p-6 bg-gradient-to-b from-white to-gray-50/30">
        {renderContent()}
      </div>
    </div>
  );
};

export default VisualTools;
