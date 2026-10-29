import { Zap } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface BrandIdentityProps {
  className?: string;
  imageClassName?: string;
  textClassName?: string;
}

export default function BrandIdentity({
  className = '',
  textClassName = 'text-gray-950 dark:text-white',
}: BrandIdentityProps) {
  const { i18n } = useTranslation();
  const isEnglish = i18n.language === 'en';
  const companyName = isEnglish ? 'Abu Rama' : 'أبو راما';
  const descriptor = isEnglish ? 'Engineering & Smart Solutions' : 'حلول هندسية وتقنية';

  return (
    <div className={`flex items-center gap-3 ${className}`} aria-label={companyName}>
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 shadow-lg shadow-amber-500/20 md:h-12 md:w-12">
        <Zap className="h-6 w-6 fill-current md:h-7 md:w-7" aria-hidden="true" />
      </span>
      <span className="flex flex-col justify-center text-right leading-none">
        <span className={`text-xl font-extrabold tracking-tight md:text-2xl ${textClassName}`}>
          {companyName}
        </span>
        <span className="mt-1 text-[9px] font-bold tracking-wide text-blue-600 dark:text-blue-400 md:text-[10px]">
          {descriptor}
        </span>
      </span>
    </div>
  );
}
