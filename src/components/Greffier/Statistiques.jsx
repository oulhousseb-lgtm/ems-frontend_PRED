// ============================================================
// FICHIER : src/components/Greffier/Statistiques.jsx
// DESCRIPTION : Statistiques simplifiées pour le Greffier
// ============================================================
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import {
  FileText, User, LogOut, LayoutDashboard, AlertCircle,
  TrendingUp, BarChart3, PieChart, Calendar,
  Clock, CheckCircle, Users, RefreshCw, FolderOpen,
  Info, Activity
} from 'lucide-react';
import LanguageSwitcher from '../Common/LanguageSwitcher';
import { greffierAPI } from '../../services/api';
import armoiriesImg from '../../IMAGES/شعارالمملكة المغربية.png';

const Statistiques = () => {
  const { t, i18n } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const currentLang = i18n.language === 'ar' ? 'ar' : 'fr';
  const isRTL = currentLang === 'ar';

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    totalRecours: 0,
    totalDossiers: 0,
    recoursParStatut: {},
    recoursParMois: {},
    recoursCetteSemaine: 0,
    recoursCeMois: 0,
    recoursEnAttente: 0,
    recoursClotures: 0
  });

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // استخدم نفس الـ API الخاص بالمدير للحصول على إحصائيات الطعون فقط
      const response = await greffierAPI.getAllRecours();
      
      let recoursList = [];
      if (Array.isArray(response.data)) recoursList = response.data;
      else if (response.data?.content) recoursList = response.data.content;
      else if (response.data?.data) recoursList = response.data.data;
      
      // حساب الإحصائيات من البيانات
      const statutCounts = {};
      const monthlyCounts = {};
      const now = new Date();
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      
      let recoursCetteSemaine = 0;
      let recoursCeMois = 0;
      let recoursEnAttente = 0;
      let recoursClotures = 0;
      
      recoursList.forEach(r => {
        const statut = r.statut || 'INCONNU';
        statutCounts[statut] = (statutCounts[statut] || 0) + 1;
        
        // حساب الطعون حسب الشهر
        if (r.dateDepot) {
          const date = new Date(r.dateDepot);
          const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
          monthlyCounts[monthKey] = (monthlyCounts[monthKey] || 0) + 1;
          
          // هذا الأسبوع
          if (date >= weekAgo) recoursCetteSemaine++;
          // هذا الشهر
          if (date >= monthAgo) recoursCeMois++;
        }
        
        // قيد الانتظار
        if (statut === 'DEPOSE' || statut === 'EN_ATTENTE_PIECES' || statut === 'EN_EXAMEN') {
          recoursEnAttente++;
        }
        // مكتملة
        if (statut === 'JUGE' || statut === 'REJETE') {
          recoursClotures++;
        }
      });
      
      // حساب عدد الملفات (Dossiers) الفريدة
      const dossiersSet = new Set();
      recoursList.forEach(r => {
        if (r.dossierId) dossiersSet.add(r.dossierId);
      });
      
      setStats({
        totalRecours: recoursList.length,
        totalDossiers: dossiersSet.size,
        recoursParStatut: statutCounts,
        recoursParMois: monthlyCounts,
        recoursCetteSemaine: recoursCetteSemaine,
        recoursCeMois: recoursCeMois,
        recoursEnAttente: recoursEnAttente,
        recoursClotures: recoursClotures
      });
      
    } catch (error) {
      console.error('Erreur chargement statistiques:', error);
      setError(error.response?.data?.message || 'Impossible de charger les statistiques');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadStats();
  };

  const handleLogout = () => { logout(); navigate('/login'); };

  const getStatutLabel = (statut) => {
    const labels = {
      BROUILLON: { fr: 'Brouillon', ar: 'مسودة' },
      DEPOSE: { fr: 'Déposé', ar: 'مودع' },
      EN_EXAMEN: { fr: 'En examen', ar: 'قيد الدراسة' },
      EN_ATTENTE_PIECES: { fr: 'Pièces attendues', ar: 'في انتظار وثائق' },
      RECEVABLE: { fr: 'Recevable', ar: 'مقبول' },
      AUDIENCE_FIXEE: { fr: 'Audience fixée', ar: 'الجلسة محددة' },
      EN_DELIBERE: { fr: 'En délibéré', ar: 'قيد المداولة' },
      JUGE: { fr: 'Jugé', ar: 'تم البت' },
      REJETE: { fr: 'Rejeté', ar: 'مرفوض' },
    };
    return labels[statut]?.[currentLang] || statut;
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

  const recoursParStatut = stats.recoursParStatut || {};
  const totalParStatut = Object.values(recoursParStatut).reduce((a, b) => a + b, 0) || 1;
  const maxRecoursMois = Math.max(...Object.values(stats.recoursParMois || {}), 1);
  const getMaxCount = (obj) => Math.max(...Object.values(obj), 1);

  // ترتيب الحالات للعرض
  const statutOrder = ['DEPOSE', 'EN_EXAMEN', 'EN_ATTENTE_PIECES', 'RECEVABLE', 'AUDIENCE_FIXEE', 'EN_DELIBERE', 'JUGE', 'REJETE', 'BROUILLON'];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-500">{currentLang === 'ar' ? 'جار التحميل...' : 'Chargement...'}</p>
        </div>
      </div>
    );
  }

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
                <p className="text-sm text-gray-500">
                  {currentLang === 'ar' ? 'فضاء كاتب الضبط' : 'Espace Greffier'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <LanguageSwitcher />
              <button 
                onClick={handleRefresh}
                disabled={refreshing}
                className="p-2 hover:bg-gray-100 rounded-lg text-gray-500 hover:text-gray-700"
                title={currentLang === 'ar' ? 'تحديث' : 'Actualiser'}
              >
                <RefreshCw className={`w-5 h-5 ${refreshing ? 'animate-spin' : ''}`} />
              </button>
              <div className="flex items-center gap-3 pl-4 border-l border-gray-200">
                <div className={isRTL ? 'text-right' : 'text-left'}>
                  <p className="text-sm font-medium text-gray-800">
                    {currentLang === 'ar'
                      ? `${user?.prenomAr || user?.prenomFr} ${user?.nomAr || user?.nomFr}`
                      : `${user?.prenomFr} ${user?.nomFr}`
                    }
                  </p>
                  <p className="text-xs text-gray-500">{currentLang === 'ar' ? 'كاتب الضبط' : 'Greffier'}</p>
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
            <Link to="/greffier" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg">
              <LayoutDashboard className="w-5 h-5" /><span>{t('dashboard')}</span>
            </Link>
            <Link to="/greffier/recours" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg">
              <FileText className="w-5 h-5" /><span>{currentLang === 'ar' ? 'جميع الطلبات' : 'Toutes les requêtes'}</span>
            </Link>
            <Link to="/greffier/demandes" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg">
              <AlertCircle className="w-5 h-5" /><span>{currentLang === 'ar' ? 'طلبات الوثائق' : 'Demandes de pièces'}</span>
            </Link>
            <Link to="/greffier/statistiques" className="flex items-center gap-3 px-4 py-3 bg-primary/10 text-primary rounded-lg font-medium">
              <TrendingUp className="w-5 h-5" /><span>{currentLang === 'ar' ? 'إحصائيات' : 'Statistiques'}</span>
            </Link>
            <Link to="/greffier/profile" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg border-t border-gray-100 mt-2 pt-3">
              <User className="w-5 h-5" />
              <span>{currentLang === 'ar' ? 'الملف الشخصي' : 'Mon profil'}</span>
            </Link>
          </nav>
        </aside>

        {/* Contenu principal */}
        <main className="flex-1 p-6">
          <div className="max-w-7xl mx-auto">
            <div className="mb-8 flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 mb-2">
                  {currentLang === 'ar' ? 'إحصائيات الطلبات' : 'Statistiques des requêtes'}
                </h1>
                <p className="text-gray-600">
                  {currentLang === 'ar' 
                    ? `آخر تحديث: ${new Date().toLocaleDateString()}`
                    : `Dernière mise à jour: ${new Date().toLocaleDateString()}`
                  }
                </p>
              </div>
              <button 
                onClick={handleRefresh}
                disabled={refreshing}
                className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark"
              >
                <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
                <span>{currentLang === 'ar' ? 'تحديث' : 'Actualiser'}</span>
              </button>
            </div>

            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3">
                <AlertCircle className="w-6 h-6 text-red-500 flex-shrink-0" />
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            {/* Cartes KPI */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {[
                { labelFr: 'Total requêtes', labelAr: 'مجموع الطلبات', value: stats.totalRecours, icon: FileText, color: 'bg-indigo-50 text-indigo-600' },
                { labelFr: 'Dossiers', labelAr: 'الملفات', value: stats.totalDossiers, icon: FolderOpen, color: 'bg-blue-50 text-blue-600' },
                { labelFr: 'En attente', labelAr: 'قيد الانتظار', value: stats.recoursEnAttente, icon: Clock, color: 'bg-yellow-50 text-yellow-600' },
                { labelFr: 'Clôturés', labelAr: 'مكتملة', value: stats.recoursClotures, icon: CheckCircle, color: 'bg-green-50 text-green-600' },
              ].map((card, i) => {
                const Icon = card.icon;
                return (
                  <div key={i} className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between mb-4">
                      <div className={`p-3 rounded-xl ${card.color}`}>
                        <Icon className="w-6 h-6" />
                      </div>
                    </div>
                    <p className="text-3xl font-bold text-gray-900">{card.value}</p>
                    <p className="text-gray-500 text-sm mt-1">
                      {currentLang === 'ar' ? card.labelAr : card.labelFr}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              {/* Répartition par statut */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h2 className="font-semibold text-gray-900 mb-6 flex items-center gap-2">
                  <PieChart className="w-5 h-5 text-primary" />
                  {currentLang === 'ar' ? 'توزيع الطلبات حسب الحالة' : 'Répartition par statut'}
                </h2>
                {Object.keys(recoursParStatut).length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <p>{currentLang === 'ar' ? 'لا توجد بيانات' : 'Aucune donnée'}</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {statutOrder.filter(s => recoursParStatut[s] > 0).map((statut) => {
                      const count = recoursParStatut[statut];
                      const percentage = ((count / totalParStatut) * 100).toFixed(1);
                      return (
                        <div key={statut}>
                          <div className="flex justify-between text-sm mb-1">
                            <span className="text-gray-600">{getStatutLabel(statut)}</span>
                            <span className="font-medium text-gray-900">{count}</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2.5">
                            <div
                              className="h-2.5 rounded-full transition-all duration-500"
                              style={{
                                width: `${(count / getMaxCount(recoursParStatut)) * 100}%`,
                                backgroundColor: getStatutColor(statut)
                              }}
                            ></div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Requêtes par mois */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h2 className="font-semibold text-gray-900 mb-6 flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-primary" />
                  {currentLang === 'ar' ? 'الطلبات حسب الشهر' : 'Requêtes par mois'}
                </h2>
                {Object.keys(stats.recoursParMois || {}).length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <p>{currentLang === 'ar' ? 'لا توجد بيانات' : 'Aucune donnée'}</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {Object.entries(stats.recoursParMois).sort().reverse().slice(0, 6).map(([month, count]) => {
                      const [year, m] = month.split('-');
                      const monthName = new Date(year, m - 1).toLocaleDateString(currentLang === 'ar' ? 'ar-MA' : 'fr-FR', { month: 'short', year: 'numeric' });
                      return (
                        <div key={month} className="flex items-center gap-3">
                          <span className="text-xs text-gray-500 w-24 truncate">{monthName}</span>
                          <div className="flex-1 bg-gray-200 rounded-full h-5">
                            <div
                              className="bg-primary h-5 rounded-full transition-all duration-500 flex items-center justify-end pr-2"
                              style={{ width: `${(count / maxRecoursMois) * 100}%`, minWidth: count > 0 ? '30px' : '0' }}
                            >
                              {count > 0 && <span className="text-xs text-white font-medium">{count}</span>}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Résumé d'activité */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <Activity className="w-5 h-5 text-primary" />
                  {currentLang === 'ar' ? 'ملخص النشاط' : 'Résumé d\'activité'}
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <span className="text-gray-600">{currentLang === 'ar' ? 'هذا الأسبوع' : 'Cette semaine'}</span>
                    <span className="text-xl font-bold text-primary">{stats.recoursCetteSemaine}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <span className="text-gray-600">{currentLang === 'ar' ? 'هذا الشهر' : 'Ce mois'}</span>
                    <span className="text-xl font-bold text-primary">{stats.recoursCeMois}</span>
                  </div>
                </div>
              </div>

              {/* Note d'information */}
              <div className="bg-blue-50 rounded-xl p-6 border border-blue-200">
                <p className="text-sm text-blue-700 flex items-center gap-2">
                  <Info className="w-4 h-4 flex-shrink-0" />
                  {currentLang === 'ar'
                    ? 'يتم تحديث الإحصائيات تلقائياً عند كل تغيير في حالة الطلبات'
                    : 'Les statistiques sont mises à jour automatiquement à chaque changement de statut des requêtes'
                  }
                </p>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Statistiques;