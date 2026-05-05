// ============================================================
// FICHIER : src/components/Admin/Statistics.jsx
// DESCRIPTION : Statistiques avancées - Données réelles + Graphiques
// ============================================================

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import { 
  Shield, Users, FileText, Settings, TrendingUp, Database, LogOut, LayoutDashboard,
  BarChart3, PieChart, FileSearch, RefreshCw, AlertCircle, Clock, CheckCircle,
  Activity, Calendar, Hash
} from 'lucide-react';
import LanguageSwitcher from '../Common/LanguageSwitcher';
import { adminAPI, greffierAPI } from '../../services/api';
import toast from 'react-hot-toast';

const Statistics = () => {
  const { t, i18n } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const currentLang = i18n.language === 'ar' ? 'ar' : 'fr';
  const isRTL = currentLang === 'ar';

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState(null);
  const [recours, setRecours] = useState([]);
  const [users, setUsers] = useState([]);

  useEffect(() => {
    loadStatistics();
  }, []);

  const loadStatistics = async () => {
    try {
      setLoading(true);
      setError(null);

      // Charger toutes les données en parallèle
      const [usersRes, recoursRes, statsRes] = await Promise.allSettled([
        adminAPI.getUsers(),
        greffierAPI.getAllRecours(),
        adminAPI.getStatistiques().catch(() => ({ data: null }))
      ]);

      // Utilisateurs
      let usersList = [];
      if (usersRes.status === 'fulfilled') {
        const d = usersRes.value.data;
        usersList = Array.isArray(d) ? d : d?.content || d?.data || [];
      }
      setUsers(usersList);

      // Recours
      let recoursList = [];
      if (recoursRes.status === 'fulfilled') {
        const d = recoursRes.value.data;
        recoursList = Array.isArray(d) ? d : d?.content || d?.data || [];
      }
      setRecours(recoursList);

      // Statistiques serveur
      let serverStats = null;
      if (statsRes.status === 'fulfilled' && statsRes.value.data) {
        serverStats = statsRes.value.data;
      }

      // Calculer les statistiques localement
      const statutCounts = {};
      const categorieCounts = {};
      const monthlyCounts = {};
      
      recoursList.forEach(r => {
        const statut = r.statut || 'INCONNU';
        statutCounts[statut] = (statutCounts[statut] || 0) + 1;
        
        const categorie = r.typeRecoursCategorie || r.type_recours_categorie || r.categorie || 'Autre';
        categorieCounts[categorie] = (categorieCounts[categorie] || 0) + 1;
        
        if (r.dateDepot || r.date_depot) {
          const date = new Date(r.dateDepot || r.date_depot);
          const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
          monthlyCounts[monthKey] = (monthlyCounts[monthKey] || 0) + 1;
        }
      });

      const roleCounts = {};
      usersList.forEach(u => {
        const role = u.role || 'INCONNU';
        roleCounts[role] = (roleCounts[role] || 0) + 1;
      });

      setStats({
        ...serverStats,
        totalRecours: recoursList.length,
        totalUtilisateurs: usersList.length,
        recoursParStatut: statutCounts,
        recoursParCategorie: categorieCounts,
        recoursParMois: monthlyCounts,
        utilisateursParRole: roleCounts,
        recoursEnAttente: recoursList.filter(r => r.statut === 'DEPOSE' || r.statut === 'EN_ATTENTE_PIECES').length,
        recoursClotures: recoursList.filter(r => r.statut === 'JUGE' || r.statut === 'REJETE').length,
      });

    } catch (err) {
      console.error('Erreur statistiques:', err);
      setError(err.message || 'Erreur de chargement');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    toast.success(currentLang === 'ar' ? 'تم تسجيل الخروج بنجاح' : 'Déconnexion réussie');
    navigate('/login');
  };

  // Traductions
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

  const getRoleLabel = (role) => {
    const labels = {
      'ADMIN': { fr: 'Admin', ar: 'مدير' },
      'GREFFIER': { fr: 'Greffier', ar: 'كاتب الضبط' },
      'MAGISTRAT': { fr: 'Magistrat', ar: 'قاض' },
      'AVOCAT': { fr: 'Avocat', ar: 'محام' },
      'JUSTICIABLE': { fr: 'Justiciable', ar: 'متقاضي' },
    };
    return labels[role]?.[currentLang] || role;
  };

  const getStatutColor = (statut) => {
    const colors = {
      'DEPOSE': '#3B82F6',
      'EN_EXAMEN': '#6366F1',
      'EN_ATTENTE_PIECES': '#F59E0B',
      'RECEVABLE': '#14B8A6',
      'AUDIENCE_FIXEE': '#8B5CF6',
      'EN_DELIBERE': '#EC4899',
      'JUGE': '#10B981',
      'REJETE': '#EF4444',
      'BROUILLON': '#6B7280',
    };
    return colors[statut] || '#9CA3AF';
  };

  // Calcul du pourcentage pour les barres
  const getMaxCount = (obj) => Math.max(...Object.values(obj), 1);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-red-300 border-t-red-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg">
            {currentLang === 'ar' ? 'جار تحميل الإحصائيات...' : 'Chargement des statistiques...'}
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
              <button onClick={loadStatistics} className="p-2 hover:bg-gray-100 rounded-lg" title={currentLang === 'ar' ? 'تحديث' : 'Actualiser'}>
                <RefreshCw className="w-5 h-5 text-gray-500" />
              </button>
              <div className="flex items-center gap-3 pl-4 border-l border-gray-200">
                <div className={isRTL ? 'text-right' : 'text-left'}>
                  <p className="text-sm font-medium text-gray-800">
                    {currentLang === 'ar' 
                      ? `${user?.prenomAr || ''} ${user?.nomAr || ''}`
                      : `${user?.prenomFr || 'Admin'} ${user?.nomFr || ''}`
                    }
                  </p>
                  <p className="text-xs text-red-600 font-medium">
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
            <Link to="/admin/statistics" className="flex items-center gap-3 px-4 py-3 bg-red-50 text-red-700 rounded-lg">
              <TrendingUp className="w-5 h-5" />
              <span className="font-medium">{currentLang === 'ar' ? 'الإحصائيات' : 'Statistiques'}</span>
            </Link>
            <Link to="/admin/configuration" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg">
              <Settings className="w-5 h-5" />
              <span>{currentLang === 'ar' ? 'الإعدادات' : 'Configuration'}</span>
            </Link>
          </nav>
        </aside>

        {/* CONTENU */}
        <main className="flex-1 p-6">
          <div className="max-w-7xl mx-auto">
            <div className="mb-8">
              <h1 className="text-2xl font-bold text-gray-900">
                {currentLang === 'ar' ? 'الإحصائيات' : 'Statistiques'}
              </h1>
              <p className="text-gray-600 mt-1">
                {currentLang === 'ar' ? 'تحليل بيانات المنصة' : 'Analyse des données de la plateforme'}
              </p>
            </div>

            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3">
                <AlertCircle className="w-8 h-8 text-red-500" />
                <div>
                  <p className="font-medium text-red-800">{currentLang === 'ar' ? 'خطأ' : 'Erreur'}</p>
                  <p className="text-sm text-red-600">{error}</p>
                </div>
              </div>
            )}

            {/* Cartes récapitulatives */}
            {stats && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                {[
                  { labelFr: 'Total recours', labelAr: 'إجمالي الطعون', value: stats.totalRecours, icon: FileText, color: 'blue' },
                  { labelFr: 'En attente', labelAr: 'قيد الانتظار', value: stats.recoursEnAttente, icon: Clock, color: 'orange' },
                  { labelFr: 'Clôturés', labelAr: 'مكتملة', value: stats.recoursClotures, icon: CheckCircle, color: 'green' },
                  { labelFr: 'Utilisateurs', labelAr: 'المستخدمون', value: stats.totalUtilisateurs, icon: Users, color: 'purple' },
                ].map((card, i) => (
                  <div key={i} className="bg-white rounded-xl p-4 shadow-sm border text-center">
                    <p className="text-3xl font-bold text-gray-900">{card.value}</p>
                    <p className="text-sm text-gray-500 mt-1">
                      {currentLang === 'ar' ? card.labelAr : card.labelFr}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {/* Graphiques */}
            {stats && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Répartition par statut */}
                <div className="bg-white rounded-xl shadow-sm border p-6">
                  <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <PieChart className="w-5 h-5 text-primary" />
                    {currentLang === 'ar' ? 'توزيع الطعون حسب الحالة' : 'Répartition par statut'}
                  </h3>
                  <div className="space-y-3">
                    {Object.entries(stats.recoursParStatut || {}).map(([statut, count]) => (
                      <div key={statut}>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-gray-600">{getStatutLabel(statut)}</span>
                          <span className="font-medium text-gray-900">{count}</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2.5">
                          <div
                            className="h-2.5 rounded-full transition-all duration-500"
                            style={{
                              width: `${(count / getMaxCount(stats.recoursParStatut)) * 100}%`,
                              backgroundColor: getStatutColor(statut)
                            }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Répartition par rôle utilisateur */}
                <div className="bg-white rounded-xl shadow-sm border p-6">
                  <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <Users className="w-5 h-5 text-primary" />
                    {currentLang === 'ar' ? 'توزيع المستخدمين حسب الدور' : 'Répartition par rôle'}
                  </h3>
                  <div className="space-y-3">
                    {Object.entries(stats.utilisateursParRole || {}).map(([role, count]) => (
                      <div key={role}>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-gray-600">{getRoleLabel(role)}</span>
                          <span className="font-medium text-gray-900">{count}</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2.5">
                          <div
                            className="h-2.5 bg-primary rounded-full transition-all duration-500"
                            style={{ width: `${(count / getMaxCount(stats.utilisateursParRole)) * 100}%` }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recours par mois */}
                <div className="bg-white rounded-xl shadow-sm border p-6">
                  <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-primary" />
                    {currentLang === 'ar' ? 'الطعون حسب الشهر' : 'Recours par mois'}
                  </h3>
                  <div className="space-y-2">
                    {Object.entries(stats.recoursParMois || {}).sort().map(([month, count]) => {
                      const [year, m] = month.split('-');
                      const monthName = new Date(year, m - 1).toLocaleDateString(currentLang === 'ar' ? 'ar-MA' : 'fr-FR', { month: 'short', year: 'numeric' });
                      return (
                        <div key={month} className="flex items-center gap-3">
                          <span className="text-xs text-gray-500 w-20 truncate">{monthName}</span>
                          <div className="flex-1 bg-gray-200 rounded-full h-5">
                            <div
                              className="bg-primary h-5 rounded-full transition-all duration-500 flex items-center justify-end pr-2"
                              style={{ width: `${(count / getMaxCount(stats.recoursParMois)) * 100}%`, minWidth: count > 0 ? '30px' : '0' }}
                            >
                              {count > 0 && <span className="text-xs text-white font-medium">{count}</span>}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                    {Object.keys(stats.recoursParMois || {}).length === 0 && (
                      <p className="text-center text-gray-400 py-4">
                        {currentLang === 'ar' ? 'لا توجد بيانات' : 'Aucune donnée'}
                      </p>
                    )}
                  </div>
                </div>

                {/* Répartition par catégorie */}
                <div className="bg-white rounded-xl shadow-sm border p-6">
                  <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <Activity className="w-5 h-5 text-primary" />
                    {currentLang === 'ar' ? 'التوزيع حسب الفئة' : 'Répartition par catégorie'}
                  </h3>
                  <div className="space-y-3">
                    {Object.entries(stats.recoursParCategorie || {}).map(([cat, count]) => (
                      <div key={cat}>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-gray-600 truncate">{cat}</span>
                          <span className="font-medium text-gray-900 ml-2">{count}</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2.5">
                          <div
                            className="h-2.5 bg-indigo-500 rounded-full transition-all duration-500"
                            style={{ width: `${(count / getMaxCount(stats.recoursParCategorie)) * 100}%` }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Statistics;