// ============================================================
// FICHIER : src/components/Auth/Login.jsx
// DESCRIPTION : Page de connexion - PREP
// ============================================================
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import { Scale, Mail, Lock, Eye, EyeOff, AlertCircle, Building2 } from 'lucide-react';
import LanguageSwitcher from '../Common/LanguageSwitcher';

// Import des images
import logoMaroc from '../../IMAGES/شعارالمملكة المغربية.png';
import bgFooter from '../../IMAGES/bg-footer.png';

// ============================================================
// Messages d'erreur traduits (backup si l'API ne renvoie rien)
// ============================================================
const errorMessages = {
  fr: {
    badCredentials: 'Email ou mot de passe incorrect.',
    fillAllFields: 'Veuillez remplir tous les champs.',
    default: 'Une erreur est survenue. Veuillez reessayer.',
    accountDisabled: 'Votre compte est desactive. Contactez l\'administration.',
    serverError: 'Service momentanement indisponible. Veuillez reessayer plus tard.',
  },
  ar: {
    badCredentials: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.',
    fillAllFields: 'يرجى ملء جميع الحقول.',
    default: 'حدث خطأ. يرجى المحاولة مرة أخرى.',
    accountDisabled: 'تم تعطيل حسابكم. يرجى الاتصال بالإدارة.',
    serverError: 'الخدمة غير متاحة مؤقتاً. يرجى المحاولة لاحقاً.',
  },
};

const Login = () => {
  const { t, i18n } = useTranslation();
  const { login } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: '',
    motDePasse: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const currentLang = i18n.language === 'ar' ? 'ar' : 'fr';
  const isRTL = currentLang === 'ar';

  const translateError = (message) => {
    if (!message) return errorMessages[currentLang].default;

    const translations = {
      'Bad credentials': currentLang === 'ar' ? 'البريد الإلكتروني أو كلمة المرور غير صحيحة.' : 'Email ou mot de passe incorrect.',
      'Account is disabled': errorMessages[currentLang].accountDisabled,
      'User account is locked': currentLang === 'ar' ? 'تم قفل الحساب. يرجى الاتصال بالإدارة.' : 'Compte verrouille. Contactez l\'administration.',
      'Invalid email address': currentLang === 'ar' ? 'صيغة البريد الإلكتروني غير صالحة.' : 'Format d\'email invalide.',
    };

    for (const [key, value] of Object.entries(translations)) {
      if (message.toLowerCase().includes(key.toLowerCase())) {
        return value;
      }
    }

    return message;
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    if (!formData.email || !formData.motDePasse) {
      setError(errorMessages[currentLang].fillAllFields);
      return;
    }

    setLoading(true);
    setError('');

    try {
      const result = await login({
        email: formData.email,
        motDePasse: formData.motDePasse,
      });

      if (result.success) {
        const userData = result.data;
        if (userData.role === 'ADMIN') {
          navigate('/admin');
        } else if (userData.role === 'GREFFIER') {
          navigate('/greffier');
        } else {
          navigate('/dashboard');
        }
      } else {
        const translatedError = translateError(result.error);
        setError(translatedError);
      }
    } catch (err) {
      setError(errorMessages[currentLang].serverError);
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
              <Link to="/register" className="px-5 py-2.5 text-primary font-medium hover:bg-primary/5 rounded-lg transition-colors">
                {currentLang === 'ar' ? 'إنشاء حساب' : 'Creer un compte'}
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* CONTENU PRINCIPAL */}
      <div className="flex items-center justify-center min-h-[calc(100vh-73px)] px-4 py-8">
        <div className="max-w-md w-full">
          {/* Carte de connexion */}
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
            {/* En-tête */}
            <div className="bg-gradient-to-r from-primary to-primary-dark px-8 py-6 text-white text-center">
              <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
                <Building2 className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-2xl font-bold mb-1">
                {currentLang === 'ar' ? 'تسجيل الدخول' : 'Connexion'}
              </h2>
              <p className="text-white/80 text-sm">
                {currentLang === 'ar' 
                  ? 'كاتب الضبط بالنيابة العامة'
                  : 'Greffier du Parquet'
                }
              </p>
            </div>

            <div className="p-8">
              {/* Message d'erreur */}
              {error && (
                <div className={`mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-700 text-sm ${isRTL ? 'flex-row-reverse text-right' : ''}`}>
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Email */}
                <div>
                  <label className={`block text-sm font-medium text-gray-700 mb-1 ${isRTL ? 'text-right' : ''}`}>
                    {t('email')}
                  </label>
                  <div className="relative">
                    <Mail className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400`} />
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      className={`w-full ${isRTL ? 'pr-10 pl-4 text-right' : 'pl-10 pr-4'} py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors`}
                      placeholder={t('email_placeholder')}
                      required
                      autoComplete="email"
                      disabled={loading}
                      dir="ltr"
                    />
                  </div>
                </div>

                {/* Mot de passe */}
                <div>
                  <label className={`block text-sm font-medium text-gray-700 mb-1 ${isRTL ? 'text-right' : ''}`}>
                    {t('password')}
                  </label>
                  <div className="relative">
                    <Lock className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400`} />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="motDePasse"
                      value={formData.motDePasse}
                      onChange={handleChange}
                      className={`w-full ${isRTL ? 'pr-10 pl-10 text-right' : 'pl-10 pr-10'} py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors`}
                      placeholder="••••••••"
                      required
                      autoComplete="current-password"
                      disabled={loading}
                      dir="ltr"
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

                {/* Mot de passe oublié */}
                <div className={`flex ${isRTL ? 'justify-start' : 'justify-end'}`}>
                  <Link to="/forgot-password" className="text-sm text-primary hover:text-primary-dark transition-colors">
                    {t('forgot_password')}
                  </Link>
                </div>

                {/* Bouton connexion */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2 bg-primary hover:bg-primary-dark text-white font-medium py-2.5 px-4 rounded-lg transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <>
                      <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                      <span>{t('loading')}</span>
                    </>
                  ) : (
                    <span>{t('login_button')}</span>
                  )}
                </button>
              </form>

              {/* Lien inscription */}
              <div className="mt-6 pt-6 border-t border-gray-200 text-center">
                <p className="text-sm text-gray-600">
                  {currentLang === 'ar' ? 'ليس لديك حساب ؟' : 'Pas de compte ?'}{' '}
                  <Link to="/register" className="text-primary hover:text-primary-dark font-medium transition-colors">
                    {currentLang === 'ar' ? 'إنشاء حساب' : 'S\'inscrire'}
                  </Link>
                </p>
              </div>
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

export default Login;