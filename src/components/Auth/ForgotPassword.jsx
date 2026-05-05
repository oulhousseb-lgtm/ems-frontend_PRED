// ============================================================
// FICHIER : src/components/Auth/ForgotPassword.jsx
// ============================================================
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import { Mail, Scale, ArrowLeft, Send, CheckCircle, AlertCircle } from 'lucide-react';
import LanguageSwitcher from '../Common/LanguageSwitcher';

const ForgotPassword = () => {
  const { t, i18n } = useTranslation();
  const { forgotPassword } = useAuth();

  const currentLang = i18n.language === 'ar' ? 'ar' : 'fr';
  const isRTL = currentLang === 'ar';

  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [resetLink, setResetLink] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!email.trim()) {
      setError(currentLang === 'ar' ? 'يرجى إدخال البريد الإلكتروني' : 'Veuillez entrer votre adresse email');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const result = await forgotPassword(email);
      
      if (result.success) {
        setSent(true);
        // Récupérer le lien depuis la réponse
        if (result.resetLink) {
          setResetLink(result.resetLink);
        }
      } else {
        setError(result.error || (currentLang === 'ar' ? 'خطأ في إرسال البريد الإلكتروني' : 'Erreur lors de l\'envoi de l\'email'));
      }
    } catch (err) {
      setError(currentLang === 'ar' ? 'حدث خطأ غير متوقع' : 'Une erreur inattendue est survenue');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-8 bg-gradient-to-br from-slate-50 via-white to-slate-100">
      <div className="fixed top-4 right-4 z-50">
        <LanguageSwitcher />
      </div>

      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-primary to-primary-light rounded-xl mb-4 shadow-lg">
            <Scale className="w-9 h-9 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-primary mb-1">PRED</h1>
          <p className="text-gray-500 text-sm">{t('platform_subtitle')}</p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
          <h2 className="text-xl font-semibold text-gray-800 mb-2 text-center">
            {t('forgot_password_title')}
          </h2>
          <p className="text-gray-500 text-sm text-center mb-6">
            {t('forgot_password_desc')}
          </p>

          {!sent ? (
            <>
              {error && (
                <div className={`mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-700 text-sm ${isRTL ? 'flex-row-reverse text-right' : ''}`}>
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className={`block text-sm font-medium text-gray-700 mb-1 ${isRTL ? 'text-right' : ''}`}>
                    {t('email')}
                  </label>
                  <div className="relative">
                    <Mail className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400`} />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => { setEmail(e.target.value); if (error) setError(''); }}
                      className={`w-full ${isRTL ? 'pr-10 pl-4 text-right' : 'pl-10 pr-4'} py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors`}
                      placeholder={t('email_placeholder')}
                      required
                      autoComplete="email"
                      disabled={loading}
                      dir="ltr"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2 bg-primary hover:bg-primary-dark text-white font-medium py-2.5 px-4 rounded-lg transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <>
                      <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                      <span>{t('sending')}</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-5 h-5" />
                      <span>{t('send_link')}</span>
                    </>
                  )}
                </button>
              </form>
            </>
          ) : (
            <div className="text-center py-4">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
              <p className="text-gray-700 mb-2">
                {currentLang === 'ar' ? 'تم إرسال بريد إلكتروني إلى' : 'Un email a été envoyé à'}
              </p>
              <p className="text-primary font-semibold mb-4 break-all">
                {email}
              </p>

              {/* 🔗 LIEN DIRECT DE RÉINITIALISATION */}
              {resetLink && (
                <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg text-center">
                  <p className="text-xs text-blue-700 font-medium mb-2">
                    {currentLang === 'ar' ? '⚡ وضع التطوير - رابط مباشر :' : '⚡ Mode développement - Lien direct :'}
                  </p>
                  <a
                    href={resetLink}
                    className="text-blue-600 underline text-sm break-all hover:text-blue-800 font-medium"
                  >
                    {resetLink}
                  </a>
                </div>
              )}

              <p className="text-sm text-gray-500">
                {t('check_spam')}
              </p>
            </div>
          )}

          <div className="mt-6 pt-6 border-t border-gray-200">
            <Link
              to="/login"
              className="inline-flex items-center gap-2 text-primary hover:text-primary-dark font-medium transition-colors"
            >
              {isRTL ? <ArrowLeft className="w-4 h-4 rotate-180" /> : <ArrowLeft className="w-4 h-4" />}
              {t('back_to_login')}
            </Link>
          </div>
        </div>

        <p className={`text-center text-gray-400 text-xs mt-6 ${isRTL ? 'rtl' : ''}`}>
          © 2026 PRED - {t('ministry_justice')}
        </p>
      </div>
    </div>
  );
};

export default ForgotPassword;