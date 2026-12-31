import { useI18n } from '../../i18n';
import { Modal } from './Modal';
import { TriangleAlert } from 'lucide-react';

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel,
  onConfirm,
  onClose,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
  onClose: () => void;
}) {
  const { t } = useI18n();
  return (
    <Modal open={open} onClose={onClose} size="sm">
      <div className="p-6 text-center sm:p-8">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-500 dark:bg-red-500/10">
          <TriangleAlert size={26} />
        </div>
        <h3 className="mb-2 text-lg font-extrabold text-navy dark:text-white">{title}</h3>
        <p className="text-muted mb-6 text-sm leading-relaxed">{message}</p>
        <div className="flex items-center justify-center gap-3">
          <button type="button" className="btn-soft" onClick={onClose}>
            {t('common.cancel')}
          </button>
          <button
            type="button"
            className="rounded-full bg-red-600 px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-red-600/30 transition hover:bg-red-700 active:scale-[.98]"
            onClick={() => {
              onConfirm();
              onClose();
            }}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
}
