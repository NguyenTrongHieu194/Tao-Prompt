import React, { useState, useEffect } from "react";
import Header from "./components/Header";
import StepTracker from "./components/StepTracker";
import IdeaInput from "./components/IdeaInput";
import Questionnaire from "./components/Questionnaire";
import PromptViewer from "./components/PromptViewer";
import HistorySidebar from "./components/HistorySidebar";
import { PromptSession, ProjectHistoryItem, ClarifyingQuestion } from "./types";
import { HelpCircle, AlertTriangle, RefreshCw, Cpu, Layers } from "lucide-react";

export default function App() {
  const [session, setSession] = useState<PromptSession | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [history, setHistory] = useState<ProjectHistoryItem[]>([]);

  // Load history from localStorage on startup
  useEffect(() => {
    try {
      const stored = localStorage.getItem("prompt_architect_history");
      if (stored) {
        setHistory(JSON.parse(stored));
      }
    } catch (err) {
      console.error("Không thể khôi phục lịch sử từ localStorage:", err);
    }
  }, []);

  // Save history helper
  const saveHistory = (newHistory: ProjectHistoryItem[]) => {
    setHistory(newHistory);
    try {
      localStorage.setItem("prompt_architect_history", JSON.stringify(newHistory));
    } catch (err) {
      console.error("Không thể ghi vào localStorage:", err);
    }
  };

  /**
   * Action 1: Post raw idea to server for specialized questions generation.
   */
  const handleStartSession = async (idea: string, category: string) => {
    setIsLoading(true);
    // Create pre-session to display the steps transition
    setSession({
      id: Date.now().toString(),
      idea,
      category,
      status: "analyzing",
      questions: [],
      suggestedStructures: [],
      selectedStructureId: "",
    });

    try {
      const response = await fetch("/api/analyze-idea", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idea, category }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      setSession((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          status: "questions_ready",
          questions: data.questions.map((q: any) => ({ ...q, answer: "" })),
          suggestedStructures: data.suggestedStructures,
          selectedStructureId: data.suggestedStructures?.[0]?.id || "",
        };
      });
    } catch (err: any) {
      console.error("Lỗi khi gửi ý tưởng:", err);
      setSession((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          status: "error",
          errorMessage: err.message || "Không thể phân tích ý tưởng. Vui lòng kết nối API hoặc tải lại trang.",
        };
      });
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Action 2: Change selected Prompt structure theme.
   */
  const handleSelectStructure = (structureId: string) => {
    setSession((prev) => {
      if (!prev) return null;
      return { ...prev, selectedStructureId: structureId };
    });
  };

  /**
   * Action 3: Post answers and structure preference to compile the finished System Instruction.
   */
  const handleSubmitAnswers = async (questionsWithAnswers: ClarifyingQuestion[]) => {
    if (!session) return;

    setIsLoading(true);
    setSession((prev) => {
      if (!prev) return null;
      return { ...prev, status: "generating_prompt" };
    });

    try {
      const response = await fetch("/api/generate-prompt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idea: session.idea,
          category: session.category,
          questions: questionsWithAnswers,
          selectedStructureId: session.selectedStructureId,
          suggestedStructures: session.suggestedStructures,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      setSession((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          status: "completed",
          finalPrompt: data.finalPrompt,
          promptExplanation: data.promptExplanation,
        };
      });

      // Save to local history
      const historyItem: ProjectHistoryItem = {
        id: session.id,
        idea: session.idea,
        category: session.category,
        timestamp: new Date().toISOString(),
        finalPrompt: data.finalPrompt,
      };

      // Filter out duplicates if same ID
      const updatedHistory = [historyItem, ...history.filter((h) => h.id !== session.id)];
      saveHistory(updatedHistory);
    } catch (err: any) {
      console.error("Lỗi khi tổng hợp prompt:", err);
      setSession((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          status: "error",
          errorMessage: err.message || "Gặp sự cố khi tổng hợp prompt hệ thống. Vui lòng thử lại.",
        };
      });
    } finally {
      setIsLoading(false);
    }
  };

  // History controls
  const handleSelectItemFromHistory = (item: ProjectHistoryItem) => {
    setSession({
      id: item.id,
      idea: item.idea,
      category: item.category,
      status: "completed",
      questions: [],
      suggestedStructures: [],
      selectedStructureId: "",
      finalPrompt: item.finalPrompt,
      promptExplanation: "Được khôi phục từ lịch sử thiết kế cục bộ của bạn.",
    });
  };

  const handleDeleteHistoryItem = (id: string) => {
    const updated = history.filter((h) => h.id !== id);
    saveHistory(updated);
    if (session && session.id === id) {
      setSession(null);
    }
  };

  const handleClearHistory = () => {
    if (confirm("Bạn có chắc chắn muốn xóa toàn bộ lịch sử biên dịch? Sau khi xóa không thể khôi phục.")) {
      saveHistory([]);
    }
  };

  const handleResetSession = () => {
    setSession(null);
  };

  const currentStatus = session ? session.status : "idle";

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans flex flex-col">
      <Header />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8 space-y-6">
        {/* Step progress bar tracker */}
        <StepTracker currentStatus={currentStatus} />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Main Content Area (Column ratio changes if idle) */}
          <div className={currentStatus === "idle" ? "lg:col-span-8 space-y-8" : "lg:col-span-12 space-y-8"}>
            
            {/* Status: IDLE */}
            {currentStatus === "idle" && (
              <IdeaInput onSubmit={handleStartSession} isLoading={isLoading} />
            )}

            {/* Status: ANALYZING / LOADING */}
            {currentStatus === "analyzing" && (
              <div className="bg-slate-900 border border-slate-800 rounded-sm p-12 text-center shadow-xl flex flex-col items-center justify-center space-y-6 min-h-[300px]">
                <div className="relative">
                  <div className="w-16 h-16 rounded-sm bg-indigo-950 border border-indigo-900/30 animate-spin flex items-center justify-center">
                    <Cpu className="w-7 h-7 text-indigo-400" />
                  </div>
                  <span className="absolute -bottom-1 -right-1 flex h-4 w-4">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-4 w-4 bg-indigo-600"></span>
                  </span>
                </div>
                <div className="space-y-2">
                  <h3 className="text-base font-light uppercase tracking-widest text-slate-100">Đang kiến giải cấu trúc và phân tích ý tưởng...</h3>
                  <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed font-light">
                    Mô hình chuyên dụng <strong className="text-slate-350 font-mono">gemini-3.5-flash</strong> đang phân tích cấu trúc, xác định phong cách biên dịch tối ưu và biên soạn danh sách câu hỏi khai thác chuyên sâu về ý tưởng của bạn.
                  </p>
                </div>
                <div className="flex gap-1.5 items-center justify-center text-[10px] text-indigo-400 bg-indigo-950/40 border border-indigo-900/30 px-3.5 py-1.5 rounded-sm font-mono font-bold uppercase tracking-wider">
                  ⚡ ỔN ĐỊNH QUY TRÌNH BIÊN DỊCH
                </div>
              </div>
            )}

            {/* Status: QUESTIONS_READY */}
            {currentStatus === "questions_ready" && session && (
              <Questionnaire
                idea={session.idea}
                category={session.category}
                questions={session.questions}
                suggestedStructures={session.suggestedStructures}
                selectedStructureId={session.selectedStructureId}
                onSelectStructure={handleSelectStructure}
                onSubmitAnswers={handleSubmitAnswers}
                onBack={handleResetSession}
                isLoading={isLoading}
              />
            )}

            {/* Status: COMPILING / GENERATING PROMPT */}
            {currentStatus === "generating_prompt" && (
              <div className="bg-slate-900 border border-slate-800 rounded-sm p-12 text-center shadow-xl flex flex-col items-center justify-center space-y-6 min-h-[300px]">
                <div className="relative">
                  <div className="w-16 h-16 rounded-sm bg-indigo-950 border border-indigo-900/30 animate-pulse flex items-center justify-center">
                    <Layers className="w-7 h-7 text-indigo-400" />
                  </div>
                  <span className="absolute -bottom-1 -right-1 flex h-4 w-4">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-4 w-4 bg-indigo-600"></span>
                  </span>
                </div>
                <div className="space-y-2">
                  <h3 className="text-base font-light uppercase tracking-widest text-slate-100">Đang biên dịch & tối ưu hóa System Instructions...</h3>
                  <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed font-light">
                    Tổng kết toàn bộ phản hồi khai thác chi tiết, lồng ghép các nguyên lý chống tràn/vô hạn re-render, chuẩn hóa cấu hình CSS/Icon và tích hợp các rule AI Studio chuyên sâu.
                  </p>
                </div>
                <div className="flex gap-1.5 items-center justify-center text-[10px] text-indigo-400 bg-indigo-950/40 border border-indigo-900/30 px-3.5 py-1.5 rounded-sm font-mono font-bold uppercase tracking-wider">
                  🛠️ Đang sinh mã English Prompt chuẩn công nghiệp
                </div>
              </div>
            )}

            {/* Status: COMPLETED */}
            {currentStatus === "completed" && session && (
              <PromptViewer
                idea={session.idea}
                category={session.category}
                finalPrompt={session.finalPrompt || ""}
                promptExplanation={session.promptExplanation || ""}
                onReset={handleResetSession}
              />
            )}

            {/* Status: ERROR */}
            {currentStatus === "error" && session && (
              <div className="bg-slate-900 border border-red-900/40 rounded-sm p-8 text-center shadow-md flex flex-col items-center justify-center space-y-4 max-w-xl mx-auto">
                <div className="w-12 h-12 rounded-sm bg-red-950/50 border border-red-900/40 text-red-400 flex items-center justify-center">
                  <AlertTriangle className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-xs font-bold uppercase tracking-widest text-slate-100">Đã xảy ra sự cố lỗi</h3>
                  <p className="text-xs text-red-400 leading-relaxed max-w-sm">
                    {session.errorMessage}
                  </p>
                </div>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => handleStartSession(session.idea, session.category)}
                    className="h-10 px-4 bg-red-805 bg-red-600 hover:bg-red-500 text-white font-bold text-[10px] uppercase tracking-wider rounded-sm transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Thử lại ngay
                  </button>
                  <button
                    type="button"
                    onClick={handleResetSession}
                    className="h-10 px-4 bg-slate-950 border border-slate-800 text-slate-400 font-bold text-[10px] uppercase tracking-wider rounded-sm hover:-translate-y-[1px] hover:text-white transition-all cursor-pointer"
                  >
                    Làm lại từ đầu
                  </button>
                </div>
              </div>
            )}

          </div>

          {/* Sidebar right column (Only visible if IDLE and has items) */}
          {currentStatus === "idle" && (
            <div className="lg:col-span-4 space-y-6">
              <HistorySidebar
                items={history}
                onSelectItem={handleSelectItemFromHistory}
                onDeleteItem={handleDeleteHistoryItem}
                onClearAll={handleClearHistory}
              />

              <div className="bg-slate-900/60 border border-slate-800 rounded-sm p-5 space-y-3.5">
                <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
                  <HelpCircle className="w-4 h-4 text-indigo-400" />
                  Quy ước tối ưu hóa là gì?
                </h4>
                <p className="text-[11px] text-slate-400 leading-relaxed font-light">
                  Trình khởi tạo của AI Studio đôi khi gặp lỗi biên dịch nghiêm trọng nếu nhận được một ý tưởng quá thô sơ.
                </p>
                <p className="text-[11px] text-slate-350 leading-relaxed font-medium">
                  Prompt Architect giải quyết triệt để vấn đề này bằng cách chèn sẵn các rào cản quy chuẩn phát triển (TypeScript, Tailwind, Named Lucide, No infinite loop re-renders) nhằm bảo chứng tiến trình dựng ứng dụng sắc nét vượt bậc.
                </p>
              </div>
            </div>
          )}
        </div>
      </main>

      <footer className="border-t border-slate-900 bg-slate-950 py-6 text-center text-[10px] font-mono tracking-widest text-slate-500 mt-12">
        <div className="max-w-6xl mx-auto px-4 space-y-1">
          <p>© 2026 PROMPTARCHITECT. ĐƯỢC KIẾN TẠO TỐI ƯU CHO GOOGLE AI STUDIO BUILD.</p>
          <p className="text-slate-650 font-light tracking-wide text-[9px]">
            ỨNG DỤNG VẬN HÀNH HOÀN TOÀN SERVER-SIDE AN TOÀN • LƯU TRỮ CỤC BỘ BẢO MẬT CHO NGƯỜI DÙNG.
          </p>
        </div>
      </footer>
    </div>
  );
}
