import React from "react";
import { MistakeItem } from "../types";
import { Trash2, AlertTriangle, Play, BookOpen, Clock, RefreshCw, Calendar } from "lucide-react";

interface MistakesBookProps {
  items: MistakeItem[];
  onRemove: (id: string) => void;
  onRedo: (item: MistakeItem) => void;
  onClearAll: () => void;
}

export const MistakesBook: React.FC<MistakesBookProps> = ({
  items,
  onRemove,
  onRedo,
  onClearAll,
}) => {
  return (
    <div className="space-y-6">
      {/* Header info */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h2 className="text-xl font-semibold text-slate-855 tracking-tight flex items-center gap-2">
            <span>智能错题本</span>
            <span className="text-xs bg-rose-50 border border-rose-200 text-rose-700 px-2.5 py-0.5 rounded-full font-sans font-medium">
              得分率 &lt; 60% 自动收录
            </span>
          </h2>
          <p className="text-sm text-slate-500 mt-1">自动归档难度大、有偏颇的历史材料题。支持不限次重做攻关，打破弱项。</p>
        </div>

        {items.length > 0 && (
          <button
            onClick={onClearAll}
            className="text-xs font-medium text-rose-600 hover:text-rose-800 bg-rose-50 hover:bg-rose-100 border border-rose-100 px-3.5 py-1.5 rounded-lg transition-all cursor-pointer"
          >
            一键清空错题记录
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-16 text-center max-w-xl mx-auto shadow-sm">
          <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4 border border-emerald-100">
            <BookOpen className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-medium text-slate-800">错题本干干净净！</h3>
          <p className="text-sm text-slate-500 mt-2 max-w-md mx-auto leading-relaxed">
            太棒了！你目前没有保存任何得分率低于 60% 的历史题。
            在答题结束后，如果系统评判该大题多小问的平均得分率偏低，就会自动同步入库在这里哦。
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {items.map((item) => {
            const addedDate = new Date(item.addedAt).toLocaleDateString("zh-CN", {
              year: "numeric",
              month: "short",
              day: "numeric",
            });

            // Calculate historical score percentage of this wrong item
            const subScores = Object.values(item.lastGrades).map((g: any) => g.score);
            const subMax = item.question.questions.map(q => q.maxScore);
            const earnedTotal = subScores.reduce((a, b) => a + b, 0);
            const possibleTotal = subMax.reduce((a, b) => a + b, 0);
            const prevAccuracy = possibleTotal > 0 ? Math.round((earnedTotal / possibleTotal) * 100) : 0;

            return (
              <div
                key={item.id}
                className="bg-white border border-slate-200 hover:border-slate-300 rounded-2xl p-6 shadow-xs hover:shadow-sm transition-all flex flex-col justify-between"
              >
                <div className="space-y-4">
                  {/* Card top banner */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                    <div className="space-y-0.5">
                      <span className="text-[11px] font-semibold text-slate-400 font-mono block">
                        {item.question.lesson} ({item.question.page}页)
                      </span>
                      <h3 className="text-sm font-bold text-slate-800">
                        {item.question.unit} • {item.question.sub_unit}
                      </h3>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs bg-rose-50 text-rose-700 border border-rose-100 px-2.5 py-0.5 rounded-lg flex items-center gap-1 font-sans">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>前次得分率: {prevAccuracy}% ({earnedTotal}/{possibleTotal}分)</span>
                      </span>
                      <span className="text-xs text-slate-400 flex items-center gap-1 font-mono">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{addedDate} 加入</span>
                      </span>
                    </div>
                  </div>

                  {/* Material content snippet */}
                  <div className="bg-amber-50/20 border border-amber-200/40 p-4 rounded-xl relative">
                    <p className="historical-material text-slate-800 text-sm italic font-serif leading-relaxed line-clamp-3">
                      {item.question.material}
                    </p>
                    <div className="absolute bottom-1 right-2 text-[10px] text-slate-400 font-serif">
                      {item.question.materialSource}
                    </div>
                  </div>

                  {/* Subquestions summary indicators */}
                  <div className="space-y-2">
                     <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                       包含以下子问题：
                     </span>
                     <div className="space-y-1.5">
                       {item.question.questions.map((sub) => {
                         const prevGrade = item.lastGrades[sub.subId];
                         return (
                           <div key={sub.subId} className="flex justify-between items-center bg-slate-50/50 hover:bg-slate-50 border border-slate-100 rounded-lg p-2 text-xs text-slate-650 transition-all font-sans">
                             <span className="truncate pr-4 flex-1">{sub.text}</span>
                             <span className="font-semibold text-slate-500 bg-slate-100/80 px-2 py-0.5 rounded font-mono">
                               上次得：{prevGrade ? `${prevGrade.score}/${sub.maxScore}分` : `未评分`}
                             </span>
                           </div>
                         );
                       })}
                     </div>
                  </div>
                </div>

                {/* Card actions bottom */}
                <div className="flex justify-end gap-3 border-t border-slate-100 pt-4 mt-5">
                  <button
                    onClick={() => onRemove(item.id)}
                    className="flex items-center gap-1 text-xs text-slate-505 hover:text-rose-700 bg-slate-100/80 hover:bg-rose-50 border border-slate-200/50 hover:border-rose-100 rounded-lg px-4 py-2 cursor-pointer transition-all"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>移出此错题</span>
                  </button>

                  <button
                    onClick={() => onRedo(item)}
                    className="flex items-center gap-1.5 text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white rounded-lg px-5 py-2 cursor-pointer shadow-sm transition-all hover:scale-[1.01]"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>错题重做</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
