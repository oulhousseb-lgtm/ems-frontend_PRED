// ============================================================
// FICHIER : src/components/Auth/ResetPassword.jsx
// DESCRIPTION : Page de réinitialisation du mot de passe - PREP
// ============================================================
import React, { useState, useEffect } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import { Scale, Lock, Eye, EyeOff, CheckCircle, AlertCircle, Building2 } from 'lucide-react';
import LanguageSwitcher from '../Common/LanguageSwitcher';

// Import des images
import logoMaroc from '../../IMAGES/شعارالمملكة المغربية.png';
import bgFooter from '../../IMAGES/bg-footer.png';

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

  useEffect(() => {
    if (!token) {
      setTokenValid(false);
      setError(currentLang === 'ar' ? 'رابط إعادة التعيين غير صالح.' : 'Lien de reinitialisation invalide.');
    }
  }, [token]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.nouveauMotDePasse.length < 6) {
      setError(currentLang === 'ar' ? 'يجب أن تحتوي كلمة المرور على 6 أحرف على الأقل' : 'Le mot de passe doit contenir au moins 6 caracteres');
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
        setTimeout(() => {
          navigate('/login');
        }, 3000);
      } else {
        setError(result.error || (currentLang === 'ar' ? 'خطأ في إعادة تعيين كلمة المرور' : 'Erreur lors de la reinitialisation'));
      }
    } catch (err) {
      setError(currentLang === 'ar' ? 'انتهت صلاحية الرابط أو غير صالح' : 'Le lien a expire ou est invalide');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100">
      {/* HEADER OFFICIEL */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40 shadow-sm">
        <div className="px-6 py-4">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-4">
              <img src={logoMaroc} alt="Armoiries du Royaume du Maroc" className="h-14 w-auto" />
              <div>
                <h1 className="text-lg font-bold text-primary leading-tight">
                  {currentLang === 'ar' ? 'منصة الطلبات الإلكترونية للنيابة العامة' : 'Plateforme des Requisitions'}
                </h1>
                <p className="text-sm text-gray-500 leading-tight">
                  {currentLang === 'ar' ? 'إلكترونيات النيابة العامة' : 'Electroniques du Parquet'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <LanguageSwitcher />
              <Link to="/login" className="px-5 py-2.5 text-primary font-medium hover:bg-primary/5 rounded-lg transition-colors">
                {currentLang === 'ar' ? 'تسجيل الدخول' : 'Se connecter'}
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* CONTENU PRINCIPAL */}
      <div className="flex items-center justify-center min-h-[calc(100vh-73px)] px-4 py-8">
        <div className="max-w-md w-full">
          {/* Carte */}
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
            {/* En-tête */}
            <div className="bg-gradient-to-r from-primary to-primary-dark px-8 py-6 text-white text-center">
              <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
                <Building2 className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-2xl font-bold mb-1">
                {currentLang === 'ar' ? 'إعادة تعيين كلمة المرور' : 'Reinitialisation du mot de passe'}
              </h2>
              <p className="text-white/80 text-sm">
                {currentLang === 'ar' ? 'كاتب الضبط بالنيابة العامة' : 'Greffier du Parquet'}
              </p>
            </div>

            <div className="p-8">
              {/* Si token invalide */}
              {!tokenValid && (
                <div className="text-center py-4">
                  <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <AlertCircle className="w-8 h-8 text-red-600" />
                  </div>
                  <p className="text-gray-700 mb-4">
                    {currentLang === 'ar' ? 'رابط إعادة التعيين غير صالح أو منتهي الصلاحية.' : 'Le lien de reinitialisation est invalide ou a expire.'}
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
                  <p className="text-gray-500 text-sm text-center mb-6">
                    {currentLang === 'ar' ? 'أدخلوا كلمة المرور الجديدة' : 'Entrez votre nouveau mot de passe'}
                  </p>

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
                          <span>{currentLang === 'ar' ? 'جاري التحديث...' : 'Mise a jour...'}</span>
                        </>
                      ) : (
                        <span>{currentLang === 'ar' ? 'تحديث كلمة المرور' : 'Mettre a jour le mot de passe'}</span>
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
                    {currentLang === 'ar' ? 'تم تغيير كلمة المرور بنجاح!' : 'Mot de passe modifie avec succes !'}
                  </p>
                  <p className="text-sm text-gray-500 mb-4">
                    {currentLang === 'ar' ? 'سيتم تحويلك إلى صفحة تسجيل الدخول...' : 'Vous allez etre redirige vers la page de connexion...'}
                  </p>
                  <Link
                    to="/login"
                    className="text-primary hover:text-primary-dark font-medium transition-colors"
                  >
                    {currentLang === 'ar' ? 'تسجيل الدخول' : 'Se connecter'}
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* PIED DE PAGE AVEC BG-FOOTER */}
      <footer className="relative text-white min-h-[300px]">
        <div 
          className="absolute inset-0 bg-repeat"
          style={{ backgroundImage: `url(${bgFooter})` }}
        />
        
        <div className="relative z-10 px-6 py-12">
          <div className="max-w-7xl mx-auto">
            <div className="grid md:grid-cols-2 gap-8 mb-8">
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-sm">
                    <Scale className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-lg font-semibold text-white drop-shadow-md">PREP</span>
                </div>
                <p className="text-white/90 text-sm leading-relaxed max-w-md drop-shadow-md">
                  {currentLang === 'ar' 
                    ? 'منصة الطلبات الإلكترونية للنيابة العامة - حل رقمي متكامل لإدارة المراسلات القضائية'
                    : 'Plateforme des Requisitions Electroniques du Parquet - Solution numerique integree'
                  }
                </p>
              </div>
              
              <div className={isRTL ? 'md:text-right' : 'md:text-left'}>
                <h4 className="font-semibold text-white mb-4 text-lg drop-shadow-md">
                  {currentLang === 'ar' ? 'معلومات الاتصال' : 'Coordonnees'}
                </h4>
                <div className="space-y-3 text-white/80 text-sm">
                  <div className="flex items-start gap-3">
                    <Building2 className="w-5 h-5 text-white/70 flex-shrink-0 mt-0.5" />
                    <span className="drop-shadow-md">
                      {currentLang === 'ar' 
                        ? 'وزارة العدل - المملكة المغربية'
                        : 'Ministere de la Justice - Royaume du Maroc'
                      }
                    </span>
                  </div>
                  <p className="flex items-center gap-3 drop-shadow-md">
                    <span>✉</span>
                    contact@prep.ma
                  </p>
                </div>
              </div>
            </div>
            
            <div className="border-t border-white/20 pt-6 text-center">
              <p className="text-sm text-white/70 drop-shadow-md">
                © {new Date().getFullYear()} PREP - {currentLang === 'ar' ? 'جميع الحقوق محفوظة' : 'Tous droits reserves'}
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default ResetPassword;