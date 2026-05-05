// ============================================================
// FICHIER : src/components/Greffier/Statistiques.jsx
// DESCRIPTION : Statistiques et rapports pour le Greffier
// ============================================================
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import {
  Scale, FileText, User, LogOut, LayoutDashboard, AlertCircle,
  TrendingUp, BarChart3, PieChart, Calendar, Download,
  Clock, CheckCircle, Users, Filter
} from 'lucide-react';
import LanguageSwitcher from '../Common/LanguageSwitcher';
import { greffierAPI } from '../../services/api';

const Statistiques = () => {
  const { t, i18n } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const currentLang = i18n.language === 'ar' ? 'ar' : 'fr';
  const isRTL = currentLang === 'ar';

  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalRecours: 0,
    recoursParStatut: {},
    delaiMoyenTraitement: 0,
    recoursParMois: {},
    demandesEnAttente: 0,
    demandesSatisfaites: 0,
    demandesExpirees: 0
  });

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const response = await greffierAPI.getStatistiques();
      if (response.data) {
        setStats(response.data);
      }
    } catch (error) {
      console.log('Mode démonstration');
      setStats({
        totalRecours: 42,
        recoursParStatut: {
          DEPOSE: 5, EN_EXAMEN: 10, EN_ATTENTE_PIECES: 3,
          RECEVABLE: 8, AUDIENCE_FIXEE: 6, EN_DELIBERE: 4,
          JUGE: 6, REJETE: 0
        },
        delaiMoyenTraitement: 12,
        recoursParMois: { 'Jan': 8, 'Fév': 12, 'Mar': 15, 'Avr': 7 },
        demandesEnAttente: 3,
        demandesSatisfaites: 5,
        demandesExpirees: 1
      });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => { logout(); navigate('/login'); };

  const getStatutLabel = (statut) => {
    const labels = {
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

  const statutColors = {
    DEPOSE: 'bg-blue-500', EN_EXAMEN: 'bg-indigo-500',
    EN_ATTENTE_PIECES: 'bg-orange-500', RECEVABLE: 'bg-teal-500',
    AUDIENCE_FIXEE: 'bg-purple-500', EN_DELIBERE: 'bg-pink-500',
    JUGE: 'bg-green-500', REJETE: 'bg-red-500',
  };

  const statutLightColors = {
    DEPOSE: 'bg-blue-50 text-blue-700', EN_EXAMEN: 'bg-indigo-50 text-indigo-700',
    EN_ATTENTE_PIECES: 'bg-orange-50 text-orange-700', RECEVABLE: 'bg-teal-50 text-teal-700',
    AUDIENCE_FIXEE: 'bg-purple-50 text-purple-700', EN_DELIBERE: 'bg-pink-50 text-pink-700',
    JUGE: 'bg-green-50 text-green-700', REJETE: 'bg-red-50 text-red-700',
  };

  const recoursParStatut = stats.recoursParStatut || {};
  const totalParStatut = Object.values(recoursParStatut).reduce((a, b) => a + b, 0) || 1;

  const moisLabels = {
    fr: ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'],
    ar: ['يناير', 'فبراير', 'مارس', 'أبريل', 'ماي', 'يونيو', 'يوليوز', 'غشت', 'شتنبر', 'أكتوبر', 'نونبر', 'دجنبر']
  };

  const maxRecoursMois = Math.max(...Object.values(stats.recoursParMois || {}), 1);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40 shadow-sm">
        <div className="px-6 py-4">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-indigo-700 to-indigo-500 rounded-xl flex items-center justify-center shadow-md">
                <Scale className="w-6 h-6 text-white" />
              </div>
              <div>
                <span className="text-xl font-bold text-indigo-700">PRED</span>
                <span className="text-xs text-indigo-500 ml-2 font-medium">
                  {currentLang === 'ar' ? 'كاتب الضبط' : 'Greffier'}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <LanguageSwitcher />
              <div className="flex items-center gap-3 pl-4 border-l border-gray-200">
                <div className={isRTL ? 'text-right' : 'text-left'}>
                  <p className="text-sm font-medium text-gray-800">
                    {currentLang === 'ar'
                      ? `${user?.prenomAr || ''} ${user?.nomAr || ''}`
                      : `${user?.prenomFr || 'Greffier'} ${user?.nomFr || ''}`
                    }
                  </p>
                  <p className="text-xs text-gray-500">{currentLang === 'ar' ? 'كاتب الضبط' : 'Greffier'}</p>
                </div>
                <button onClick={handleLogout} className="p-2 hover:bg-red-50 rounded-lg text-gray-500 hover:text-red-600" title={t('logout')}>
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
              <FileText className="w-5 h-5" /><span>{currentLang === 'ar' ? 'جميع الطعون' : 'Tous les recours'}</span>
            </Link>
            <Link to="/greffier/demandes" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg">
              <AlertCircle className="w-5 h-5" /><span>{currentLang === 'ar' ? 'طلبات الوثائق' : 'Demandes de pièces'}</span>
            </Link>
            <Link to="/greffier/statistiques" className="flex items-center gap-3 px-4 py-3 bg-indigo-50 text-indigo-700 rounded-lg font-medium">
              <TrendingUp className="w-5 h-5" /><span>{currentLang === 'ar' ? 'إحصائيات' : 'Statistiques'}</span>
            </Link>
          </nav>
        </aside>

        {/* Contenu principal */}
        <main className="flex-1 p-6">
          <div className="max-w-7xl mx-auto">
            <div className="mb-8">
              <h1 className="text-2xl font-bold text-gray-900 mb-2">
                {currentLang === 'ar' ? 'الإحصائيات والتقارير' : 'Statistiques et rapports'}
              </h1>
              <p className="text-gray-600">
                {currentLang === 'ar' ? 'نظرة عامة على أداء المنصة' : 'Aperçu des performances de la plateforme'}
              </p>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                {[1,2,3,4].map(i => (
                  <div key={i} className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 animate-pulse">
                    <div className="h-12 bg-gray-200 rounded-lg mb-4"></div>
                    <div className="h-8 bg-gray-200 rounded w-1/2"></div>
                  </div>
                ))}
              </div>
            ) : (
              <>
                {/* Cartes KPI */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                  {[
                    { labelFr: 'Total recours', labelAr: 'مجموع الطعون', value: stats.totalRecours, icon: FileText, color: 'bg-indigo-50 text-indigo-600' },
                    { labelFr: 'Délai moyen', labelAr: 'متوسط المدة', value: `${stats.delaiMoyenTraitement} j`, icon: Clock, color: 'bg-blue-50 text-blue-600' },
                    { labelFr: 'Demandes en attente', labelAr: 'طلبات معلقة', value: stats.demandesEnAttente, icon: AlertCircle, color: 'bg-yellow-50 text-yellow-600' },
                    { labelFr: 'Demandes satisfaites', labelAr: 'طلبات مستوفاة', value: stats.demandesSatisfaites, icon: CheckCircle, color: 'bg-green-50 text-green-600' },
                  ].map((card, i) => {
                    const Icon = card.icon;
                    return (
                      <div key={i} className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
                        <div className="flex items-center justify-between mb-4">
                          <div className={`p-3 rounded-xl ${card.color}`}><Icon className="w-6 h-6" /></div>
                        </div>
                        <p className="text-3xl font-bold text-gray-900">{card.value}</p>
                        <p className="text-gray-500 text-sm mt-1">{currentLang === 'ar' ? card.labelAr : card.labelFr}</p>
                      </div>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                  {/* Répartition par statut */}
                  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <h2 className="font-semibold text-gray-900 mb-6 flex items-center gap-2">
                      <PieChart className="w-5 h-5 text-indigo-600" />
                      {currentLang === 'ar' ? 'توزيع الطعون حسب الحالة' : 'Répartition par statut'}
                    </h2>
                    <div className="space-y-3">
                      {Object.entries(recoursParStatut).map(([statut, count]) => {
                        const percentage = ((count / totalParStatut) * 100).toFixed(1);
                        return (
                          <div key={statut} className="flex items-center gap-3">
                            <span className={`w-3 h-3 rounded-full ${statutColors[statut] || 'bg-gray-400'}`}></span>
                            <span className="text-sm text-gray-700 flex-1">{getStatutLabel(statut)}</span>
                            <span className="text-sm font-medium text-gray-900">{count}</span>
                            <span className="text-xs text-gray-500 w-12 text-right">{percentage}%</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Recours par mois */}
                  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <h2 className="font-semibold text-gray-900 mb-6 flex items-center gap-2">
                      <BarChart3 className="w-5 h-5 text-indigo-600" />
                      {currentLang === 'ar' ? 'الطعون حسب الشهر' : 'Recours par mois'}
                    </h2>
                    <div className="flex items-end justify-between gap-3 h-48">
                      {(stats.recoursParMois ? Object.entries(stats.recoursParMois) : []).map(([mois, count], i) => {
                        const height = (count / maxRecoursMois) * 100;
                        return (
                          <div key={i} className="flex flex-col items-center flex-1">
                            <span className="text-xs font-medium text-gray-600 mb-1">{count}</span>
                            <div className="w-full bg-indigo-500 rounded-t-md hover:bg-indigo-600 transition-all"
                              style={{ height: `${Math.max(height, 4)}%` }}></div>
                            <span className="text-xs text-gray-500 mt-2">{mois}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Tableau des demandes */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                  <div className="px-6 py-4 border-b border-gray-200">
                    <h2 className="font-semibold text-gray-900 flex items-center gap-2">
                      <Filter className="w-5 h-5 text-indigo-600" />
                      {currentLang === 'ar' ? 'ملخص طلبات الوثائق' : 'Résumé des demandes de pièces'}
                    </h2>
                  </div>
                  <div className="p-6">
                    <div className="grid grid-cols-3 gap-4">
                      {[
                        { labelFr: 'En attente', labelAr: 'قيد الانتظار', value: stats.demandesEnAttente, color: 'text-yellow-600 bg-yellow-50' },
                        { labelFr: 'Satisfaites', labelAr: 'مستوفاة', value: stats.demandesSatisfaites, color: 'text-green-600 bg-green-50' },
                        { labelFr: 'Expirées', labelAr: 'منتهية', value: stats.demandesExpirees, color: 'text-red-600 bg-red-50' },
                      ].map((item, i) => (
                        <div key={i} className={`text-center p-4 rounded-lg ${item.color}`}>
                          <p className="text-3xl font-bold">{item.value}</p>
                          <p className="text-sm mt-1">{currentLang === 'ar' ? item.labelAr : item.labelFr}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Statistiques;