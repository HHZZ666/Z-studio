
export enum ProjectType {
  RESIDENTIAL = '住宅',
  COMMERCIAL = '商业',
  HOTEL = '酒店',
  OFFICE = '办公',
  PUBLIC = '公共建筑',
  INDUSTRIAL = '工业建筑'
}

// 扩展全专业列表，对齐用户最新需求
export type Discipline = 
  | '建筑' | '结构' | '给排水' | '暖通' | '电气' | '机电' | '智能化' 
  | '消防' | '人防/抗震' | '景观' | '室内装饰' | '节能专项' 
  | '幕墙' | '燃气' | '绿色建筑' | '通用';

export interface AdministrativeRequirement {
  stage: string;
  basis: string;
  documents: string[];
  description: string;
}

export interface RegulationClause {
  id: string;
  source: string;
  title: string;
  originalText: string;
  discipline: Discipline;
  // 增加图纸审批要求
  drawingStandards?: string[];
  aiInterpretation: {
    applicability: string;
    impact: string;
    tips: string;
  };
  level: '强制性' | '推荐性' | '关键性';
}

export interface ComplianceAnalysis {
  summary: string;
  keyControlPoints: string[];
  riskWarnings: string[];
  designSuggestions: string[];
  matchedClauses: RegulationClause[];
  administrativeProcedures: AdministrativeRequirement[];
}

export interface HistoryItem {
  id: string;
  timestamp: number;
  metadata: ProjectMetadata;
  analysis: ComplianceAnalysis;
}

export interface ProjectMetadata {
  projectName: string;
  projectType: ProjectType;
  area: number;
  floors: number;
  basementFloors: number;
  height: number;
  location: string;
  landUse: string;
  specialConditions: string[];
  disciplines: Discipline[]; // 用户选定的分析专业
}

export type ImageSize = '1K' | '2K' | '4K';

export interface VisualActionResult {
  type: 'image' | 'text';
  content: string;
  description?: string;
}
