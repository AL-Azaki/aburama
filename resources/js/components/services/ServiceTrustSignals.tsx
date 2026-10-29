import React from 'react';
import { ShieldCheck, Award, Zap, CheckCircle2 } from 'lucide-react';
import type { ServiceFlags } from '../../types/service';

interface Stat {
  label: string;
  value: string;
}

interface ServiceTrustSignalsProps {
  stats?: Stat[];
  flags?: ServiceFlags;
  className?: string;
}

export const ServiceTrustSignals: React.FC<ServiceTrustSignalsProps> = ({ 
  stats, 
  flags, 
  className = '' 
}) => {
  const hasStats = stats && stats.length > 0;
  const hasFlags = flags && (flags.isEmergency || flags.isPopular || flags.hasSpecificWarranty);

  if (!hasStats && !hasFlags) {
    return null;
  }

  return (
    <div className={`flex flex-wrap gap-4 ${className}`}>
      {/* Render Service Flags First */}
      {flags?.isEmergency && (
        <div className="flex items-center gap-2 px-3 py-2 bg-rose-50 dark:bg-rose-900/20 text-rose-700 dark:text-rose-400 rounded-lg border border-rose-100 dark:border-rose-900/50">
          <Zap className="w-5 h-5 flex-shrink-0" />
          <span className="font-semibold text-sm">خدمة طوارئ</span>
        </div>
      )}
      
      {flags?.isPopular && (
        <div className="flex items-center gap-2 px-3 py-2 bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 rounded-lg border border-amber-100 dark:border-amber-900/50">
          <Award className="w-5 h-5 flex-shrink-0" />
          <span className="font-semibold text-sm">الأكثر طلباً</span>
        </div>
      )}
      
      {flags?.hasSpecificWarranty && (
        <div className="flex items-center gap-2 px-3 py-2 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 rounded-lg border border-blue-100 dark:border-blue-900/50">
          <ShieldCheck className="w-5 h-5 flex-shrink-0" />
          <span className="font-semibold text-sm">متابعة بعد التنفيذ</span>
        </div>
      )}

      {/* Render Global Stats */}
      {stats?.map((stat, idx) => (
        <div key={idx} className="flex items-center gap-2 px-3 py-2 bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg border border-gray-100 dark:border-gray-700">
          <CheckCircle2 className="w-5 h-5 text-success flex-shrink-0" />
          <div className="flex items-baseline gap-1.5">
            <span className="font-bold">{stat.value}</span>
            <span className="text-sm">{stat.label}</span>
          </div>
        </div>
      ))}
    </div>
  );
};
