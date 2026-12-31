import { useRef, useState } from 'react';
import { ImagePlus, Link2, Wand2 } from 'lucide-react';
import { fileToResizedDataUrl } from '../../utils/image';
import { useI18n } from '../../i18n';
import { useApp } from '../../store/AppStore';
import { cn } from '../../utils/cn';

/**
 * Local image upload (resized + compressed to Base64) with an optional URL
 * input and a ready-made placeholder button — used for agency logos, hero
 * banners and vehicle photos.
 */
export function ImageUpload({
  value,
  onChange,
  aspect = 'wide',
  placeholder,
  placeholderLabel,
  hint,
}: {
  value: string;
  onChange: (value: string) => void;
  aspect?: 'square' | 'wide' | 'banner';
  placeholder?: string;
  placeholderLabel?: string;
  hint?: string;
}) {
  const { t } = useI18n();
  const { pushToast } = useApp();
  const inputRef = useRef<HTMLInputElement>(null);
  const [urlDraft, setUrlDraft] = useState('');
  const [busy, setBusy] = useState(false);

  const aspectClass =
    aspect === 'square'
      ? 'aspect-square w-40'
      : aspect === 'banner'
        ? 'aspect-[3/1] w-full max-w-xl'
        : 'aspect-[16/10] w-full max-w-md';

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    try {
      const dataUrl = await fileToResizedDataUrl(file);
      onChange(dataUrl);
      pushToast(t('agency.fleet.uploaded'));
    } catch {
      pushToast(t('common.error'), 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3">
      <div
        className={cn(
          'relative overflow-hidden rounded-2xl border-2 border-dashed border-edge bg-surface dark:border-navy-light dark:bg-navy-deep',
          aspectClass,
        )}
      >
        {value ? (
          <img src={value} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-navy/40 dark:text-slate-500">
            <ImagePlus size={26} />
            <span className="text-xs font-bold">{hint ?? t('agency.fleet.imageHint')}</span>
          </div>
        )}
        {busy && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/70 text-sm font-bold text-navy dark:bg-navy-deep/70 dark:text-white">
            {t('common.loading')}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="hidden"
          onChange={(event) => {
            void handleFile(event.target.files?.[0]);
            event.target.value = '';
          }}
        />
        <button type="button" className="btn-soft !py-2 !text-xs" onClick={() => inputRef.current?.click()}>
          <ImagePlus size={15} />
          {t('agency.fleet.upload')}
        </button>
        {placeholder && placeholderLabel && (
          <button type="button" className="btn-soft !py-2 !text-xs" onClick={() => onChange(placeholder)}>
            <Wand2 size={15} />
            {placeholderLabel}
          </button>
        )}
      </div>

      <div className="flex items-center gap-2">
        <Link2 size={15} className="shrink-0 text-navy/40 dark:text-slate-500" />
        <input
          type="url"
          className="input !py-2 !text-xs"
          placeholder={t('agency.fleet.imageUrlPh')}
          value={urlDraft}
          onChange={(event) => setUrlDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && urlDraft.trim()) {
              onChange(urlDraft.trim());
              setUrlDraft('');
            }
          }}
          onBlur={() => {
            if (urlDraft.trim()) {
              onChange(urlDraft.trim());
              setUrlDraft('');
            }
          }}
        />
      </div>
    </div>
  );
}
