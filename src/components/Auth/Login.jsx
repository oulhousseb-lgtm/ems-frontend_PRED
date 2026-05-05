// ============================================================
// FICHIER : src/components/Auth/Login.jsx
// DESCRIPTION : Page de connexion - Traduction complète
// ============================================================
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import { Scale, Mail, Lock, Eye, EyeOff, AlertCircle } from 'lucide-react';
import LanguageSwitcher from '../Common/LanguageSwitcher';

// ============================================================
// Messages d'erreur traduits (backup si l'API ne renvoie rien)
// ============================================================
const errorMessages = {
  fr: {
    badCredentials: 'Email ou mot de passe incorrect.',
    fillAllFields: 'Veuillez remplir tous les champs.',
    default: 'Une erreur est survenue. Veuillez réessayer.',
    accountDisabled: 'Votre compte est désactivé. Contactez l\'administration.',
    serverError: 'Service momentanément indisponible. Veuillez réessayer plus tard.',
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

  /**
   * Traduit les messages d'erreur techniques venant de l'API
   */
  const translateError = (message) => {
    if (!message) return errorMessages[currentLang].default;

    // Correspondances des messages API
    const translations = {
      'Bad credentials': currentLang === 'ar' ? 'البريد الإلكتروني أو كلمة المرور غير صحيحة.' : 'Email ou mot de passe incorrect.',
      'Account is disabled': errorMessages[currentLang].accountDisabled,
      'User account is locked': currentLang === 'ar' ? 'تم قفل الحساب. يرجى الاتصال بالإدارة.' : 'Compte verrouillé. Contactez l\'administration.',
      'Invalid email address': currentLang === 'ar' ? 'صيغة البريد الإلكتروني غير صالحة.' : 'Format d\'email invalide.',
    };

    // Chercher une correspondance exacte
    for (const [key, value] of Object.entries(translations)) {
      if (message.toLowerCase().includes(key.toLowerCase())) {
        return value;
      }
    }

    // Si pas de correspondance, retourner le message tel quel
    return message;
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    // Validation des champs vides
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
        // Traduire le message d'erreur de l'API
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
    <div className="min-h-screen flex items-center justify-center px-4 py-8 bg-gradient-to-br from-slate-50 via-white to-slate-100">
      <div className="fixed top-4 right-4 z-50">
        <LanguageSwitcher />
      </div>

      <div className="max-w-md w-full">
        {/* Logo et titre */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-primary to-primary-light rounded-xl mb-4 shadow-lg">
            <Scale className="w-9 h-9 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-primary mb-1">PRED</h1>
          <p className="text-gray-500 text-sm">{t('platform_subtitle')}</p>
        </div>

        {/* Formulaire */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
          <h2 className="text-xl font-semibold text-gray-800 mb-2 text-center">
            {t('login_title')}
          </h2>

          {/* Message d'erreur */}
          {error && (
            <div className={`mt-4 mb-2 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-700 text-sm ${isRTL ? 'flex-row-reverse text-right' : ''}`}>
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className={`${error ? 'space-y-4' : 'space-y-5'} mt-4`}>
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
              {t('no_account')}{' '}
              <Link to="/register" className="text-primary hover:text-primary-dark font-medium transition-colors">
                {t('register')}
              </Link>
            </p>
          </div>
        </div>

        {/* Copyright */}
        <p className={`text-center text-gray-400 text-xs mt-6 ${isRTL ? 'rtl' : ''}`}>
          © 2026 PRED - {t('ministry_justice')}
        </p>
      </div>
    </div>
  );
};

export default Login;