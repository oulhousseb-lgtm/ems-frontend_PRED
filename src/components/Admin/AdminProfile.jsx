// ============================================================
// FICHIER : src/components/Admin/AdminProfile.jsx
// DESCRIPTION : Profil administrateur - Version spéciale admin
// ============================================================
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import { 
  Users, FileText, Settings, TrendingUp, Shield, LogOut, LayoutDashboard,
  Activity, Database, Clock, CheckCircle, BarChart3, RefreshCw, Eye,
  Calendar, FileSearch, ServerCrash, User, Mail, Phone, CreditCard, 
  MapPin, Briefcase, Home, Save, Edit, Lock, AlertCircle, Bell
} from 'lucide-react';
import LanguageSwitcher from '../Common/LanguageSwitcher';
import { authAPI } from '../../services/api';
import toast from 'react-hot-toast';

const AdminProfile = () => {
  const { t, i18n } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const currentLang = i18n.language === 'ar' ? 'ar' : 'fr';
  const isRTL = currentLang === 'ar';

  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [profileError, setProfileError] = useState('');
  const [profileSuccess, setProfileSuccess] = useState('');

  const [showPasswordSection, setShowPasswordSection] = useState(false);
  const [passwordData, setPasswordData] = useState({
    ancienMotDePasse: '',
    nouveauMotDePasse: '',
    confirmationMotDePasse: ''
  });
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');

  const [formData, setFormData] = useState({
    nomFr: '',
    prenomFr: '',
    nomAr: '',
    prenomAr: '',
    email: '',
    telephone: '',
    cin: '',
    genre: 'HOMME',
    dateNaissance: '',
    lieuNaissanceFr: '',
    lieuNaissanceAr: '',
    situationFamiliale: 'CELIBATAIRE',
    professionFr: '',
    professionAr: '',
    adresseFr: '',
    adresseAr: ''
  });

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      setLoading(true);
      const response = await authAPI.getProfile();
      const userData = response.data;
      
      setFormData({
        nomFr: userData.nomFr || userData.nom_fr || '',
        prenomFr: userData.prenomFr || userData.prenom_fr || '',
        nomAr: userData.nomAr || userData.nom_ar || '',
        prenomAr: userData.prenomAr || userData.prenom_ar || '',
        email: userData.email || '',
        telephone: userData.telephone || '',
        cin: userData.cin || '',
        genre: userData.genre || 'HOMME',
        dateNaissance: userData.dateNaissance || userData.date_naissance || '',
        lieuNaissanceFr: userData.lieuNaissanceFr || userData.lieu_naissance_fr || '',
        lieuNaissanceAr: userData.lieuNaissanceAr || userData.lieu_naissance_ar || '',
        situationFamiliale: userData.situationFamiliale || userData.situation_familiale || 'CELIBATAIRE',
        professionFr: userData.professionFr || userData.profession_fr || '',
        professionAr: userData.professionAr || userData.profession_ar || '',
        adresseFr: userData.adresseFr || userData.adresse_fr || '',
        adresseAr: userData.adresseAr || userData.adresse_ar || ''
      });
    } catch (error) {
      console.error('Erreur chargement profil:', error);
      toast.error(currentLang === 'ar' ? 'خطأ في تحميل الملف الشخصي' : 'Erreur de chargement du profil');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (profileError) setProfileError('');
    if (profileSuccess) setProfileSuccess('');
  };

  const handlePasswordChange = (e) => {
    setPasswordData({ ...passwordData, [e.target.name]: e.target.value });
    if (passwordError) setPasswordError('');
    if (passwordSuccess) setPasswordSuccess('');
  };

  const handleSaveProfile = async () => {
    setSaving(true);
    setProfileError('');
    setProfileSuccess('');

    try {
      await authAPI.updateProfile(formData);
      setProfileSuccess(currentLang === 'ar' ? 'تم تحديث الملف الشخصي بنجاح' : 'Profil mis à jour avec succès');
      toast.success(currentLang === 'ar' ? 'تم تحديث الملف الشخصي' : 'Profil mis à jour');
      setEditing(false);
      loadProfile();
    } catch (error) {
      const msg = error.response?.data?.error || (currentLang === 'ar' ? 'خطأ في تحديث الملف الشخصي' : 'Erreur lors de la mise à jour');
      setProfileError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');
    
    if (!passwordData.ancienMotDePasse) {
      setPasswordError(currentLang === 'ar' ? 'كلمة المرور الحالية مطلوبة' : 'Le mot de passe actuel est requis');
      return;
    }
    if (passwordData.nouveauMotDePasse.length < 6) {
      setPasswordError(currentLang === 'ar' ? 'كلمة المرور يجب أن تحتوي على 6 أحرف على الأقل' : 'Le mot de passe doit contenir au moins 6 caractères');
      return;
    }
    if (passwordData.nouveauMotDePasse !== passwordData.confirmationMotDePasse) {
      setPasswordError(currentLang === 'ar' ? 'كلمات المرور غير متطابقة' : 'Les mots de passe ne correspondent pas');
      return;
    }

    setPasswordLoading(true);

    try {
      await authAPI.changePassword(passwordData);
      setPasswordSuccess(currentLang === 'ar' ? 'تم تغيير كلمة المرور بنجاح' : 'Mot de passe modifié avec succès');
      toast.success(currentLang === 'ar' ? 'تم تغيير كلمة المرور' : 'Mot de passe modifié');
      setPasswordData({ ancienMotDePasse: '', nouveauMotDePasse: '', confirmationMotDePasse: '' });
    } catch (error) {
      const msg = error.response?.data?.error || (currentLang === 'ar' ? 'كلمة المرور القديمة غير صحيحة' : 'Ancien mot de passe incorrect');
      setPasswordError(msg);
      toast.error(msg);
    } finally {
      setPasswordLoading(false);
    }
  };

  const getSituationLabel = (situation) => {
    const labels = {
      CELIBATAIRE: { fr: 'Célibataire', ar: 'عازب(ة)' },
      MARIE: { fr: 'Marié(e)', ar: 'متزوج(ة)' },
      DIVORCE: { fr: 'Divorcé(e)', ar: 'مطلق(ة)' },
      VEUF: { fr: 'Veuf/Veuve', ar: 'أرمل(ة)' },
    };
    return labels[situation]?.[currentLang] || situation;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-white to-slate-100">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-red-300 border-t-red-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-500 text-lg">
            {currentLang === 'ar' ? 'جار التحميل...' : 'Chargement...'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100">
      {/* HEADER */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40 shadow-sm">
        <div className="px-6 py-4">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-4">
              <img 
                src={new URL('../../IMAGES/شعارالمملكة المغربية.png', import.meta.url).href}
                alt="Armoiries du Royaume du Maroc" 
                className="h-14 w-auto"
              />
              <div>
                <h1 className="text-lg font-bold text-primary leading-tight">
                  {currentLang === 'ar' ? 'منصة الطلبات الإلكترونية للنيابة العامة' : 'Plateforme des Requisitions'}
                </h1>
                <p className="text-sm text-gray-500 leading-tight">
                  {currentLang === 'ar' ? 'لوحة الإدارة' : 'Administration'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <LanguageSwitcher />
              <div className="flex items-center gap-3 pl-4 border-l border-gray-200">
                <div className={isRTL ? 'text-right' : 'text-left'}>
                  <p className="text-sm font-medium text-gray-800">
                    {currentLang === 'ar' 
                      ? `${user?.prenomAr || user?.prenomFr || ''} ${user?.nomAr || user?.nomFr || ''}`
                      : `${user?.prenomFr || ''} ${user?.nomFr || ''}`
                    }
                  </p>
                  <p className="text-xs text-gray-500">
                    {currentLang === 'ar' ? 'مدير النظام' : 'Administrateur'}
                  </p>
                </div>
                <button onClick={handleLogout} className="p-2 hover:bg-red-50 rounded-lg text-gray-500 hover:text-red-600 transition-colors">
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* LAYOUT */}
      <div className="flex">
        {/* SIDEBAR */}
        <aside className="w-64 bg-white border-r border-gray-200 min-h-[calc(100vh-73px)] p-4">
          <nav className="space-y-1">
            <Link to="/admin" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
              <LayoutDashboard className="w-5 h-5" />
              <span>{currentLang === 'ar' ? 'لوحة القيادة' : 'Tableau de bord'}</span>
            </Link>
            <Link to="/admin/users" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
              <Users className="w-5 h-5" />
              <span>{currentLang === 'ar' ? 'المستخدمون' : 'Utilisateurs'}</span>
            </Link>
            <Link to="/admin/types-recours" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
              <FileSearch className="w-5 h-5" />
              <span>{currentLang === 'ar' ? 'أنواع الطعون' : 'Types de recours'}</span>
            </Link>
            <Link to="/admin/audit-logs" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
              <Database className="w-5 h-5" />
              <span>{currentLang === 'ar' ? 'سجل التدقيق' : 'Audit logs'}</span>
            </Link>
            <Link to="/admin/statistics" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
              <TrendingUp className="w-5 h-5" />
              <span>{currentLang === 'ar' ? 'الإحصائيات' : 'Statistiques'}</span>
            </Link>
            
            {/* ✅ رابط البروفيل */}
            <Link to="/admin/profile" className="flex items-center gap-3 px-4 py-3 bg-red-50 text-red-700 rounded-lg">
              <User className="w-5 h-5" />
              <span>{currentLang === 'ar' ? 'الملف الشخصي' : 'Mon profil'}</span>
            </Link>
          </nav>
        </aside>

        {/* CONTENU PRINCIPAL */}
        <main className="flex-1 p-6">
          <div className="max-w-4xl mx-auto">
            <div className="mb-8 flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 mb-2">
                  {currentLang === 'ar' ? 'الملف الشخصي' : 'Profil administrateur'}
                </h1>
                <p className="text-gray-600">
                  {currentLang === 'ar' ? 'إدارة معلومات حساب المدير' : 'Gérez vos informations personnelles'}
                </p>
              </div>
              <button
                onClick={() => editing ? handleSaveProfile() : setEditing(true)}
                disabled={saving}
                className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark disabled:opacity-50 transition-colors"
              >
                {editing ? (
                  saving ? (
                    <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span> {currentLang === 'ar' ? 'جاري الحفظ...' : 'Enregistrement...'}</>
                  ) : (
                    <><Save className="w-4 h-4" /> {currentLang === 'ar' ? 'حفظ' : 'Enregistrer'}</>
                  )
                ) : (
                  <><Edit className="w-4 h-4" /> {currentLang === 'ar' ? 'تعديل' : 'Modifier'}</>
                )}
              </button>
            </div>

            {profileError && (
              <div className={`mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-700 text-sm ${isRTL ? 'flex-row-reverse' : ''}`}>
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{profileError}</span>
              </div>
            )}
            {profileSuccess && (
              <div className={`mb-4 p-3 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2 text-green-700 text-sm ${isRTL ? 'flex-row-reverse' : ''}`}>
                <CheckCircle className="w-4 h-4 flex-shrink-0" />
                <span>{profileSuccess}</span>
              </div>
            )}

            {/* Informations du profil */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
              <h2 className="font-semibold text-gray-900 mb-6 flex items-center gap-2">
                <User className="w-5 h-5 text-primary" />
                {currentLang === 'ar' ? 'المعلومات الشخصية' : 'Informations personnelles'}
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Identité Français - NON MODIFIABLE */}
                <div className="md:col-span-2 bg-blue-50/30 p-4 rounded-lg border border-blue-100">
                  <h3 className="text-sm font-semibold text-blue-800 mb-3">
                    {currentLang === 'ar' ? 'الهوية (بالفرنسية)' : 'Identité (Français)'}
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">{currentLang === 'ar' ? 'اللقب' : 'Nom'}</label>
                      <p className="text-gray-900 bg-gray-50 px-3 py-2 border rounded-lg text-sm">{formData.nomFr || '—'}</p>
                    </div>
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">{currentLang === 'ar' ? 'الاسم' : 'Prénom'}</label>
                      <p className="text-gray-900 bg-gray-50 px-3 py-2 border rounded-lg text-sm">{formData.prenomFr || '—'}</p>
                    </div>
                  </div>
                </div>

                {/* Identité Arabe - NON MODIFIABLE */}
                <div className="md:col-span-2 bg-green-50/30 p-4 rounded-lg border border-green-100">
                  <h3 className="text-sm font-semibold text-green-800 mb-3">
                    {currentLang === 'ar' ? 'الهوية (بالعربية)' : 'Identité (Arabe)'}
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">{currentLang === 'ar' ? 'الاسم العائلي' : 'Nom (AR)'}</label>
                      <p className="text-gray-900 bg-gray-50 px-3 py-2 border rounded-lg text-sm text-right">{formData.nomAr || '—'}</p>
                    </div>
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">{currentLang === 'ar' ? 'الاسم الشخصي' : 'Prénom (AR)'}</label>
                      <p className="text-gray-900 bg-gray-50 px-3 py-2 border rounded-lg text-sm text-right">{formData.prenomAr || '—'}</p>
                    </div>
                  </div>
                </div>

                {/* Coordonnées */}
                <div className="md:col-span-2 border-t pt-4">
                  <h3 className="text-sm font-semibold text-gray-800 mb-3">{currentLang === 'ar' ? 'معلومات الاتصال' : 'Coordonnées'}</h3>
                </div>
                
                {/* Email - NON MODIFIABLE */}
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Email</label>
                  <p className="text-gray-900 flex items-center gap-2 bg-gray-50 px-3 py-2 border rounded-lg text-sm">
                    <Mail className="w-4 h-4 text-gray-400" /> {formData.email}
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    {currentLang === 'ar' ? 'غير قابل للتعديل' : 'Non modifiable'}
                  </p>
                </div>
                
                {/* Téléphone - MODIFIABLE */}
                <div>
                  <label className="block text-xs text-gray-500 mb-1">{currentLang === 'ar' ? 'رقم الهاتف' : 'Téléphone'}</label>
                  {editing ? (
                    <input type="tel" name="telephone" value={formData.telephone} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg text-sm" />
                  ) : (
                    <p className="text-gray-900 flex items-center gap-2"><Phone className="w-4 h-4 text-gray-400" /> {formData.telephone || '—'}</p>
                  )}
                </div>
                
                {/* CIN - NON MODIFIABLE */}
                <div>
                  <label className="block text-xs text-gray-500 mb-1">CIN</label>
                  <p className="text-gray-900 flex items-center gap-2 bg-gray-50 px-3 py-2 border rounded-lg text-sm">
                    <CreditCard className="w-4 h-4 text-gray-400" /> {formData.cin || '—'}
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    {currentLang === 'ar' ? 'غير قابل للتعديل' : 'Non modifiable'}
                  </p>
                </div>
                
                {/* Situation familiale - MODIFIABLE */}
                <div>
                  <label className="block text-xs text-gray-500 mb-1">{currentLang === 'ar' ? 'الحالة العائلية' : 'Situation familiale'}</label>
                  {editing ? (
                    <select name="situationFamiliale" value={formData.situationFamiliale} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg text-sm">
                      <option value="CELIBATAIRE">{getSituationLabel('CELIBATAIRE')}</option>
                      <option value="MARIE">{getSituationLabel('MARIE')}</option>
                      <option value="DIVORCE">{getSituationLabel('DIVORCE')}</option>
                      <option value="VEUF">{getSituationLabel('VEUF')}</option>
                    </select>
                  ) : (
                    <p className="text-gray-900">{getSituationLabel(formData.situationFamiliale)}</p>
                  )}
                </div>

                {/* Infos complémentaires */}
                <div className="md:col-span-2 border-t pt-4">
                  <h3 className="text-sm font-semibold text-gray-800 mb-3">{currentLang === 'ar' ? 'معلومات إضافية' : 'Informations complémentaires'}</h3>
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">{currentLang === 'ar' ? 'الجنس' : 'Genre'}</label>
                  <p className="text-gray-900">{formData.genre === 'HOMME' ? (currentLang === 'ar' ? 'ذكر' : 'Homme') : (currentLang === 'ar' ? 'أنثى' : 'Femme')}</p>
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">{currentLang === 'ar' ? 'تاريخ الميلاد' : 'Date de naissance'}</label>
                  <p className="text-gray-900 flex items-center gap-2"><Calendar className="w-4 h-4 text-gray-400" /> {formData.dateNaissance || '—'}</p>
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">{currentLang === 'ar' ? 'مكان الميلاد (فرنسية)' : 'Lieu de naissance (FR)'}</label>
                  {editing ? (
                    <input type="text" name="lieuNaissanceFr" value={formData.lieuNaissanceFr} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg text-sm" />
                  ) : (
                    <p className="text-gray-900 flex items-center gap-2"><MapPin className="w-4 h-4 text-gray-400" /> {formData.lieuNaissanceFr || '—'}</p>
                  )}
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">{currentLang === 'ar' ? 'مكان الميلاد (عربية)' : 'Lieu de naissance (AR)'}</label>
                  {editing ? (
                    <input type="text" name="lieuNaissanceAr" value={formData.lieuNaissanceAr} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg text-sm text-right" dir="rtl" />
                  ) : (
                    <p className="text-gray-900 flex items-center gap-2"><MapPin className="w-4 h-4 text-gray-400" /> {formData.lieuNaissanceAr || '—'}</p>
                  )}
                </div>
                {/* Profession - MODIFIABLE */}
                <div>
                  <label className="block text-xs text-gray-500 mb-1">{currentLang === 'ar' ? 'المهنة (فرنسية)' : 'Profession (FR)'}</label>
                  {editing ? (
                    <input type="text" name="professionFr" value={formData.professionFr} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg text-sm" />
                  ) : (
                    <p className="text-gray-900 flex items-center gap-2"><Briefcase className="w-4 h-4 text-gray-400" /> {formData.professionFr || '—'}</p>
                  )}
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">{currentLang === 'ar' ? 'المهنة (عربية)' : 'Profession (AR)'}</label>
                  {editing ? (
                    <input type="text" name="professionAr" value={formData.professionAr} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg text-sm text-right" dir="rtl" />
                  ) : (
                    <p className="text-gray-900 flex items-center gap-2"><Briefcase className="w-4 h-4 text-gray-400" /> {formData.professionAr || '—'}</p>
                  )}
                </div>
                {/* Adresse - MODIFIABLE */}
                <div>
                  <label className="block text-xs text-gray-500 mb-1">{currentLang === 'ar' ? 'العنوان (فرنسية)' : 'Adresse (FR)'}</label>
                  {editing ? (
                    <textarea name="adresseFr" value={formData.adresseFr} onChange={handleChange} rows="2" className="w-full px-3 py-2 border rounded-lg text-sm" />
                  ) : (
                    <p className="text-gray-900 flex items-center gap-2"><Home className="w-4 h-4 text-gray-400" /> {formData.adresseFr || '—'}</p>
                  )}
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">{currentLang === 'ar' ? 'العنوان (عربية)' : 'Adresse (AR)'}</label>
                  {editing ? (
                    <textarea name="adresseAr" value={formData.adresseAr} onChange={handleChange} rows="2" className="w-full px-3 py-2 border rounded-lg text-sm text-right" dir="rtl" />
                  ) : (
                    <p className="text-gray-900 flex items-center gap-2"><Home className="w-4 h-4 text-gray-400" /> {formData.adresseAr || '—'}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Changement de mot de passe */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <button
                onClick={() => setShowPasswordSection(!showPasswordSection)}
                className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
              >
                <h2 className="font-semibold text-gray-900 flex items-center gap-2">
                  <Lock className="w-5 h-5 text-primary" />
                  {currentLang === 'ar' ? 'تغيير كلمة المرور' : 'Changer le mot de passe'}
                </h2>
                <span className={`text-primary transition-transform ${showPasswordSection ? 'rotate-180' : ''}`}>▼</span>
              </button>

              {showPasswordSection && (
                <div className="px-6 pb-6 border-t border-gray-200">
                  {passwordError && (
                    <div className={`mt-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-700 text-sm ${isRTL ? 'flex-row-reverse' : ''}`}>
                      <AlertCircle className="w-4 h-4 flex-shrink-0" />
                      <span>{passwordError}</span>
                    </div>
                  )}
                  {passwordSuccess && (
                    <div className={`mt-4 p-3 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2 text-green-700 text-sm ${isRTL ? 'flex-row-reverse' : ''}`}>
                      <CheckCircle className="w-4 h-4 flex-shrink-0" />
                      <span>{passwordSuccess}</span>
                    </div>
                  )}

                  <form onSubmit={handleChangePassword} className="mt-4 space-y-4">
                    <div>
                      <label className={`block text-sm font-medium text-gray-700 mb-1 ${isRTL ? 'text-right' : ''}`}>
                        {currentLang === 'ar' ? 'كلمة المرور الحالية' : 'Mot de passe actuel'}
                      </label>
                      <div className="relative">
                        <Lock className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400`} />
                        <input type="password" name="ancienMotDePasse" value={passwordData.ancienMotDePasse} onChange={handlePasswordChange}
                          className={`w-full ${isRTL ? 'pr-10 pl-10' : 'pl-10 pr-10'} py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm`}
                          placeholder="••••••••" required />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className={`block text-sm font-medium text-gray-700 mb-1 ${isRTL ? 'text-right' : ''}`}>
                          {currentLang === 'ar' ? 'كلمة المرور الجديدة' : 'Nouveau mot de passe'}
                        </label>
                        <input type="password" name="nouveauMotDePasse" value={passwordData.nouveauMotDePasse} onChange={handlePasswordChange}
                          className={`w-full ${isRTL ? 'pr-10 pl-10' : 'pl-10 pr-10'} py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm`}
                          placeholder="••••••••" required />
                      </div>
                      <div>
                        <label className={`block text-sm font-medium text-gray-700 mb-1 ${isRTL ? 'text-right' : ''}`}>
                          {currentLang === 'ar' ? 'تأكيد كلمة المرور' : 'Confirmation'}
                        </label>
                        <input type="password" name="confirmationMotDePasse" value={passwordData.confirmationMotDePasse} onChange={handlePasswordChange}
                          className={`w-full ${isRTL ? 'pr-10 pl-4' : 'pl-10 pr-4'} py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm`}
                          placeholder="••••••••" required />
                      </div>
                    </div>
                    <button type="submit" disabled={passwordLoading}
                      className="flex items-center gap-2 px-6 py-2.5 bg-primary text-white rounded-lg hover:bg-primary-dark disabled:opacity-50 transition-colors">
                      {passwordLoading ? (
                        <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                      ) : (
                        <Lock className="w-4 h-4" />
                      )}
                      <span>{currentLang === 'ar' ? 'تحديث كلمة المرور' : 'Mettre à jour'}</span>
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminProfile;