// ============================================================
// FICHIER : src/components/Auth/ResetPassword.jsx
// DESCRIPTION : Page de réinitialisation du mot de passe
// ============================================================
import React, { useState, useEffect } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import { Scale, Lock, Eye, EyeOff, CheckCircle, AlertCircle } from 'lucide-react';
import LanguageSwitcher from '../Common/LanguageSwitcher';

const ResetPassword = () => {
  const { t, i18n } = useTranslation();
  const { resetPassword } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const currentLang = i18n.language === 'ar' ? 'ar' : 'fr';
  const isRTL = currentLang === 'ar';

  const token = searchParams.get('token');

  const [formData, setFormData] = useState({
    nouveauMotDePasse: '',
    confirmationMotDePasse: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [tokenValid, setTokenValid] = useState(true);

  // Vérifier la validité du token au chargement
  useEffect(() => {
    if (!token) {
      setTokenValid(false);
      setError(currentLang === 'ar' ? 'رابط إعادة التعيين غير صالح.' : 'Lien de réinitialisation invalide.');
    }
  }, [token]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validation
    if (formData.nouveauMotDePasse.length < 6) {
      setError(currentLang === 'ar' ? 'يجب أن تحتوي كلمة المرور على 6 أحرف على الأقل' : 'Le mot de passe doit contenir au moins 6 caractères');
      return;
    }

    if (formData.nouveauMotDePasse !== formData.confirmationMotDePasse) {
      setError(currentLang === 'ar' ? 'كلمات المرور غير متطابقة' : 'Les mots de passe ne correspondent pas');
      return;
    }

    setLoading(true);

    try {
      const result = await resetPassword({
        token: token,
        nouveauMotDePasse: formData.nouveauMotDePasse,
        confirmationMotDePasse: formData.confirmationMotDePasse,
      });

      if (result.success) {
        setSuccess(true);
        // Rediriger vers la page de connexion après 3 secondes
        setTimeout(() => {
          navigate('/login');
        }, 3000);
      } else {
        setError(result.error || (currentLang === 'ar' ? 'خطأ في إعادة تعيين كلمة المرور' : 'Erreur lors de la réinitialisation'));
      }
    } catch (err) {
      setError(currentLang === 'ar' ? 'انتهت صلاحية الرابط أو غير صالح' : 'Le lien a expiré ou est invalide');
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
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-primary to-primary-light rounded-xl mb-4 shadow-lg">
            <Scale className="w-9 h-9 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-primary mb-1">PRED</h1>
          <p className="text-gray-500 text-sm">{t('platform_subtitle')}</p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
          {/* Si token invalide */}
          {!tokenValid && (
            <div className="text-center py-4">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertCircle className="w-8 h-8 text-red-600" />
              </div>
              <p className="text-gray-700 mb-4">
                {currentLang === 'ar' ? 'رابط إعادة التعيين غير صالح أو منتهي الصلاحية.' : 'Le lien de réinitialisation est invalide ou a expiré.'}
              </p>
              <Link
                to="/forgot-password"
                className="text-primary hover:text-primary-dark font-medium transition-colors"
              >
                {currentLang === 'ar' ? 'طلب رابط جديد' : 'Demander un nouveau lien'}
              </Link>
            </div>
          )}

          {/* Si token valide et pas encore envoyé */}
          {tokenValid && !success && (
            <>
              <h2 className="text-xl font-semibold text-gray-800 mb-2 text-center">
                {currentLang === 'ar' ? 'إعادة تعيين كلمة المرور' : 'Réinitialisation du mot de passe'}
              </h2>
              <p className="text-gray-500 text-sm text-center mb-6">
                {currentLang === 'ar' ? 'أدخلوا كلمة المرور الجديدة' : 'Entrez votre nouveau mot de passe'}
              </p>

              {/* Erreur */}
              {error && (
                <div className={`mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-700 text-sm ${isRTL ? 'flex-row-reverse text-right' : ''}`}>
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className={`block text-sm font-medium text-gray-700 mb-1 ${isRTL ? 'text-right' : ''}`}>
                    {currentLang === 'ar' ? 'كلمة المرور الجديدة' : 'Nouveau mot de passe'}
                  </label>
                  <div className="relative">
                    <Lock className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400`} />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="nouveauMotDePasse"
                      value={formData.nouveauMotDePasse}
                      onChange={handleChange}
                      className={`w-full ${isRTL ? 'pr-10 pl-10' : 'pl-10 pr-10'} py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary`}
                      placeholder="••••••••"
                      required
                      disabled={loading}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className={`absolute ${isRTL ? 'left-3' : 'right-3'} top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600`}
                      tabIndex={-1}
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className={`block text-sm font-medium text-gray-700 mb-1 ${isRTL ? 'text-right' : ''}`}>
                    {currentLang === 'ar' ? 'تأكيد كلمة المرور' : 'Confirmation du mot de passe'}
                  </label>
                  <div className="relative">
                    <Lock className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400`} />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="confirmationMotDePasse"
                      value={formData.confirmationMotDePasse}
                      onChange={handleChange}
                      className={`w-full ${isRTL ? 'pr-10 pl-4' : 'pl-10 pr-4'} py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary`}
                      placeholder="••••••••"
                      required
                      disabled={loading}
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
                      <span>{currentLang === 'ar' ? 'جاري التحديث...' : 'Mise à jour...'}</span>
                    </>
                  ) : (
                    <span>{currentLang === 'ar' ? 'تحديث كلمة المرور' : 'Mettre à jour le mot de passe'}</span>
                  )}
                </button>
              </form>
            </>
          )}

          {/* Succès */}
          {success && (
            <div className="text-center py-4">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
              <p className="text-gray-700 font-medium mb-2">
                {currentLang === 'ar' ? 'تم تغيير كلمة المرور بنجاح!' : 'Mot de passe modifié avec succès !'}
              </p>
              <p className="text-sm text-gray-500 mb-4">
                {currentLang === 'ar' ? 'سيتم تحويلك إلى صفحة تسجيل الدخول...' : 'Vous allez être redirigé vers la page de connexion...'}
              </p>
              <Link
                to="/login"
                className="text-primary hover:text-primary-dark font-medium transition-colors"
              >
                {t('login')}
              </Link>
            </div>
          )}
        </div>

        <p className={`text-center text-gray-400 text-xs mt-6 ${isRTL ? 'rtl' : ''}`}>
          © 2026 PRED - {t('ministry_justice')}
        </p>
      </div>
    </div>
  );
};

export default ResetPassword;