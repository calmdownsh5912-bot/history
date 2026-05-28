import React, { useState, useEffect, useMemo } from "react";
import { questionsDatabase, Question } from "./data/questions";
import { DashboardMenu } from "./components/DashboardMenu";
import { PracticeSession } from "./components/PracticeSession";
import { MistakesBook } from "./components/MistakesBook";
import { StatsDashboard } from "./components/StatsDashboard";
import { MistakeItem, PracticeHistory, GradingResult } from "./types";
import { BookOpen, Award, AlertTriangle, TrendingUp, HelpCircle } from "lucide-react";

export default function App() {
  const [activeTab, setActiveTab] = useState<"menu" | "practice" | "mistakes" | "stats">("menu");

  const [history, setHistory] = useState<PracticeHistory[]>([]);
  const [mistakes, setMistakes] = useState<MistakeItem[]>([]);

  // Current session parameters
  const [sessionQuestions, setSessionQuestions] = useState<Question[]>([]);
  const [isRedoSession, setIsRedoSession] = useState(false);
  const [redoMistakeId, setRedoMistakeId] = useState<string | null>(null);

  // Load persistent states on mount
  useEffect(() => {
    try {
      const persistedHistory = localStorage.getItem("histHistory");
      if (persistedHistory) {
        setHistory(JSON.parse(persistedHistory));
      }
      const persistedMistakes = localStorage.getItem("histMistakes");
      if (persistedMistakes) {
        setMistakes(JSON.parse(persistedMistakes));
      }
    } catch (error) {
      console.error("Failed to load local storage state:", error);
    }
  }, []);

  const totalSubQuestionsSolved = useMemo(() => {
    return history.length;
  }, [history]);

  const averageAccuracy = useMemo(() => {
    if (history.length === 0) return 0;
    const totalScore = history.reduce((sum, h) => sum + h.totalScore, 0);
    const maxScore = history.reduce((sum, h) => sum + h.maxPossibleScore, 0);
    return maxScore > 0 ? Math.round((totalScore / maxScore) * 105) > 100 ? 100 : Math.round((totalScore / maxScore) * 100) : 0;
  }, [history]);

  // Handle saving history and checking for mistakes
  const handleRecordHistoryAndCheckMistake = (
    question: Question,
    grades: Record<number, GradingResult>,
    answers: Record<number, string>
  ) => {
    const timestamp = new Date().toISOString();

    // 1. Compile total score and sub ratings
    let earnedTotal = 0;
    let possibleTotal = 0;
    const subRatings: PracticeHistory["subRatings"] = {};

    question.questions.forEach((sub) => {
      const grade = grades[sub.subId];
      if (grade) {
        earnedTotal += grade.score;
        possibleTotal += sub.maxScore;
        subRatings[sub.subId] = {
          score: grade.score,
          maxScore: sub.maxScore,
          capabilities: grade.capabilitiesRating || {
            informationExtraction: 60,
            textbookConnection: 60,
            historicalExplanation: 60,
            spatiotemporalConcept: 60,
            historicalMaterialism: 60,
          },
        };
      }
    });

    const newAttempt: PracticeHistory = {
      questionId: question.id,
      timestamp,
      unit: question.unit,
      totalScore: earnedTotal,
      maxPossibleScore: possibleTotal,
      subRatings,
    };

    const updatedHistory = [...history, newAttempt];
    setHistory(updatedHistory);
    localStorage.setItem("histHistory", JSON.stringify(updatedHistory));

    // 2. Check if accuracy rate is below 60%
    const accuracy = possibleTotal > 0 ? earnedTotal / possibleTotal : 0;
    const isMistake = accuracy < 0.6;

    if (isMistake) {
      // Add or replace in mistakes book
      const existingIdx = mistakes.findIndex((m) => m.id === question.id);
      const newMistakeItem: MistakeItem = {
        id: question.id,
        question,
        subAnswers: answers,
        lastGrades: grades,
        addedAt: timestamp,
      };

      let updatedMistakes = [...mistakes];
      if (existingIdx >= 0) {
        updatedMistakes[existingIdx] = newMistakeItem;
      } else {
        updatedMistakes.unshift(newMistakeItem);
      }
      setMistakes(updatedMistakes);
      localStorage.setItem("histMistakes", JSON.stringify(updatedMistakes));

      // Friendly notification
      alert(`【错题本通知】本次大题的得分率为 ${Math.round(accuracy * 100)}%（低于60%及格线），该试题已自动收录进“智能错题本”，你可以点击错题本随时复练重做！`);
    } else {
      // If student is performing a redo session and now scores >= 60%, congratulate and remove it!
      if (isRedoSession && redoMistakeId === question.id) {
        const remainingMistakes = mistakes.filter((m) => m.id !== question.id);
        setMistakes(remainingMistakes);
        localStorage.setItem("histMistakes", JSON.stringify(remainingMistakes));
        alert(`【突飞猛进！】恭喜你！重做这道错题得分率达到了 ${Math.round(accuracy * 100)}%（超过60%），已成功将该题移出“智能错题本”！继续保持优秀的表现！`);
      } else {
        alert(`【训练完成】恭喜！本次大题得分率 ${Math.round(accuracy * 100)}%。答案已记录至学习大屏！`);
      }
    }
  };

  // Launch handlers for practice sessions
  const startUnitPractice = (unitName: string, shuffle: boolean) => {
    let filtered = questionsDatabase.filter((q) => q.unit.includes(unitName));
    if (filtered.length === 0) {
      // fallback substring matching
      const kw = unitName.substring(0, 5);
      filtered = questionsDatabase.filter((q) => q.unit.includes(kw));
    }

    if (filtered.length === 0) {
      alert("错误：未找到该单元的题目。");
      return;
    }

    if (shuffle) {
      filtered = [...filtered].sort(() => Math.random() - 0.5);
    }

    setSessionQuestions(filtered);
    setIsRedoSession(false);
    setRedoMistakeId(null);
    setActiveTab("practice");
  };

  const startComprehensivePractice = (shuffle: boolean) => {
    let list = [...questionsDatabase];
    if (shuffle) {
      list = list.sort(() => Math.random() - 0.5);
    }
    // limit comprehensive exam to last 5 questions for better micro study sessions
    const limitedList = list.slice(0, 5);

    setSessionQuestions(limitedList);
    setIsRedoSession(false);
    setRedoMistakeId(null);
    setActiveTab("practice");
  };

  const startMistakeRedo = (item: MistakeItem) => {
    setSessionQuestions([item.question]);
    setIsRedoSession(true);
    setRedoMistakeId(item.id);
    setActiveTab("practice");
  };

  const removeMistake = (id: string) => {
    const updated = mistakes.filter((m) => m.id !== id);
    setMistakes(updated);
    localStorage.setItem("histMistakes", JSON.stringify(updated));
  };

  const clearAllMistakes = () => {
    if (window.confirm("确定要清空错题本里的所有错题记录吗？这无法撤销。")) {
      setMistakes([]);
      localStorage.setItem("histMistakes", JSON.stringify([]));
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between">
      {/* Dynamic Header navbar */}
      <header className="sticky top-0 z-40 w-full bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div
            onClick={() => setActiveTab("menu")}
            className="flex items-center gap-2.5 cursor-pointer selection:bg-transparent"
          >
            <div className="w-9 h-9 bg-slate-900 text-white rounded-lg flex items-center justify-center font-serif font-bold text-lg">
              史
            </div>
            <div>
              <span className="text-xs text-slate-400 font-mono tracking-wider font-semibold">
                五·四学制统编辅导版
              </span>
              <h1 className="text-sm font-extrabold text-slate-805 -mt-0.5 tracking-tight font-sans">
                中学中国历史（二）材料分析练兵场
              </h1>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="flex items-center gap-1 sm:gap-2">
            <button
              onClick={() => setActiveTab("menu")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                activeTab === "menu"
                  ? "bg-slate-900 text-white"
                  : "text-slate-500 hover:text-slate-800 hover:bg-slate-100"
              }`}
            >
              练习首页
            </button>

            <button
              onClick={() => setActiveTab("mistakes")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all flex items-center gap-1 relative ${
                activeTab === "mistakes"
                  ? "bg-slate-900 text-white"
                  : "text-slate-500 hover:text-slate-800 hover:bg-slate-100"
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>智能错题本</span>
              {mistakes.length > 0 && (
                <span className="absolute -top-1 -right-1.5 bg-rose-500 text-white text-[9px] w-4.5 h-4.5 rounded-full flex items-center justify-center font-mono font-bold font-sans">
                  {mistakes.length}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab("stats")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all flex items-center gap-1 ${
                activeTab === "stats"
                  ? "bg-slate-900 text-white"
                  : "text-slate-500 hover:text-slate-800 hover:bg-slate-100"
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" />
              <span>成长大屏</span>
            </button>
          </nav>
        </div>
      </header>

      {/* Main Container workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === "menu" && (
          <DashboardMenu
            questionsDatabase={questionsDatabase}
            mistakesCount={mistakes.length}
            averageAccuracy={averageAccuracy}
            totalSubQuestionsSolved={totalSubQuestionsSolved}
            onSelectUnitPractice={startUnitPractice}
            onSelectComprehensive={startComprehensivePractice}
            onNavigateToTab={setActiveTab}
          />
        )}

        {activeTab === "practice" && (
          <PracticeSession
            questions={sessionQuestions}
            onRecordHistoryAndCheckMistake={handleRecordHistoryAndCheckMistake}
            onExit={() => setActiveTab("menu")}
          />
        )}

        {activeTab === "mistakes" && (
          <MistakesBook
            items={mistakes}
            onRemove={removeMistake}
            onRedo={startMistakeRedo}
            onClearAll={clearAllMistakes}
          />
        )}

        {activeTab === "stats" && (
          <StatsDashboard
            history={history}
            mistakesCount={mistakes.length}
            onNavigateToPractice={() => setActiveTab("menu")}
          />
        )}
      </main>

      {/* Footer copyright */}
      <footer className="w-full bg-white border-t border-slate-200 py-4 mt-12">
        <div className="max-w-7xl mx-auto px-4 lg:px-8 flex flex-col sm:flex-row sm:items-center justify-between text-xs text-slate-400 gap-2">
          <p>© 2026 统编初中历史材料分析智能精炼平台. 所有考纲版权归教育部课程中心属下各学区所有.</p>
          <div className="flex gap-4">
            <span className="font-mono">User: calmdownsh5912@gmail.com</span>
            <span className="font-mono">UTC: 2026-05-23</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
