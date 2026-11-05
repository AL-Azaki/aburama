import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, AlertCircle, Shield, ArrowLeft, ArrowRight } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import { ApiClient } from '../../lib/api';
import { useSettings, useAuth } from '../../contexts';
import BrandIdentity from '../../components/common/BrandIdentity';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';

export default function Login() {
  const { settings } = useSettings();
  const { login } = useAuth();
  const { i18n } = useTranslation();
  const isAr = i18n.language === 'ar';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const siteName = settings?.siteName || (isAr ? 'أبو راما' : 'Abu Rama');
  const SubmitArrow = isAr ? ArrowLeft : ArrowRight;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await ApiClient.post<{ user: { id: number; name: string; email: string }; token: string }>('/login', {
        email,
        password,
      });

      login(res.data.token, res.data.user);

      navigate('/admin/dashboard');
    } catch (err: unknown) {
      console.error(err);
      // Let global interceptor handle 500s and network errors via toast.
      // We only handle client-side auth validation errors here.
      const axiosErr = err as { response?: { status?: number; data?: { message?: string } } };
      if (axiosErr.response && axiosErr.response.status && axiosErr.response.status >= 400 && axiosErr.response.status < 500) {
        setError(
          axiosErr.response?.data?.message ||
            (isAr ? 'بيانات الدخول غير صحيحة. يرجى التحقق والمحاولة مرة أخرى.' : 'Invalid login credentials. Please check and try again.')
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>{isAr ? `تسجيل الدخول - ${siteName}` : `Sign In - ${siteName}`}</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <div className="w-full max-w-[420px]">
        {/* Mobile Brand Header (hidden on lg since left panel shows it) */}
        <div className="flex flex-col items-center text-center mb-6 lg:hidden">
          <BrandIdentity className="justify-center mb-2" />
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8">
          {/* Card Header */}
          <div className="mb-6">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-teal-50 dark:bg-teal-500/10 text-teal-700 dark:text-teal-300 border border-teal-200/60 dark:border-teal-500/20 text-xs font-semibold mb-3">
              <Shield className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isAr ? 'بوابة المشرفين' : 'Administrator Access'}</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              {isAr ? 'تسجيل الدخول إلى لوحة التحكم' : 'Sign in to Admin Console'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
              {isAr
                ? `أدخل بيانات حسابك للوصول إلى نظام إدارة ${siteName}`
                : `Enter your credentials to access the ${siteName} management workspace`}
            </p>
          </div>

          {error && (
            <div
              className="mb-5 bg-rose-50 dark:bg-rose-500/10 border border-rose-200/80 dark:border-rose-500/25 text-rose-700 dark:text-rose-300 px-3.5 py-3 rounded-xl text-xs sm:text-sm font-medium flex items-start gap-2.5"
              role="alert"
            >
              <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label
                htmlFor="email"
                className="block text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                {isAr ? 'البريد الإلكتروني' : 'Email Address'}{' '}
                <span className="text-rose-500" aria-hidden="true">
                  *
                </span>
              </label>
              <Input
                id="email"
                name="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                leftIcon={<Mail className="w-4 h-4" />}
                dir="ltr"
                inputSize="lg"
                placeholder="admin@aburama.com"
                aria-invalid={!!error}
                autoComplete="email"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                {isAr ? 'كلمة المرور' : 'Password'}{' '}
                <span className="text-rose-500" aria-hidden="true">
                  *
                </span>
              </label>
              <Input
                id="password"
                name="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                leftIcon={<Lock className="w-4 h-4" />}
                dir="ltr"
                inputSize="lg"
                placeholder="••••••••"
                aria-invalid={!!error}
                autoComplete="current-password"
              />
            </div>

            <div className="pt-1">
              <Button
                type="submit"
                loading={loading}
                fullWidth
                size="lg"
                rightIcon={!loading ? <SubmitArrow className="w-4 h-4" /> : undefined}
              >
                {isAr ? 'الدخول للوحة التحكم' : 'Sign In to Dashboard'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
