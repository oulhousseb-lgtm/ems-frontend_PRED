// ============================================================
// FICHIER : src/components/Justiciable/Dashboard.jsx
// MODIFIÉ : Greffier du Parquet + Derniers dossiers
// ============================================================
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import {
  Scale, FileText, Clock, CheckCircle, AlertCircle,
  Plus, Eye, User, LogOut, LayoutDashboard, TrendingUp,
  FolderOpen, Send, XCircle,
  Bell
} from 'lucide-react';
import LanguageSwitcher from '../Common/LanguageSwitcher';
import { recoursAPI } from '../../services/api';
import armoiriesImg from '../../IMAGES/شعارالمملكة المغربية.png';

const Dashboard = () => {
  const { t, i18n } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  
  const currentLang = i18n.language === 'ar' ? 'ar' : 'fr';
  const isRTL = currentLang === 'ar';

  const [stats, setStats] = useState({
    totalDossiers: 0,
    totalRequisitions: 0,
    enCours: 0,
    envoyees: 0,
    ordonnances: 0
  });
  const [dossiers, setDossiers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
  try {
    const [recoursRes, statsRes] = await Promise.all([
      recoursAPI.getAll(),
      recoursAPI.getStatistiques()
    ]);

    // ✅ معالجة الملفات (Dossiers)
    if (recoursRes.data) {
      const allRecours = Array.isArray(recoursRes.data) ? recoursRes.data : [];
      
      // Regrouper par dossier
      const dossiersMap = {};
      allRecours.forEach(r => {
        const dossierId = r.dossierId || r.dossier_id;
        if (dossierId) {
          if (!dossiersMap[dossierId]) {
            dossiersMap[dossierId] = {
              id: dossierId,
              numero: r.dossierNumero || r.dossier_numero || `DOS-${dossierId}`,
              titreFr: r.dossierTitreFr || r.dossier_titre_fr || `Dossier n°${dossierId}`,
              titreAr: r.dossierTitreAr || r.dossier_titre_ar || `ملف رقم ${dossierId}`,
              dateCreation: r.dateDepot || r.date_depot,
              nbAffaires: 0,
              statuts: []
            };
          }
          dossiersMap[dossierId].nbAffaires++;
          dossiersMap[dossierId].statuts.push(r.statut);
        }
      });
      
      const dossiersList = Object.values(dossiersMap)
        .sort((a, b) => new Date(b.dateCreation || 0) - new Date(a.dateCreation || 0))
        .slice(0, 5);
      
      setDossiers(dossiersList);
      
      // ✅ Calculer les statistiques réelles depuis les données
      const totalRequisitions = allRecours.length;
      const totalDossiers = Object.keys(dossiersMap).length;
      
      // Compter par statut
      let envoyees = 0, enCours = 0, ordonnances = 0;
      allRecours.forEach(r => {
        const statut = r.statut || '';
        if (statut === 'DEPOSE') envoyees++;
        if (statut === 'EN_EXAMEN' || statut === 'EN_ATTENTE_PIECES' || statut === 'RECEVABLE') enCours++;
        if (statut === 'JUGE' || statut === 'REJETE') ordonnances++;
      });
      
      setStats({
        totalDossiers: totalDossiers,
        totalRequisitions: totalRequisitions,
        envoyees: envoyees,
        enCours: enCours,
        ordonnances: ordonnances
      });
    }

    // ✅ Utiliser aussi les stats de l'API si disponibles
    if (statsRes.data) {
      const s = statsRes.data;
      const parStatut = s.parStatut || s;
      
      // Fusionner avec les stats calculées (priorité API si > 0)
      setStats(prev => ({
        totalDossiers: prev.totalDossiers || s.totalDossiers || 0,
        totalRequisitions: s.total || prev.totalRequisitions || 0,
        envoyees: parStatut.DEPOSE || s.DEPOSE || prev.envoyees || 0,
        enCours: (parStatut.EN_EXAMEN || s.EN_EXAMEN || 0) + 
                 (parStatut.EN_ATTENTE_PIECES || s.EN_ATTENTE_PIECES || 0) + 
                 (parStatut.RECEVABLE || s.RECEVABLE || 0) || prev.enCours || 0,
        ordonnances: (parStatut.JUGE || s.JUGE || 0) + 
                     (parStatut.REJETE || s.REJETE || 0) || prev.ordonnances || 0
      }));
    }
    
  } catch (error) {
    console.log('Erreur chargement dashboard:', error);
    // Garder les stats à 0 en cas d'erreur
    setStats({ totalDossiers: 0, totalRequisitions: 0, envoyees: 0, enCours: 0, ordonnances: 0 });
    setDossiers([]);
  } finally {
    setLoading(false);
  }
};

  const handleLogout = () => { logout(); navigate('/login'); };

  // ✅ Cartes statistiques adaptées au Greffier du Parquet
  const statCards = [
    { 
      labelFr: 'Total dossiers', labelAr: 'مجموع الملفات',
      value: stats.totalDossiers, 
      icon: FolderOpen, 
      bgColor: 'bg-blue-50', textColor: 'text-blue-600'
    },
    { 
      labelFr: 'Réquisitions envoyées', labelAr: 'طلبات مرسلة',
      value: stats.envoyees, 
      icon: Send, 
      bgColor: 'bg-indigo-50', textColor: 'text-indigo-600'
    },
    { 
      labelFr: 'En cours d\'examen', labelAr: 'قيد الدراسة',
      value: stats.enCours, 
      icon: Clock, 
      bgColor: 'bg-yellow-50', textColor: 'text-yellow-600'
    },
    { 
      labelFr: 'Ordonnances rendues', labelAr: 'أوامر صادرة',
      value: stats.ordonnances, 
      icon: CheckCircle, 
      bgColor: 'bg-green-50', textColor: 'text-green-600'
    },
  ];

  const getStatutLabel = (statut) => {
    const labels = {
      BROUILLON: { fr: 'Brouillon', ar: 'مسودة' },
      DEPOSE: { fr: 'Envoyée', ar: 'مرسلة' },
      EN_EXAMEN: { fr: 'En examen', ar: 'قيد الدراسة' },
      EN_ATTENTE_PIECES: { fr: 'Pièces requises', ar: 'وثائق مطلوبة' },
      RECEVABLE: { fr: 'Acceptée', ar: 'مقبولة' },
      AUDIENCE_FIXEE: { fr: 'Audience fixée', ar: 'الجلسة محددة' },
      EN_DELIBERE: { fr: 'En délibéré', ar: 'قيد المداولة' },
      JUGE: { fr: 'Ordonnance', ar: 'أمر صادر' },
      REJETE: { fr: 'Rejetée', ar: 'مرفوضة' },
    };
    const label = labels[statut] || { fr: statut, ar: statut };
    return currentLang === 'ar' ? label.ar : label.fr;
  };

  const getStatutBadge = (statut) => {
    const badges = {
      BROUILLON: 'bg-gray-100 text-gray-700',
      DEPOSE: 'bg-blue-100 text-blue-700',
      EN_EXAMEN: 'bg-indigo-100 text-indigo-700',
      EN_ATTENTE_PIECES: 'bg-orange-100 text-orange-700',
      RECEVABLE: 'bg-teal-100 text-teal-700',
      AUDIENCE_FIXEE: 'bg-purple-100 text-purple-700',
      EN_DELIBERE: 'bg-pink-100 text-pink-700',
      JUGE: 'bg-green-100 text-green-700',
      REJETE: 'bg-red-100 text-red-700',
    };
    return badges[statut] || 'bg-gray-100 text-gray-700';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40 shadow-sm">
        <div className="px-6 py-4">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-4">
              <img src={armoiriesImg} alt="Armoiries du Maroc" className="h-14 w-auto" />
              <div>
                <h1 className="text-lg font-bold text-primary leading-tight">
                  {currentLang === 'ar' ? 'منصة الطلبات الإلكترونية للنيابة العامة' : 'Plateforme des Réquisitions Électroniques du Parquet'}
                </h1>
                <p className="text-sm text-gray-500 leading-tight">
                  {currentLang === 'ar' ? 'إلكترونيات النيابة العامة' : 'Électroniques du Parquet'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 pl-4 border-l border-gray-200">
              <div className={isRTL ? 'text-right' : 'text-left'}>
                <p className="text-sm font-medium text-gray-800">
                  {currentLang === 'ar' 
                    ? `${user?.prenomAr || user?.prenomFr} ${user?.nomAr || user?.nomFr}`
                    : `${user?.prenomFr} ${user?.nomFr}`
                  }
                </p>
                <p className="text-xs text-gray-500">
                  {currentLang === 'ar' 
                    ? (user?.role === 'AVOCAT' ? 'محامي' : 'متقاضي')
                    : (user?.role === 'AVOCAT' ? 'Avocat' : 'Justiciable')
                  }
                </p>
              </div>
              <button onClick={handleLogout} className="p-2 hover:bg-red-50 rounded-lg text-gray-500 hover:text-red-600">
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header> 

      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 bg-white border-r border-gray-200 min-h-[calc(100vh-73px)] p-4">
          <nav className="space-y-1">
            <Link to="/dashboard" className="flex items-center gap-3 px-4 py-3 bg-primary/10 text-primary rounded-lg font-medium">
              <LayoutDashboard className="w-5 h-5" />
              <span>{t('dashboard')}</span>
            </Link>
            <Link to="/recours" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg">
              <FileText className="w-5 h-5" />
              <span>{currentLang === 'ar' ? 'ملفاتي' : 'Mes dossiers'}</span>
            </Link>
            <Link to="/recours/new" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg">
              <Plus className="w-5 h-5" />
              <span>{currentLang === 'ar' ? 'ملف جديد' : 'Nouveau dossier'}</span>
            </Link>
            <Link to="/notifications" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg">
              <Bell className="w-5 h-5" />
              <span>{currentLang === 'ar' ? 'الإشعارات' : 'Notifications'}</span>
            </Link>
            <Link to="/profile" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg">
              <User className="w-5 h-5" />
              <span>{t('profile')}</span>
            </Link>
          </nav>
        </aside>

        {/* Contenu principal */}
        <main className="flex-1 p-6">
          <div className="max-w-7xl mx-auto">
            {/* Titre */}
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              {currentLang === 'ar' 
                ? `مرحباً، ${user?.prenomAr || user?.prenomFr || ''} !`
                : `Bonjour, ${user?.prenomFr || ''} !`
              }
            </h1>
            <p className="text-gray-600">
              {currentLang === 'ar' 
                ? (user?.role === 'AVOCAT' ? 'لوحة تحكم المحامي' : 'لوحة تحكم المتقاضي')
                : (user?.role === 'AVOCAT' ? 'Tableau de bord Avocat' : 'Tableau de bord Justiciable')
              }
            </p>
          </div>

            {/* ✅ Cartes statistiques */}
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 animate-pulse">
                    <div className="h-12 bg-gray-200 rounded-lg mb-4"></div>
                    <div className="h-8 bg-gray-200 rounded w-1/2"></div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {statCards.map((stat, index) => {
                  const Icon = stat.icon;
                  return (
                    <div key={index} className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                      <div className="flex items-center justify-between mb-4">
                        <div className={`p-3 rounded-xl ${stat.bgColor}`}>
                          <Icon className={`w-6 h-6 ${stat.textColor}`} />
                        </div>
                      </div>
                      <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
                      <p className="text-gray-500 text-sm mt-1">
                        {currentLang === 'ar' ? stat.labelAr : stat.labelFr}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}

            {/* ✅ Derniers dossiers + Actions */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Liste des derniers dossiers */}
              <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                  <h2 className="font-semibold text-gray-900">
                    {currentLang === 'ar' ? 'آخر الملفات' : 'Derniers dossiers'}
                  </h2>
                  <Link to="/recours" className="text-primary text-sm font-medium hover:underline">
                    {t('view_all')} →
                  </Link>
                </div>

                {loading ? (
                  <div className="p-12 text-center">
                    <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin mx-auto"></div>
                  </div>
                ) : dossiers.length === 0 ? (
                  <div className="p-12 text-center">
                    <FolderOpen className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500 mb-4">
                      {currentLang === 'ar' ? 'لا توجد ملفات' : 'Aucun dossier'}
                    </p>
                    <Link
                      to="/recours/new"
                      className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark"
                    >
                      <Plus className="w-4 h-4" />
                      {currentLang === 'ar' ? 'إنشاء ملف جديد' : 'Créer un dossier'}
                    </Link>
                  </div>
                ) : (
                  <div className="divide-y divide-gray-200">
                    {dossiers.map((d) => (
                      <div key={d.id} className="px-6 py-4 hover:bg-gray-50 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <FolderOpen className="w-5 h-5 text-primary flex-shrink-0" />
                          <div>
                            <p className="font-medium text-gray-900 text-sm">
                              {currentLang === 'ar' ? d.titreAr : d.titreFr}
                            </p>
                            <p className="text-xs text-gray-500 mt-1">
                              <span className="font-mono">{d.numero}</span>
                              <span className="mx-2">•</span>
                              {d.nbAffaires} {currentLang === 'ar' ? 'قضية' : 'affaire(s)'}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-xs text-gray-400">
                            {d.dateCreation ? new Date(d.dateCreation).toLocaleDateString('fr-FR') : ''}
                          </span>
                          <Link
                            to="/recours"
                            className="p-1.5 text-primary hover:bg-primary/10 rounded-lg"
                            title={t('view_details')}
                          >
                            <Eye className="w-4 h-4" />
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Actions rapides */}
              <div className="space-y-4">
                <Link
                  to="/recours/new"
                  className="block bg-primary hover:bg-primary-dark text-white rounded-xl p-6 shadow-sm transition-all hover:shadow-md text-center"
                >
                  <Plus className="w-8 h-8 mx-auto mb-2" />
                  <p className="font-semibold">
                    {currentLang === 'ar' ? 'ملف جديد' : 'Nouveau dossier'}
                  </p>
                  <p className="text-sm text-white/70 mt-1">
                    {currentLang === 'ar' ? 'إنشاء ملف وإرسال طلبات' : 'Créer un dossier et envoyer des réquisitions'}
                  </p>
                </Link>
                <Link
                  to="/profile"
                  className="block bg-white hover:bg-gray-50 rounded-xl p-6 shadow-sm border border-gray-200 transition-all text-center"
                >
                  <User className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                  <p className="font-semibold text-gray-700">{t('profile')}</p>
                  <p className="text-sm text-gray-500 mt-1">
                    {currentLang === 'ar' ? 'تحديث المعلومات الشخصية' : 'Mettre à jour vos informations'}
                  </p>
                </Link>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Dashboard;