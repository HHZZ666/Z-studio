
import React, { useState } from 'react';
import { ProjectMetadata, ProjectType, Discipline } from '../types';

interface ProjectFormProps {
  onSubmit: (data: ProjectMetadata) => void;
  isLoading: boolean;
}

const KZ_CITIES = [
  '阿拉木图 (Almaty)', '阿斯塔纳 (Astana)', '奇姆肯特 (Shymkent)', 
  '卡拉干达 (Karaganda)', '阿克托别 (Aktobe)', '塔拉兹 (Taraz)', 
  '巴甫洛达尔 (Pavlodar)', '厄斯克门 (Ust-Kamenogorsk)', '塞梅伊 (Semey)', 
  '阿特劳 (Atyrau)', '克孜勒奥尔达 (Kyzylorda)', '库斯塔奈 (Kostanay)'
];

const LAND_USE_TYPES = [
  '居住用地 (Residential)', '商业/办公用地 (Commercial/Office)', 
  '工业用地 (Industrial)', '公共设施用地 (Public/Institutional)', 
  '绿化/景观用地 (Green Space)', '交通设施用地 (Transport)', 
  '混合用途用地 (Mixed Use)', '仓储物流用地 (Warehouse/Logistics)'
];

const AVAILABLE_DISCIPLINES: Discipline[] = [
  '建筑', '结构', '幕墙', '景观', '机电', '暖通', '给排水', 
  '消防', '节能专项', '室内装饰', '智能化', '燃气', '绿色建筑', '人防/抗震'
];

