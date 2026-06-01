import React from "react";
import { Check, ClipboardList, HelpCircle, Puzzle, CheckCircle2 } from "lucide-react";

interface StepTrackerProps {
  currentStatus: "idle" | "analyzing" | "questions_ready" | "generating_prompt" | "completed" | "error";
}

export default function StepTracker({ currentStatus }: StepTrackerProps) {
  // Map currentStatus to a step index (0 to 3)
  const getStepIndex = () => {
    switch (currentStatus) {
      case "idle":
      case "analyzing":
        return 0;
      case "questions_ready":
        return 1;
      case "generating_prompt":
        return 2;
      case "completed":
        return 3;
      default:
        return 0;
    }
  };

  const activeIndex = getStepIndex();

  const steps = [
    {
      label: "Tiếp nhận ý tưởng",
      description: "Nhập ý tưởng thô và phân loại",
      icon: ClipboardList,
    },
    {
      label: "Khai thác chi tiết",
      description: "Trả lời câu hỏi phản hồi từ AI",
      icon: HelpCircle,
    },
    {
      label: "Biên dịch cấu trúc",
      description: "Tối ưu hóa mô hình & quy trình",
      icon: Puzzle,
    },
    {
      label: "Xuất Prompt tối ưu",
      description: "Bản đặc tả hệ thống hoàn chỉnh",
      icon: CheckCircle2,
    },
  ];

  return (
    <div className="w-full bg-slate-900/60 border border-slate-800 rounded-sm p-5 mb-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2.5 w-2.5">
            {currentStatus === "analyzing" || currentStatus === "generating_prompt" ? (
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
            ) : null}
            <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${currentStatus === "completed" ? "bg-emerald-500" : "bg-indigo-500"}`}></span>
          </span>
          <span className="text-[11px] font-bold uppercase text-slate-400 tracking-wider">
            Tiến trình thiết lập:{" "}
            <span className="text-slate-100 font-bold font-mono">
              {currentStatus === "idle" && "ĐANG CHỜ Ý TƯỞNG"}
              {currentStatus === "analyzing" && "ĐANG PHÂN TÍCH Ý TƯỞNG..."}
              {currentStatus === "questions_ready" && "ĐANG KHAI THÁC THÔNG TIN PHẢN HỒI"}
              {currentStatus === "generating_prompt" && "ĐANG TỐI ƯU HÓA CẤU TRÚC..."}
              {currentStatus === "completed" && "HOÀN THÀNH PROMPT TỐI ƯU"}
              {currentStatus === "error" && "SỰ CỐ BIÊN DỊCH"}
            </span>
          </span>
        </div>

        {/* Mini progress line for visual elegance */}
        <div className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">
          BƯỚC {activeIndex + 1} / {steps.length}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-5">
        {steps.map((step, idx) => {
          const StepIcon = step.icon;
          const isCompleted = idx < activeIndex || (currentStatus === "completed" && idx === 3);
          const isActive = idx === activeIndex && currentStatus !== "completed";

          return (
            <div
              key={idx}
              className={`flex items-start gap-3 p-4 rounded-sm border transition-all duration-200 ${
                isActive
                  ? "bg-indigo-500/10 border-indigo-500 text-slate-100"
                  : isCompleted
                  ? "bg-emerald-500/5 border-emerald-900/40"
                  : "bg-slate-950/40 border-slate-900 opacity-50"
              }`}
            >
              <div
                className={`w-7 h-7 rounded-sm flex items-center justify-center shrink-0 text-xs font-mono font-bold ${
                  isCompleted
                    ? "bg-emerald-600 text-white"
                    : isActive
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-900 text-slate-500 border border-slate-800"
                }`}
              >
                {isCompleted ? <Check className="w-3.5 h-3.5" /> : `0${idx + 1}`}
              </div>
              <div className="min-w-0">
                <h4
                  className={`text-xs font-bold uppercase tracking-wider ${
                    isActive ? "text-indigo-400" : isCompleted ? "text-emerald-400" : "text-slate-400"
                  }`}
                >
                  {step.label}
                </h4>
                <p className="text-[10px] text-slate-500 truncate mt-1 leading-normal">{step.description}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
