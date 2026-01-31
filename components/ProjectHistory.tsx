
import React from 'react';
import { HistoryItem } from '../types';

interface ProjectHistoryProps {
  history: HistoryItem[];
  onSelect: (item: HistoryItem) => void;
  onDelete: (id: string) => void;
  activeId?: string;
}

const ProjectHistory: React.FC<ProjectHistoryProps> = ({ history, onSelect, onDelete, activeId }) => {
  if (history.length === 0) {
    return (
      <div className="p-8 text-center">
        <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-3">
          <svg className="w-6 h-6 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
        </div>
        <p className="text-xs text-gray-400">暂无历史记录</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col p-2 gap-1">
      {history.map((item) => (
        <div 
          key={item.id}
          onClick={() => onSelect(item)}
          className={`group relative flex flex-col p-4 rounded-xl transition-all cursor-pointer border-l-4 ${
            activeId === item.id 
              ? 'bg-blue-50 border-blue-600 shadow-sm' 
              : 'border-transparent hover:bg-gray-50'
          }`}
        >
          <div className="flex items-center justify-between mb-1">
            <h4 className={`font-bold text-sm truncate pr-4 ${activeId === item.id ? 'text-blue-700' : 'text-gray-700'}`}>
              {item.metadata.projectName}
            </h4>
            <span className="text-[10px] text-gray-400 whitespace-nowrap">
              {new Date(item.timestamp).toLocaleDateString()}
            </span>
          </div>
          
          <div className="flex flex-wrap gap-1.5 mt-1">
            <span className="text-[10px] bg-white/60 text-gray-500 px-1.5 py-0.5 rounded border border-gray-100">
              {item.metadata.projectType}
            </span>
            <span className="text-[10px] bg-white/60 text-gray-500 px-1.5 py-0.5 rounded border border-gray-100">
              {item.metadata.location}
            </span>
          </div>

          <button 
            onClick={(e) => { e.stopPropagation(); onDelete(item.id); }}
            className="absolute right-2 bottom-3 opacity-0 group-hover:opacity-100 p-1.5 text-gray-300 hover:text-red-500 transition-all rounded-md hover:bg-white/50"
            title="删除记录"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      ))}
    </div>
  );
};

export default ProjectHistory;
