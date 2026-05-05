// ============================================================
// FICHIER : src/components/Auth/Register.jsx
// DESCRIPTION : Page d'inscription avec choix du type de compte
// ============================================================
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import { 
  User, Mail, Phone, CreditCard, Lock, Eye, EyeOff, 
  Scale, Calendar, MapPin, Briefcase, ChevronRight, ChevronLeft,
  BookOpen, AlertCircle, Home
} from 'lucide-react';
import LanguageSwitcher from '../Common/LanguageSwitcher';

const Register = () => {
  const { t, i18n } = useTranslation();
  const { register } = useAuth();
  const navigate = useNavigate();

  const currentLang = i18n.language === 'ar' ? 'ar' : 'fr';
  const isRTL = currentLang === 'ar';

  // Étape 0 : Choix du type de compte
  const [accountType, setAccountType] = useState(null); // 'JUSTICIABLE' ou 'AVOCAT'
  
  const [formData, setFormData] = useState({
    nomFr: '', prenomFr: '', nomAr: '', prenomAr: '',
    email: '', telephone: '', cin: '',
    genre: 'HOMME', dateNaissance: '',
    lieuNaissanceFr: '', lieuNaissanceAr: '',
    situationFamiliale: 'CELIBATAIRE',
    professionFr: '', professionAr: '',
    adresseFr: '', adresseAr: '',
    motDePasse: '', confirmPassword: ''
  });

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [acceptCgu, setAcceptCgu] = useState(false);
  const [step, setStep] = useState(0); // 0 = choix type, 1 = identité, 2 = infos, 3 = sécurité
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!acceptCgu) {
      setError(currentLang === 'ar' ? 'يجب الموافقة على الشروط العامة' : 'Vous devez accepter les conditions générales');
      return;
    }

    if (formData.motDePasse !== formData.confirmPassword) {
      setError(currentLang === 'ar' ? 'كلمات المرور غير متطابقة' : 'Les mots de passe ne correspondent pas');
      return;
    }

    if (formData.motDePasse.length < 6) {
      setError(currentLang === 'ar' ? 'يجب أن تحتوي كلمة المرور على 6 أحرف على الأقل' : 'Le mot de passe doit contenir au moins 6 caractères');
      return;
    }

    setLoading(true);

    const registerData = {
      ...formData,
      role: accountType,
      dateNaissance: formData.dateNaissance || '1990-01-01',
      lieuNaissanceFr: formData.lieuNaissanceFr || 'Non spécifié',
      lieuNaissanceAr: formData.lieuNaissanceAr || 'غير محدد',
      estMajeur: true
    };

    const result = await register(registerData);
    if (result.success) {
      navigate('/login');
    } else {
      setError(result.error || (currentLang === 'ar' ? 'خطأ أثناء التسجيل' : 'Erreur lors de l\'inscription'));
    }
    setLoading(false);
  };

  // Traduction des messages d'erreur API
  const translateError = (message) => {
    if (!message) return '';
    const translations = {
      'Email déjà utilisé': currentLang === 'ar' ? 'البريد الإلكتروني مستخدم بالفعل' : 'Cet email est déjà utilisé',
      'CIN déjà utilisé': currentLang === 'ar' ? 'رقم البطاقة الوطنية مستخدم بالفعل' : 'Ce CIN est déjà utilisé',
    };
    for (const [key, value] of Object.entries(translations)) {
      if (message.toLowerCase().includes(key.toLowerCase())) return value;
    }
    return message;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 py-8 px-4">
      <div className="fixed top-4 right-4 z-50">
        <LanguageSwitcher />
      </div>

      <div className="max-w-4xl mx-auto">
        {/* En-tête */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-gradient-to-br from-primary to-primary-light rounded-xl mb-3 shadow-lg">
            <Scale className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-primary mb-1">PRED</h1>
          <p className="text-gray-500 text-sm">{t('create_account')}</p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          
          {/* ÉTAPE 0 : Choix du type de compte */}
          {step === 0 && (
            <div className="p-8">
              <h2 className="text-xl font-semibold text-gray-800 mb-2 text-center">
                {currentLang === 'ar' ? 'اختر نوع حسابكم' : 'Choisissez votre type de compte'}
              </h2>
              <p className="text-gray-500 text-sm text-center mb-8">
                {currentLang === 'ar' 
                  ? 'يمكنكم التسجيل كمتقاضي أو كمحامٍ. كلا النوعين يتيحان نفس الإمكانيات لإيداع الطعون.' 
                  : 'Vous pouvez vous inscrire en tant que justiciable ou avocat. Les deux types offrent les mêmes fonctionnalités de dépôt de recours.'}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Option Justiciable */}
                <button
                  type="button"
                  onClick={() => { setAccountType('JUSTICIABLE'); setStep(1); }}
                  className="group relative bg-white border-2 border-gray-200 hover:border-blue-500 rounded-2xl p-8 transition-all duration-300 hover:shadow-xl text-center"
                >
                  <div className="w-20 h-20 bg-blue-50 group-hover:bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-4 transition-colors">
                    <User className="w-10 h-10 text-blue-600" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2">
                    {currentLang === 'ar' ? 'متقاضي' : 'Justiciable'}
                  </h3>
                  <p className="text-gray-500 text-sm">
                    {currentLang === 'ar' 
                      ? 'لإيداع طعن أو متابعة ملف قضائي' 
                      : 'Pour déposer un recours ou suivre un dossier judiciaire'}
                  </p>
                  <div className="mt-4 inline-flex items-center gap-1 text-blue-600 font-medium text-sm">
                    <span>{currentLang === 'ar' ? 'إنشاء حساب متقاضي' : 'Créer un compte Justiciable'}</span>
                    {isRTL ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                  </div>
                </button>

                {/* Option Avocat */}
                <button
                  type="button"
                  onClick={() => { setAccountType('AVOCAT'); setStep(1); }}
                  className="group relative bg-white border-2 border-gray-200 hover:border-emerald-500 rounded-2xl p-8 transition-all duration-300 hover:shadow-xl text-center"
                >
                  <div className="w-20 h-20 bg-emerald-50 group-hover:bg-emerald-100 rounded-2xl flex items-center justify-center mx-auto mb-4 transition-colors">
                    <BookOpen className="w-10 h-10 text-emerald-600" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2">
                    {currentLang === 'ar' ? 'محامٍ' : 'Avocat'}
                  </h3>
                  <p className="text-gray-500 text-sm">
                    {currentLang === 'ar' 
                      ? 'لإيداع طعن نيابة عن موكلكم' 
                      : 'Pour déposer un recours au nom de votre client'}
                  </p>
                  <div className="mt-4 inline-flex items-center gap-1 text-emerald-600 font-medium text-sm">
                    <span>{currentLang === 'ar' ? 'إنشاء حساب محامٍ' : 'Créer un compte Avocat'}</span>
                    {isRTL ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                  </div>
                </button>
              </div>

              <p className="text-center text-gray-400 text-sm mt-8">
                {currentLang === 'ar' 
                  ? 'كلا النوعين يتيحان نفس الصلاحيات لإيداع الطعون ومتابعتها' 
                  : 'Les deux types de compte offrent les mêmes droits de dépôt et de suivi des recours'}
              </p>
            </div>
          )}

          {/* Étapes 1-2-3 */}
          {step > 0 && (
            <>
              {/* Indicateur d'étapes + type de compte */}
              <div className="bg-gradient-to-r from-primary/5 to-primary-light/5 px-6 py-4 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  {[1, 2, 3].map((s) => (
                    <div key={s} className="flex items-center gap-2">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-all ${
                        step >= s ? 'bg-primary text-white shadow-md' : 'bg-gray-200 text-gray-500'
                      }`}>
                        {s}
                      </div>
                      <span className={`text-sm font-medium ${step >= s ? 'text-primary' : 'text-gray-400'}`}>
                        {s === 1 && t('step_identity')}
                        {s === 2 && t('step_personal')}
                        {s === 3 && t('step_security')}
                      </span>
                      {s < 3 && <div className="w-8 h-px bg-gray-300 ml-2"></div>}
                    </div>
                  ))}
                  <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                    accountType === 'AVOCAT' ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'
                  }`}>
                    {accountType === 'AVOCAT' 
                      ? (currentLang === 'ar' ? 'محامٍ' : 'Avocat')
                      : (currentLang === 'ar' ? 'متقاضي' : 'Justiciable')}
                  </div>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="p-6 md:p-8">
                {error && (
                  <div className={`mb-6 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-700 text-sm ${isRTL ? 'flex-row-reverse text-right' : ''}`}>
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    <span>{translateError(error)}</span>
                  </div>
                )}

                {/* ÉTAPE 1 : Identité */}
                {step === 1 && (
                  <div className="space-y-6">
                    <div className="bg-blue-50/30 p-5 rounded-xl border border-blue-100">
                      <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                        <User className="w-5 h-5 text-primary" />
                        {t('civil_status_fr')}
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input type="text" name="nomFr" value={formData.nomFr} onChange={handleChange}
                          className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary"
                          placeholder={t('last_name_fr')} required />
                        <input type="text" name="prenomFr" value={formData.prenomFr} onChange={handleChange}
                          className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary"
                          placeholder={t('first_name_fr')} required />
                      </div>
                    </div>

                    <div className="bg-green-50/30 p-5 rounded-xl border border-green-100">
                      <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                        <User className="w-5 h-5 text-green-600" />
                        {t('civil_status_ar')}
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input type="text" name="nomAr" value={formData.nomAr} onChange={handleChange}
                          className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500/20 focus:border-green-500 text-right"
                          placeholder={t('last_name_ar')} dir="rtl" required />
                        <input type="text" name="prenomAr" value={formData.prenomAr} onChange={handleChange}
                          className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500/20 focus:border-green-500 text-right"
                          placeholder={t('first_name_ar')} dir="rtl" required />
                      </div>
                    </div>

                    <div className="flex justify-between">
                      <button type="button" onClick={() => setStep(0)}
                        className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-2.5 px-6 rounded-lg transition-all">
                        {isRTL ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
                        <span>{t('back')}</span>
                      </button>
                      <button type="button" onClick={() => setStep(2)}
                        className="flex items-center gap-2 bg-primary hover:bg-primary-dark text-white font-medium py-2.5 px-6 rounded-lg transition-all shadow-md hover:shadow-lg">
                        <span>{t('continue')}</span>
                        {isRTL ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                )}

                {/* ÉTAPE 2 : Informations personnelles */}
                {step === 2 && (
                  <div className="space-y-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="relative">
                        <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input type="text" name="cin" value={formData.cin} onChange={handleChange}
                          className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary"
                          placeholder={t('cin')} required />
                      </div>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input type="tel" name="telephone" value={formData.telephone} onChange={handleChange}
                          className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary"
                          placeholder={t('phone')} required />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('genre')}</label>
                        <select name="genre" value={formData.genre} onChange={handleChange}
                          className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary">
                          <option value="HOMME">{t('male')}</option>
                          <option value="FEMME">{t('female')}</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('birth_date')}</label>
                        <div className="relative">
                          <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                          <input type="date" name="dateNaissance" value={formData.dateNaissance} onChange={handleChange}
                            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary" required />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="relative">
                        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input type="text" name="lieuNaissanceFr" value={formData.lieuNaissanceFr} onChange={handleChange}
                          className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary"
                          placeholder={t('birth_place_fr')} />
                      </div>
                      <div className="relative">
                        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input type="text" name="lieuNaissanceAr" value={formData.lieuNaissanceAr} onChange={handleChange}
                          className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary text-right"
                          placeholder={t('birth_place_ar')} dir="rtl" />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('marital_status')}</label>
                      <select name="situationFamiliale" value={formData.situationFamiliale} onChange={handleChange}
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary">
                        <option value="CELIBATAIRE">{t('single')}</option>
                        <option value="MARIE">{t('married')}</option>
                        <option value="DIVORCE">{t('divorced')}</option>
                        <option value="VEUF">{t('widowed')}</option>
                      </select>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="relative">
                        <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input type="text" name="professionFr" value={formData.professionFr} onChange={handleChange}
                          className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary"
                          placeholder={t('profession_fr')} />
                      </div>
                      <div className="relative">
                        <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input type="text" name="professionAr" value={formData.professionAr} onChange={handleChange}
                          className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary text-right"
                          placeholder={t('profession_ar')} dir="rtl" />
                      </div>
                    </div>

                    {/* ✅ ADRESSE - Ajoutée ici */}
                    <div className="bg-gray-50/50 p-5 rounded-xl border border-gray-200">
                      <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                        <Home className="w-5 h-5 text-primary" />
                        {currentLang === 'ar' ? 'العنوان' : 'Adresse'}
                      </h3>
                      <div className="grid grid-cols-1 gap-4">
                        <div className="relative">
                          <Home className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                          <textarea
                            name="adresseFr"
                            value={formData.adresseFr}
                            onChange={handleChange}
                            rows="2"
                            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary"
                            placeholder={t('address_fr') || 'Adresse (Français)'}
                          />
                        </div>
                        <div className="relative">
                          <Home className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                          <textarea
                            name="adresseAr"
                            value={formData.adresseAr}
                            onChange={handleChange}
                            rows="2"
                            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary text-right"
                            placeholder={t('address_ar') || 'العنوان (العربية)'}
                            dir="rtl"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-between">
                      <button type="button" onClick={() => setStep(1)}
                        className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-2.5 px-6 rounded-lg transition-all">
                        {isRTL ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
                        <span>{t('back')}</span>
                      </button>
                      <button type="button" onClick={() => setStep(3)}
                        className="flex items-center gap-2 bg-primary hover:bg-primary-dark text-white font-medium py-2.5 px-6 rounded-lg transition-all shadow-md hover:shadow-lg">
                        <span>{t('continue')}</span>
                        {isRTL ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                )}

                {/* ÉTAPE 3 : Sécurité */}
                {step === 3 && (
                  <div className="space-y-5">
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input type="email" name="email" value={formData.email} onChange={handleChange}
                        className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary"
                        placeholder={t('email')} required />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input type={showPassword ? 'text' : 'password'} name="motDePasse" value={formData.motDePasse} onChange={handleChange}
                          className="w-full pl-10 pr-10 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary"
                          placeholder={t('password')} required />
                        <button type="button" onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                          {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                      </div>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input type={showPassword ? 'text' : 'password'} name="confirmPassword" value={formData.confirmPassword} onChange={handleChange}
                          className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary"
                          placeholder={t('confirm_password')} required />
                      </div>
                    </div>

                    <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                      <label className="flex items-start gap-3 cursor-pointer">
                        <input type="checkbox" checked={acceptCgu} onChange={(e) => setAcceptCgu(e.target.checked)}
                          className="w-4 h-4 mt-0.5 text-primary rounded focus:ring-primary" />
                        <span className="text-sm text-gray-600">{t('accept_cgu')}</span>
                      </label>
                    </div>

                    <div className="bg-blue-50/50 p-4 rounded-lg border border-blue-100">
                      <p className="text-xs text-blue-700">{t('data_protection')}</p>
                    </div>

                    <div className="flex justify-between">
                      <button type="button" onClick={() => setStep(2)}
                        className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-2.5 px-6 rounded-lg transition-all">
                        {isRTL ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
                        <span>{t('back')}</span>
                      </button>
                      <button type="submit" disabled={loading}
                        className="flex items-center gap-2 bg-primary hover:bg-primary-dark text-white font-medium py-2.5 px-6 rounded-lg transition-all shadow-md hover:shadow-lg disabled:opacity-50">
                        {loading ? (
                          <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                        ) : (
                          <Scale className="w-5 h-5" />
                        )}
                        <span>{loading ? t('loading') : t('register_button')}</span>
                      </button>
                    </div>
                  </div>
                )}
              </form>
            </>
          )}
        </div>

        <p className="text-center text-gray-600 text-sm mt-6">
          {t('already_account')}{' '}
          <Link to="/login" className="text-primary font-medium hover:underline">
            {t('login_link')}
          </Link>
        </p>

        <p className="text-center text-gray-400 text-xs mt-6">
          © 2026 PRED - {t('ministry_justice')}
        </p>
      </div>
    </div>
  );
};

export default Register;