const ProjectForm: React.FC<ProjectFormProps> = ({ onSubmit, isLoading }) => {
  const [formData, setFormData] = useState<ProjectMetadata>({
    projectName: '',
    projectType: ProjectType.RESIDENTIAL,
    area: 0,
    floors: 1,
    basementFloors: 0,
    height: 3,
    location: KZ_CITIES[0],
    landUse: LAND_USE_TYPES[0],
    specialConditions: [],
    disciplines: ['建筑', '结构', '消防', '给排水', '暖通', '电气'] // 默认选中常用专业
  });

  const [conditionInput, setConditionInput] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: (name === 'area' || name === 'floors' || name === 'height' || name === 'basementFloors') ? Number(value) : value
    }));
  };

  const handleDisciplineToggle = (discipline: Discipline) => {
    setFormData(prev => {
      const exists = prev.disciplines.includes(discipline);
      return {
        ...prev,
        disciplines: exists 
          ? prev.disciplines.filter(d => d !== discipline)
          : [...prev.disciplines, discipline]
      };
    });
  };

  const handleSelectAllDisciplines = () => {
    setFormData(prev => ({
      ...prev,
      disciplines: prev.disciplines.length === AVAILABLE_DISCIPLINES.length ? [] : [...AVAILABLE_DISCIPLINES]
    }));
  };

  const handleAddCondition = () => {
    if (conditionInput.trim()) {
      setFormData(prev => ({
        ...prev,
        specialConditions: [...prev.specialConditions, conditionInput.trim()]
      }));
      setConditionInput('');
    }
  };

  const removeCondition = (index: number) => {
    setFormData(prev => ({
      ...prev,
      specialConditions: prev.specialConditions.filter((_, i) => i !== index)
    }));
  };

  const labelClasses = "block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5";
  const inputClasses = "w-full px-4 py-2.5 bg-white rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none text-sm placeholder:text-gray-300 appearance-none";

  return (
    <div className="space-y-6">
      <div className="space-y-5">
        <div>
          <label className={labelClasses}>项目名称</label>
          <input
            type="text"
            name="projectName"
            value={formData.projectName}
            onChange={handleChange}
            placeholder="例如：ASTANA BUSINESS CENTER"
            className={inputClasses}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelClasses}>建筑类型</label>
            <div className="relative">
              <select name="projectType" value={formData.projectType} onChange={handleChange} className={inputClasses}>
                {Object.values(ProjectType).map(type => (<option key={type} value={type}>{type}</option>))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-400">
                <svg className="h-4 w-4 fill-current" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" /></svg>
              </div>
            </div>
          </div>
          <div>
            <label className={labelClasses}>地理位置</label>
            <div className="relative">
              <select name="location" value={formData.location} onChange={handleChange} className={inputClasses}>
                {KZ_CITIES.map(city => (<option key={city} value={city}>{city}</option>))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-400">
                <svg className="h-4 w-4 fill-current" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" /></svg>
              </div>
            </div>
          </div>
        </div>

        <div>
          <label className={labelClasses}>规划用地性质</label>
          <div className="relative">
            <select name="landUse" value={formData.landUse} onChange={handleChange} className={inputClasses}>
              {LAND_USE_TYPES.map(type => (<option key={type} value={type}>{type}</option>))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-400">
              <svg className="h-4 w-4 fill-current" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" /></svg>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4">
          <div>
            <label className={labelClasses}>总建筑面积 (m²)</label>
            <input type="number" name="area" value={formData.area} onChange={handleChange} className={inputClasses} />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className={labelClasses}>地上层数</label>
              <input type="number" name="floors" value={formData.floors} onChange={handleChange} className={inputClasses} />
            </div>
            <div>
              <label className={labelClasses}>地下层数</label>
              <input type="number" name="basementFloors" value={formData.basementFloors} onChange={handleChange} className={inputClasses} />
            </div>
            <div>
              <label className={labelClasses}>建筑总高 (m)</label>
              <input type="number" name="height" value={formData.height} onChange={handleChange} className={inputClasses} />
            </div>
          </div>
        </div>
        
        {/* 专业选择区域 */}
        <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
          <div className="flex items-center justify-between mb-3">
            <label className={`${labelClasses} mb-0`}>本次报告分析专业范围</label>
            <button 
              onClick={handleSelectAllDisciplines}
              className="text-[10px] text-blue-600 font-bold hover:underline"
            >
              {formData.disciplines.length === AVAILABLE_DISCIPLINES.length ? '取消全选' : '全选所有专业'}
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {AVAILABLE_DISCIPLINES.map((discipline) => (
              <label 
                key={discipline} 
                className={`flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer transition-all border ${
                  formData.disciplines.includes(discipline) 
                    ? 'bg-blue-50 border-blue-200 text-blue-800' 
                    : 'bg-white border-transparent hover:bg-gray-100 text-gray-500'
                }`}
              >
                <input
                  type="checkbox"
                  checked={formData.disciplines.includes(discipline)}
                  onChange={() => handleDisciplineToggle(discipline)}
                  className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-xs font-bold">{discipline}</span>
              </label>
            ))}
          </div>
          <div className="mt-2 text-right">
             <span className="text-[10px] text-gray-400 font-medium">已选: {formData.disciplines.length} 个专业</span>
          </div>
        </div>

        <div>
          <label className={labelClasses}>特殊工况条件</label>
          <div className="flex gap-2 mb-3">
            <input
              type="text"
              value={conditionInput}
              onChange={(e) => setConditionInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleAddCondition()}
              placeholder="如：九度设防区"
              className={inputClasses}
            />
            <button
              onClick={handleAddCondition}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 font-bold text-xs transition-colors"
            >
              添加
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {formData.specialConditions.map((cond, idx) => (
              <span key={idx} className="bg-blue-50 text-blue-700 px-3 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1.5 border border-blue-100">
                {cond}
                <button onClick={() => removeCondition(idx)} className="hover:text-red-500">&times;</button>
              </span>
            ))}
          </div>
        </div>
      </div>

      <button
        onClick={() => onSubmit(formData)}
        disabled={isLoading || !formData.projectName || formData.disciplines.length === 0}
        className={`w-full py-4 rounded-2xl font-bold text-sm transition-all shadow-xl flex items-center justify-center gap-3 ${
          isLoading || !formData.projectName || formData.disciplines.length === 0
            ? 'bg-gray-100 text-gray-400 cursor-not-allowed shadow-none' 
            : 'bg-blue-600 text-white hover:bg-blue-700 active:scale-[0.98] shadow-blue-200'
        }`}
      >
        {isLoading ? (
          <>
            <svg className="animate-spin h-4 w-4 text-gray-400" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            匹配中...
          </>
        ) : (
          <>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
            {formData.disciplines.length === 0 ? '请至少选择一个专业' : '生成专家级合规分析报告'}
          </>
        )}
      </button>
    </div>
  );
};

export default ProjectForm;
