import React from 'react';
import { AlertTriangle, X } from 'lucide-react';

export const AdminToast = ({ toast }) => {
  if (!toast) return null;
  return (
    <div
      className={`fixed top-5 right-5 z-[60] px-4 py-2.5 rounded-xl text-xs font-bold shadow-2xl border backdrop-blur-xl animate-fade-in ${
        toast.type === 'error'
          ? 'bg-red-950/90 border-red-500/40 text-red-200'
          : 'bg-black/90 border-[#39FF88]/40 text-[#39FF88]'
      }`}
    >
      {toast.text}
    </div>
  );
};

const AdminConfirmModal = ({
  isOpen,
  title = 'Confirm Action',
  message = 'Are you sure you want to proceed?',
  confirmText = 'Confirm',
  danger = true,
  onConfirm,
  onCancel,
}) => {
  if (!isOpen) return null;

  return (
    <div
      onClick={onCancel}
      className="fixed inset-0 z-[70] bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-2xl bg-[#0B0E17] border border-white/15 p-6 space-y-4 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className={`p-2 rounded-xl ${danger ? 'bg-red-500/15 text-red-400' : 'bg-[#39FF88]/15 text-[#39FF88]'}`}>
              <AlertTriangle className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-white">{title}</h3>
          </div>
          <button type="button" onClick={onCancel} className="text-white/60 hover:text-white cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-white/75 leading-relaxed">{message}</p>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-semibold text-white/80 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${
              danger
                ? 'bg-red-500 hover:bg-red-600 text-white'
                : 'bg-[#39FF88] hover:bg-[#52ff97] text-black'
            }`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminConfirmModal;
