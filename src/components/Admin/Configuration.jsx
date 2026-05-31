// ============================================================
// FICHIER : src/components/Admin/Configuration.jsx
// DESCRIPTION : Configuration système - Données réelles + Traduction
// ============================================================

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import { 
  Shield, Users, FileText, Settings, TrendingUp, Database, LogOut, LayoutDashboard,
  Save, Key, Mail, Clock, RefreshCw, AlertCircle, FileSearch, CheckCircle, Hash, User
} from 'lucide-react';
import LanguageSwitcher from '../Common/LanguageSwitcher';
import { adminAPI } from '../../services/api';
import toast from 'react-hot-toast';

const Configuration = () => {
  const { t, i18n } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const currentLang = i18n.language === 'ar' ? 'ar' : 'fr';
  const isRTL = currentLang === 'ar';

  const [config, setConfig] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    loadConfiguration();
  }, []);

  // ============================================================
  // CHARGEMENT DEPUIS L'API
  // ============================================================
  const loadConfiguration = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await adminAPI.getConfigurations();
      
      let configList = [];
      if (Array.isArray(response.data)) {
        configList = response.data;
      } else if (response.data?.content) {
        configList = response.data.content;
      } else if (response.data?.data) {
        configList = response.data.data;
      }
      
      // Convertir la liste en objet clé-valeur
      const configObj = {};
      configList.forEach(item => {
        configObj[item.cle || item.key] = item.valeur || item.value || '';
      });
      
      // Valeurs par défaut si certaines clés manquent
      setConfig({
        delai_pieces_jours: configObj.delai_pieces_jours || '15',
        taille_max_fichier_mb: configObj.taille_max_fichier_mb || '10',
        expiration_token_heures: configObj.expiration_token_heures || '24',
        reset_token_expiration_minutes: configObj.reset_token_expiration_minutes || '60',
        prefixe_numero_recours: configObj.prefixe_numero_recours || 'PRED',
        ...configObj
      });
      
    } catch (err) {
      console.error('Erreur chargement configuration:', err);
      setError(
        err.response?.data?.message || 
        err.message || 
        (currentLang === 'ar' ? 'تعذر تحميل الإعدادات' : 'Impossible de charger la configuration')
      );
      
      // Fallback : valeurs par défaut
      setConfig({
        delai_pieces_jours: '15',
        taille_max_fichier_mb: '10',
        expiration_token_heures: '24',
        reset_token_expiration_minutes: '60',
        prefixe_numero_recours: 'PRED',
      });
    } finally {
      setLoading(false);
    }
  };

  // ============================================================
  // SAUVEGARDE
  // ============================================================
  const handleSave = async () => {
    try {
      setSaving(true);
      setError(null);
      setSuccessMessage('');
      
      // Sauvegarder chaque clé
      const keys = [
        'delai_pieces_jours',
        'taille_max_fichier_mb',
        'expiration_token_heures',
        'reset_token_expiration_minutes',
        'prefixe_numero_recours'
      ];
      
      for (const cle of keys) {
        if (config[cle] !== undefined) {
          await adminAPI.updateConfiguration(cle, config[cle]);
        }
      }
      
      setSuccessMessage(currentLang === 'ar' ? 'تم حفظ الإعدادات بنجاح' : 'Configuration sauvegardée avec succès');
      toast.success(currentLang === 'ar' ? 'تم الحفظ بنجاح' : 'Sauvegarde réussie');
      
      // Masquer le message après 3 secondes
      setTimeout(() => setSuccessMessage(''), 3000);
      
    } catch (err) {
      console.error('Erreur sauvegarde:', err);
      setError(
        err.response?.data?.message || 
        err.message || 
        (currentLang === 'ar' ? 'فشل حفظ الإعدادات' : 'Échec de la sauvegarde')
      );
      toast.error(currentLang === 'ar' ? 'فشل الحفظ' : 'Échec de la sauvegarde');
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (key) => (e) => {
    setConfig({ ...config, [key]: e.target.value });
  };

  const handleLogout = () => {
    logout();
    toast.success(currentLang === 'ar' ? 'تم تسجيل الخروج بنجاح' : 'Déconnexion réussie');
    navigate('/login');
  };

  // ============================================================
  // CONFIGURATION DES CHAMPS
  // ============================================================
  const configFields = [
    {
      key: 'prefixe_numero_recours',
      labelFr: 'Préfixe du numéro de recours',
      labelAr: 'بادئة رقم الطعن',
      icon: Hash,
      type: 'text',
      placeholder: 'PRED',
      descriptionFr: 'Utilisé pour générer les numéros de recours (ex: PRED-2026-000001)',
      descriptionAr: 'يستخدم لإنشاء أرقام الطعون (مثال: PRED-2026-000001)',
    },
    {
      key: 'delai_pieces_jours',
      labelFr: 'Délai pour pièces complémentaires (jours)',
      labelAr: 'أجل تقديم الوثائق الإضافية (بالأيام)',
      icon: Clock,
      type: 'number',
      placeholder: '15',
      descriptionFr: 'Nombre de jours accordés au justiciable pour fournir des documents manquants',
      descriptionAr: 'عدد الأيام الممنوحة للمتقاضي لتقديم الوثائق الناقصة',
    },
    {
      key: 'taille_max_fichier_mb',
      labelFr: 'Taille maximale des fichiers uploadés (Mo)',
      labelAr: 'الحجم الأقصى للملفات المرفوعة (ميغابايت)',
      icon: FileText,
      type: 'number',
      placeholder: '10',
      descriptionFr: 'Limite de taille pour les pièces jointes et documents',
      descriptionAr: 'الحد الأقصى لحجم الوثائق والمرفقات',
    },
    {
      key: 'expiration_token_heures',
      labelFr: 'Expiration des tokens JWT (heures)',
      labelAr: 'مدة صلاحية رموز JWT (بالساعات)',
      icon: Key,
      type: 'number',
      placeholder: '24',
      descriptionFr: 'Durée de validité des tokens de session',
      descriptionAr: 'مدة صلاحية رموز الجلسة',
    },
    {
      key: 'reset_token_expiration_minutes',
      labelFr: 'Expiration token réinitialisation (minutes)',
      labelAr: 'مدة صلاحية رمز إعادة التعيين (بالدقائق)',
      icon: Mail,
      type: 'number',
      placeholder: '60',
      descriptionFr: 'Durée de validité du lien de réinitialisation de mot de passe',
      descriptionAr: 'مدة صلاحية رابط إعادة تعيين كلمة المرور',
    },
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-red-300 border-t-red-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-500">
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
        <button 
          onClick={loadConfiguration}
          className="p-2 hover:bg-gray-100 rounded-lg text-gray-500 hover:text-gray-700"
          title={currentLang === 'ar' ? 'تحديث' : 'Actualiser'}
        >
          <RefreshCw className="w-5 h-5" />
        </button>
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
          <button onClick={handleLogout} className="p-2 hover:bg-red-50 rounded-lg text-gray-500 hover:text-red-600">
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
            <Link to="/admin" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg">
              <LayoutDashboard className="w-5 h-5" />
              <span>{currentLang === 'ar' ? 'لوحة القيادة' : 'Tableau de bord'}</span>
            </Link>
            <Link to="/admin/users" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg">
              <Users className="w-5 h-5" />
              <span>{currentLang === 'ar' ? 'المستخدمون' : 'Utilisateurs'}</span>
            </Link>
            <Link to="/admin/types-recours" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg">
              <FileSearch className="w-5 h-5" />
              <span>{currentLang === 'ar' ? 'أنواع الطعون' : 'Types de recours'}</span>
            </Link>
            <Link to="/admin/audit-logs" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg">
              <Database className="w-5 h-5" />
              <span>{currentLang === 'ar' ? 'سجل التدقيق' : 'Audit logs'}</span>
            </Link>
            <Link to="/admin/statistics" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg">
              <TrendingUp className="w-5 h-5" />
              <span>{currentLang === 'ar' ? 'الإحصائيات' : 'Statistiques'}</span>
            </Link>
            <Link to="/admin/configuration" className="flex items-center gap-3 px-4 py-3 bg-red-50 text-red-700 rounded-lg">
              <Settings className="w-5 h-5" />
              <span className="font-medium">{currentLang === 'ar' ? 'الإعدادات' : 'Configuration'}</span>
            </Link>
             <Link to="/admin/profile" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors border-t border-gray-100 mt-2 pt-3">
              <User className="w-5 h-5" />
              <span>{currentLang === 'ar' ? 'الملف الشخصي' : 'Mon profil'}</span>
            </Link>
          </nav>

          {/* Aide rapide */}
          <div className="mt-6 p-4 bg-blue-50 rounded-xl border border-blue-200">
            <h3 className="text-xs font-semibold text-blue-800 mb-2">
              {currentLang === 'ar' ? 'معلومة' : 'Information'}
            </h3>
            <p className="text-xs text-blue-600">
              {currentLang === 'ar' 
                ? 'تؤثر هذه الإعدادات على جميع مستخدمي المنصة'
                : 'Ces paramètres affectent tous les utilisateurs de la plateforme'
              }
            </p>
          </div>
        </aside>

        {/* CONTENU */}
        <main className="flex-1 p-6">
          <div className="max-w-4xl mx-auto">
            {/* En-tête */}
            <div className="mb-8 flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  {currentLang === 'ar' ? 'إعدادات النظام' : 'Configuration système'}
                </h1>
                <p className="text-gray-600 mt-1">
                  {currentLang === 'ar' ? 'الإعدادات العامة للمنصة' : 'Paramètres généraux de la plateforme'}
                </p>
              </div>
              <button 
                onClick={handleSave} 
                disabled={saving}
                className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white rounded-lg hover:bg-primary-dark disabled:opacity-50 shadow-sm transition-colors"
              >
                {saving ? (
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                ) : (
                  <Save className="w-4 h-4" />
                )}
                <span>{currentLang === 'ar' ? 'حفظ الإعدادات' : 'Sauvegarder'}</span>
              </button>
            </div>

            {/* Message succès */}
            {successMessage && (
              <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl flex items-center gap-3">
                <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                <p className="text-sm text-green-700">{successMessage}</p>
              </div>
            )}

            {/* Message erreur */}
            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3">
                <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
                <div>
                  <p className="font-medium text-red-800 text-sm">
                    {currentLang === 'ar' ? 'خطأ' : 'Erreur'}
                  </p>
                  <p className="text-sm text-red-600 mt-1">{error}</p>
                </div>
              </div>
            )}

            {/* Formulaire */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-6">
              {configFields.map((field) => {
                const Icon = field.icon;
                return (
                  <div key={field.key} className="pb-6 border-b border-gray-100 last:border-0 last:pb-0">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Icon className="inline w-4 h-4 mr-2 text-primary" />
                      {currentLang === 'ar' ? field.labelAr : field.labelFr}
                    </label>
                    <input
                      type={field.type}
                      value={config[field.key] || ''}
                      onChange={handleChange(field.key)}
                      placeholder={field.placeholder}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-colors"
                    />
                    <p className="text-xs text-gray-400 mt-1.5">
                      {currentLang === 'ar' ? field.descriptionAr : field.descriptionFr}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Configuration;