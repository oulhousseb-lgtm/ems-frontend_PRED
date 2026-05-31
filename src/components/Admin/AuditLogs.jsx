// ============================================================
// FICHIER : src/components/Admin/AuditLogs.jsx
// DESCRIPTION : Journaux d'audit - Design Premium avec Timeline
// MODIFIÉ : Ajout suppression logs + filtre par âge
// ============================================================

import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import { 
  Shield, Users, FileText, Settings, TrendingUp, Database, LogOut, LayoutDashboard,
  Search, Eye, RefreshCw, AlertCircle, FileSearch, Activity,
  Clock, X, UserCheck, UserX, Key, Edit, Trash2, CheckCircle, 
  XCircle, Zap, ChevronLeft,
  ChevronRight, BarChart3, AlertTriangle
} from 'lucide-react';
import LanguageSwitcher from '../Common/LanguageSwitcher';
import { adminAPI } from '../../services/api';
import toast from 'react-hot-toast';

// Constantes
const ITEMS_PER_PAGE = 15;
const REFRESH_INTERVAL = 30000;

const AuditLogs = () => {
  const { t, i18n } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const currentLang = i18n.language === 'ar' ? 'ar' : 'fr';
  const isRTL = currentLang === 'ar';

  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [actionFilter, setActionFilter] = useState('ALL');
  const [dateFilter, setDateFilter] = useState('ALL');
  const [ageFilter, setAgeFilter] = useState('ALL'); // ✅ Nouveau filtre par âge
  const [selectedLog, setSelectedLog] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [sortOrder, setSortOrder] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [viewMode, setViewMode] = useState('timeline');

  // ✅ États pour la suppression
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteMode, setDeleteMode] = useState('all');
  const [deleteDays, setDeleteDays] = useState(30);
  const [deleting, setDeleting] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState('');

  useEffect(() => { loadLogs(); }, []);
  useEffect(() => {
    if (!autoRefresh) return;
    const interval = setInterval(loadLogs, REFRESH_INTERVAL);
    return () => clearInterval(interval);
  }, [autoRefresh]);

  const loadLogs = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await adminAPI.getAuditLogs();
      let data = [];
      if (Array.isArray(response.data)) data = response.data;
      else if (response.data?.content) data = response.data.content;
      else if (response.data?.data) data = response.data.data;
      
      const normalized = data.map(log => ({
        id: log.id,
        action: log.action || '',
        utilisateur: log.utilisateurNom || log.utilisateur_nom || log.utilisateurEmail || log.utilisateur_email || 'Système',
        description: log.description || '',
        adresseIp: log.adresseIp || log.adresse_ip || '—',
        date: log.dateAction || log.date_action || log.date || '',
      }));
      setLogs(normalized);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Erreur');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => { logout(); toast.success('Déconnexion'); navigate('/login'); };

  // ✅ Gestionnaire de suppression
  const handleDeleteLogs = async () => {
    if (deleteConfirmation !== 'SUPPRIMER') return;
    setDeleting(true);
    try {
      if (deleteMode === 'all') {
        await adminAPI.deleteAllAuditLogs();
        toast.success(currentLang === 'ar' ? 'تم حذف جميع السجلات' : 'Tous les logs supprimés');
      } else {
        await adminAPI.deleteOldAuditLogs(deleteDays);
        toast.success(currentLang === 'ar' ? `تم حذف السجلات الأقدم من ${deleteDays} يوم` : `Logs de +${deleteDays} jours supprimés`);
      }
      setShowDeleteModal(false);
      setDeleteConfirmation('');
      loadLogs();
    } catch (error) {
      toast.error(currentLang === 'ar' ? 'خطأ في الحذف' : 'Erreur lors de la suppression');
    } finally {
      setDeleting(false);
    }
  };

  // ============================================================
  // DONNÉES ET CONFIGURATION
  // ============================================================
  const actionConfig = {
    LOGIN: { label: { fr: 'Connexion', ar: 'تسجيل دخول' }, color: 'blue', icon: UserCheck },
    LOGOUT: { label: { fr: 'Déconnexion', ar: 'تسجيل خروج' }, color: 'slate', icon: UserX },
    REGISTER: { label: { fr: 'Inscription', ar: 'تسجيل' }, color: 'green', icon: UserCheck },
    CREATE_RECOURS: { label: { fr: 'Création recours', ar: 'إنشاء طعن' }, color: 'teal', icon: FileText },
    CHANGE_STATUT: { label: { fr: 'Changement statut', ar: 'تغيير حالة' }, color: 'orange', icon: RefreshCw },
    DELETE: { label: { fr: 'Suppression', ar: 'حذف' }, color: 'red', icon: Trash2 },
    UPDATE_PROFILE: { label: { fr: 'Mise à jour profil', ar: 'تحديث الملف' }, color: 'purple', icon: Edit },
    CHANGE_PASSWORD: { label: { fr: 'Changement mot de passe', ar: 'تغيير كلمة المرور' }, color: 'indigo', icon: Key },
    CREATE_TYPE_RECOURS: { label: { fr: 'Création type', ar: 'إنشاء نوع' }, color: 'emerald', icon: FileSearch },
    DELETE_TYPE_RECOURS: { label: { fr: 'Suppression type', ar: 'حذف نوع' }, color: 'rose', icon: Trash2 },
    UPDATE_TYPE_RECOURS: { label: { fr: 'Mise à jour type', ar: 'تحديث نوع' }, color: 'amber', icon: Edit },
    ACTIVATE_USER: { label: { fr: 'Activation compte', ar: 'تنشيط حساب' }, color: 'cyan', icon: CheckCircle },
    DEACTIVATE_USER: { label: { fr: 'Désactivation compte', ar: 'تعطيل حساب' }, color: 'orange', icon: XCircle },
  };

  // ✅ Options de filtre par âge
  const ageFilterOptions = [
    { value: 'ALL', labelFr: 'Toutes', labelAr: 'الكل' },
    { value: '1', labelFr: 'Dernière heure', labelAr: 'آخر ساعة' },
    { value: '6', labelFr: '6 heures', labelAr: '٦ ساعات' },
    { value: '24', labelFr: '24 heures', labelAr: '٢٤ ساعة' },
    { value: '72', labelFr: '3 jours', labelAr: '٣ أيام' },
    { value: '168', labelFr: '7 jours', labelAr: '٧ أيام' },
    { value: '720', labelFr: '30 jours', labelAr: '٣٠ يوم' },
    { value: '2160', labelFr: '90 jours', labelAr: '٩٠ يوم' },
  ];

  const colorMap = {
    blue: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200', dot: 'bg-blue-500' },
    green: { bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200', dot: 'bg-green-500' },
    teal: { bg: 'bg-teal-50', text: 'text-teal-700', border: 'border-teal-200', dot: 'bg-teal-500' },
    orange: { bg: 'bg-orange-50', text: 'text-orange-700', border: 'border-orange-200', dot: 'bg-orange-500' },
    red: { bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200', dot: 'bg-red-500' },
    purple: { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200', dot: 'bg-purple-500' },
    indigo: { bg: 'bg-indigo-50', text: 'text-indigo-700', border: 'border-indigo-200', dot: 'bg-indigo-500' },
    emerald: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', dot: 'bg-emerald-500' },
    rose: { bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-200', dot: 'bg-rose-500' },
    amber: { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200', dot: 'bg-amber-500' },
    cyan: { bg: 'bg-cyan-50', text: 'text-cyan-700', border: 'border-cyan-200', dot: 'bg-cyan-500' },
    slate: { bg: 'bg-gray-50', text: 'text-gray-600', border: 'border-gray-200', dot: 'bg-gray-400' },
  };

  const getActionLabel = (action) => actionConfig[action]?.label?.[currentLang] || action;
  const getActionColor = (action) => actionConfig[action]?.color || 'slate';
  const getActionIcon = (action) => actionConfig[action]?.icon || Activity;

  const formatDateTime = (dateStr, format = 'full') => {
    if (!dateStr) return '—';
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      if (format === 'time') return d.toLocaleTimeString(currentLang === 'ar' ? 'ar-MA' : 'fr-FR', { hour: '2-digit', minute: '2-digit' });
      return d.toLocaleString(currentLang === 'ar' ? 'ar-MA' : 'fr-FR', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    } catch { return dateStr; }
  };

  const getRelativeTime = (dateStr) => {
    if (!dateStr) return '';
    try {
      const diffMin = Math.floor((new Date() - new Date(dateStr)) / 60000);
      if (diffMin < 1) return currentLang === 'ar' ? 'الآن' : 'Maintenant';
      if (diffMin < 60) return currentLang === 'ar' ? `منذ ${diffMin} د` : `Il y a ${diffMin}min`;
      const diffH = Math.floor(diffMin / 60);
      if (diffH < 24) return currentLang === 'ar' ? `منذ ${diffH} س` : `Il y a ${diffH}h`;
      return currentLang === 'ar' ? `منذ ${Math.floor(diffH/24)} يوم` : `Il y a ${Math.floor(diffH/24)}j`;
    } catch { return ''; }
  };

  const getDateCategory = (dateStr) => {
    if (!dateStr) return 'OLDER';
    const diffH = (new Date() - new Date(dateStr)) / 3600000;
    if (diffH <= 1) return 'TODAY';
    if (diffH <= 24) return 'YESTERDAY';
    if (diffH <= 168) return 'WEEK';
    return 'OLDER';
  };

  // ✅ Vérification du filtre par âge
  const matchesAgeFilter = (dateStr) => {
    if (ageFilter === 'ALL') return true;
    const diffH = (new Date() - new Date(dateStr)) / 3600000;
    return diffH <= parseInt(ageFilter);
  };

  const filteredLogs = useMemo(() => {
    return logs.filter(log => {
      const term = searchTerm.toLowerCase();
      return (!term || (log.description||'').toLowerCase().includes(term) || (log.utilisateur||'').toLowerCase().includes(term)) &&
        (actionFilter === 'ALL' || log.action === actionFilter) &&
        (dateFilter === 'ALL' || getDateCategory(log.date) === dateFilter) &&
        matchesAgeFilter(log.date); // ✅ Filtre par âge
    });
  }, [logs, searchTerm, actionFilter, dateFilter, ageFilter]);

  const sortedLogs = useMemo(() => {
    return [...filteredLogs].sort((a, b) => sortOrder === 'desc' ? new Date(b.date||0) - new Date(a.date||0) : new Date(a.date||0) - new Date(b.date||0));
  }, [filteredLogs, sortOrder]);

  const totalPages = Math.ceil(sortedLogs.length / ITEMS_PER_PAGE);
  const paginatedLogs = sortedLogs.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);
  const uniqueActions = [...new Set(logs.map(l => l.action).filter(Boolean))].sort();

  const stats = useMemo(() => ({
    today: logs.filter(l => getDateCategory(l.date) === 'TODAY').length,
    week: logs.filter(l => ['TODAY','YESTERDAY','WEEK'].includes(getDateCategory(l.date))).length,
    login: logs.filter(l => l.action === 'LOGIN').length,
    recours: logs.filter(l => l.action === 'CREATE_RECOURS').length,
    total: logs.length,
  }), [logs]);

  if (loading && logs.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-red-300 border-t-red-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-500 text-lg">{currentLang === 'ar' ? 'جار التحميل...' : 'Chargement...'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/50">
      {/* HEADER */}
     <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200/60 sticky top-0 z-40 shadow-sm">
  <div className="px-8 py-4">
    <div className="max-w-7xl mx-auto flex items-center justify-between">
      <div className="flex items-center gap-4">
        <img 
          src={new URL('../../IMAGES/شعارالمملكة المغربية.png', import.meta.url).href}
          alt="Armoiries du Royaume du Maroc" 
          className="h-14 w-auto"
        />
        <div>
          <span className="text-xl font-bold text-gray-800">
            {currentLang === 'ar' ? 'منصة الطلبات الإلكترونية للنيابة العامة' : 'Plateforme des Requisitions'}
          </span>
          <span className="text-xs text-gray-400 ml-2 font-medium">
            {currentLang === 'ar' ? 'لوحة الإدارة' : 'Administration'}
          </span>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <LanguageSwitcher />
        <div className="pl-4 border-l border-gray-200 flex items-center gap-3">
          <div className={isRTL ? 'text-right' : 'text-left'}>
            <p className="text-sm font-medium text-gray-700">
              {currentLang === 'ar' 
                ? `${user?.prenomAr || user?.prenomFr || ''} ${user?.nomAr || user?.nomFr || ''}`
                : `${user?.prenomFr || ''} ${user?.nomFr || ''}`
              }
            </p>
            <p className="text-xs text-gray-500 font-medium">
              {currentLang === 'ar' ? 'مدير النظام' : 'Administrateur'}
            </p>
          </div>
          <button onClick={handleLogout} className="p-2 hover:bg-red-50 rounded-lg text-gray-400 hover:text-red-500">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  </div>
</header>

      <div className="flex">
        {/* SIDEBAR */}
        <aside className="w-56 bg-white/80 backdrop-blur-sm border-r border-gray-200/60 min-h-[calc(100vh-73px)] p-3">
          <nav className="space-y-0.5">
            {[
              { to: '/admin', icon: LayoutDashboard, label: { fr: 'Tableau de bord', ar: 'لوحة القيادة' } },
              { to: '/admin/users', icon: Users, label: { fr: 'Utilisateurs', ar: 'المستخدمون' } },
              { to: '/admin/types-recours', icon: FileSearch, label: { fr: 'Types de recours', ar: 'أنواع الطعون' } },
              { to: '/admin/audit-logs', icon: Database, label: { fr: 'Audit logs', ar: 'سجل التدقيق' }, active: true },
              { to: '/admin/statistics', icon: TrendingUp, label: { fr: 'Statistiques', ar: 'الإحصائيات' } },
              
            ].map(item => (
              <Link key={item.to} to={item.to}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm transition-all ${
                  item.active ? 'bg-red-50 text-red-700 font-medium shadow-sm' : 'text-gray-600 hover:bg-gray-50'
                }`}>
                <item.icon className="w-4 h-4" />
                <span>{item.label[currentLang]}</span>
              </Link>
            ))}
          </nav>
          <div className="mt-6 space-y-2">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-1">{currentLang === 'ar' ? 'إحصائيات' : 'Statistiques'}</p>
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-blue-50 rounded-lg p-2.5 text-center"><p className="text-lg font-bold text-blue-700">{stats.today}</p><p className="text-xs text-blue-500">{currentLang==='ar'?'اليوم':'Auj.'}</p></div>
              <div className="bg-green-50 rounded-lg p-2.5 text-center"><p className="text-lg font-bold text-green-700">{stats.week}</p><p className="text-xs text-green-500">{currentLang==='ar'?'الأسبوع':'Sem.'}</p></div>
              <div className="bg-purple-50 rounded-lg p-2.5 text-center"><p className="text-lg font-bold text-purple-700">{stats.login}</p><p className="text-xs text-purple-500">{currentLang==='ar'?'دخول':'Login'}</p></div>
              <div className="bg-teal-50 rounded-lg p-2.5 text-center"><p className="text-lg font-bold text-teal-700">{stats.recours}</p><p className="text-xs text-teal-500">{currentLang==='ar'?'طعون':'Rec.'}</p></div>
            </div>
          </div>
        </aside>

        {/* CONTENU PRINCIPAL */}
        <main className="flex-1 p-6">
          <div className="max-w-6xl mx-auto">
            {/* ✅ En-tête + toggle vue + boutons suppression */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-2xl font-bold text-gray-800">{currentLang === 'ar' ? 'سجل التدقيق' : 'Journaux d\'audit'}</h1>
                <p className="text-sm text-gray-500 mt-1">{stats.total} {currentLang === 'ar' ? 'نشاط' : 'activités'} • {filteredLogs.length} {currentLang === 'ar' ? 'معروض' : 'affichés'}</p>
              </div>
              <div className="flex items-center gap-2">
                {/* Toggle vue */}
                <div className="flex items-center gap-2 bg-gray-100 rounded-lg p-1">
                  {[
                    { key: 'timeline', icon: Clock, label: currentLang==='ar'?'الخط الزمني':'Timeline' },
                    { key: 'table', icon: BarChart3, label: currentLang==='ar'?'جدول':'Tableau' },
                  ].map(mode => (
                    <button key={mode.key} onClick={() => setViewMode(mode.key)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                        viewMode === mode.key ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                      }`}>
                      <mode.icon className="w-3.5 h-3.5" />{mode.label}
                    </button>
                  ))}
                </div>
                
                {/* ✅ Bouton supprimer tout */}
                <button
                  onClick={() => { setDeleteMode('all'); setDeleteConfirmation(''); setShowDeleteModal(true); }}
                  className="flex items-center gap-1.5 px-3 py-2 bg-red-50 text-red-700 border border-red-200 rounded-lg text-sm font-medium hover:bg-red-100"
                >
                  <Trash2 className="w-4 h-4" />
                  <span className="hidden sm:inline">{currentLang === 'ar' ? 'حذف الكل' : 'Tout supprimer'}</span>
                </button>
                {/* ✅ Bouton supprimer vieux */}
                <button
                  onClick={() => { setDeleteMode('old'); setDeleteDays(30); setDeleteConfirmation(''); setShowDeleteModal(true); }}
                  className="flex items-center gap-1.5 px-3 py-2 bg-orange-50 text-orange-700 border border-orange-200 rounded-lg text-sm font-medium hover:bg-orange-100"
                >
                  <Clock className="w-4 h-4" />
                  <span className="hidden sm:inline">{currentLang === 'ar' ? 'حذف القديم' : 'Vieux logs'}</span>
                </button>
              </div>
            </div>

            {/* ✅ Filtres avec âge */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-4">
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className={`absolute ${isRTL?'right-3':'left-3'} top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400`} />
                  <input type="text" value={searchTerm} onChange={e => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                    placeholder={currentLang === 'ar' ? 'بحث سريع...' : 'Recherche rapide...'}
                    className={`w-full ${isRTL?'pr-9 pl-4':'pl-9 pr-4'} py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-red-500/20 focus:border-red-300`} />
                </div>
                
                {/* Filtres date rapide */}
                {['TODAY','YESTERDAY','WEEK'].map(d => (
                  <button key={d} onClick={() => { setDateFilter(dateFilter===d?'ALL':d); setCurrentPage(1); }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      dateFilter===d ? 'bg-red-50 text-red-700 ring-1 ring-red-200' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                    }`}>
                    {d==='TODAY'?(currentLang==='ar'?'اليوم':'Aujourd\'hui'):d==='YESTERDAY'?(currentLang==='ar'?'أمس':'Hier'):(currentLang==='ar'?'الأسبوع':'Semaine')}
                  </button>
                ))}
                
                {/* ✅ Filtre par âge (heures) */}
                <select value={ageFilter} onChange={e => { setAgeFilter(e.target.value); setCurrentPage(1); }}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium bg-gray-50 border-0 text-gray-600">
                  {ageFilterOptions.map(opt => (
                    <option key={opt.value} value={opt.value}>
                      {currentLang === 'ar' ? opt.labelAr : opt.labelFr}
                    </option>
                  ))}
                </select>

                {/* Filtre action */}
                <select value={actionFilter} onChange={e => { setActionFilter(e.target.value); setCurrentPage(1); }}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium bg-gray-50 border-0 text-gray-600">
                  <option value="ALL">{currentLang==='ar'?'كل الإجراءات':'Toutes les actions'}</option>
                  {uniqueActions.map(a => <option key={a} value={a}>{getActionLabel(a)}</option>)}
                </select>

                {/* Reset filtres */}
                <button onClick={() => { setSearchTerm(''); setActionFilter('ALL'); setDateFilter('ALL'); setAgeFilter('ALL'); setCurrentPage(1); }}
                  className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg"><X className="w-4 h-4" /></button>
              </div>
            </div>

            {/* Contenu */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              {error && (
                <div className="m-4 p-4 bg-red-50 rounded-xl flex items-center gap-3"><AlertCircle className="w-5 h-5 text-red-500" /><p className="text-sm text-red-700">{error}</p></div>
              )}

              {paginatedLogs.length === 0 ? (
                <div className="py-20 text-center"><Database className="w-12 h-12 text-gray-300 mx-auto mb-3" /><p className="text-gray-400">{currentLang==='ar'?'لا توجد سجلات':'Aucun log'}</p></div>
              ) : viewMode === 'timeline' ? (
                <div className="p-6">
                  <div className="relative">
                    <div className="absolute left-[19px] top-2 bottom-2 w-0.5 bg-gray-100"></div>
                    <div className="space-y-4">
                      {paginatedLogs.map(log => {
                        const color = colorMap[getActionColor(log.action)];
                        const Icon = getActionIcon(log.action);
                        return (
                          <div key={log.id} className="relative pl-12 group cursor-pointer" onClick={() => { setSelectedLog(log); setShowDetailModal(true); }}>
                            <div className={`absolute left-[11px] top-2 w-[18px] h-[18px] rounded-full ${color.dot} border-2 border-white shadow-sm group-hover:scale-125 transition-transform`}></div>
                            <div className={`p-3.5 rounded-xl border ${color.border} ${color.bg} hover:shadow-md transition-shadow`}>
                              <div className="flex items-center justify-between mb-1.5">
                                <div className="flex items-center gap-2">
                                  <Icon className={`w-3.5 h-3.5 ${color.text}`} />
                                  <span className={`text-xs font-semibold ${color.text}`}>{getActionLabel(log.action)}</span>
                                </div>
                                <div className="flex items-center gap-2 text-xs text-gray-400">
                                  <span>{getRelativeTime(log.date)}</span>
                                  <span>•</span>
                                  <span>{formatDateTime(log.date, 'time')}</span>
                                </div>
                              </div>
                              <p className="text-xs text-gray-500 line-clamp-1">{log.description}</p>
                              <div className="flex items-center gap-4 mt-1.5 text-xs text-gray-400">
                                <span>{log.utilisateur}</span>
                                <code className="bg-white/50 px-1.5 py-0.5 rounded text-xs">{log.adresseIp}</code>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-gray-50/50">
                        <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{currentLang==='ar'?'التاريخ':'Date'}</th>
                        <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{currentLang==='ar'?'الإجراء':'Action'}</th>
                        <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{currentLang==='ar'?'المستخدم':'Utilisateur'}</th>
                        <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{currentLang==='ar'?'الوصف':'Description'}</th>
                        <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">IP</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {paginatedLogs.map(log => {
                        const color = colorMap[getActionColor(log.action)];
                        const Icon = getActionIcon(log.action);
                        return (
                          <tr key={log.id} className="hover:bg-gray-50/50 transition-colors cursor-pointer" onClick={() => { setSelectedLog(log); setShowDetailModal(true); }}>
                            <td className="px-5 py-3"><span className="text-xs text-gray-600">{formatDateTime(log.date)}</span></td>
                            <td className="px-5 py-3"><span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${color.bg} ${color.text}`}><Icon className="w-3 h-3" />{getActionLabel(log.action)}</span></td>
                            <td className="px-5 py-3"><span className="text-sm text-gray-700">{log.utilisateur}</span></td>
                            <td className="px-5 py-3"><span className="text-sm text-gray-500 line-clamp-1">{log.description}</span></td>
                            <td className="px-5 py-3"><code className="text-xs bg-gray-100 px-1.5 py-0.5 rounded text-gray-500">{log.adresseIp}</code></td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              {totalPages > 1 && (
                <div className="px-6 py-3 border-t border-gray-100 flex items-center justify-between">
                  <span className="text-xs text-gray-500">{sortedLogs.length} {currentLang==='ar'?'نتيجة':'résultats'} • Page {currentPage}/{totalPages}</span>
                  <div className="flex items-center gap-1">
                    <button onClick={() => setCurrentPage(p => Math.max(1, p-1))} disabled={currentPage===1} className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-30"><ChevronLeft className="w-4 h-4" /></button>
                    {Array.from({length: Math.min(5, totalPages)}, (_, i) => {
                      const page = Math.max(1, Math.min(currentPage-2, totalPages-4)) + i;
                      if (page > totalPages) return null;
                      return (
                        <button key={page} onClick={() => setCurrentPage(page)} className={`w-8 h-8 rounded-lg text-xs font-medium transition-all ${page===currentPage ? 'bg-red-500 text-white shadow-sm' : 'hover:bg-gray-100 text-gray-600'}`}>{page}</button>
                      );
                    })}
                    <button onClick={() => setCurrentPage(p => Math.min(totalPages, p+1))} disabled={currentPage===totalPages} className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-30"><ChevronRight className="w-4 h-4" /></button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>

      {/* MODAL DÉTAIL */}
      {showDetailModal && selectedLog && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50" onClick={() => { setShowDetailModal(false); setSelectedLog(null); }}>
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full mx-4 overflow-hidden" onClick={e => e.stopPropagation()}>
            <div className="p-5 border-b flex justify-between items-center">
              <h3 className="font-semibold text-gray-800">{currentLang==='ar'?'تفاصيل النشاط':'Détail de l\'activité'}</h3>
              <button onClick={() => { setShowDetailModal(false); setSelectedLog(null); }} className="p-1 hover:bg-gray-100 rounded-lg"><X className="w-4 h-4" /></button>
            </div>
            <div className="p-5 space-y-4">
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                <div className={`w-10 h-10 rounded-full ${colorMap[getActionColor(selectedLog.action)].bg} flex items-center justify-center`}>
                  {React.createElement(getActionIcon(selectedLog.action), { className: `w-5 h-5 ${colorMap[getActionColor(selectedLog.action)].text}` })}
                </div>
                <div><p className="font-semibold text-gray-800">{getActionLabel(selectedLog.action)}</p><p className="text-xs text-gray-500">{formatDateTime(selectedLog.date)}</p></div>
              </div>
              {[
                { label: currentLang==='ar'?'المستخدم':'Utilisateur', value: selectedLog.utilisateur },
                { label: currentLang==='ar'?'الوصف':'Description', value: selectedLog.description },
                { label: 'IP', value: selectedLog.adresseIp, mono: true },
                { label: 'ID', value: `#${selectedLog.id}`, mono: true },
                { label: currentLang==='ar'?'الوقت النسبي':'Temps relatif', value: getRelativeTime(selectedLog.date) },
              ].map((row, i) => (
                <div key={i} className="flex justify-between items-center py-2 border-b border-gray-50 last:border-0">
                  <span className="text-sm text-gray-500">{row.label}</span>
                  {row.mono ? <code className="text-sm bg-gray-50 px-2 py-0.5 rounded text-gray-700">{row.value}</code> : <span className="text-sm text-gray-800 font-medium">{row.value||'—'}</span>}
                </div>
              ))}
            </div>
            <div className="p-4 bg-gray-50 flex justify-end">
              <button onClick={() => { setShowDetailModal(false); setSelectedLog(null); }} className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-800">{currentLang==='ar'?'إغلاق':'Fermer'}</button>
            </div>
          </div>
        </div>
      )}

      {/* ✅ MODAL SUPPRESSION LOGS */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full mx-4 p-6">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertTriangle className="w-8 h-8 text-red-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                {currentLang === 'ar' ? 'تأكيد حذف السجلات' : 'Confirmation de suppression'}
              </h3>
              <p className="text-gray-600 text-sm">
                {deleteMode === 'all' 
                  ? (currentLang === 'ar' 
                      ? `سيتم حذف جميع سجلات التدقيق (${stats.total} سجل) بشكل نهائي. لا يمكن التراجع.`
                      : `Tous les journaux (${stats.total} logs) seront supprimés définitivement. Action irréversible.`)
                  : (currentLang === 'ar'
                      ? `سيتم حذف السجلات الأقدم من ${deleteDays} يوماً.`
                      : `Les logs de plus de ${deleteDays} jours seront supprimés.`)
                }
              </p>
            </div>

            {deleteMode === 'old' && (
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {currentLang === 'ar' ? 'عمر السجلات (بالأيام)' : 'Âge des logs (jours)'}
                </label>
                <select
                  value={deleteDays}
                  onChange={(e) => setDeleteDays(Number(e.target.value))}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm"
                >
                  <option value={7}>7 {currentLang === 'ar' ? 'أيام' : 'jours'}</option>
                  <option value={15}>15 {currentLang === 'ar' ? 'يوم' : 'jours'}</option>
                  <option value={30}>30 {currentLang === 'ar' ? 'يوم' : 'jours'}</option>
                  <option value={60}>60 {currentLang === 'ar' ? 'يوم' : 'jours'}</option>
                  <option value={90}>90 {currentLang === 'ar' ? 'يوم' : 'jours'}</option>
                  <option value={180}>180 {currentLang === 'ar' ? 'يوم' : 'jours'}</option>
                  <option value={365}>1 {currentLang === 'ar' ? 'سنة' : 'an'}</option>
                </select>
              </div>
            )}

            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
              <p className="text-sm text-red-800 font-medium mb-2">
                {currentLang === 'ar' 
                  ? 'اكتب "SUPPRIMER" للتأكيد:'
                  : 'Tapez "SUPPRIMER" pour confirmer :'
                }
              </p>
              <input
                type="text"
                value={deleteConfirmation}
                onChange={(e) => setDeleteConfirmation(e.target.value)}
                placeholder="SUPPRIMER"
                className="w-full px-4 py-2.5 border border-red-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 text-sm"
                autoFocus
              />
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => { setShowDeleteModal(false); setDeleteConfirmation(''); }}
                disabled={deleting}
                className="px-4 py-2.5 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 text-sm font-medium disabled:opacity-50"
              >
                {currentLang === 'ar' ? 'إلغاء' : 'Annuler'}
              </button>
              <button
                onClick={handleDeleteLogs}
                disabled={deleting || deleteConfirmation !== 'SUPPRIMER'}
                className="px-6 py-2.5 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {deleting ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                    {currentLang === 'ar' ? 'جاري الحذف...' : 'Suppression...'}
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4" />
                    {currentLang === 'ar' ? 'تأكيد الحذف النهائي' : 'Confirmer la suppression'}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AuditLogs;