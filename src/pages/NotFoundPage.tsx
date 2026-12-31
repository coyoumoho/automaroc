import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { useI18n } from '../i18n';

export function NotFoundPage() {
  const { t } = useI18n();
  return (
    <div className="flex min-h-screen items-center justify-center bg-surface px-4 dark:bg-navy-deep">
      <div className="card w-full max-w-md p-10 text-center">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Compass size={30} />
        </div>
        <h1 className="text-6xl font-extrabold text-navy dark:text-white">404</h1>
        <p className="mt-3 text-lg font-extrabold text-navy dark:text-white">{t('notFound.title')}</p>
        <p className="text-muted mt-2 text-sm">{t('notFound.text')}</p>
        <Link to="/" className="btn-primary mt-6">
          {t('notFound.home')}
        </Link>
      </div>
    </div>
  );
}
