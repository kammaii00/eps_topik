import type { ReactNode } from 'react';
import { useLang } from '../lib/i18n';

interface Props {
  open: boolean;
  children: ReactNode;
  onConfirm: () => void;
  onCancel: () => void;
}

// 브라우저 기본 confirm 대신 쓰는 확인 창
export function ConfirmDialog({ open, children, onConfirm, onCancel }: Props) {
  const { t } = useLang();
  if (!open) return null;
  return (
    <div className="dialog-backdrop" role="dialog" aria-modal="true">
      <div className="dialog">
        <div className="dialog-body">{children}</div>
        <div className="dialog-actions">
          <button type="button" className="btn ghost" onClick={onCancel}>
            {t('cancel')}
          </button>
          <button type="button" className="btn primary" onClick={onConfirm}>
            {t('confirm')}
          </button>
        </div>
      </div>
    </div>
  );
}
