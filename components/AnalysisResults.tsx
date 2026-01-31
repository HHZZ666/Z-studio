
import React, { useState, useMemo } from 'react';
import { ComplianceAnalysis, Discipline, RegulationClause } from '../types';

interface AnalysisResultsProps {
  analysis: ComplianceAnalysis;
}

const AnalysisResults: React.FC<AnalysisResultsProps> = ({ analysis }) => {
  const [selectedDiscipline, setSelectedDiscipline] = useState<Discipline | '全部'>('全部');

  const disciplines = useMemo(() => {
    const list = Array.from(new Set(analysis.matchedClauses.map(c => c.discipline)));
    return ['全部', ...list] as (Discipline | '全部')[];
  }, [analysis.matchedClauses]);

  const filteredClauses = useMemo(() => {
    if (selectedDiscipline === '全部') return analysis.matchedClauses;
    return analysis.matchedClauses.filter(c => c.discipline === selectedDiscipline);
  }, [analysis.matchedClauses, selectedDiscipline]);

  const getDisciplineIcon = (d: Discipline | '全部') => {
    const iconMap: Record<string, string> = {
      '建筑': '🏢', 
      '结构': '🏗️', 
      '给排水': '🚰', 
      '暖通': '❄️', 
      '电气': '⚡', 
      '机电': '⚙️',
      '智能化': '💻', 
      '消防': '🔥', 
      '人防/抗震': '📉', 
      '景观': '🌳', 
      '室内装饰': '🛋️', 
      '节能专项': '☀️', 
      '幕墙': '🪟', 
      '燃气': '🔥', 
      '绿色建筑': '🌿', 
      '通用': '📄', 
      '全部': '🌈'
    };
    return iconMap[d] || '📄';
  };

  const clausesByDiscipline = useMemo(() => {
    const map: Record<string, RegulationClause[]> = {};
    analysis.matchedClauses.forEach(clause => {
      if (!map[clause.discipline]) map[clause.discipline] = [];
      map[clause.discipline].push(clause);
    });
    return map;
  }, [analysis.matchedClauses]);

  const renderClause = (clause: RegulationClause) => (
    <div key={clause.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden group hover:border-blue-300 transition-all hover:shadow-md mb-8 break-inside-avoid page-break-inside-avoid print:shadow-none print:border-gray-200 print:mb-8">
      <div className="flex flex-col lg:flex-row print:flex-row">
        {/* 左侧：法规原文 */}
        <div className="lg:w-1/2 print:w-1/2 p-6 bg-gray-50/40 border-r border-gray-100 print:bg-white print:border-r print:border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <span className="bg-blue-600 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-sm print:bg-black print:shadow-none print:text-white">{clause.discipline}</span>
              <span className="text-xs font-bold text-gray-500">{clause.source}</span>
            </div>
            <span className={`px-2 py-1 rounded text-[10px] font-bold ${
              clause.level === '强制性' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'
            } print:bg-white print:border print:border-gray-400 print:text-black`}>
              {clause.level}
            </span>
          </div>
          <h4 className="font-bold text-gray-800 text-lg mb-3 leading-snug print:text-base">{clause.title}</h4>
          <div className="bg-white p-4 rounded-xl border border-gray-200 italic text-gray-600 text-sm leading-relaxed shadow-inner print:shadow-none print:border-none print:p-0 print:italic print:text-gray-800 print:mb-4">
            {clause.originalText}
          </div>
          
          {clause.drawingStandards && clause.drawingStandards.length > 0 && (
            <div className="mt-6 print:mt-2">
              <h5 className="text-[10px] font-bold text-indigo-500 uppercase tracking-widest mb-2 flex items-center gap-1 print:text-black">
                <svg className="w-3 h-3 print:hidden" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
                图纸审批标准要求
              </h5>
              <ul className="space-y-1.5">
                {clause.drawingStandards.map((std, si) => (
                  <li key={si} className="text-[12px] text-gray-500 flex items-start gap-1.5 print:text-gray-700">
                    <span className="text-indigo-400 mt-1 print:text-black">▪</span>
                    {std}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* 右侧：AI 深度解读 */}
        <div className="lg:w-1/2 print:w-1/2 p-6 bg-white">
          <div className="flex items-center gap-2 mb-6 text-blue-600 print:text-black print:mb-3">
            <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center print:hidden">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
            </div>
            <span className="text-sm font-black uppercase tracking-widest">AI 专家实务解读</span>
          </div>
          
          <div className="space-y-6 print:space-y-4">
            <div>
              <h5 className="text-xs font-bold text-gray-400 uppercase mb-2 print:mb-1 print:text-black">专业适用性分析</h5>
              <p className="text-sm text-gray-700 leading-relaxed print:text-gray-900">{clause.aiInterpretation.applicability}</p>
            </div>
            <div>
              <h5 className="text-xs font-bold text-gray-400 uppercase mb-2 print:mb-1 print:text-black">对设计成果的影响</h5>
              <p className="text-sm text-gray-900 font-semibold leading-relaxed print:font-normal print:text-gray-900">{clause.aiInterpretation.impact}</p>
            </div>
            <div className="bg-blue-50/50 p-5 rounded-2xl border border-blue-100 print:bg-transparent print:border-none print:p-0">
              <h5 className="text-xs font-bold text-blue-600 uppercase mb-2 flex items-center gap-1.5 print:text-black print:font-bold">
                <svg className="w-3.5 h-3.5 print:hidden" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"/></svg>
                设计落地建议
              </h5>
              <p className="text-sm text-blue-800 font-medium leading-relaxed print:text-gray-900 print:font-normal">{clause.aiInterpretation.tips}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* 头部：行政概览 */}
      <section className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden print:border-none print:shadow-none print:mb-8">
        <div className="bg-gradient-to-r from-blue-700 to-indigo-800 px-10 py-8 flex items-center justify-between print:from-white print:to-white print:border-b-4 print:border-black print:px-0">
          <div>
            <h2 className="text-3xl font-black text-white mb-2 print:text-black print:text-2xl">合规顾问全专业分析报告</h2>
            <p className="text-blue-100 text-xs font-bold uppercase tracking-[0.3em] print:text-gray-500">KAZAKHSTAN REGULATORY COMPLIANCE MASTER REPORT</p>
          </div>
          <div className="text-right print:hidden">
            <span className="text-white/60 text-[10px] font-black uppercase block tracking-widest">报告生成日期</span>
            <span className="text-white font-mono text-xl font-bold">{new Date().toLocaleDateString()}</span>
          </div>
        </div>
        
        <div className="p-10 border-b border-gray-50 print:px-0 print:py-6">
          <div className="flex gap-4 mb-4 items-center">
             <div className="w-1.5 h-6 bg-blue-600 rounded-full print:bg-black"></div>
             <h3 className="font-black text-gray-900 uppercase tracking-widest text-sm">合规分析综述 (Executive Summary)</h3>
          </div>
          <p className="text-gray-700 leading-relaxed text-xl font-light italic bg-gray-50/50 p-8 rounded-3xl border border-gray-100 print:bg-white print:border-none print:p-0 print:text-base print:not-italic">
            {analysis.summary}
          </p>
        </div>
        
        {/* 行政手续板块 */}
        <div className="px-10 py-10 bg-gray-50/30 print:bg-white print:px-0 print:py-6">
          <div className="flex gap-4 mb-8 items-center">
             <div className="w-1.5 h-6 bg-indigo-600 rounded-full print:bg-black"></div>
             <h3 className="font-black text-gray-900 uppercase tracking-widest text-sm">核心行政审批与专家评审(Expertise)要求</h3>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 print:grid-cols-1 print:gap-10">
            {analysis.administrativeProcedures?.map((proc, idx) => (
              <div key={idx} className="bg-white rounded-[2.5rem] p-8 border border-gray-100 shadow-sm hover:border-indigo-300 transition-all group print:rounded-none print:border-none print:shadow-none print:p-0 print:break-inside-avoid">
                <div className="flex items-center justify-between mb-6 print:mb-3">
                  <h3 className="text-2xl font-black text-indigo-950 group-hover:text-indigo-600 transition-colors print:text-black print:text-xl">{proc.stage}</h3>
                  <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600 print:hidden">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
                  </div>
                </div>
                <div className="space-y-6 print:space-y-3">
                  <div className="bg-indigo-50/30 p-4 rounded-2xl border border-indigo-100 print:bg-white print:border-none print:p-0">
                    <h4 className="text-[10px] font-black text-indigo-400 uppercase mb-2 tracking-widest print:text-black">审批法律依据</h4>
                    <p className="text-sm text-indigo-900 font-medium leading-relaxed print:text-gray-900">{proc.basis}</p>
                  </div>
                  <div>
                    <h4 className="text-[10px] font-black text-gray-400 uppercase mb-3 tracking-widest print:text-black">提报项目文件深度清单</h4>
                    <div className="grid grid-cols-1 gap-2.5">
                      {proc.documents.map((doc, dIdx) => (
                        <div key={dIdx} className="text-xs text-gray-700 flex items-center gap-3 bg-gray-50/80 px-4 py-3 rounded-xl border border-gray-100/50 hover:bg-white hover:shadow-sm transition-all print:bg-white print:border-none print:px-0">
                          <span className="w-2 h-2 rounded-full bg-indigo-500 print:bg-black"></span>
                          {doc}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 专业过滤导航 */}
      <div className="bg-white/80 backdrop-blur-md p-3 rounded-2xl border border-gray-200 shadow-xl flex flex-wrap gap-2 sticky top-4 z-20 print:hidden">
        {disciplines.map(d => (
          <button
            key={d}
            onClick={() => setSelectedDiscipline(d)}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 border ${
              selectedDiscipline === d 
                ? 'bg-blue-600 text-white border-blue-600 shadow-lg scale-105' 
                : 'bg-white text-gray-500 border-gray-100 hover:bg-gray-50 hover:border-gray-300'
            }`}
          >
            <span className="text-base">{getDisciplineIcon(d)}</span>
            {d}
          </button>
        ))}
      </div>

      {/* 内容区域 */}
      <div className="space-y-8 print:hidden">
        <div className="flex items-center justify-between px-4">
          <h2 className="text-3xl font-black text-gray-900 flex items-center gap-3">
            <span className="text-blue-600">{selectedDiscipline === '全部' ? '全专业设计' : selectedDiscipline}</span> 
            细则匹配
          </h2>
          <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-full border border-gray-200 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-blue-500"></span>
            <span className="text-xs font-black text-gray-500 uppercase">共 {filteredClauses.length} 条</span>
          </div>
        </div>
        {filteredClauses.length > 0 ? (
          filteredClauses.map(renderClause)
        ) : (
          <div className="p-32 text-center bg-white rounded-[3rem] border-2 border-dashed border-gray-200">
            <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-8">
               <svg className="w-12 h-12 text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
            </div>
            <p className="text-gray-400 font-black text-xl">该专业分类下暂未匹配到相关条文</p>
            <p className="text-gray-300 text-sm mt-2">请尝试更改筛选专业或在左侧重新配置项目规模。</p>
          </div>
        )}
      </div>

      {/* 打印专用全专业视图 */}
      <div className="hidden print:block space-y-16">
        {Object.entries(clausesByDiscipline).map(([disc, clauses]) => (
          <div key={disc} className="break-before-page pt-10 border-t-2 border-black">
            <div className="flex items-center gap-6 mb-10">
               <span className="text-6xl">{getDisciplineIcon(disc as Discipline)}</span>
               <div>
                  <h3 className="text-4xl font-black text-black uppercase tracking-tighter">{disc}专业 设计匹配清单</h3>
                  <p className="text-gray-500 font-bold uppercase tracking-[0.2em] text-xs">TECHNICAL COMPLIANCE AUDIT - {disc} DIVISION</p>
               </div>
            </div>
            {clauses.map(renderClause)}
          </div>
        ))}
      </div>

      {/* 底部摘要面板 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 print:grid-cols-1 print:gap-12 print:break-inside-avoid print:mt-12">
        <div className="bg-white rounded-[3rem] p-10 border border-gray-100 shadow-2xl print:shadow-none print:border-2 print:border-black print:rounded-none">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 rounded-3xl bg-emerald-100 flex items-center justify-center text-emerald-600 print:hidden">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            </div>
            <h3 className="text-2xl font-black text-gray-900 print:text-xl">核心设计控制指标</h3>
          </div>
          <ul className="space-y-5">
            {analysis.keyControlPoints.map((point, i) => (
              <li key={i} className="flex gap-4 text-gray-700 text-lg font-medium leading-relaxed print:text-base print:font-normal">
                <span className="text-emerald-500 font-black">✔</span>
                {point}
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white rounded-[3rem] p-10 border border-gray-100 shadow-2xl print:shadow-none print:border-2 print:border-black print:rounded-none">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 rounded-3xl bg-rose-100 flex items-center justify-center text-rose-600 print:hidden">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
            </div>
            <h3 className="text-2xl font-black text-gray-900 print:text-xl">高频违规红线预警</h3>
          </div>
          <ul className="space-y-5">
            {analysis.riskWarnings.map((risk, i) => (
              <li key={i} className="flex gap-4 text-rose-900 text-lg font-bold leading-relaxed print:text-base print:font-normal print:text-black">
                <span className="text-rose-500">✘</span>
                {risk}
              </li>
            ))}
          </ul>
        </div>
      </div>
      
      <style>{`
        @media print {
          .break-inside-avoid { page-break-inside: avoid; break-inside: avoid; }
          .break-before-page { page-break-before: always; break-before: page; }
          body { color: black !important; }
          @page { margin: 1.5cm; }
        }
      `}</style>
    </div>
  );
};

export default AnalysisResults;
