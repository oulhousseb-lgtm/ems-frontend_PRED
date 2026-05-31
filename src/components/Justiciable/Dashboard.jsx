// ============================================================
// FICHIER : src/components/Justiciable/Dashboard.jsx
// DESCRIPTION : Dashboard avec statistiques réelles et notifications
// ============================================================
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import {
  FileText, Clock, CheckCircle, AlertCircle,
  Plus, Eye, User, LogOut, LayoutDashboard,
  FolderOpen, Bell, Calendar, BellRing
} from 'lucide-react';
import LanguageSwitcher from '../Common/LanguageSwitcher';
import { recoursAPI, notificationsAPI } from '../../services/api';
import armoiriesImg from '../../IMAGES/شعارالمملكة المغربية.png';

const Dashboard = () => {
  const { t, i18n } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  
  const currentLang = i18n.language === 'ar' ? 'ar' : 'fr';
  const isRTL = currentLang === 'ar';

  const [stats, setStats] = useState({
    totalDossiers: 0,
    enAttente: 0,
    enCours: 0,
    clotures: 0,
    audience: 0,
  });
  const [dossiers, setDossiers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);
  const [recentNotifications, setRecentNotifications] = useState([]);

  useEffect(() => {
    loadDashboardData();
    loadUnreadNotifications();
  }, []);

  const loadUnreadNotifications = async () => {
    try {
      const res = await notificationsAPI.getUnread();
      if (res.data) {
        let data = [];
        if (Array.isArray(res.data)) data = res.data;
        else if (res.data.content) data = res.data.content;
        else if (res.data.data) data = Array.isArray(res.data.data) ? res.data.data : [];
        
        setUnreadCount(data.length);
        setRecentNotifications(data.slice(0, 3));
      }
    } catch (error) {
      console.log('Erreur chargement notifications:', error);
    }
  };

  const loadDashboardData = async () => {
    try {
      const recoursRes = await recoursAPI.getAll();

      if (recoursRes.data) {
        const allRecours = Array.isArray(recoursRes.data) ? recoursRes.data : [];
        
        let enAttente = 0, enCours = 0, clotures = 0, audience = 0;
        const dossiersMap = {};
        
        allRecours.forEach(r => {
          const statut = r.statut || '';
          
          if (statut === 'DEPOSE') {
            enAttente++;
          } else if (['EN_EXAMEN', 'EN_ATTENTE_PIECES', 'RECEVABLE', 'EN_DELIBERE'].includes(statut)) {
            enCours++;
          } else if (statut === 'AUDIENCE_FIXEE') {
            audience++;
          } else if (['JUGE', 'REJETE'].includes(statut)) {
            clotures++;
          }
          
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
              };
            }
            dossiersMap[dossierId].nbAffaires++;
          }
        });
        
        setDossiers(Object.values(dossiersMap)
          .sort((a, b) => new Date(b.dateCreation || 0) - new Date(a.dateCreation || 0))
          .slice(0, 5));
        
        setStats({
          totalDossiers: Object.keys(dossiersMap).length,
          enAttente, enCours, clotures, audience,
        });
      }
      
    } catch (error) {
      console.log('Erreur chargement dashboard:', error);
      setStats({ totalDossiers: 0, enAttente: 0, enCours: 0, clotures: 0, audience: 0 });
      setDossiers([]);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => { logout(); navigate('/login'); };

  const statCards = [
    { labelFr: 'Total dossiers', labelAr: 'مجموع الملفات', value: stats.totalDossiers, icon: FolderOpen, bgColor: 'bg-blue-50', textColor: 'text-blue-600' },
    { labelFr: 'Requêtes en examen', labelAr: 'طلبات قيد الدراسة', value: stats.enCours, icon: AlertCircle, bgColor: 'bg-indigo-50', textColor: 'text-indigo-600' },
    { labelFr: 'Audiences fixées', labelAr: 'جلسات محددة', value: stats.audience, icon: Calendar, bgColor: 'bg-purple-50', textColor: 'text-purple-600' },
    { labelFr: 'Dossiers clos', labelAr: 'ملفات مقضية', value: stats.clotures, icon: CheckCircle, bgColor: 'bg-green-50', textColor: 'text-green-600' },
  ];

  const getUserName = () => {
    if (currentLang === 'ar') {
      return user?.prenomAr || user?.prenomFr || '';
    }
    return user?.prenomFr || '';
  };

  const formatRelativeTime = (dateStr) => {
    if (!dateStr) return '—';
    try {
      const d = new Date(dateStr);
      const diffMins = Math.floor((new Date() - d) / 60000);
      if (diffMins < 1) return currentLang === 'ar' ? 'الآن' : 'À l\'instant';
      if (diffMins < 60) return currentLang === 'ar' ? `منذ ${diffMins} د` : `Il y a ${diffMins} min`;
      if (diffMins < 1440) return currentLang === 'ar' ? `منذ ${Math.floor(diffMins / 60)} س` : `Il y a ${Math.floor(diffMins / 60)} h`;
      if (diffMins < 10080) return currentLang === 'ar' ? `منذ ${Math.floor(diffMins / 1440)} يوم` : `Il y a ${Math.floor(diffMins / 1440)} j`;
      return d.toLocaleDateString(currentLang === 'ar' ? 'ar-MA' : 'fr-FR');
    } catch { return dateStr; }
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
            <div className="flex items-center gap-4">
              <LanguageSwitcher />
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
                      : (user?.role === 'AVOCAT' ? 'Avocat' : 'Justiciable')}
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

      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 bg-white border-r border-gray-200 min-h-[calc(100vh-73px)] p-4">
          <nav className="space-y-1">
            <Link to="/dashboard" className="flex items-center gap-3 px-4 py-3 bg-primary/10 text-primary rounded-lg font-medium">
              <LayoutDashboard className="w-5 h-5" /><span>{t('dashboard')}</span>
            </Link>
            <Link to="/recours" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg">
              <FileText className="w-5 h-5" /><span>{currentLang === 'ar' ? 'ملفاتي' : 'Mes dossiers'}</span>
            </Link>
            <Link to="/recours/new" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg">
              <Plus className="w-5 h-5" /><span>{currentLang === 'ar' ? 'ملف جديد' : 'Nouveau dossier'}</span>
            </Link>
            <Link to="/notifications" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg relative">
              <div className="relative">
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-2 -right-2 w-4 h-4 bg-red-500 rounded-full text-white text-xs flex items-center justify-center animate-pulse shadow-md">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </div>
              <span>{currentLang === 'ar' ? 'الإشعارات' : 'Notifications'}</span>
            </Link>
            <Link to="/profile" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg">
              <User className="w-5 h-5" /><span>{t('profile')}</span>
            </Link>
          </nav>
        </aside>

        {/* Contenu principal */}
        <main className="flex-1 p-6">
          <div className="max-w-7xl mx-auto">
            {/* Titre */}
            <div className="mb-8">
              <h1 className="text-2xl font-bold text-gray-900 mb-2">
                {currentLang === 'ar' ? `مرحباً، ${getUserName()} !` : `Bonjour, ${getUserName()} !`}
              </h1>
              <p className="text-gray-600">
                {currentLang === 'ar' 
                  ? (user?.role === 'AVOCAT' ? 'لوحة تحكم المحامي' : 'لوحة تحكم المتقاضي')
                  : (user?.role === 'AVOCAT' ? 'Tableau de bord Avocat' : 'Tableau de bord Justiciable')}
              </p>
            </div>

            {/* Cartes statistiques */}
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
                {[1, 2, 3, 4, 5].map(i => (
                  <div key={i} className="bg-white rounded-xl p-4 shadow-sm border border-gray-200 animate-pulse">
                    <div className="h-10 bg-gray-200 rounded-lg mb-3"></div>
                    <div className="h-6 bg-gray-200 rounded w-1/2"></div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
                {statCards.map((stat, index) => {
                  const Icon = stat.icon;
                  return (
                    <div key={index} className="bg-white rounded-xl p-4 shadow-sm border border-gray-200 hover:shadow-md transition-all">
                      <div className="flex items-center gap-3 mb-3">
                        <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                          <Icon className={`w-5 h-5 ${stat.textColor}`} />
                        </div>
                      </div>
                      <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        {currentLang === 'ar' ? stat.labelAr : stat.labelFr}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Actions Cards - البطاقات العلوية الثلاث */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
              {/* إنشاء ملف جديد */}
              <Link to="/recours/new" className="block bg-gradient-to-r from-primary to-primary-dark hover:from-primary-dark hover:to-primary text-white rounded-xl p-6 shadow-md transition-all hover:shadow-xl text-center transform hover:-translate-y-1">
                <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
                  <Plus className="w-7 h-7 text-white" />
                </div>
                <p className="font-semibold text-lg">{currentLang === 'ar' ? 'ملف جديد' : 'Nouveau dossier'}</p>
                <p className="text-sm text-white/70 mt-2">{currentLang === 'ar' ? 'إنشاء ملف وإرسال طلبات' : 'Créer un dossier et envoyer des requêtes'}</p>
              </Link>

              {/* الإشعارات */}
              <Link to="/notifications" className="block bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white rounded-xl p-6 shadow-md transition-all hover:shadow-xl text-center transform hover:-translate-y-1 relative">
                <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4 backdrop-blur-sm relative">
                  {unreadCount > 0 ? (
                    <BellRing className="w-7 h-7 text-white animate-bounce" />
                  ) : (
                    <Bell className="w-7 h-7 text-white" />
                  )}
                  {unreadCount > 0 && (
                    <span className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 rounded-full text-white text-xs font-bold flex items-center justify-center animate-pulse shadow-lg">
                      {unreadCount > 99 ? '99+' : unreadCount}
                    </span>
                  )}
                </div>
                <p className="font-semibold text-lg">{currentLang === 'ar' ? 'الإشعارات' : 'Notifications'}</p>
                <p className="text-sm text-white/70 mt-2">
                  {unreadCount > 0 
                    ? (currentLang === 'ar' ? `لديك ${unreadCount} إشعار جديد` : `Vous avez ${unreadCount} notification(s) non lue(s)`)
                    : (currentLang === 'ar' ? 'لا توجد إشعارات جديدة' : 'Aucune nouvelle notification')}
                </p>
                {unreadCount > 0 && (
                  <div className="absolute top-2 right-2">
                    <span className="relative flex h-3 w-3">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                    </span>
                  </div>
                )}
              </Link>

              {/* الملف الشخصي */}
              <Link to="/profile" className="block bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800 text-white rounded-xl p-6 shadow-md transition-all hover:shadow-xl text-center transform hover:-translate-y-1">
                <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
                  <User className="w-7 h-7 text-white" />
                </div>
                <p className="font-semibold text-lg">{currentLang === 'ar' ? 'الملف الشخصي' : 'Mon profil'}</p>
                <p className="text-sm text-white/70 mt-2">{currentLang === 'ar' ? 'تحديث المعلومات الشخصية' : 'Mettre à jour vos informations'}</p>
              </Link>
            </div>

            {/* عرض آخر 3 إشعارات غير مقروءة */}
            {unreadCount > 0 && recentNotifications.length > 0 && (
              <div className="mb-8 bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between bg-orange-50/50">
                  <h2 className="font-semibold text-gray-800 flex items-center gap-2">
                    <BellRing className="w-5 h-5 text-orange-500" />
                    {currentLang === 'ar' ? 'أحدث الإشعارات' : 'Dernières notifications'}
                  </h2>
                  <Link to="/notifications" className="text-sm text-primary hover:underline">{currentLang === 'ar' ? 'عرض الكل' : 'Voir tout'} →</Link>
                </div>
                <div className="divide-y divide-gray-100">
                  {recentNotifications.map((notif, idx) => (
                    <div key={notif.id || idx} className="px-6 py-3 hover:bg-gray-50 transition-colors cursor-pointer" onClick={() => notif.recoursId && navigate(`/recours/${notif.recoursId}`)}>
                      <div className="flex items-center gap-3">
                        <div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse"></div>
                        <div className="flex-1">
                          <p className="text-sm font-medium text-gray-800">{currentLang === 'ar' ? notif.titreAr : notif.titreFr}</p>
                          <p className="text-xs text-gray-500 line-clamp-1">{currentLang === 'ar' ? notif.messageAr : notif.messageFr}</p>
                        </div>
                        <span className="text-xs text-gray-400">{formatRelativeTime(notif.dateEnvoi)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Derniers dossiers - القسم السفلي بدون أيقونات مكررة */}
            <div className="grid grid-cols-1 lg:grid-cols-1 gap-6">
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                  <h2 className="font-semibold text-gray-900">{currentLang === 'ar' ? 'آخر الملفات' : 'Derniers dossiers'}</h2>
                  <Link to="/recours" className="text-primary text-sm font-medium hover:underline">{t('view_all')} →</Link>
                </div>

                {loading ? (
                  <div className="p-12 text-center"><div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin mx-auto"></div></div>
                ) : dossiers.length === 0 ? (
                  <div className="p-12 text-center">
                    <FolderOpen className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500 mb-4">{currentLang === 'ar' ? 'لا توجد ملفات' : 'Aucun dossier'}</p>
                    <Link to="/recours/new" className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark">
                      <Plus className="w-4 h-4" />{currentLang === 'ar' ? 'إنشاء ملف جديد' : 'Créer un dossier'}
                    </Link>
                  </div>
                ) : (
                  <div className="divide-y divide-gray-200">
                    {dossiers.map((d) => (
                      <div key={d.id} className="px-6 py-4 hover:bg-gray-50 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <FolderOpen className="w-5 h-5 text-primary flex-shrink-0" />
                          <div>
                            <p className="font-medium text-gray-900 text-sm">{currentLang === 'ar' ? d.titreAr : d.titreFr}</p>
                            <p className="text-xs text-gray-500 mt-1"><span className="font-mono">{d.numero}</span><span className="mx-2">•</span>{d.nbAffaires} {currentLang === 'ar' ? 'قضية' : 'affaire(s)'}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-xs text-gray-400">{d.dateCreation ? new Date(d.dateCreation).toLocaleDateString('fr-FR') : ''}</span>
                          <Link to="/recours" className="p-1.5 text-primary hover:bg-primary/10 rounded-lg" title={t('view_details')}><Eye className="w-4 h-4" /></Link>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Dashboard;