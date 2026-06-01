import React, { useState } from "react";
import { ClarifyingQuestion, PromptStructure } from "../types";
import { MessageSquare, ArrowLeft, ArrowRight, Layout, Sparkles, Check, HelpCircle } from "lucide-react";

interface QuestionnaireProps {
  idea: string;
  category: string;
  questions: ClarifyingQuestion[];
  suggestedStructures: PromptStructure[];
  selectedStructureId: string;
  onSelectStructure: (id: string) => void;
  onSubmitAnswers: (answers: ClarifyingQuestion[]) => void;
  onBack: () => void;
  isLoading: boolean;
}

export default function Questionnaire({
  idea,
  category,
  questions,
  suggestedStructures,
  selectedStructureId,
  onSelectStructure,
  onSubmitAnswers,
  onBack,
  isLoading,
}: QuestionnaireProps) {
  // Store answers locally
  const [localQuestions, setLocalQuestions] = useState<ClarifyingQuestion[]>(
    questions.map((q) => ({ ...q, answer: q.answer || "" }))
  );

  const handleTextChange = (id: string, text: string) => {
    setLocalQuestions((prev) =>
      prev.map((q) => (q.id === id ? { ...q, answer: text } : q))
    );
  };

  const handleSelectOption = (id: string, option: string) => {
    setLocalQuestions((prev) =>
      prev.map((q) => (q.id === id ? { ...q, answer: option } : q))
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmitAnswers(localQuestions);
  };

  const selectedStructure = suggestedStructures.find((s) => s.id === selectedStructureId);

  // Check progress
  const answeredCount = localQuestions.filter((q) => q.answer.trim().length > 0).length;
  const isFormComplete = answeredCount === localQuestions.length;

  return (
    <div className="w-full max-w-5xl mx-auto space-y-8">
      {/* Original Idea Read-only summary banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-sm p-5 flex flex-col md:flex-row gap-4 items-start md:items-center justify-between shadow-md">
        <div className="space-y-1">
          <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Ý tưởng của bạn</span>
          <h3 className="text-sm font-semibold text-slate-200 line-clamp-1">"{idea}"</h3>
          <p className="text-[11px] text-slate-400">Định hướng loại hình phát triển: <span className="font-mono text-indigo-400 font-bold uppercase tracking-wider">{category}</span></p>
        </div>
        <button
          type="button"
          onClick={onBack}
          className="text-[11px] uppercase tracking-wider font-bold text-slate-350 hover:text-white bg-slate-950 border border-slate-850 hover:border-slate-700 px-4 py-2 rounded-sm shrink-0 transition-all flex items-center gap-1 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Chỉnh sửa ý tưởng
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Side: Dynamic Suggestion structures */}
        <div className="lg:col-span-4 space-y-6">
          <div className="space-y-3">
            <h3 className="text-[10px] uppercase tracking-widest text-slate-500 font-bold flex items-center gap-1.5">
              <Layout className="w-4 h-4 text-indigo-500" />
              Cấu trúc câu lệnh tối ưu
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Chọn cấu trúc khung sườn biên dịch phù hợp nhất để hướng dẫn AI Studio thiết kế đúng cấu trúc logic tối ưu.
            </p>
          </div>

          <div className="space-y-3">
            {suggestedStructures.map((structure, sIdx) => {
              const isSelected = selectedStructureId === structure.id;
              return (
                <button
                  key={structure.id}
                  type="button"
                  onClick={() => onSelectStructure(structure.id)}
                  className={`w-full text-left p-4 rounded-sm border transition-all cursor-pointer ${
                    isSelected
                      ? "border-indigo-500 bg-indigo-500/10 text-slate-100"
                      : "border-slate-850 bg-slate-900/40 hover:border-slate-700 text-slate-400"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className={`w-1.5 h-1.5 rounded-full ${isSelected ? "bg-indigo-500" : "bg-slate-700"}`} />
                    <span className="font-mono text-[9px] uppercase tracking-wider text-slate-500 font-bold">ST-0{sIdx + 1}</span>
                    <h4 className="text-xs font-bold uppercase tracking-wider">{structure.name}</h4>
                  </div>
                  <p className="text-[10px] text-slate-500 mt-1">{structure.description}</p>
                </button>
              );
            })}
          </div>

          {/* Show the structure block structure summary */}
          {selectedStructure && (
            <div className="bg-slate-900/20 border border-slate-850 rounded-sm p-4 space-y-4">
              <h5 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-relaxed">
                Xem trước Prompt ({selectedStructure.name}):
              </h5>
              <div className="space-y-4">
                {selectedStructure.sections.map((section, sidx) => (
                  <div key={sidx} className="space-y-1 pl-3 border-l-2 border-slate-800">
                    <h6 className="text-xs font-bold text-slate-300 uppercase tracking-wider">{section.title}</h6>
                    <p className="text-[10px] text-slate-400 leading-relaxed">{section.description}</p>
                    <p className="text-[9px] font-semibold text-indigo-400 italic bg-indigo-950/40 border border-indigo-900/30 px-1.5 py-0.5 rounded-sm inline-block mt-1">
                      ⚙️ {section.purpose}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Side: The Interactive Question Elicitation Area */}
        <div className="lg:col-span-8 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-indigo-400" />
              <h3 className="text-xs uppercase tracking-widest text-slate-400 font-bold">
                Làm rõ yêu cầu chi tiết ({answeredCount}/{localQuestions.length} câu)
              </h3>
            </div>
            <span className="text-[9px] font-mono tracking-wider font-bold px-2 py-0.5 rounded-sm bg-slate-900 text-slate-500 border border-slate-850">
              PHẢN HỒI NGƯỢC
            </span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6 flex flex-col">
            <div className="space-y-5">
              {localQuestions.map((q, qidx) => (
                <div
                  key={q.id}
                  className="bg-slate-900/50 border border-slate-800 rounded-sm p-5 space-y-3.5"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-sm bg-indigo-950 border border-indigo-900/30 text-indigo-400 font-mono font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                      0{qidx + 1}
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-xs font-bold text-slate-200 tracking-wide leading-relaxed">{q.question}</h4>
                      <p className="text-[9px] text-slate-500 uppercase tracking-wider font-semibold flex items-center gap-1">
                        <HelpCircle className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                        Ý đồ kiến trúc: {q.context}
                      </p>
                    </div>
                  </div>

                  {/* Quick-fill options suggested answers */}
                  {q.options && q.options.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      <span className="text-[9px] text-slate-500 uppercase tracking-wider font-bold block w-full">💡 Chọn nhanh phản hồi thích hợp nhất:</span>
                      {q.options.map((opt, oidx) => {
                        const isSelected = q.answer === opt;
                        return (
                          <button
                            key={oidx}
                            type="button"
                            onClick={() => handleSelectOption(q.id, opt)}
                            className={`text-[10px] px-3.5 py-1.5 rounded-sm border transition-all cursor-pointer ${
                              isSelected
                                ? "bg-indigo-600 text-white border-indigo-600"
                                : "bg-slate-950 text-slate-400 border border-slate-800 hover:border-slate-700"
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Standard input text for customized responses */}
                  <div className="relative">
                    <input
                      type="text"
                      value={q.answer}
                      onChange={(e) => handleTextChange(q.id, e.target.value)}
                      placeholder="Nhập câu trả lời hoặc tùy biến câu chọn mẫu..."
                      className="w-full text-xs text-slate-200 bg-slate-950 border border-slate-800 rounded-sm p-3 pr-8 focus:border-indigo-500 focus:outline-none transition-all placeholder:text-slate-650"
                    />
                    {q.answer && (
                      <div className="absolute right-3 top-3 text-emerald-400">
                        <Check className="w-4 h-4" />
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Form actions and submission */}
            <div className="bg-slate-900 border border-slate-810 rounded-sm p-4 mt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-[11px] uppercase tracking-wider font-medium text-slate-400">
                {isFormComplete ? (
                  <span className="text-emerald-400 font-bold flex items-center gap-1">
                    ✓ ĐÃ PHẢN HỒI ĐẦY ĐỦ CÂU HỎI! SẴN SÀNG BIÊN DỊCH.
                  </span>
                ) : (
                  <span>Hãy hoàn thiện câu trả lời để đạt hiệu suất cao nhất.</span>
                )}
              </div>
              <button
                type="submit"
                disabled={isLoading}
                className="w-full sm:w-auto h-11 px-6 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs tracking-wider uppercase rounded-sm disabled:opacity-50 hover:translate-y-[-1px] active:translate-y-[1px] transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <Sparkles className="w-4 h-4 animate-spin text-indigo-250" />
                    ĐANG BIÊN DỊCH SYSTEM INTERFACES...
                  </>
                ) : (
                  <>
                    BIÊN DỊCH SYSTEM INSTRUCTIONS
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
