import React, { useMemo } from "react";
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { Award, BookOpen, Clock, AlertTriangle, ChevronRight, TrendingUp } from "lucide-react";
import { PracticeHistory } from "../types";

interface StatsDashboardProps {
  history: PracticeHistory[];
  mistakesCount: number;
  onNavigateToPractice: () => void;
}

export const StatsDashboard: React.FC<StatsDashboardProps> = ({
  history,
  mistakesCount,
  onNavigateToPractice,
}) => {
  // 1. Calculate general stats
  const totalSubQuestionsSolved = history.length;
  
  const averageAccuracy = useMemo(() => {
    if (history.length === 0) return 0;
    const totalScore = history.reduce((sum, h) => sum + h.totalScore, 0);
    const maxScore = history.reduce((sum, h) => sum + h.maxPossibleScore, 0);
    return maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0;
  }, [history]);

  // 2. Calculate Radar Competencies dynamically from history
  const radarData = useMemo(() => {
    const defaultData = [
      { subject: "信息提取能力", A: 60, fullMark: 100 },
      { subject: "教材关联能力", A: 60, fullMark: 100 },
      { subject: "历史阐释能力", A: 60, fullMark: 100 },
      { subject: "时空观念", A: 60, fullMark: 100 },
      { subject: "唯物史观", A: 60, fullMark: 100 },
    ];

    if (history.length === 0) return defaultData;

    let infExt = 0, txtConn = 0, histExpl = 0, spTime = 0, histMat = 0;
    let counts = { inf: 0, txt: 0, exp: 0, spt: 0, mat: 0 };

    history.forEach((h) => {
      if (h.subRatings) {
        Object.values(h.subRatings).forEach((sub: any) => {
          if (sub.capabilities) {
            const cap = sub.capabilities;
            if (typeof cap.informationExtraction === "number") {
              infExt += cap.informationExtraction;
              counts.inf++;
            }
            if (typeof cap.textbookConnection === "number") {
              txtConn += cap.textbookConnection;
              counts.txt++;
            }
            if (typeof cap.historicalExplanation === "number") {
              histExpl += cap.historicalExplanation;
              counts.exp++;
            }
            if (typeof cap.spatiotemporalConcept === "number") {
              spTime += cap.spatiotemporalConcept;
              counts.spt++;
            }
            if (typeof cap.historicalMaterialism === "number") {
              histMat += cap.historicalMaterialism;
              counts.mat++;
            }
          }
        });
      }
    });

    return [
      { subject: "信息提取能力", A: counts.inf > 0 ? Math.round(infExt / counts.inf) : 60, fullMark: 100 },
      { subject: "教材关联能力", A: counts.txt > 0 ? Math.round(txtConn / counts.txt) : 60, fullMark: 100 },
      { subject: "历史阐释能力", A: counts.exp > 0 ? Math.round(histExpl / counts.exp) : 60, fullMark: 100 },
      { subject: "时空观念", A: counts.spt > 0 ? Math.round(spTime / counts.spt) : 60, fullMark: 100 },
      { subject: "唯物史观", A: counts.mat > 0 ? Math.round(histMat / counts.mat) : 60, fullMark: 100 },
    ];
  }, [history]);

  // 3. Historical Improvement Chart
  const lineData = useMemo(() => {
    if (history.length === 0) return [];
    
    // Group history by date or just display sequence of last 10 attempts
    return history.slice(-10).map((h, index) => {
      const accuracy = h.maxPossibleScore > 0 ? Math.round((h.totalScore / h.maxPossibleScore) * 100) : 0;
      return {
        name: `第${index + 1}次`,
        accuracy: accuracy,
        score: `${h.totalScore}/${h.maxPossibleScore}分`,
      };
    });
  }, [history]);

  // 4. Unit level mastery details
  const unitMastery = useMemo(() => {
    const units = [
      { name: "第一单元 隋唐时期", count: 0, totalScore: 0, totalMax: 0 },
      { name: "第二单元 辽宋夏金元时期", count: 0, totalScore: 0, totalMax: 0 },
      { name: "第三单元 明清时期", count: 0, totalScore: 0, totalMax: 0 },
    ];

    history.forEach((h) => {
      const unit = units.find((u) => u.name === h.unit || h.unit.includes(u.name.substring(0, 8)));
      if (unit) {
        unit.count++;
        unit.totalScore += h.totalScore;
        unit.totalMax += h.maxPossibleScore;
      }
    });

    return units.map((u) => {
      const rate = u.totalMax > 0 ? Math.round((u.totalScore / u.totalMax) * 100) : 0;
      let level = "未开始";
      let color = "bg-slate-200 text-slate-500 border-slate-300";
      if (u.count > 0) {
        if (rate >= 85) {
          level = "精良 (A)";
          color = "bg-emerald-50 text-emerald-700 border-emerald-200";
        } else if (rate >= 60) {
          level = "及格 (B)";
          color = "bg-amber-50 text-amber-700 border-amber-200";
        } else {
          level = "需加油 (C)";
          color = "bg-rose-50 text-rose-700 border-rose-200";
        }
      }
      return {
        ...u,
        masteryRate: rate,
        level,
        colorClass: color,
      };
    });
  }, [history]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h2 className="text-xl font-semibold text-slate-800 tracking-tight">历史学习成长大屏</h2>
          <p className="text-sm text-slate-500 mt-1">评估各项历史核心素养，直观呈现掌握曲线，复习备考指南</p>
        </div>
        <button
          onClick={onNavigateToPractice}
          className="flex items-center justify-center gap-1 bg-slate-800 hover:bg-slate-950 text-white rounded-lg px-4 py-2 text-sm font-medium shadow-sm transition-all"
        >
          <span>立即开始训练</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {history.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center max-w-xl mx-auto shadow-sm">
          <div className="w-16 h-16 bg-slate-50 text-slate-400 rounded-full flex items-center justify-center mx-auto mb-4 border border-slate-100">
            <TrendingUp className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-medium text-slate-800">暂无学习记录数据</h3>
          <p className="text-sm text-slate-500 mt-2 max-w-md mx-auto leading-relaxed">
            你还没有进行过任何材料分析题的作答与智能阅卷。
            开始一次单元练习或综合抽题，AI考官将会为你多维度评判，建立你的专属能力画像！
          </p>
          <button
            onClick={onNavigateToPractice}
            className="mt-6 bg-slate-900 hover:bg-slate-800 hover:cursor-pointer text-white rounded-xl px-6 py-2.5 text-sm font-medium shadow-sm transition-all"
          >
            开启首道史料精练
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
          {/* Stats Cards */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-center gap-4 hover:shadow-sm transition-all shadow-xs">
            <div className="w-11 h-11 bg-slate-100 text-slate-800 rounded-lg flex items-center justify-center border border-slate-200/50">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-500 font-medium">累计作答题数</p>
              <p className="text-2xl font-bold text-slate-800 mt-0.5">{totalSubQuestionsSolved} <span className="text-xs font-normal text-slate-400">小问</span></p>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-center gap-4 hover:shadow-sm transition-all shadow-xs">
            <div className="w-11 h-11 bg-emerald-50 text-emerald-700 rounded-lg flex items-center justify-center border border-emerald-100">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-500 font-medium">平均得分率</p>
              <p className="text-2xl font-bold text-emerald-700 mt-0.5">{averageAccuracy}%</p>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-center gap-4 hover:shadow-sm transition-all shadow-xs">
            <div className="w-11 h-11 bg-rose-50 text-rose-700 rounded-lg flex items-center justify-center border border-rose-100">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-500 font-medium">当前错题积存</p>
              <p className="text-2xl font-bold text-rose-700 mt-0.5">{mistakesCount} <span className="text-xs font-normal text-slate-400">道</span></p>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-center gap-4 hover:shadow-sm transition-all shadow-xs">
            <div className="w-11 h-11 bg-blue-50 text-blue-700 rounded-lg flex items-center justify-center border border-blue-100">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-500 font-medium font-sans">最近练习时间</p>
              <p className="text-sm font-semibold text-slate-800 mt-1">
                {new Date(history[history.length - 1].timestamp).toLocaleDateString("zh-CN", {
                  month: "short",
                  day: "numeric",
                })}
              </p>
            </div>
          </div>

          {/* Radar Chart (Competencies) */}
          <div className="col-span-1 md:col-span-2 bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
            <h3 className="text-sm font-semibold text-slate-700 border-b border-slate-100 pb-3 mb-4 flex items-center gap-1.5">
              <span>五大核心历史能力画像</span>
              <span className="text-xs font-normal text-slate-400 font-sans">(中大纲标准五素养评估)</span>
            </h3>
            <div className="h-68">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="75%" data={radarData}>
                  <PolarGrid stroke="#e2e8f0" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: "#64748b", fontSize: 11 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: "#94a3b8" }} />
                  <Radar
                    name="能力指标"
                    dataKey="A"
                    stroke="#0f172a"
                    fill="#334155"
                    fillOpacity={0.25}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-2 text-xs text-slate-500 text-center leading-relaxed font-sans">
              * 能力维度由 AI 阅卷考官根据答题史实、三段式结构匹配以及历史唯物论辩判定。
            </div>
          </div>

          {/* Line Chart (Trend) */}
          <div className="col-span-1 md:col-span-2 bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
            <h3 className="text-sm font-semibold text-slate-700 border-b border-slate-100 pb-3 mb-4 flex items-center gap-1.5">
              <span>近期练习得分率曲线 (趋势)</span>
              <span className="text-xs font-normal text-slate-400 font-sans">(最近10次小题提交)</span>
            </h3>
            <div className="h-68">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={lineData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="name" tick={{ fill: "#64748b", fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fill: "#64748b", fontSize: 11 }} />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="bg-slate-900 text-white rounded-lg p-3 text-xs shadow-lg border border-slate-800">
                            <p className="font-medium mb-1">{payload[0].payload.name}</p>
                            <p className="text-emerald-300">得分率：{payload[0].value}%</p>
                            <p className="text-slate-300">实得分：{payload[0].payload.score}</p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="accuracy"
                    stroke="#0f172a"
                    strokeWidth={2.5}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-2 text-xs text-slate-500 text-center leading-relaxed font-sans">
              * 保持及格线 60% 以上，冲刺优异满分。持之以恒，终臻完美的结构化历史思维。
            </div>
          </div>

          {/* Unit Mastery list */}
          <div className="col-span-1 md:col-span-4 bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
            <h3 className="text-sm font-semibold text-slate-700 border-b border-slate-100 pb-3 mb-4">
              单元细分教科书掌握水平
            </h3>
            <div className="space-y-4">
              {unitMastery.map((unit, idx) => (
                <div key={idx} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-lg bg-slate-50/50 border border-slate-100">
                  <div className="sm:max-w-xs md:max-w-md">
                    <h4 className="text-sm font-medium text-slate-800">{unit.name}</h4>
                    <p className="text-xs text-slate-400 mt-0.5">教材第2册单元知识模块 • 累计练习 {unit.count} 次大题</p>
                  </div>

                  <div className="flex-1 max-w-lg">
                    <div className="flex justify-between items-center text-xs text-slate-500 mb-1">
                      <span>整体掌握率:</span>
                      <span className="font-semibold text-slate-800">{unit.masteryRate}%</span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-2">
                      <div
                        className="bg-slate-800 h-2 rounded-full transition-all duration-500"
                        style={{ width: `${unit.masteryRate}%` }}
                      ></div>
                    </div>
                  </div>

                  <span className={`text-xs px-2.5 py-1 border rounded-md font-medium ${unit.colorClass}`}>
                    {unit.level}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
