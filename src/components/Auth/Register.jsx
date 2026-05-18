// ============================================================
// FICHIER : src/components/Auth/Register.jsx
// DESCRIPTION : Page d'inscription avec choix du type de compte
// DESIGN : Identique à la page Login
// ============================================================
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import { 
  User, Mail, Phone, CreditCard, Lock, Eye, EyeOff, 
  Scale, Calendar, MapPin, Briefcase, ChevronRight, ChevronLeft,
  BookOpen, AlertCircle, Home, Building2
} from 'lucide-react';
import LanguageSwitcher from '../Common/LanguageSwitcher';

// Import des images
import logoMaroc from '../../IMAGES/شعارالمملكة المغربية.png';
import bgFooter from '../../IMAGES/bg-footer.png';

// ============================================================
// Messages d'erreur traduits
// ============================================================
const errorMessages = {
  fr: {
    fillAllFields: 'Veuillez remplir tous les champs obligatoires.',
    passwordMismatch: 'Les mots de passe ne correspondent pas.',
    passwordLength: 'Le mot de passe doit contenir au moins 6 caractères.',
    acceptCgu: 'Vous devez accepter les conditions générales.',
    default: 'Une erreur est survenue. Veuillez réessayer.',
    emailExists: 'Cet email est déjà utilisé.',
    cinExists: 'Ce CIN est déjà utilisé.',
  },
  ar: {
    fillAllFields: 'يرجى ملء جميع الحقول الإجبارية.',
    passwordMismatch: 'كلمات المرور غير متطابقة.',
    passwordLength: 'يجب أن تحتوي كلمة المرور على 6 أحرف على الأقل.',
    acceptCgu: 'يجب الموافقة على الشروط العامة.',
    default: 'حدث خطأ. يرجى المحاولة مرة أخرى.',
    emailExists: 'البريد الإلكتروني مستخدم بالفعل.',
    cinExists: 'رقم البطاقة الوطنية مستخدم بالفعل.',
  },
};

