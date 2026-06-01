import React, { useState } from "react";
import { Clipboard, Check, RefreshCw, Layers, CheckSquare, Info } from "lucide-react";

interface PromptViewerProps {
  idea: string;
  category: string;
  finalPrompt: string;
  promptExplanation: string;
  onReset: () => void;
}

export default function PromptViewer({
  idea,
  category,
  finalPrompt,
  promptExplanation,
  onReset,
}: PromptViewerProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(finalPrompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Không thể sao chép:", err);
    }
  };

  const bulletPointsExplanation = promptExplanation
    ? promptExplanation.split("\n").filter((p) => p.trim())
    : [];

  return (
    <div className="w-full max-w-5xl mx-auto space-y-8">
      {/* Visual Congratulations and App type banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-sm p-6 md:p-8 flex flex-col md:flex-row gap-6 items-start md:items-center justify-between shadow-md">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-sm text-[9px] font-mono font-bold bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 uppercase tracking-widest">
            Biên dịch thành công
          </div>
          <h3 className="text-xl font-light text-white tracking-wider uppercase">
            System Instructions đã xong
          </h3>
          <p className="text-xs text-slate-400 max-w-xl leading-relaxed">
            Prompt này đã được tùy chỉnh cấu trúc tối ưu hóa nâng cao, phù hợp tuyệt đối với cơ chế biên dịch mã nguồn của Google AI Studio. 
            Hãy bấm sao chép và dán vào ô <strong className="text-indigo-400">System Instructions</strong> ở thanh sườn bên phải của giao diện AI Studio.
          </p>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="w-full md:w-auto h-11 px-5 bg-slate-950 border border-slate-800 hover:border-slate-700 hover:bg-slate-900 text-slate-350 hover:text-white rounded-sm font-bold text-[10px] uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Tạo prompt mới
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left column (7 cols): The Compiled Prompt Viewer */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-[10px] uppercase tracking-widest text-slate-505 font-bold flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-indigo-500" />
              Nội dung Câu lệnh Hệ thống (Copy-paste)
            </h4>
            <span className="text-[9px] font-mono uppercase tracking-wider text-slate-500 font-bold">tiếng Anh để mô hình hiểu tốt nhất</span>
          </div>

          <div className="relative rounded-sm overflow-hidden border border-slate-800 shadow-xl">
            {/* Window chrome header */}
            <div className="bg-slate-900 px-4 py-3 flex items-center justify-between text-slate-400 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
                <span className="text-[10px] text-slate-550 font-mono ml-2">system_instructions.md</span>
              </div>

              <button
                type="button"
                onClick={handleCopy}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-sm text-[10px] uppercase tracking-wider font-bold transition-all cursor-pointer ${
                  copied
                    ? "bg-emerald-600 text-white"
                    : "bg-indigo-600 hover:bg-indigo-550 text-white"
                }`}
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    Đã sao chép!
                  </>
                ) : (
                  <>
                    <Clipboard className="w-3.5 h-3.5" />
                    Sao chép prompt
                  </>
                )}
              </button>
            </div>

            {/* Main scrollable text content */}
            <div className="bg-slate-950 text-slate-300 p-5 font-mono text-[11px] leading-relaxed max-h-[550px] overflow-y-auto whitespace-pre-wrap select-all selection:bg-indigo-500/30">
              {finalPrompt}
            </div>
          </div>
        </div>

        {/* Right column (4 cols): Explanations of prompt optimizations in Vietnamese */}
        <div className="lg:col-span-4 space-y-6">
          <div className="space-y-2">
            <h4 className="text-[10px] uppercase tracking-widest text-slate-500 font-bold flex items-center gap-1.5">
              <CheckSquare className="w-4 h-4 text-indigo-400" />
              Điểm kỹ thuật tối ưu hóa cài cắm
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed font-light">
              Các thiết lập đặc thù đã được tích hợp tự động vào Prompt để đảm bảo AI Studio Builder hiểu rõ cấu trúc dự án:
            </p>
          </div>

          <div className="space-y-3.5">
            {bulletPointsExplanation.map((point, pidx) => {
              // Clean item markings (like - or * or numbers)
              const cleanText = point.replace(/^[\s-*•\d.]+/g, "").trim();
              if (!cleanText) return null;

              return (
                <div key={pidx} className="bg-slate-900/40 border border-slate-850 rounded-sm p-4 flex items-start gap-3 shadow-md">
                  <div className="w-5 h-5 rounded-sm bg-indigo-950 border border-indigo-900/30 text-indigo-400 text-xs flex items-center justify-center shrink-0 mt-0.5">
                    <Info className="w-3.5 h-3.5" />
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed font-light">{cleanText}</p>
                </div>
              );
            })}
          </div>

          <div className="bg-slate-950 rounded-sm p-5 text-slate-400 space-y-3 text-xs border border-slate-800">
            <h5 className="font-semibold text-slate-200 uppercase tracking-wider text-[10px] text-indigo-400 block border-b border-slate-900 pb-2">
              🚀 CÁCH TRIỂN KHAI TIẾP THEO
            </h5>
            <ol className="list-decimal pl-4 space-y-2 leading-relaxed text-slate-400 font-mono text-[10px]">
              <li>Mở dự án mới trên <a href="https://ai.studio/build" target="_blank" rel="noopener noreferrer" className="text-indigo-400 underline font-semibold">AI Studio</a>.</li>
              <li>Mở thanh sườn bên phải của IDE.</li>
              <li>Dán nội dung Prompt đã sao chép ở trái vào ô <span className="text-indigo-300">System Instructions</span>.</li>
              <li>Nhấp gửi tin nhắn đầu tiên <span className="text-indigo-300">"Build this application please."</span> để kích hoạt trình chuyển đổi.</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
