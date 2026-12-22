import { Check, Sparkles, X } from 'lucide-react'
import { useDesignStore } from '../store/useDesignStore'

/** 全局轻提示：操作成功、信息提示与错误反馈 */
export function ToastHost() {
  const toasts = useDesignStore((s) => s.toasts)
  return (
    <div className="toast-host" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`app-toast is-${t.kind}`} role="status">
          <span className="app-toast-ico">
            {t.kind === 'success' ? <Check size={13} strokeWidth={2.8} /> : t.kind === 'error' ? <X size={13} strokeWidth={2.8} /> : <Sparkles size={13} strokeWidth={2} />}
          </span>
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  )
}
