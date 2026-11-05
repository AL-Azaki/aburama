import { Zap } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface BrandIdentityProps {
  className?: string;
  imageClassName?: string;
  textClassName?: string;
}

export default function BrandIdentity({
  className = '',
  textClassName = 'text-slate-900 dark:text-white',
}: BrandIdentityProps) {
  const { i18n } = useTranslation();
  const isEnglish = i18n.language === 'en';
  const companyName = isEnglish ? 'Abu Rama' : 'أبو راما';
  const descriptor = isEnglish ? 'Engineering & Smart Solutions' : 'حلول هندسية وتقنية';

  return (
    <div className={`flex items-center gap-3 ${className}`} aria-label={companyName}>
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500 to-teal-700 text-white shadow-sm shadow-teal-600/20 md:h-11 md:w-11">
        <Zap className="h-5 w-5 fill-current md:h-6 md:w-6" aria-hidden="true" />
      </span>
      <span className="flex flex-col justify-center text-start leading-none">
        <span className={`text-lg font-extrabold tracking-tight md:text-xl ${textClassName}`}>
          {companyName}
        </span>
        <span className="mt-1 text-[10px] font-semibold tracking-wide text-teal-600 dark:text-teal-400">
          {descriptor}
        </span>
      </span>
    </div>
  );
}
