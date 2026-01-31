
import React, { useState, useEffect, useRef, useCallback } from 'react';
import ProjectForm from './components/ProjectForm';
import AnalysisResults from './components/AnalysisResults';
import ProjectHistory from './components/ProjectHistory';
import VisualTools from './components/VisualTools';
import { analyzeCompliance } from './services/geminiService';
import { ComplianceAnalysis, ProjectMetadata, HistoryItem } from './types';

const STORAGE_KEY = 'kz_building_reg_history_v3';

const App: React.FC = () => {
  const [analysis, setAnalysis] = useState<ComplianceAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [activeHistoryId, setActiveHistoryId] = useState<string | null>(null);
  const [currentLocation, setCurrentLocation] = useState<string>('Almaty');

  // Layout width states
  const [sidebarWidth, setSidebarWidth] = useState(260);
  const [configWidth, setConfigWidth] = useState(420);

  const isResizingSidebar = useRef(false);
  const isResizingConfig = useRef(false);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load history", e);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  }, [history]);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (isResizingSidebar.current) {
      const newWidth = Math.max(180, Math.min(400, e.clientX));
      setSidebarWidth(newWidth);
    } else if (isResizingConfig.current) {
      const sidebarOffset = sidebarWidth;
      const newWidth = Math.max(320, Math.min(650, e.clientX - sidebarOffset));
      setConfigWidth(newWidth);
    }
  }, [sidebarWidth]);

  const stopResizing = useCallback(() => {
    isResizingSidebar.current = false;
    isResizingConfig.current = false;
    document.removeEventListener('mousemove', handleMouseMove);
    document.removeEventListener('mouseup', stopResizing);
    document.body.style.cursor = 'default';
  }, [handleMouseMove]);

  const startResizingSidebar = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    isResizingSidebar.current = true;
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', stopResizing);
    document.body.style.cursor = 'col-resize';
  }, [handleMouseMove, stopResizing]);

  const startResizingConfig = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    isResizingConfig.current = true;
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', stopResizing);
    document.body.style.cursor = 'col-resize';
  }, [handleMouseMove, stopResizing]);

  const handleAnalysis = async (metadata: ProjectMetadata) => {
    setLoading(true);
    setError(null);
    setCurrentLocation(metadata.location);
    try {
      const result = await analyzeCompliance(metadata);
      setAnalysis(result);
      
      const newItem: HistoryItem = {
        id: Math.random().toString(36).substr(2, 9),
        timestamp: Date.now(),
        metadata,
        analysis: result
      };
      setHistory(prev => [newItem, ...prev.slice(0, 24)]);
      setActiveHistoryId(newItem.id);
    } catch (err) {
      console.error(err);
      setError('深度合规分析失败。请检查 API Key 配置（可能需要启用 Thinking Mode 支持）或网络状态。');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectHistory = (item: HistoryItem) => {
    setAnalysis(item.analysis);
    setActiveHistoryId(item.id);
    setCurrentLocation(item.metadata.location);
  };

  const handleDeleteHistory = (id: string) => {
    setHistory(prev => prev.filter(item => item.id !== id));
    if (activeHistoryId === id) {
      setAnalysis(null);
      setActiveHistoryId(null);
    }
  };

  const createNew = () => {
    setAnalysis(null);
    setActiveHistoryId(null);
  };

  const openPreview = () => {
    // Add a small delay to ensure any UI states are settled before printing
    setTimeout(() => {
      window.print();
    }, 100);
  };

  return (
    <div className="h-screen bg-gray-50 flex flex-col overflow-hidden select-none print:overflow-visible print:h-auto">
      {/* Header */}
      <header className="h-16 bg-white border-b border-gray-200 flex-shrink-0 z-50 flex items-center px-8 justify-between shadow-sm print:hidden">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/20">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
          </div>
          <div>
            <h1 className="text-lg font-black text-gray-900 leading-none tracking-tight">哈萨克斯坦建筑法规全专业智配系统</h1>
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">RegTech Intelligence Platform v6.0</p>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <button onClick={createNew} className="flex items-center gap-2 px-5 py-2.5 text-xs font-black text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4"/></svg>
            启动新任务
          </button>
          <div className="h-6 w-px bg-gray-100 mx-1"></div>
          <div className="flex items-center gap-2 px-5 py-2.5 bg-gray-50 border border-gray-100 rounded-xl">
             <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
             <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">AI Thinking Mode 活跃</span>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 flex overflow-hidden print:block print:overflow-visible print:h-auto">
        
        {/* Column 1: History */}
        <aside 
          className="bg-white border-r border-gray-100 flex flex-col flex-shrink-0 overflow-hidden relative print:hidden"
          style={{ width: sidebarWidth }}
        >
          <div className="p-5 border-b border-gray-50 bg-gray-50/50 flex items-center justify-between">
            <h2 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">分析历史存证</h2>
            <span className="bg-white px-2 py-0.5 rounded-lg border border-gray-100 text-[9px] font-black text-gray-500">{history.length}</span>
          </div>
          <div className="flex-1 overflow-y-auto custom-scrollbar">
            <ProjectHistory 
              history={history} 
              onSelect={handleSelectHistory} 
              onDelete={handleDeleteHistory}
              activeId={activeHistoryId || undefined}
            />
          </div>
          <div onMouseDown={startResizingSidebar} className="absolute right-0 top-0 bottom-0 w-1 cursor-col-resize hover:bg-blue-400/30 transition-colors z-40" />
        </aside>

        {/* Column 2: Configuration */}
        <section 
          className="border-r border-gray-100 bg-white flex flex-col flex-shrink-0 overflow-hidden relative print:hidden"
          style={{ width: configWidth }}
        >
          <div className="p-5 border-b border-gray-50 bg-gray-50/50 flex items-center justify-between">
            <h2 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">项目参数化模型</h2>
            <div className="flex items-center gap-1">
               <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
               <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-10 custom-scrollbar bg-white">
            <div className="mb-10">
              <h3 className="text-3xl font-black text-gray-900 tracking-tighter leading-tight">定义项目画像</h3>
              <p className="text-sm text-gray-400 mt-2 font-medium leading-relaxed">精准匹配法规需要详尽的物理参数与选址信息</p>
            </div>
            
            <ProjectForm onSubmit={handleAnalysis} isLoading={loading} />

            {error && (
              <div className="mt-10 p-6 bg-rose-50 border border-rose-100 text-rose-700 rounded-3xl flex items-start gap-4 text-sm animate-in zoom-in-95 duration-300">
                <svg className="w-6 h-6 flex-shrink-0 mt-0.5 text-rose-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                <div className="font-bold leading-relaxed">{error}</div>
              </div>
            )}
          </div>
          <div onMouseDown={startResizingConfig} className="absolute right-0 top-0 bottom-0 w-1 cursor-col-resize hover:bg-blue-400/30 transition-colors z-40" />
        </section>

        {/* Column 3: Analysis Results */}
        <section className="flex-1 bg-gray-50 overflow-y-auto custom-scrollbar relative print:bg-white print:overflow-visible print:h-auto print:block">
          <div className="max-w-5xl mx-auto p-12 pb-40 print:p-0 print:max-w-none">
            {analysis ? (
              <div className="space-y-12">
                <div className="flex items-end justify-between mb-16 print:hidden">
                  <div>
                    <div className="flex items-center gap-3 mb-3">
                       <span className="px-3 py-1 bg-blue-600 text-white rounded-lg text-[10px] font-black uppercase tracking-widest">已完成分析</span>
                       <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Expertise Ready</span>
                    </div>
                    <h2 className="text-5xl font-black text-gray-900 tracking-tighter leading-none">全专业深度报告</h2>
                  </div>
                  <button 
                    type="button"
                    onClick={openPreview}
                    className="group relative flex items-center gap-4 px-10 py-5 bg-gray-950 rounded-2xl text-sm font-black text-white hover:bg-black transition-all shadow-2xl overflow-hidden active:scale-95"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-indigo-600 opacity-0 group-hover:opacity-10 transition-opacity"></div>
                    <svg className="w-5 h-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"/></svg>
                    预览并导出 PDF 报告
                  </button>
                </div>
                <AnalysisResults analysis={analysis} />
                <VisualTools location={currentLocation} />
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center py-32 text-center print:hidden">
                <div className="w-56 h-56 bg-white border border-gray-100 shadow-2xl rounded-[4rem] flex items-center justify-center mb-12 animate-in fade-in slide-in-from-bottom-10 duration-1000 relative">
                   <div className="absolute inset-4 border-2 border-dashed border-gray-50 rounded-[3.5rem] animate-[spin_20s_linear_infinite]"></div>
                  <svg className="w-20 h-20 text-blue-100" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                </div>
                <h3 className="text-4xl font-black text-gray-900 mb-6 tracking-tighter">就绪：全专业合规大脑</h3>
                <p className="text-gray-400 max-w-lg text-xl font-medium leading-relaxed">
                  系统集成了哈萨克斯坦全专业建筑法规数据库。配置项目属性后，AI 将启动深度思考模式输出报审级建议。
                </p>
                
                <div className="mt-20 w-full max-w-4xl opacity-50">
                  <VisualTools location={currentLocation} />
                </div>
              </div>
            )}
          </div>
        </section>
      </main>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 5px; height: 5px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e5e7eb; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #d1d5db; }
        
        @media print {
          html, body, #root, main, section { 
            height: auto !important; 
            overflow: visible !important; 
            position: static !important;
            display: block !important;
          }
          body { background: white !important; -webkit-print-color-adjust: exact; }
          .print\\:hidden { display: none !important; }
          .print\\:block { display: block !important; }
          .custom-scrollbar { overflow: visible !important; }
          
          /* Hide unrelated elements to ensure clean print */
          header, aside, button, .no-print { display: none !important; }
          
          @page { margin: 1cm; size: A4; }
        }
      `}</style>
    </div>
  );
};

export default App;
