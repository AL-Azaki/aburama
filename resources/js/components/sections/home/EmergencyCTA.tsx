import { useTranslation } from 'react-i18next';
import { useSettings } from '../../../contexts/SettingsContext';
import { ArrowLeft, MessageCircle, ShieldAlert } from 'lucide-react';

export function EmergencyCTA() {
  const { t } = useTranslation();
  const { settings } = useSettings();

  return (
    <section className="relative overflow-hidden bg-slate-950 py-24 text-white">
      <div className="absolute -left-20 -top-20 h-72 w-72 rounded-full bg-amber-500/20 blur-3xl" />
      <div className="container relative mx-auto px-4">
        <div className="mx-auto max-w-4xl rounded-[2rem] border border-white/10 bg-white/[0.06] p-8 text-center shadow-2xl backdrop-blur-xl md:p-14">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20">
            <ShieldAlert className="h-8 w-8" />
          </div>
          <h2 className="mb-5 text-3xl font-black tracking-tight md:text-5xl">{t('home.emergencyTitle')}</h2>
          <p className="mx-auto mb-9 max-w-xl text-base leading-8 text-slate-300 md:text-lg">{t('home.emergencyDesc')}</p>
        <a href={`https://wa.me/${(settings?.whatsappNumber || '966506396004').replace('+', '')}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-3 rounded-2xl bg-emerald-500 px-7 py-4 font-black text-white shadow-xl shadow-emerald-500/20 transition hover:-translate-y-1 hover:bg-emerald-400">
          <MessageCircle className="h-5 w-5" />
          {t('home.emergencyBtn')}
          <ArrowLeft className="h-5 w-5" />
        </a>
        </div>
      </div>
    </section>
  );
}
