// ============================================================
// FICHIER : src/components/Admin/AdminDashboard.jsx
// CORRECTION FINALE : Utilise les APIs existantes adminAPI + recoursAPI
// ============================================================

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import { 
  Users, FileText, Settings, TrendingUp, Shield, LogOut, LayoutDashboard,
  Activity, Database, Clock, CheckCircle,
  BarChart3, RefreshCw, Eye,
  Calendar, FileSearch, ServerCrash
} from 'lucide-react';
import LanguageSwitcher from '../Common/LanguageSwitcher';
import { adminAPI, greffierAPI } from '../../services/api';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
  const { t, i18n } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const currentLang = i18n.language === 'ar' ? 'ar' : 'fr';
  const isRTL = currentLang === 'ar';

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [recentRecours, setRecentRecours] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadDashboardData();
  }, []);

  // ============================================================
  // CHARGEMENT AVEC LES APIs EXISTANTES
  // ============================================================
  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      let usersList = [];
      let recoursList = [];
      let auditList = [];
      
      // 1. Charger les utilisateurs
      try {
        const usersRes = await adminAPI.getUsers();
        if (Array.isArray(usersRes.data)) usersList = usersRes.data;
        else if (usersRes.data?.content) usersList = usersRes.data.content;
        else if (usersRes.data?.data) usersList = usersRes.data.data;
        console.log('Users chargés:', usersList.length);
      } catch (e) {
        console.warn('Users API:', e.message);
      }
      
      // 2. Charger les recours
      try {
       const recoursRes = await greffierAPI.getAllRecours();
        if (Array.isArray(recoursRes.data)) recoursList = recoursRes.data;
        else if (recoursRes.data?.content) recoursList = recoursRes.data.content;
        else if (recoursRes.data?.data) recoursList = recoursRes.data.data;
        console.log('Recours chargés:', recoursList.length);
      } catch (e) {
        console.warn('Recours API:', e.message);
      }
      
      // 3. Charger les logs d'audit
      try {
        const auditRes = await adminAPI.getAuditLogs();
        if (Array.isArray(auditRes.data)) auditList = auditRes.data;
        else if (auditRes.data?.content) auditList = auditRes.data.content;
        else if (auditRes.data?.data) auditList = auditRes.data.data;
        console.log('Audit logs chargés:', auditList.length);
      } catch (e) {
        console.warn('Audit API:', e.message);
      }
      
      // Construire les stats
      setStats({
        totalUtilisateurs: usersList.length,
        totalRecours: recoursList.length,
        recoursEnAttente: recoursList.filter(r => 
          r.statut === 'DEPOSE' || r.statut === 'EN_ATTENTE_PIECES'
        ).length,
        recoursClotures: recoursList.filter(r => 
          r.statut === 'JUGE' || r.statut === 'REJETE'
        ).length,
      });
      
      setRecentRecours(recoursList.slice(0, 5));
      setRecentActivity(auditList.slice(0, 6));
      
    } catch (err) {
      console.error('Dashboard error:', err);
      setError(err.message || 'Erreur inconnue');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadDashboardData();
  };

  const handleLogout = () => {
    logout();
    toast.success(currentLang === 'ar' ? 'تم تسجيل الخروج بنجاح' : 'Déconnexion réussie');
    navigate('/login');
  };

  // Traduction des statuts
  const getStatutLabel = (statut) => {
    const labels = {
      'BROUILLON': { fr: 'Brouillon', ar: 'مسودة' },
      'DEPOSE': { fr: 'Déposé', ar: 'مودع' },
      'EN_EXAMEN': { fr: 'En examen', ar: 'قيد الدراسة' },
      'EN_ATTENTE_PIECES': { fr: 'Pièces attendues', ar: 'في انتظار وثائق' },
      'RECEVABLE': { fr: 'Recevable', ar: 'مقبول' },
      'AUDIENCE_FIXEE': { fr: 'Audience fixée', ar: 'الجلسة محددة' },
      'EN_DELIBERE': { fr: 'En délibéré', ar: 'قيد المداولة' },
      'JUGE': { fr: 'Jugé', ar: 'تم البت' },
      'REJETE': { fr: 'Rejeté', ar: 'مرفوض' },
    };
    return labels[statut]?.[currentLang] || statut;
  };

  // Couleur des statuts
  const getStatutBadge = (statut) => {
    const badges = {
      'DEPOSE': 'bg-blue-100 text-blue-700',
      'EN_EXAMEN': 'bg-indigo-100 text-indigo-700',
      'EN_ATTENTE_PIECES': 'bg-orange-100 text-orange-700',
      'RECEVABLE': 'bg-teal-100 text-teal-700',
      'AUDIENCE_FIXEE': 'bg-purple-100 text-purple-700',
      'EN_DELIBERE': 'bg-pink-100 text-pink-700',
      'JUGE': 'bg-green-100 text-green-700',
      'REJETE': 'bg-red-100 text-red-700',
      'BROUILLON': 'bg-gray-100 text-gray-700',
    };
    return badges[statut] || 'bg-gray-100 text-gray-700';
  };

  // Formatage date
  const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      return d.toLocaleDateString(currentLang === 'ar' ? 'ar-MA' : 'fr-FR', {
        year: 'numeric', month: 'short', day: 'numeric'
      });
    } catch { return dateStr; }
  };

  const formatDateTime = (dateStr) => {
    if (!dateStr) return '—';
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      return d.toLocaleString(currentLang === 'ar' ? 'ar-MA' : 'fr-FR', {
        year: 'numeric', month: 'short', day: 'numeric',
        hour: '2-digit', minute: '2-digit'
      });
    } catch { return dateStr; }
  };

  // Rôle traduit
  const getRoleLabel = (role) => {
    const labels = {
      'ADMIN': { fr: 'Administrateur', ar: 'مدير' },
      'GREFFIER': { fr: 'Greffier', ar: 'كاتب الضبط' },
      'MAGISTRAT': { fr: 'Magistrat', ar: 'قاض' },
      'AVOCAT': { fr: 'Avocat', ar: 'محام' },
      'JUSTICIABLE': { fr: 'Justiciable', ar: 'متقاضي' },
    };
    return labels[role]?.[currentLang] || role;
  };

  // Stats cards configuration
  const statsCards = [
    { 
      key: 'totalUtilisateurs', 
      labelFr: 'Utilisateurs', labelAr: 'المستخدمون', 
      icon: Users, color: 'blue', 
      value: stats?.totalUtilisateurs ?? '—' 
    },
    { 
      key: 'totalRecours', 
      labelFr: 'Recours totaux', labelAr: 'إجمالي الطعون', 
      icon: FileText, color: 'green', 
      value: stats?.totalRecours ?? '—' 
    },
    { 
      key: 'recoursEnAttente', 
      labelFr: 'En attente', labelAr: 'قيد الانتظار', 
      icon: Clock, color: 'orange', 
      value: stats?.recoursEnAttente ?? '—' 
    },
    { 
      key: 'recoursClotures', 
      labelFr: 'Clôturés', labelAr: 'مكتملة', 
      icon: CheckCircle, color: 'purple', 
      value: stats?.recoursClotures ?? '—' 
    },
  ];

  // Actions rapides
  const quickActions = [
    { to: '/admin/users', labelFr: 'Utilisateurs', labelAr: 'المستخدمون', icon: Users, color: 'blue' },
    { to: '/admin/types-recours', labelFr: 'Types de recours', labelAr: 'أنواع الطعون', icon: FileSearch, color: 'green' },
    { to: '/admin/audit-logs', labelFr: 'Audit logs', labelAr: 'سجل التدقيق', icon: Database, color: 'yellow' },
    { to: '/admin/statistics', labelFr: 'Statistiques', labelAr: 'الإحصائيات', icon: BarChart3, color: 'purple' },
    { to: '/admin/configuration', labelFr: 'Configuration', labelAr: 'الإعدادات', icon: Settings, color: 'gray' },
  ];

  // Couleurs pour les cartes
  const colorClasses = {
    blue: { bg: 'bg-blue-50', text: 'text-blue-600', border: 'border-blue-200' },
    green: { bg: 'bg-green-50', text: 'text-green-600', border: 'border-green-200' },
    orange: { bg: 'bg-orange-50', text: 'text-orange-600', border: 'border-orange-200' },
    purple: { bg: 'bg-purple-50', text: 'text-purple-600', border: 'border-purple-200' },
    yellow: { bg: 'bg-yellow-50', text: 'text-yellow-600', border: 'border-yellow-200' },
    gray: { bg: 'bg-gray-50', text: 'text-gray-600', border: 'border-gray-200' },
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-white to-slate-100">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-red-300 border-t-red-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg">
            {currentLang === 'ar' ? 'جار تحميل لوحة التحكم...' : 'Chargement du tableau de bord...'}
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
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-red-700 to-red-500 rounded-xl flex items-center justify-center shadow-md">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div>
                <span className="text-xl font-bold text-red-700">PRED</span>
                <span className="text-xs text-gray-500 ml-2">
                  {currentLang === 'ar' ? 'لوحة الإدارة' : 'Administration'}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <LanguageSwitcher />
              <button 
                onClick={handleRefresh}
                disabled={refreshing}
                className={`p-2 rounded-lg transition-colors ${
                  refreshing ? 'bg-gray-100 text-gray-400' : 'hover:bg-gray-100 text-gray-500 hover:text-gray-700'
                }`}
                title={currentLang === 'ar' ? 'تحديث البيانات' : 'Actualiser les données'}
              >
                <RefreshCw className={`w-5 h-5 ${refreshing ? 'animate-spin' : ''}`} />
              </button>
              <div className="flex items-center gap-3 pl-4 border-l border-gray-200">
                <div className={isRTL ? 'text-right' : 'text-left'}>
                  <p className="text-sm font-medium text-gray-800">
                    {currentLang === 'ar' 
                      ? `${user?.prenomAr || user?.prenomFr || ''} ${user?.nomAr || user?.nomFr || ''}`
                      : `${user?.prenomFr || ''} ${user?.nomFr || ''}`
                    }
                  </p>
                  <p className="text-xs text-red-600 font-medium">
                    {currentLang === 'ar' ? 'مدير النظام' : 'Administrateur'}
                  </p>
                </div>
                <button 
                  onClick={handleLogout} 
                  className="p-2 hover:bg-red-50 rounded-lg text-gray-500 hover:text-red-600 transition-colors"
                  title={currentLang === 'ar' ? 'تسجيل الخروج' : 'Déconnexion'}
                >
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
            <Link to="/admin" className="flex items-center gap-3 px-4 py-3 bg-red-50 text-red-700 rounded-lg">
              <LayoutDashboard className="w-5 h-5" />
              <span className="font-medium">
                {currentLang === 'ar' ? 'لوحة القيادة' : 'Tableau de bord'}
              </span>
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
            <Link to="/admin/configuration" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
              <Settings className="w-5 h-5" />
              <span>{currentLang === 'ar' ? 'الإعدادات' : 'Configuration'}</span>
            </Link>
          </nav>

          {/* Résumé rapide */}
          {stats && (
            <div className="mt-6 p-4 bg-gray-50 rounded-xl border border-gray-200">
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                {currentLang === 'ar' ? 'ملخص سريع' : 'Résumé rapide'}
              </h3>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">{currentLang === 'ar' ? 'المستخدمون' : 'Utilisateurs'}</span>
                  <span className="font-semibold text-gray-900">{stats.totalUtilisateurs ?? '—'}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">{currentLang === 'ar' ? 'الطعون' : 'Recours'}</span>
                  <span className="font-semibold text-gray-900">{stats.totalRecours ?? '—'}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">{currentLang === 'ar' ? 'معدل المعالجة' : 'Délai moyen'}</span>
                  <span className="font-semibold text-gray-900">
                    {stats.delaiMoyenTraitementJours != null ? `${stats.delaiMoyenTraitementJours} ${currentLang === 'ar' ? 'يوم' : 'j'}` : '—'}
                  </span>
                </div>
              </div>
            </div>
          )}
        </aside>

        {/* CONTENU PRINCIPAL */}
        <main className="flex-1 p-6">
          <div className="max-w-7xl mx-auto">
            {/* En-tête */}
            <div className="mb-8 flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  {currentLang === 'ar' ? 'لوحة تحكم الإدارة' : 'Tableau de bord Administration'}
                </h1>
                <p className="text-gray-600 mt-1">
                  {currentLang === 'ar' 
                    ? `مرحباً، ${user?.prenomAr || user?.prenomFr || ''} ${user?.nomAr || user?.nomFr || ''}`
                    : `Bienvenue, ${user?.prenomFr || ''} ${user?.nomFr || ''}`
                  }
                </p>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <Calendar className="w-4 h-4" />
                <span>{new Date().toLocaleDateString(currentLang === 'ar' ? 'ar-MA' : 'fr-FR', { 
                  weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' 
                })}</span>
              </div>
            </div>

            {/* Message d'erreur */}
            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3">
                <ServerCrash className="w-8 h-8 text-red-500 flex-shrink-0" />
                <div>
                  <p className="font-medium text-red-800">
                    {currentLang === 'ar' ? 'خطأ في تحميل البيانات' : 'Erreur de chargement des données'}
                  </p>
                  <p className="text-sm text-red-600 mt-1">{error}</p>
                  <button 
                    onClick={handleRefresh}
                    className="mt-2 text-sm text-red-700 underline hover:text-red-900"
                  >
                    {currentLang === 'ar' ? 'إعادة المحاولة' : 'Réessayer'}
                  </button>
                </div>
              </div>
            )}

            {/* Cartes statistiques */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {statsCards.map((card, index) => {
                const Icon = card.icon;
                const colors = colorClasses[card.color];
                return (
                  <div key={index} className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between mb-4">
                      <div className={`p-3 rounded-xl ${colors.bg} ${colors.text}`}>
                        <Icon className="w-6 h-6" />
                      </div>
                      <span className={`text-xs font-medium px-2 py-1 rounded-full ${colors.bg} ${colors.text}`}>
                        {currentLang === 'ar' ? 'إجمالي' : 'Total'}
                      </span>
                    </div>
                    <p className="text-3xl font-bold text-gray-900">{card.value}</p>
                    <p className="text-gray-500 text-sm mt-1">
                      {currentLang === 'ar' ? card.labelAr : card.labelFr}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Grille principale */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
              {/* Recours récents */}
              <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                  <h2 className="font-semibold text-gray-800 flex items-center gap-2">
                    <FileText className="w-5 h-5 text-primary" />
                    {currentLang === 'ar' ? 'الطعون الأخيرة' : 'Recours récents'}
                  </h2>
                </div>
                <div className="divide-y divide-gray-100">
                  {recentRecours.length > 0 ? (
                    recentRecours.slice(0, 5).map((r, i) => (
                      <div key={i} className="px-6 py-4 hover:bg-gray-50 transition-colors flex items-center justify-between">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                            <FileText className="w-4 h-4 text-primary" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-gray-900 truncate">
                              {r.numeroRecours || `#${r.id}`}
                            </p>
                            <p className="text-xs text-gray-500">
                              {r.deposantNomFr || r.deposantNom || r.deposant_nom_fr || r.deposantPrenomFr || '—'} • {formatDate(r.dateDepot)}
                            </p>
                          </div>
                        </div>
                        <span className={`px-2.5 py-1 text-xs font-medium rounded-full flex-shrink-0 ${getStatutBadge(r.statut)}`}>
                          {getStatutLabel(r.statut)}
                        </span>
                      </div>
                    ))
                  ) : (
                    <div className="px-6 py-8 text-center text-gray-500">
                      <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                      <p>{currentLang === 'ar' ? 'لا توجد طعون حديثة' : 'Aucun recours récent'}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Activité récente */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                  <h2 className="font-semibold text-gray-800 flex items-center gap-2">
                    <Activity className="w-5 h-5 text-primary" />
                    {currentLang === 'ar' ? 'آخر النشاطات' : 'Activité récente'}
                  </h2>
                  <Link to="/admin/audit-logs" className="text-sm text-primary hover:text-primary-dark flex items-center gap-1">
                    <Eye className="w-4 h-4" />
                  </Link>
                </div>
                <div className="divide-y divide-gray-100">
                  {recentActivity.length > 0 ? (
                    recentActivity.slice(0, 6).map((a, i) => (
                      <div key={i} className="px-6 py-3 hover:bg-gray-50 transition-colors">
                        <div className="flex items-start gap-3">
                          <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${
                            a.action === 'LOGIN' ? 'bg-blue-500' :
                            a.action === 'CREATE_RECOURS' ? 'bg-green-500' :
                            a.action === 'CHANGE_STATUT' ? 'bg-orange-500' :
                            a.action === 'DELETE' ? 'bg-red-500' : 'bg-gray-500'
                          }`}></div>
                          <div className="min-w-0">
                            <p className="text-sm text-gray-700 truncate">{a.description || a.action}</p>
                            <p className="text-xs text-gray-400 mt-0.5">{formatDateTime(a.dateAction)}</p>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="px-6 py-8 text-center text-gray-500">
                      <Activity className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                      <p>{currentLang === 'ar' ? 'لا يوجد نشاط حديث' : 'Aucune activité récente'}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Actions rapides */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <Shield className="w-5 h-5 text-primary" />
                {currentLang === 'ar' ? 'إجراءات سريعة' : 'Actions rapides'}
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {quickActions.map((action, index) => {
                  const Icon = action.icon;
                  const colors = colorClasses[action.color];
                  return (
                    <Link
                      key={index}
                      to={action.to}
                      className={`p-4 ${colors.bg} rounded-xl hover:shadow-md transition-all text-center group border ${colors.border}`}
                    >
                      <Icon className={`w-8 h-8 ${colors.text} mx-auto mb-2 group-hover:scale-110 transition-transform`} />
                      <span className="text-sm font-medium text-gray-700">
                        {currentLang === 'ar' ? action.labelAr : action.labelFr}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;