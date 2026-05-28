import React from "react";
import { BookOpen, RefreshCw, AlertTriangle, TrendingUp, Sparkles, Sliders, Play, Award } from "lucide-react";
import { Question } from "../data/questions";

interface DashboardMenuProps {
  questionsDatabase: Question[];
  mistakesCount: number;
  averageAccuracy: number;
  totalSubQuestionsSolved: number;
  onSelectUnitPractice: (unitName: string, shuffle: boolean) => void;
  onSelectComprehensive: (shuffle: boolean) => void;
  onNavigateToTab: (tab: "practice" | "mistakes" | "stats") => void;
}

export const DashboardMenu: React.FC<DashboardMenuProps> = ({
  questionsDatabase,
  mistakesCount,
  averageAccuracy,
  totalSubQuestionsSolved,
  onSelectUnitPractice,
  onSelectComprehensive,
  onNavigateToTab,
}) => {
  const units = [
    {
      id: "u1",
      name: "第一单元 隋唐时期繁荣与开放的时代",
      badge: "隋唐时期",
      desc: "隋的统一、大运河与科举、贞观之治与开元盛世、盛唐经济与对外交流、安史之乱。",
      color: "border-l-4 border-amber-500",
      totalCount: questionsDatabase.filter(q => q.unit.includes("第一单元")).length,
    },
    {
      id: "u2",
      name: "第二单元 辽宋夏金元时期：民族关系发展和社会变化",
      badge: "辽宋夏金元",
      desc: "北宋政治及王安石变法、辽西夏与北宋并立、金与南宋对峙、元朝统治与多民族统一、宋元经济重心南移与都市科技。",
      color: "border-l-4 border-emerald-500",
      totalCount: questionsDatabase.filter(q => q.unit.includes("第二单元")).length,
    },
    {
      id: "u3",
      name: "第三单元 明清时期（至鸦片战争前）：统一多民族封建国家的巩固与发展",
      badge: "明清时期",
      desc: "明朝强化皇权与郑和下西洋、李自成起义、清朝巩固统一多民族国家的疆域措施、军机处与文字狱、闭关锁国政策。",
      color: "border-l-4 border-blue-500",
      totalCount: questionsDatabase.filter(q => q.unit.includes("第三单元")).length,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Dynamic Header Frame */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 md:p-10 relative overflow-hidden shadow-sm">
        <div className="absolute top-0 right-0 w-64 h-64 bg-slate-800 rounded-full blur-3xl opacity-30 -mr-20 -mt-20"></div>
        <div className="relative z-10 space-y-4">
          <div className="inline-flex items-center gap-1.5 bg-slate-850 px-3.5 py-1.5 rounded-full border border-slate-700/50">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span className="text-xs font-semibold text-slate-300 tracking-wider uppercase font-sans">
              统编五·四学制中国历史（第2册）
            </span>
          </div>

          <div className="max-w-2xl">
            <h1 className="text-2xl md:text-3.5xl font-bold tracking-tight text-white leading-tight font-sans">
              历史材料分析题智能精练助手
            </h1>
            <p className="text-sm text-slate-300 mt-2 leading-relaxed">
              中考/期末复习专属冲优工具。专治材料分析题，帮你多维度梳理史实，
              训练“论从史出、史论结合三段式”答题技法，获得 AI 考官即时精细评判。
            </p>
          </div>
        </div>
      </div>

      {/* Bento-grid Key Indicator Stat card rows */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 hover:shadow-xs transition-all shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">已训历史题量</span>
            <BookOpen className="w-5 h-5 text-slate-400" />
          </div>
          <div className="mt-3 flex items-baseline gap-1.5">
            <span className="text-3xl font-extrabold text-slate-800">{totalSubQuestionsSolved}</span>
            <span className="text-xs text-slate-400">小问已反馈</span>
          </div>
          <p className="text-xs text-slate-500 mt-1.5">万卷材料破空，复习备考心中有底</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 hover:shadow-xs transition-all shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">综合平均得分率</span>
            <Award className="w-5 h-5 text-emerald-600/75" />
          </div>
          <div className="mt-3 flex items-baseline gap-1.5">
            <span className="text-3xl font-extrabold text-emerald-700">{averageAccuracy}%</span>
          </div>
          <p className="text-xs text-slate-500 mt-1.5">目标满分！及格线 60%</p>
        </div>

        <div
          onClick={() => onNavigateToTab("mistakes")}
          className="bg-white border border-slate-200 rounded-2xl p-5 hover:shadow-xs hover:border-slate-300 cursor-pointer transition-all shadow-2xs group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">错题本积存数</span>
            <AlertTriangle className="w-5 h-5 text-rose-500/75" />
          </div>
          <div className="mt-3 flex items-baseline gap-1.5">
            <span className="text-3xl font-extrabold text-rose-650 group-hover:text-rose-700 transition-colors">
              {mistakesCount}
            </span>
            <span className="text-xs text-slate-400">道难题</span>
          </div>
          <p className="text-xs text-rose-600 mt-1.5 font-sans group-hover:underline flex items-center gap-0.5">
            <span>点击立即攻坚错题重做</span>
            <span>→</span>
          </p>
        </div>
      </div>

      {/* Main split: Unit list Practice vs Special Draw */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side: Unit list (2/3 width) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between pb-1.5 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider font-mono">
              单元专项复习题库
            </h3>
            <span className="text-xs text-slate-400">共 3 个核心单元</span>
          </div>

          <div className="space-y-3.5">
            {units.map((unit) => (
              <div
                key={unit.id}
                className={`bg-white border border-slate-200 rounded-2xl p-5 hover:shadow-md hover:border-slate-300 transition-all ${unit.color}`}
              >
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div>
                    <span className="text-[10px] font-bold bg-slate-100 text-slate-650 px-2.5 py-0.5 rounded-full border border-slate-200/50 uppercase">
                      {unit.badge}
                    </span>
                    <h4 className="text-base font-bold text-slate-800 mt-2 leading-relaxed">
                      {unit.name}
                    </h4>
                  </div>
                  <span className="text-xs text-slate-400 font-mono flex-shrink-0">
                    收录：{unit.totalCount} 道大题
                  </span>
                </div>

                <p className="text-xs text-slate-505 leading-relaxed font-sans mb-4 pr-4">
                  {unit.desc}
                </p>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    onClick={() => onSelectUnitPractice(unit.name, false)}
                    className="flex-1 min-w-[120px] bg-slate-900 hover:bg-slate-950 text-white rounded-xl py-2 px-3 text-xs font-semibold shadow-2xs hover:shadow-sm cursor-pointer transition-all flex items-center justify-center gap-1.5"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>按序通关精练</span>
                  </button>

                  <button
                    onClick={() => onSelectUnitPractice(unit.name, true)}
                    className="flex-1 min-w-[120px] bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-705 rounded-xl py-2 px-3 text-xs font-semibold cursor-pointer transition-all flex items-center justify-center gap-1.5"
                  >
                    <RefreshCw className="w-3.5 h-3.5 text-slate-520" />
                    <span>随机抽题挑战</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Side: Quick features & tools (1/3 width) */}
        <div className="space-y-5">
          <div className="pb-1.5 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider font-mono">
              跨单元综合大测
            </h3>
          </div>

          {/* Comprehensive Draw Card */}
          <div className="bg-gradient-to-br from-slate-900 to-slate-950 text-white rounded-2xl p-5 shadow-sm space-y-4 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-slate-800 rounded-full blur-2xl opacity-40 -mr-10 -mt-10"></div>
            <div className="relative z-10 space-y-3">
              <span className="text-[10px] bg-amber-500 text-slate-950 font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                COMPREHENSIVE EXAM
              </span>
              <h4 className="text-base font-bold text-white">跨单元综合抽题</h4>
              <p className="text-xs text-slate-300 leading-relaxed font-sans">
                打乱所有单元框架，进行全真模拟抽题。最逼近历史期中/期末考试材料大题的考核形态。
              </p>
              <button
                onClick={() => onSelectComprehensive(true)}
                className="w-full bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-xl py-2.5 px-4 text-xs font-bold cursor-pointer transition-all flex items-center justify-center gap-1.5"
              >
                <Sparkles className="w-4 h-4" />
                <span>开启综合随机测试</span>
              </button>
            </div>
          </div>

          {/* Quick learning card */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-3">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono">
              考研答题秘籍
            </h4>
            <div className="space-y-3 text-xs text-slate-600">
              <div className="flex items-start gap-2">
                <div className="w-4.5 h-4.5 bg-slate-100 rounded-full flex items-center justify-center text-[10px] text-slate-800 font-bold font-mono">1</div>
                <div>
                  <h5 className="font-semibold text-slate-800">论从史出</h5>
                  <p className="text-slate-500 mt-0.5 leading-relaxed">必须先在材料中定位证据原句，不可凭空乱编理论背景。</p>
                </div>
              </div>

              <div className="flex items-start gap-2">
                <div className="w-4.5 h-4.5 bg-slate-100 rounded-full flex items-center justify-center text-[10px] text-slate-800 font-bold font-mono">2</div>
                <div>
                  <h5 className="font-semibold text-slate-800">史论结合</h5>
                  <p className="text-slate-500 mt-0.5 leading-relaxed">将提取的材料信息，跟课本的大词（如：贞观之治、王安石变法、郑和下西洋）结合起来写，两手都要抓。</p>
                </div>
              </div>

              <div className="flex items-start gap-2">
                <div className="w-4.5 h-4.5 bg-slate-100 rounded-full flex items-center justify-center text-[10px] text-slate-800 font-bold font-mono">3</div>
                <div>
                  <h5 className="font-semibold text-slate-800">升华规律</h5>
                  <p className="text-slate-500 mt-0.5 leading-relaxed">材料小题的最后一问，常常问“带给你什么启示？”，请用唯物辩证眼光总结，如：国家的巩固与发展离不开英明决策和科技推进。</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
