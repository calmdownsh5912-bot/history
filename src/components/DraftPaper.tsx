import React, { useState } from "react";
import { FileText, Plus, Clipboard, Sparkles, BookOpen, Layers } from "lucide-react";

interface DraftPaperProps {
  material: string;
  keywords: string[];
  onInsertText: (text: string) => void;
}

export const DraftPaper: React.FC<DraftPaperProps> = ({
  material,
  keywords,
  onInsertText,
}) => {
  const [activeTab, setActiveTab] = useState<"template" | "highlights" | "keywords">("template");
  const [highlights, setHighlights] = useState<string[]>([]);
  const [customNote, setCustomNote] = useState("");

  const templates = [
    {
      name: "史论结合三段式 (中考高分标准)",
      desc: "历史材料题最经典的黄金答题法则，做到论从史出，手拿满分。",
      content: `【观点提炼】得出材料反映了...；
【结合教材】联系教材可知，在历史背景上，是因为时值...，这体现了当时...；
【总结升华】综上所述，这一举措推动了...，对后世具有...的深远影响。`,
    },
    {
      name: "客观因果分析模版",
      desc: "用于简史历史事件爆发出因（天灾、人祸、内政、外敌）。",
      content: `【主观内因】政治层面上由于...，经济层面上由于...；
【客观外因】偏逢连年自然灾害并受到...的侵扰夹击；
【历史结论】多种因素交织最终导致了...，反映了多民族合并/王朝衰落的趋势。`,
    },
    {
      name: "对比异同分析模板",
      desc: "用于剖析两个历史时期选官、统治、制度的变化对比。",
      content: `【相同点】两者都致力于巩固...、强化...；
【不同点】前者看重...（如门第出身/武功），而后者转为考核...（如考试才识/文臣）；
【历史实质】这种转变从根本上加强了...，扩大了统治基础。`,
    },
  ];

  const addHighlight = () => {
    // Standard prompt simulated within iframe or manual entry
    const selection = window.getSelection()?.toString().trim();
    if (selection && selection.length > 1) {
      if (!highlights.includes(selection)) {
        setHighlights([...highlights, selection]);
      }
    } else {
      // Manual entry if selection is empty
      const phrase = prompt("在下方输入你想摘录并高亮分析的材料词句：");
      if (phrase && phrase.trim() !== "") {
        setHighlights([...highlights, phrase.trim()]);
      }
    }
  };

  const removeHighlight = (idx: number) => {
    setHighlights(highlights.filter((_, i) => i !== idx));
  };

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-xl overflow-hidden shadow-xs h-full flex flex-col">
      {/* Conveyor header */}
      <div className="bg-slate-800 text-white px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FileText className="w-4 h-4 text-slate-300" />
          <span className="text-xs font-semibold tracking-wider uppercase font-mono">
            结构化智能草稿纸
          </span>
        </div>
        <span className="text-[10px] bg-slate-700 text-slate-300 px-2 py-0.5 rounded font-mono">
          DRAFT ASSISTANT
        </span>
      </div>

      {/* Tabs list */}
      <div className="flex border-b border-slate-200 bg-white">
        <button
          onClick={() => setActiveTab("template")}
          className={`flex-1 py-2.5 text-xs font-medium text-center border-b-2 transition-all ${
            activeTab === "template"
              ? "border-slate-800 text-slate-800 bg-slate-50/50"
              : "border-transparent text-slate-400 hover:text-slate-600"
          }`}
        >
          <div className="flex items-center justify-center gap-1">
            <Layers className="w-3.5 h-3.5" />
            <span>答题硬套模版</span>
          </div>
        </button>
        <button
          onClick={() => setActiveTab("highlights")}
          className={`flex-1 py-2.5 text-xs font-medium text-center border-b-2 transition-all ${
            activeTab === "highlights"
              ? "border-slate-800 text-slate-800 bg-slate-50/50"
              : "border-transparent text-slate-400 hover:text-slate-600"
          }`}
        >
          <div className="flex items-center justify-center gap-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>史料段落批注</span>
          </div>
        </button>
        <button
          onClick={() => setActiveTab("keywords")}
          className={`flex-1 py-2.5 text-xs font-medium text-center border-b-2 transition-all ${
            activeTab === "keywords"
              ? "border-slate-800 text-slate-800 bg-slate-50/50"
              : "border-transparent text-slate-400 hover:text-slate-600"
          }`}
        >
          <div className="flex items-center justify-center gap-1">
            <BookOpen className="w-3.5 h-3.5" />
            <span>考点词库脑暴</span>
          </div>
        </button>
      </div>

      {/* Tab body */}
      <div className="p-4 flex-1 overflow-y-auto space-y-4">
        {activeTab === "template" && (
          <div className="space-y-3.5">
            <p className="text-xs text-slate-500 italic">
              提示：点击【一键套用】可将结构化历史论证结构快速贴入当前作答输入区，你只需补充史实即可。
            </p>
            {templates.map((tpl, i) => (
              <div
                key={i}
                className="bg-white border border-slate-200 rounded-lg p-3 hover:border-slate-300 transition-all flex flex-col"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-semibold text-slate-800">{tpl.name}</span>
                  <button
                    onClick={() => onInsertText(tpl.content)}
                    className="flex items-center gap-1 text-[11px] font-medium text-slate-900 bg-slate-100 hover:bg-slate-200 px-2 py-0.5 rounded cursor-pointer transition-all"
                  >
                    <Clipboard className="w-3 h-3" />
                    <span>一键套用</span>
                  </button>
                </div>
                <p className="text-[11px] text-slate-400 line-clamp-1">{tpl.desc}</p>
                <pre className="mt-2 text-[10px] text-slate-600 bg-slate-50 p-2 rounded border border-slate-100/50 font-sans whitespace-pre-wrap overflow-x-auto leading-relaxed">
                  {tpl.content}
                </pre>
              </div>
            ))}
          </div>
        )}

        {activeTab === "highlights" && (
          <div className="space-y-4">
            <div className="bg-white border border-slate-200 rounded-lg p-3">
              <h4 className="text-xs font-semibold text-slate-800 flex items-center justify-between">
                <span>选段高亮划线手写板</span>
                <span className="text-[10px] text-slate-400 font-sans">1. 用鼠标点击划词 2. 点按钮摘录</span>
              </h4>
              <p className="text-[11px] text-slate-500 mt-2 bg-slate-50/70 p-2.5 rounded border border-slate-100 leading-relaxed italic select-all">
                {material}
              </p>
              <button
                onClick={addHighlight}
                className="mt-2 w-full flex items-center justify-center gap-1 py-1.5 text-xs font-medium text-slate-800 bg-white border border-slate-200 hover:bg-slate-50 rounded-md cursor-pointer shadow-2xs transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>摘录高亮当前选中文字/手动添加记</span>
              </button>
            </div>

            <div className="space-y-2">
              <span className="text-[11px] font-semibold text-slate-500 block">
                已收集材料剪贴线索 ({highlights.length})
              </span>
              {highlights.length === 0 ? (
                <div className="p-4 text-center rounded-lg border border-dashed border-slate-200 bg-white">
                  <p className="text-[11px] text-slate-400">暂无摘录线索。请选择上方史料词句高亮记录，以便答题引用。</p>
                </div>
              ) : (
                <div className="space-y-1.5 Max-h-40 overflow-y-auto pr-1">
                  {highlights.map((text, idx) => (
                    <div
                      key={idx}
                      className="flex items-start justify-between gap-2 p-2 rounded bg-amber-50/50 border border-amber-100"
                    >
                      <p className="text-xs text-amber-900 leading-relaxed flex-1 select-all font-serif">
                        “{text}”
                      </p>
                      <button
                        onClick={() => removeHighlight(idx)}
                        className="text-[10px] text-amber-600 hover:text-amber-800 px-1 cursor-pointer"
                      >
                        清除
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "keywords" && (
          <div className="space-y-3">
            <p className="text-xs text-slate-500 leading-relaxed italic">
              点击下方关键考纲词条，即可一键将该词“精确插入作答区域当前光标位置”，加快逻辑组装并提高踩分胜算：
            </p>
            <div className="bg-white border border-slate-200 rounded-lg p-3">
              <span className="text-[11px] font-semibold text-slate-400 block mb-2.5">
                当前小问推荐核心考点关键词 (点击插入)
              </span>
              <div className="flex flex-wrap gap-1.5">
                {keywords.map((word, i) => (
                  <button
                    key={i}
                    onClick={() => onInsertText(word)}
                    className="text-xs bg-slate-100 hover:bg-slate-200 hover:text-slate-900 border border-slate-200 text-slate-600 rounded-lg px-2.5 py-1 cursor-pointer font-sans transition-allActive:scale-95"
                  >
                    + {word}
                  </button>
                ))}
              </div>
            </div>
            <div className="p-3 bg-slate-100/50 rounded-lg border border-slate-100 text-[11px] text-slate-500">
              <strong>阅卷潜规则：</strong>历史主考官由于审理试卷极繁，往往通过关键词法眼匹配快速过筛。多套词、提纲常识会大幅度提升保底得分。
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
