import React from "react";
import { ProjectHistoryItem } from "../types";
import { History, Trash2, ArrowRight } from "lucide-react";

interface HistorySidebarProps {
  items: ProjectHistoryItem[];
  onSelectItem: (item: ProjectHistoryItem) => void;
  onDeleteItem: (id: string) => void;
  onClearAll: () => void;
}

export default function HistorySidebar({
  items,
  onSelectItem,
  onDeleteItem,
  onClearAll,
}: HistorySidebarProps) {
  if (items.length === 0) {
    return (
      <div className="bg-slate-900/60 border border-slate-800 rounded-sm p-5 text-center space-y-3">
        <div className="w-9 h-9 rounded-sm bg-slate-950 border border-slate-850 flex items-center justify-center mx-auto text-slate-500">
          <History className="w-4 h-4" />
        </div>
        <h4 className="text-[10px] uppercase font-bold text-slate-400 tracking-widest font-mono">Bản thiết kế trống</h4>
        <p className="text-[10px] text-slate-500 font-light leading-relaxed">
          Các bản câu lệnh hệ thống bạn thiết kế sẽ lưu tại đây để tiện tra cứu lại bất cứ lúc nào.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-sm p-5 shadow-sm space-y-4">
      <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
        <h3 className="text-[10px] uppercase tracking-widest flex items-center gap-1.5 text-slate-400 font-bold">
          <History className="w-4 h-4 text-indigo-400" />
          Lịch sử lưu trữ ({items.length})
        </h3>
        <button
          type="button"
          onClick={onClearAll}
          className="text-[9px] font-bold uppercase tracking-wider text-red-400 bg-red-950/40 border border-red-900/30 hover:border-red-950 hover:bg-red-900/40 px-2 py-0.5 rounded-sm transition-colors cursor-pointer"
        >
          Xóa hết
        </button>
      </div>

      <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
        {items.map((item) => (
          <div
            key={item.id}
            className="group relative border border-slate-850 rounded-sm p-3.5 bg-slate-950/40 hover:bg-slate-950 hover:border-slate-750 transition-all flex flex-col justify-between"
          >
            <div className="space-y-2 pr-6 cursor-pointer" onClick={() => onSelectItem(item)}>
              <div className="flex items-center gap-2">
                <span className="text-[8px] font-mono font-bold px-1.5 py-0.5 rounded-sm bg-indigo-950/50 border border-indigo-900/30 text-indigo-400 uppercase tracking-widest">
                  {item.category ? item.category.split("&")[0].trim() : "PRODUCT"}
                </span>
                <span className="text-[8px] text-slate-550 font-mono">
                  {new Date(item.timestamp).toLocaleTimeString([], { hour: "numeric", minute: "numeric" })}
                </span>
              </div>
              <p className="text-xs font-light text-slate-300 line-clamp-2 leading-relaxed">
                "{item.idea}"
              </p>
            </div>

            <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-slate-900">
              <button
                type="button"
                onClick={() => onSelectItem(item)}
                className="text-[9px] uppercase tracking-wider font-bold text-indigo-400 hover:text-indigo-305 flex items-center gap-0.5 transition-colors cursor-pointer"
              >
                Mở lại cấu trúc
                <ArrowRight className="w-3 h-3" />
              </button>

              <button
                type="button"
                onClick={() => onDeleteItem(item.id)}
                className="w-5 h-5 rounded-sm hover:bg-red-950/50 text-slate-500 hover:text-red-400 flex items-center justify-center border border-transparent hover:border-red-900/30 transition-colors cursor-pointer"
                title="Xóa mục này"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
