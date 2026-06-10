import React from 'react';
import { CheckCircle2, Trash2, Info } from 'lucide-react';

function ToastNotification({ toast }) {
  if (!toast.show) return null;

  return (
    <div className={`toast-notification ${toast.type}`}>
      {toast.type === 'success' && <CheckCircle2 size={18} />}
      {toast.type === 'error' && <Trash2 size={18} />}
      {toast.type === 'info' && <Info size={18} />}
      <span>{toast.message}</span>
    </div>
  );
}

export default ToastNotification;
