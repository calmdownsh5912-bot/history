import React, { useState, useRef } from "react";
import { Question, SubQuestion } from "../data/questions";
import { DraftPaper } from "./DraftPaper";
import { GradingResult } from "../types";
import {
  ChevronLeft,
  ChevronRight,
  Sparkles,
  ChevronDown,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Lightbulb,
  FileCheck,
  Check,
  RotateCcw,
  BookOpen
} from "lucide-react";

interface PracticeSessionProps {
  questions: Question[];
  onExit: () => void;
  onRecordHistoryAndCheckMistake: (
    question: Question,
    grades: Record<number, GradingResult>,
    answers: Record<number, string>
  ) => void;
}

export const PracticeSession: React.FC<PracticeSessionProps> = ({
  questions,
  onExit,
  onRecordHistoryAndCheckMistake,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const currentQuestion = questions[currentIndex];

  // Map of subId -> student typed answer text
  const [answers, setAnswers] = useState<Record<number, string>>({});
  
  // Map of subId -> returned GradingResult
  const [grades, setGrades] = useState<Record<number, GradingResult>>({});

  // Map of subId -> grading loading state
  const [loading, setLoading] = useState<Record<number, boolean>>({});

  // Map of subId -> error message
  const [errors, setErrors] = useState<Record<number, string | null>>({});

  // Track accordion active tips
  const [showTips, setShowTips] = useState<Record<number, boolean>>({});

  // Active subId text area selection reference for inserting words
  const [activeSubId, setActiveSubId] = useState<number | null>(null);
  const textareaRefs = useRef<Record<number, HTMLTextAreaElement | null>>({});

  const handleAnswerChange = (subId: number, text: string) => {
    setAnswers((prev) => ({ ...prev, [subId]: text }));
    // Clear old grade for this subquestion if user rewrites
    if (grades[subId]) {
      const updatedGrades = { ...grades };
      delete updatedGrades[subId];
      setGrades(updatedGrades);
    }
  };

  const handleInsertText = (text: string) => {
    // If no active textarea is selected, focus on the first sub-question's textarea
    const targetSubId = activeSubId || currentQuestion.questions[0].subId;
    const currentText = answers[targetSubId] || "";
    const textarea = textareaRefs.current[targetSubId];

    if (textarea) {
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const newText = currentText.substring(0, start) + text + currentText.substring(end);
      setAnswers((prev) => ({ ...prev, [targetSubId]: newText }));
      
      // Keep focus and adjust cursor
      setTimeout(() => {
        textarea.focus();
        textarea.setSelectionRange(start + text.length, start + text.length);
      }, 50);
    } else {
      setAnswers((prev) => ({ ...prev, [targetSubId]: currentText + (currentText ? "\n" : "") + text }));
    }
  };

  const handleGradeSubQuestion = async (sub: SubQuestion) => {
    const studentAnswerText = answers[sub.subId] || "";
    if (studentAnswerText.trim() === "") {
      alert("请先在输入框中填写你的作答！");
      return;
    }

    setLoading((prev) => ({ ...prev, [sub.subId]: true }));
    setErrors((prev) => ({ ...prev, [sub.subId]: null }));

    try {
      const response = await fetch("/api/grade", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          material: currentQuestion.material,
          tips: currentQuestion.tips,
          subQuestionText: sub.text,
          maxScore: sub.maxScore,
          standardAnswer: sub.answer,
          rubric: sub.rubric,
          keywords: sub.keywords,
          studentAnswer: studentAnswerText,
        }),
      });

      if (!response.ok) {
        throw new Error("阅卷请求失败，请稍后重试或确认 API 服务正常开启。");
      }

      const gradeResult: GradingResult = await response.json();
      setGrades((prev) => ({ ...prev, [sub.subId]: gradeResult }));
      
      // If we finished grading everything for this question, we should check mistakes in App.tsx
      const allSubIds = currentQuestion.questions.map(q => q.subId);
      const newlyGrades = { ...grades, [sub.subId]: gradeResult };
      
      const isAllGraded = allSubIds.every(id => newlyGrades[id]);
      if (isAllGraded) {
        // Trigger save and analyze if mistake (得分率 < 60%)
        onRecordHistoryAndCheckMistake(currentQuestion, newlyGrades, answers);
      }

    } catch (err: any) {
      console.error(err);
      setErrors((prev) => ({ ...prev, [sub.subId]: err.message || "未能连接到服务器" }));
    } finally {
      setLoading((prev) => ({ ...prev, [sub.subId]: false }));
    }
  };

  const handleNextQuestion = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setAnswers({});
      setGrades({});
      setLoading({});
      setErrors({});
      setShowTips({});
      setActiveSubId(null);
    }
  };

  const handlePrevQuestion = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      setAnswers({});
      setGrades({});
      setLoading({});
      setErrors({});
      setShowTips({});
      setActiveSubId(null);
    }
  };

  const toggleTip = (subId: number) => {
    setShowTips((prev) => ({ ...prev, [subId]: !prev[subId] }));
  };

  // Compile aggregate score for finished items
  const totalScoreSum = Object.values(grades).reduce((sum, g: any) => sum + g.score, 0);
  const totalPossibleSum = currentQuestion.questions.reduce((sum, q) => sum + q.maxScore, 0);
  const totalGradedCount = Object.keys(grades).length;
  const isAllGraded = totalGradedCount === currentQuestion.questions.length;

  return (
    <div className="flex flex-col xl:flex-row gap-6 h-full items-stretch">
      {/* LEFT: Material, Answers, & Feedback */}
      <div className="flex-1 space-y-5 flex flex-col justify-between">
        <div className="space-y-4">
          {/* Header context */}
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div className="flex items-center gap-2">
              <button
                onClick={onExit}
                className="text-slate-500 hover:text-slate-800 p-1 rounded-md hover:bg-slate-100 transition-all cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <div>
                <span className="text-xs font-semibold text-slate-400 font-mono tracking-wider">
                  {currentQuestion.lesson} ({currentQuestion.page}页)
                </span>
                <h3 className="text-sm font-bold text-slate-800">
                  {currentQuestion.unit} • {currentQuestion.sub_unit}
                </h3>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-500">
                进度：<strong className="text-slate-800 font-mono">{currentIndex + 1}</strong> / {questions.length} 题
              </span>
              <div className="w-24 bg-slate-200 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-slate-800 h-full transition-all duration-300"
                  style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
                ></div>
              </div>
            </div>
          </div>

          {/* Core study materials paper */}
          <div className="bg-amber-50/40 border border-amber-200/60 rounded-xl p-5 shadow-xs relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-br from-transparent to-amber-200/20 pointer-events-none rounded-bl-3xl"></div>
            <div className="flex items-start gap-2.5 mb-2.5">
              <BookOpen className="w-4 h-4 text-amber-800/80 mt-1" />
              <span className="text-xs font-bold text-amber-900 tracking-wider">【历史文献史料区】</span>
            </div>
            <p className="historical-material text-slate-800 text-sm md:text-base font-medium leading-relaxed indent-8 select-text">
              {currentQuestion.material}
            </p>
            {currentQuestion.materialSource && (
              <p className="text-right text-xs text-slate-400 mt-2 font-serif font-sans">
                —— {currentQuestion.materialSource}
              </p>
            )}
          </div>

          {/* Questions Inputs */}
          <div className="space-y-5 mt-5">
            {currentQuestion.questions.map((sub, idx) => {
              const answerText = answers[sub.subId] || "";
              const subGrade = grades[sub.subId];
              const isGrading = loading[sub.subId];
              const errorText = errors[sub.subId];

              return (
                <div
                  key={sub.subId}
                  className="bg-white border border-slate-200 rounded-xl p-5 hover:border-slate-300 transition-all shadow-xs"
                >
                  {/* Title */}
                  <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-2.5 mb-3.5">
                    <h4 className="text-sm font-semibold text-slate-800 leading-relaxed max-w-xl">
                      {sub.text}
                    </h4>
                    <span className="text-xs font-semibold px-2.5 py-1 rounded bg-slate-100/80 text-slate-600 font-mono flex-shrink-0">
                      分值：{sub.maxScore} 分
                    </span>
                  </div>

                  {/* Hints panel */}
                  <div className="mb-3">
                    <button
                      onClick={() => toggleTip(sub.subId)}
                      className="flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-slate-800 transition-all cursor-pointer"
                    >
                      <Lightbulb className="w-3.5 h-3.5" />
                      <span>{showTips[sub.subId] ? "收起启发思路" : "查看考官启发思路..."}</span>
                    </button>
                    {showTips[sub.subId] && (
                      <div className="mt-2 text-xs text-slate-600 bg-amber-50/55 p-3 rounded-lg border border-amber-100 leading-relaxed font-sans">
                        {currentQuestion.tips}
                      </div>
                    )}
                  </div>

                  {/* Input Textarea */}
                  <div className="space-y-3 relative">
                    <textarea
                      ref={(el) => {
                        textareaRefs.current[sub.subId] = el;
                      }}
                      value={answerText}
                      onChange={(e) => handleAnswerChange(sub.subId, e.target.value)}
                      onFocus={() => setActiveSubId(sub.subId)}
                      placeholder="点此结合史实开始输入你的答案。可以右侧点击【套用史论段落】快速成文..."
                      className="w-full text-slate-800 text-sm bg-slate-50/50 hover:bg-slate-50 border border-slate-200 rounded-xl p-4.5 h-32 focus:outline-none focus:ring-1 focus:ring-slate-800 focus:bg-white transition-all resize-none"
                    ></textarea>

                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-slate-400 font-mono">
                        字数：{answerText.length} 字
                      </span>

                      {/* Grade actions */}
                      <div className="flex items-center gap-2">
                        {subGrade && (
                          <div className="flex items-center gap-1.5 text-xs text-emerald-700 font-semibold mr-1">
                            <Check className="w-4 h-4" />
                            <span>客观分数已锁定</span>
                          </div>
                        )}
                        <button
                          onClick={() => handleGradeSubQuestion(sub)}
                          disabled={isGrading}
                          className={`flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-semibold cursor-pointer shadow-2xs transition-all ${
                            isGrading
                              ? "bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed"
                              : "bg-slate-900 hover:bg-slate-850 text-white"
                          }`}
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>{isGrading ? "正在深度阅卷评分..." : "智能提交拼阅评分"}</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Error display */}
                  {errorText && (
                    <div className="mt-3 p-3 bg-rose-50 border border-rose-100 text-rose-700 rounded-xl text-xs flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                      <span>{errorText}</span>
                    </div>
                  )}

                  {/* Grading Feedback Results */}
                  {subGrade && (
                    <div className="mt-4 border-t border-slate-100 pt-4 space-y-4">
                      {/* Big score indicator */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200/50">
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] bg-slate-800 text-white font-mono px-2 py-0.5 rounded uppercase">
                              MARK REPORT
                            </span>
                            <span className="text-xs text-slate-500 font-medium">考官多维评分卡</span>
                          </div>
                          <p className="text-2xl font-bold text-slate-800 mt-1">
                            {subGrade.score} <span className="text-xs font-normal text-slate-400">/ {sub.maxScore} 分</span>
                          </p>
                        </div>

                        {/* Matching score feedback */}
                        <div className="flex gap-2">
                          <span className={`text-xs px-2.5 py-1 border rounded-lg font-bold ${
                            subGrade.score / sub.maxScore >= 0.85
                              ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                              : subGrade.score / sub.maxScore >= 0.6
                              ? "bg-amber-50 text-amber-700 border-amber-100"
                              : "bg-rose-50 text-rose-700 border-rose-100"
                          }`}>
                            {subGrade.score / sub.maxScore >= 0.85 ? "卓越 (A)" : subGrade.score / sub.maxScore >= 0.6 ? "及格 (B)" : "错题预警 (C)"}
                          </span>
                        </div>
                      </div>

                      {/* Rubric matched results */}
                      <div className="space-y-2">
                        <span className="text-[11px] font-semibold text-slate-500 block">
                          [核心踩分点判定]
                        </span>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          {subGrade.matchPoints.map((item, idx) => (
                            <div
                              key={idx}
                              className={`flex items-start gap-2.5 p-3 rounded-xl border text-xs leading-relaxed ${
                                item.matched
                                  ? "bg-emerald-50/40 border-emerald-100 text-slate-700"
                                  : "bg-rose-50/40 border-rose-100 text-slate-600"
                              }`}
                            >
                              {item.matched ? (
                                <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                              ) : (
                                <XCircle className="w-4 h-4 text-rose-500 flex-shrink-0 mt-0.5" />
                              )}
                              <div>
                                <strong className="font-semibold block text-slate-850">
                                  {item.matched ? "踩中点" : "遗漏点"}：{item.clause}
                                </strong>
                                <span className="text-[11px] text-slate-500 mt-0.5 block">
                                  {item.explanation}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Matches and Missed words list */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50/50 p-3.5 rounded-xl border border-slate-100">
                        <div>
                          <span className="text-[10px] font-bold text-emerald-700 block mb-1">
                            【匹配命中考点词】
                          </span>
                          {subGrade.matchedKeywords.length === 0 ? (
                            <span className="text-xs text-slate-400 font-sans">无匹配</span>
                          ) : (
                            <div className="flex flex-wrap gap-1 mt-1">
                              {subGrade.matchedKeywords.map((w, i) => (
                                <span
                                  key={i}
                                  className="text-[10px] bg-emerald-50 text-emerald-800 border border-emerald-100 px-2 py-0.5 rounded-md font-sans"
                                >
                                  {w}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                        <div>
                          <span className="text-[10px] font-bold text-amber-700 block mb-1">
                            【遗漏缺失词】
                          </span>
                          {subGrade.missedKeywords.length === 0 ? (
                            <span className="text-xs text-slate-400 font-sans">全部命中</span>
                          ) : (
                            <div className="flex flex-wrap gap-1 mt-1">
                              {subGrade.missedKeywords.map((w, i) => (
                                <span
                                  key={i}
                                  className="text-[10px] bg-amber-50 text-amber-805 border border-amber-100 px-2 py-0.5 rounded-md font-sans"
                                >
                                  {w}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Factual diagnosis */}
                      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                        <div className="flex items-center gap-1.5 mb-2">
                          <AlertTriangle className="w-4 h-4 text-slate-700" />
                          <span className="text-xs font-bold text-slate-850">主考官诊断报告：</span>
                        </div>
                        <p className="text-xs text-slate-650 leading-relaxed font-sans">
                          {subGrade.diagnosis}
                        </p>
                      </div>

                      {/* Upgrade advice details */}
                      <div className="bg-amber-50/45 border border-amber-200/40 rounded-xl p-4">
                        <div className="flex items-center gap-1.5 mb-2">
                          <Sparkles className="w-4 h-4 text-amber-800" />
                          <span className="text-xs font-bold text-amber-900">提分升级锦囊：</span>
                        </div>
                        <p className="text-xs text-slate-700 leading-relaxed font-sans">
                          {subGrade.upgradeAdvice}
                        </p>
                      </div>

                      {/* Exemplar review answers template */}
                      <div className="bg-slate-900 text-slate-200 rounded-xl p-4.5 border border-slate-850 font-sans">
                        <div className="flex items-center justify-between gap-2 mb-2 bg-slate-800 -mx-4.5 -mt-4.5 px-4.5 py-2.5 rounded-t-xl border-b border-slate-800">
                          <div className="flex items-center gap-1.5">
                            <FileCheck className="w-4 h-4 text-emerald-400" />
                            <span className="text-xs text-emerald-400 font-bold tracking-wider">
                              【中考标杆满分范文表达】
                            </span>
                          </div>
                          <span className="text-[10px] text-slate-400 font-mono">EXEMPLAR MODEL</span>
                        </div>
                        <p className="text-xs font-medium text-slate-200 loading-relaxed select-text font-serif leading-relaxed italic">
                          {subGrade.exemplarAnswer}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Aggregate Actions Footer */}
        <div className="flex items-center justify-between border-t border-slate-200 pt-5 mt-4">
          <button
            onClick={onExit}
            className="text-xs font-medium text-slate-500 hover:text-slate-850 cursor-pointer bg-slate-100 hover:bg-slate-200 px-4 py-2 rounded-lg transition-all"
          >
            退出练习
          </button>

          <div className="flex items-center gap-3">
            <button
              onClick={handlePrevQuestion}
              disabled={currentIndex === 0}
              className={`flex items-center gap-1 text-xs font-medium px-4 py-2 rounded-lg border cursor-pointer border-slate-200 transition-all ${
                currentIndex === 0
                  ? "opacity-45 cursor-not-allowed"
                  : "bg-white hover:bg-slate-50"
              }`}
            >
              <ChevronLeft className="w-4 h-4" />
              <span>上一题</span>
            </button>

            {currentIndex < questions.length - 1 ? (
              <button
                onClick={handleNextQuestion}
                className="flex items-center gap-1 text-xs font-medium bg-white border border-slate-200 hover:bg-slate-50 px-4 py-2 rounded-lg cursor-pointer transition-all"
              >
                <span>下一题</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <span>已经来到最后一题</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* RIGHT: Structured Draft Board */}
      <div className="w-full xl:w-96 flex-shrink-0 xl:max-h-[85vh] self-start sticky top-4">
        <DraftPaper
          material={currentQuestion.material}
          keywords={currentQuestion.questions.flatMap((q) => q.keywords)}
          onInsertText={handleInsertText}
        />
      </div>
    </div>
  );
};
