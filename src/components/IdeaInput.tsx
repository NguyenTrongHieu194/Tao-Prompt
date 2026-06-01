import React, { useState } from "react";
import { Lightbulb, Sparkles, Send, Database, Compass, Smartphone, Terminal } from "lucide-react";

interface IdeaInputProps {
  onSubmit: (idea: string, category: string) => void;
  isLoading: boolean;
}

const CATEGORIES = [
  { id: "Database & Full Stack", name: "Dữ liệu & Full-stack", icon: Database, desc: "Ứng dụng quản lý, lưu trữ bền vững (Firestore/Local)." },
  { id: "Agentic & Chatbot", name: "Trực quan & Chatbot", icon: Terminal, desc: "Trợ lý ảo, chat đàm thoại, xử lý tài liệu." },
  { id: "Utility & Tool", name: "Công cụ & Tiện ích", icon: Smartphone, desc: "Tiện ích nhỏ, tính toán, xử lý file." },
  { id: "External Service Integrations", name: "Tích hợp API ngoài", icon: Compass, desc: "Gọi API bên thứ ba, Bản đồ, Lịch biểu." },
];

const SUGGESTIONS = [
  { text: "Ứng dụng theo dõi thói quen có đếm chuỗi ngày (streaks) và lưu offline.", category: "Utility & Tool" },
  { text: "Trợ lý sức khỏe gia đình ghi chép thực đơn, tính toán lượng calo hằng ngày.", category: "Database & Full Stack" },
  { text: "Hộp công cụ xử lý tệp tin CSV doanh thu và vẽ biểu đồ phân tích trực quan.", category: "Utility & Tool" },
  { text: "Hệ thống lịch hẹn đặt bàn thông minh cho nhà hàng tích hợp bản đồ địa điểm.", category: "External Service Integrations" },
];

export default function IdeaInput({ onSubmit, isLoading }: IdeaInputProps) {
  const [idea, setIdea] = useState("");
  const [category, setCategory] = useState("Database & Full Stack");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (idea.trim()) {
      onSubmit(idea.trim(), category);
    }
  };

  const handleSuggestionClick = (text: string, cat: string) => {
    setIdea(text);
    setCategory(cat);
  };

  return (
    <div className="w-full max-w-3xl mx-auto space-y-8">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-light text-white tracking-widest uppercase sm:text-3xl">
          Chào mừng đến với PromptArchitect
        </h2>
        <p className="text-slate-400 text-sm max-w-xl mx-auto leading-relaxed">
          Nhập ý tưởng sơ bộ cho ứng dụng mà bạn muốn xây dựng trên Google AI Studio. 
          Hệ thống sẽ đồng hành cùng bạn làm rõ yêu cầu trước khi biên soạn System Instructions tối tân.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-slate-900/50 rounded-sm border border-slate-800 p-6 space-y-6">
        {/* Category selector */}
        <div className="space-y-3">
          <label className="text-[10px] uppercase tracking-wider text-slate-500 font-bold block">
            1. Chọn phân loại định hướng ứng dụng
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              const isSelected = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`flex items-start gap-3 p-3.5 rounded-sm border text-left transition-all cursor-pointer ${
                    isSelected
                      ? "border-indigo-500 bg-indigo-500/10 text-slate-100"
                      : "border-slate-800 hover:border-slate-700 bg-slate-950 text-slate-400"
                  }`}
                >
                  <div className={`w-8 h-8 rounded-sm flex items-center justify-center shrink-0 mt-0.5 ${
                    isSelected ? "bg-indigo-600 text-white" : "bg-slate-900 text-slate-400 border border-slate-800"
                  }`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider">{cat.name}</h4>
                    <p className="text-[10px] text-slate-500 mt-1 leading-relaxed">{cat.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Textarea input */}
        <div className="space-y-3">
          <label htmlFor="idea-box" className="text-[10px] uppercase tracking-wider text-slate-500 font-bold block flex justify-between">
            <span>2. Định hình ý tưởng cốt lõi sơ bộ</span>
            <span className="text-[9px] text-slate-500 normal-case font-mono font-bold tracking-normal">Bản thảo thô có thể ngắn gọn</span>
          </label>
          <div className="relative">
            <textarea
              id="idea-box"
              required
              rows={4}
              value={idea}
              onChange={(e) => setIdea(e.target.value)}
              placeholder="Ví dụ: Tôi muốn xây một app quản lý công việc Todo list, có thêm các tab phân loại công việc theo mức độ khẩn cấp, hỗ trợ xuất báo cáo hoàn thành..."
              className="w-full text-xs text-slate-200 bg-slate-950 border border-slate-800 rounded-sm p-4 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none transition-all placeholder:text-slate-650 font-sans"
            />
            <div className="absolute bottom-3 right-3 text-slate-500 text-[10px] bg-slate-900 px-2 py-0.5 rounded border border-slate-800 font-mono">
              {idea.length} ch
            </div>
          </div>
        </div>

        {/* Submit */}
        <div className="pt-2">
          <button
            type="submit"
            disabled={isLoading || !idea.trim()}
            className="w-full h-11 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs tracking-wider uppercase rounded-sm disabled:opacity-50 hover:translate-y-[-1px] active:translate-y-[1px] transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            {isLoading ? (
              <>
                <Sparkles className="w-4 h-4 animate-spin text-indigo-200" />
                ĐANG PHÂN TÍCH CẤU TRÚC GỢI Ý...
              </>
            ) : (
              <>
                <Send className="w-3.5 h-3.5" />
                TIẾP TỤC: BẮT ĐẦU KHAI THÁC THÔNG TIN
              </>
            )}
          </button>
        </div>
      </form>

      {/* Suggested Quick Starts */}
      <div className="space-y-3.5">
        <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-1.5 justify-center">
          <Lightbulb className="w-3.5 h-3.5 text-indigo-400" />
          Nhập nhanh từ các ý tưởng mẫu
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {SUGGESTIONS.map((s, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleSuggestionClick(s.text, s.category)}
              className="text-left p-4 rounded-sm border border-slate-800 bg-slate-900/40 hover:bg-slate-900 hover:border-slate-700 transition-all text-xs text-slate-300 flex flex-col justify-between h-24 hover:-translate-y-[1px] cursor-pointer"
            >
              <p className="line-clamp-2 leading-relaxed font-light">"{s.text}"</p>
              <span className="text-[9px] font-mono tracking-wider uppercase font-bold text-indigo-400 bg-indigo-950/40 border border-indigo-900/30 px-1.5 py-0.5 rounded mt-2">
                {s.category}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