const Register = () => {
  const { t, i18n } = useTranslation();
  const { register } = useAuth();
  const navigate = useNavigate();

  const currentLang = i18n.language === 'ar' ? 'ar' : 'fr';
  const isRTL = currentLang === 'ar';

  // Étape 0 : Choix du type de compte
  const [accountType, setAccountType] = useState(null);
  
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

  const translateError = (message) => {
    if (!message) return errorMessages[currentLang].default;

    const translations = {
      'Email déjà utilisé': errorMessages[currentLang].emailExists,
      'CIN déjà utilisé': errorMessages[currentLang].cinExists,
      'email already used': errorMessages[currentLang].emailExists,
      'cin already used': errorMessages[currentLang].cinExists,
    };

    for (const [key, value] of Object.entries(translations)) {
      if (message.toLowerCase().includes(key.toLowerCase())) {
        return value;
      }
    }
    return message;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!acceptCgu) {
      setError(errorMessages[currentLang].acceptCgu);
      return;
    }

    if (formData.motDePasse !== formData.confirmPassword) {
      setError(errorMessages[currentLang].passwordMismatch);
      return;
    }

    if (formData.motDePasse.length < 6) {
      setError(errorMessages[currentLang].passwordLength);
      return;
    }

    if (!formData.nomFr || !formData.prenomFr || !formData.nomAr || !formData.prenomAr ||
        !formData.email || !formData.telephone || !formData.cin || !formData.dateNaissance) {
      setError(errorMessages[currentLang].fillAllFields);
      return;
    }

    setLoading(true);

    const registerData = {
      ...formData,
      role: accountType,
      dateNaissance: formData.dateNaissance,
      lieuNaissanceFr: formData.lieuNaissanceFr || 'Non spécifié',
      lieuNaissanceAr: formData.lieuNaissanceAr || 'غير محدد',
      estMajeur: true
    };

    try {
      const result = await register(registerData);
      if (result.success) {
        navigate('/login');
      } else {
        setError(translateError(result.error));
      }
    } catch (err) {
      setError(errorMessages[currentLang].default);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100">
      {/* HEADER OFFICIEL - Identique à Login */}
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
        <div className="max-w-3xl w-full">
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
            
            {/* ÉTAPE 0 : Choix du type de compte */}
            {step === 0 && (
              <div className="p-8">
                {/* En-tête style Login */}
                <div className="bg-gradient-to-r from-primary to-primary-dark -mt-8 -mx-8 px-8 py-6 text-white text-center mb-8">
                  <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
                    <Building2 className="w-8 h-8 text-white" />
                  </div>
                  <h2 className="text-2xl font-bold mb-1">
                    {currentLang === 'ar' ? 'إنشاء حساب جديد' : 'Créer un compte'}
                  </h2>
                  <p className="text-white/80 text-sm">
                    {currentLang === 'ar' 
                      ? 'اختر نوع حسابك'
                      : 'Choisissez votre type de compte'}
                  </p>
                </div>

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
                {/* En-tête style Login */}
                <div className="bg-gradient-to-r from-primary to-primary-dark px-8 py-6 text-white text-center">
                  <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
                    <Building2 className="w-8 h-8 text-white" />
                  </div>
                  <h2 className="text-2xl font-bold mb-1">
                    {currentLang === 'ar' ? 'إنشاء حساب جديد' : 'Créer un compte'}
                  </h2>
                  <div className="flex items-center justify-center gap-2 mt-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      accountType === 'AVOCAT' ? 'bg-emerald-500/30 text-white' : 'bg-blue-500/30 text-white'
                    }`}>
                      {accountType === 'AVOCAT' 
                        ? (currentLang === 'ar' ? 'محامٍ' : 'Avocat')
                        : (currentLang === 'ar' ? 'متقاضي' : 'Justiciable')}
                    </span>
                  </div>
                </div>

                {/* Indicateur d'étapes */}
                <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
                  <div className="flex items-center justify-center gap-4">
                    {[1, 2, 3].map((s) => (
                      <div key={s} className="flex items-center gap-2">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-all ${
                          step >= s ? 'bg-primary text-white shadow-md' : 'bg-gray-200 text-gray-500'
                        }`}>
                          {s}
                        </div>
                        <span className={`text-sm font-medium hidden sm:inline ${step >= s ? 'text-primary' : 'text-gray-400'}`}>
                          {s === 1 && (currentLang === 'ar' ? 'الهوية' : 'Identité')}
                          {s === 2 && (currentLang === 'ar' ? 'المعلومات' : 'Informations')}
                          {s === 3 && (currentLang === 'ar' ? 'الأمان' : 'Sécurité')}
                        </span>
                        {s < 3 && <div className="w-8 h-px bg-gray-300"></div>}
                      </div>
                    ))}
                  </div>
                </div>

                <form onSubmit={handleSubmit} className="p-6 md:p-8">
                  {error && (
                    <div className={`mb-6 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-700 text-sm ${isRTL ? 'flex-row-reverse text-right' : ''}`}>
                      <AlertCircle className="w-4 h-4 flex-shrink-0" />
                      <span>{error}</span>
                    </div>
                  )}

                  {/* ÉTAPE 1 : Identité */}
                  {step === 1 && (
                    <div className="space-y-6">
                      <div className="bg-blue-50/30 p-5 rounded-xl border border-blue-100">
                        <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                          <User className="w-5 h-5 text-primary" />
                          {currentLang === 'ar' ? 'الهوية (بالفرنسية)' : 'Identité (Français)'}
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <input type="text" name="nomFr" value={formData.nomFr} onChange={handleChange}
                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary"
                            placeholder={currentLang === 'ar' ? 'الاسم العائلي' : 'Nom'} required />
                          <input type="text" name="prenomFr" value={formData.prenomFr} onChange={handleChange}
                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary"
                            placeholder={currentLang === 'ar' ? 'الاسم الشخصي' : 'Prénom'} required />
                        </div>
                      </div>

                      <div className="bg-green-50/30 p-5 rounded-xl border border-green-100">
                        <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                          <User className="w-5 h-5 text-green-600" />
                          {currentLang === 'ar' ? 'الهوية (بالعربية)' : 'Identité (Arabe)'}
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <input type="text" name="nomAr" value={formData.nomAr} onChange={handleChange}
                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500/20 focus:border-green-500 text-right"
                            placeholder={currentLang === 'ar' ? 'الاسم العائلي' : 'Nom (AR)'} dir="rtl" required />
                          <input type="text" name="prenomAr" value={formData.prenomAr} onChange={handleChange}
                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500/20 focus:border-green-500 text-right"
                            placeholder={currentLang === 'ar' ? 'الاسم الشخصي' : 'Prénom (AR)'} dir="rtl" required />
                        </div>
                      </div>

                      <div className="flex justify-between">
                        <button type="button" onClick={() => setStep(0)}
                          className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-2.5 px-6 rounded-lg transition-all">
                          {isRTL ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
                          <span>{currentLang === 'ar' ? 'السابق' : 'Retour'}</span>
                        </button>
                        <button type="button" onClick={() => setStep(2)}
                          className="flex items-center gap-2 bg-primary hover:bg-primary-dark text-white font-medium py-2.5 px-6 rounded-lg transition-all shadow-md hover:shadow-lg">
                          <span>{currentLang === 'ar' ? 'متابعة' : 'Continuer'}</span>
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
                            placeholder={currentLang === 'ar' ? 'رقم البطاقة الوطنية' : 'N° CIN'} required />
                        </div>
                        <div className="relative">
                          <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                          <input type="tel" name="telephone" value={formData.telephone} onChange={handleChange}
                            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary"
                            placeholder={currentLang === 'ar' ? 'رقم الهاتف' : 'Téléphone'} required />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1.5">{currentLang === 'ar' ? 'الجنس' : 'Genre'}</label>
                          <select name="genre" value={formData.genre} onChange={handleChange}
                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary">
                            <option value="HOMME">{currentLang === 'ar' ? 'ذكر' : 'Homme'}</option>
                            <option value="FEMME">{currentLang === 'ar' ? 'أنثى' : 'Femme'}</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1.5">{currentLang === 'ar' ? 'تاريخ الازدياد' : 'Date de naissance'}</label>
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
                            placeholder={currentLang === 'ar' ? 'مكان الازدياد (فرنسية)' : 'Lieu de naissance (FR)'} />
                        </div>
                        <div className="relative">
                          <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                          <input type="text" name="lieuNaissanceAr" value={formData.lieuNaissanceAr} onChange={handleChange}
                            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary text-right"
                            placeholder={currentLang === 'ar' ? 'مكان الازدياد (عربية)' : 'Lieu de naissance (AR)'} dir="rtl" />
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">{currentLang === 'ar' ? 'الحالة العائلية' : 'Situation familiale'}</label>
                        <select name="situationFamiliale" value={formData.situationFamiliale} onChange={handleChange}
                          className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary">
                          <option value="CELIBATAIRE">{currentLang === 'ar' ? 'عازب(ة)' : 'Célibataire'}</option>
                          <option value="MARIE">{currentLang === 'ar' ? 'متزوج(ة)' : 'Marié(e)'}</option>
                          <option value="DIVORCE">{currentLang === 'ar' ? 'مطلق(ة)' : 'Divorcé(e)'}</option>
                          <option value="VEUF">{currentLang === 'ar' ? 'أرمل(ة)' : 'Veuf/Veuve'}</option>
                        </select>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="relative">
                          <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                          <input type="text" name="professionFr" value={formData.professionFr} onChange={handleChange}
                            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary"
                            placeholder={currentLang === 'ar' ? 'المهنة (فرنسية)' : 'Profession (FR)'} />
                        </div>
                        <div className="relative">
                          <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                          <input type="text" name="professionAr" value={formData.professionAr} onChange={handleChange}
                            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary text-right"
                            placeholder={currentLang === 'ar' ? 'المهنة (عربية)' : 'Profession (AR)'} dir="rtl" />
                        </div>
                      </div>

                      {/* Adresse */}
                      <div className="bg-gray-50/50 p-5 rounded-xl border border-gray-200">
                        <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                          <Home className="w-5 h-5 text-primary" />
                          {currentLang === 'ar' ? 'العنوان' : 'Adresse'}
                        </h3>
                        <div className="grid grid-cols-1 gap-4">
                          <textarea
                            name="adresseFr"
                            value={formData.adresseFr}
                            onChange={handleChange}
                            rows="2"
                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary"
                            placeholder={currentLang === 'ar' ? 'العنوان (بالفرنسية)' : 'Adresse (Français)'}
                          />
                          <textarea
                            name="adresseAr"
                            value={formData.adresseAr}
                            onChange={handleChange}
                            rows="2"
                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary text-right"
                            placeholder={currentLang === 'ar' ? 'العنوان (بالعربية)' : 'Adresse (Arabe)'}
                            dir="rtl"
                          />
                        </div>
                      </div>

                      <div className="flex justify-between">
                        <button type="button" onClick={() => setStep(1)}
                          className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-2.5 px-6 rounded-lg transition-all">
                          {isRTL ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
                          <span>{currentLang === 'ar' ? 'السابق' : 'Retour'}</span>
                        </button>
                        <button type="button" onClick={() => setStep(3)}
                          className="flex items-center gap-2 bg-primary hover:bg-primary-dark text-white font-medium py-2.5 px-6 rounded-lg transition-all shadow-md hover:shadow-lg">
                          <span>{currentLang === 'ar' ? 'متابعة' : 'Continuer'}</span>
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
                          placeholder={currentLang === 'ar' ? 'البريد الإلكتروني' : 'Email'} required />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="relative">
                          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                          <input type={showPassword ? 'text' : 'password'} name="motDePasse" value={formData.motDePasse} onChange={handleChange}
                            className="w-full pl-10 pr-10 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary"
                            placeholder={currentLang === 'ar' ? 'كلمة المرور' : 'Mot de passe'} required />
                          <button type="button" onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                            {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                          </button>
                        </div>
                        <div className="relative">
                          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                          <input type={showPassword ? 'text' : 'password'} name="confirmPassword" value={formData.confirmPassword} onChange={handleChange}
                            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary"
                            placeholder={currentLang === 'ar' ? 'تأكيد كلمة المرور' : 'Confirmer'} required />
                        </div>
                      </div>

                      <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                        <label className="flex items-start gap-3 cursor-pointer">
                          <input type="checkbox" checked={acceptCgu} onChange={(e) => setAcceptCgu(e.target.checked)}
                            className="w-4 h-4 mt-0.5 text-primary rounded focus:ring-primary" />
                          <span className="text-sm text-gray-600">
                            {currentLang === 'ar' 
                              ? 'أوافق على الشروط العامة للمنصة'
                              : 'J\'accepte les conditions générales de la plateforme'}
                          </span>
                        </label>
                      </div>

                      <div className="flex justify-between">
                        <button type="button" onClick={() => setStep(2)}
                          className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-2.5 px-6 rounded-lg transition-all">
                          {isRTL ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
                          <span>{currentLang === 'ar' ? 'السابق' : 'Retour'}</span>
                        </button>
                        <button type="submit" disabled={loading}
                          className="flex items-center gap-2 bg-primary hover:bg-primary-dark text-white font-medium py-2.5 px-6 rounded-lg transition-all shadow-md hover:shadow-lg disabled:opacity-50">
                          {loading ? (
                            <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                          ) : (
                            <Scale className="w-5 h-5" />
                          )}
                          <span>{loading 
                            ? (currentLang === 'ar' ? 'جاري التسجيل...' : 'Inscription...')
                            : (currentLang === 'ar' ? 'إنشاء الحساب' : 'Créer le compte')}
                          </span>
                        </button>
                      </div>
                    </div>
                  )}
                </form>
              </>
            )}
          </div>

          {/* Lien connexion */}
          <p className="text-center text-gray-600 text-sm mt-6">
            {currentLang === 'ar' ? 'لديك حساب بالفعل ؟' : 'Déjà un compte ?'}{' '}
            <Link to="/login" className="text-primary font-medium hover:underline">
              {currentLang === 'ar' ? 'تسجيل الدخول' : 'Se connecter'}
            </Link>
          </p>
        </div>
      </div>

      {/* PIED DE PAGE AVEC BG-FOOTER - Identique à Login */}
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

export default Register;