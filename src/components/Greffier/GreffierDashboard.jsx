// ============================================================
// FICHIER : src/components/Greffier/GreffierDashboard.jsx
// DESCRIPTION : Tableau de bord du Greffier
// ============================================================
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import {
  Scale, FileText, Clock, CheckCircle, AlertCircle,
  Eye, User, LogOut, LayoutDashboard, Users, TrendingUp,
  Calendar, Search
} from 'lucide-react';
import LanguageSwitcher from '../Common/LanguageSwitcher';
import { greffierAPI } from '../../services/api';

const GreffierDashboard = () => {
  const { t, i18n } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const currentLang = i18n.language === 'ar' ? 'ar' : 'fr';
  const isRTL = currentLang === 'ar';

  const [stats, setStats] = useState({
    total: 0,
    enAttente: 0,
    enCours: 0,
    traites: 0,
    demandesEnAttente: 0
  });
  const [recents, setRecents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const [statsRes, recoursRes] = await Promise.all([
        greffierAPI.getStatistiques(),
        greffierAPI.getAllRecours({ limit: 5 })
      ]);

      if (statsRes.data) setStats(statsRes.data);
      if (recoursRes.data) setRecents(Array.isArray(recoursRes.data) ? recoursRes.data.slice(0, 5) : []);
    } catch (error) {
      console.log('Mode démonstration');
      setStats({ total: 42, enAttente: 8, enCours: 15, traites: 19, demandesEnAttente: 5 });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => { logout(); navigate('/login'); };

  const statCards = [
    { labelFr: 'Total recours', labelAr: 'مجموع الطعون', value: stats.total, icon: FileText, color: 'blue' },
    { labelFr: 'En attente', labelAr: 'قيد الانتظار', value: stats.enAttente, icon: Clock, color: 'yellow' },
    { labelFr: 'En cours', labelAr: 'قيد الدراسة', value: stats.enCours, icon: TrendingUp, color: 'indigo' },
    { labelFr: 'Traités', labelAr: 'تمت معالجتها', value: stats.traites, icon: CheckCircle, color: 'green' },
  ];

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

  const getStatutBadge = (statut) => {
    const badges = {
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
                  <p className="text-xs text-gray-500">
                    {currentLang === 'ar' ? 'كاتب الضبط' : 'Greffier'}
                  </p>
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
            <Link to="/greffier" className="flex items-center gap-3 px-4 py-3 bg-indigo-50 text-indigo-700 rounded-lg font-medium">
              <LayoutDashboard className="w-5 h-5" />
              <span>{t('dashboard')}</span>
            </Link>
            <Link to="/greffier/recours" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg">
              <FileText className="w-5 h-5" />
              <span>{currentLang === 'ar' ? 'جميع الطعون' : 'Tous les recours'}</span>
            </Link>
            <Link to="/greffier/demandes" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg">
              <AlertCircle className="w-5 h-5" />
              <span>{currentLang === 'ar' ? 'طلبات الوثائق' : 'Demandes de pièces'}</span>
            </Link>
            <Link to="/greffier/statistiques" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg">
              <TrendingUp className="w-5 h-5" />
              <span>{currentLang === 'ar' ? 'إحصائيات' : 'Statistiques'}</span>
            </Link>
          </nav>
        </aside>

        {/* Contenu principal */}
        <main className="flex-1 p-6">
          <div className="max-w-7xl mx-auto">
            <div className="mb-8">
              <h1 className="text-2xl font-bold text-gray-900 mb-2">
                {currentLang === 'ar' ? 'فضاء كاتب الضبط' : 'Espace Greffier'}
              </h1>
              <p className="text-gray-600">
                {currentLang === 'ar'
                  ? `مرحباً، ${user?.prenomAr || ''} !`
                  : `Bonjour, ${user?.prenomFr || 'Greffier'} !`
                }
              </p>
            </div>

            {/* Cartes statistiques */}
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {[1,2,3,4].map(i => (
                  <div key={i} className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 animate-pulse">
                    <div className="h-12 bg-gray-200 rounded-lg mb-4"></div>
                    <div className="h-8 bg-gray-200 rounded w-1/2"></div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {statCards.map((stat, i) => {
                  const colors = {
                    blue: 'bg-blue-50 text-blue-600',
                    yellow: 'bg-yellow-50 text-yellow-600',
                    indigo: 'bg-indigo-50 text-indigo-600',
                    green: 'bg-green-50 text-green-600',
                  };
                  const Icon = stat.icon;
                  return (
                    <div key={i} className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                      <div className="flex items-center justify-between mb-4">
                        <div className={`p-3 rounded-xl ${colors[stat.color]}`}>
                          <Icon className="w-6 h-6" />
                        </div>
                      </div>
                      <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
                      <p className="text-gray-500 text-sm mt-1">{currentLang === 'ar' ? stat.labelAr : stat.labelFr}</p>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Recours récents */}
              <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                  <h2 className="font-semibold text-gray-900">
                    {currentLang === 'ar' ? 'الطعون الأخيرة' : 'Recours récents'}
                  </h2>
                  <Link to="/greffier/recours" className="text-indigo-600 text-sm font-medium hover:underline">
                    {t('view_all')} →
                  </Link>
                </div>

                {loading ? (
                  <div className="p-12 text-center">
                    <div className="w-8 h-8 border-2 border-indigo-300 border-t-indigo-600 rounded-full animate-spin mx-auto"></div>
                  </div>
                ) : recents.length === 0 ? (
                  <div className="p-12 text-center">
                    <FileText className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">{currentLang === 'ar' ? 'لا توجد طعون' : 'Aucun recours'}</p>
                  </div>
                ) : (
                  <div className="divide-y divide-gray-200">
                    {recents.map(r => (
                      <div key={r.id} className="px-6 py-4 hover:bg-gray-50 flex items-center justify-between">
                        <div>
                          <p className="font-medium text-gray-900 text-sm">
                            {r.numeroRecours || `#${r.id}`}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            {r.deposantNomFr} {r.deposantPrenomFr} • {r.juridictionSourceFr || 'N/A'}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className={`px-2.5 py-1 text-xs font-medium rounded-full ${getStatutBadge(r.statut)}`}>
                            {getStatutLabel(r.statut)}
                          </span>
                          <Link to={`/greffier/recours/${r.id}`} className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg">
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
                  to="/greffier/recours"
                  className="block bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl p-6 shadow-sm transition-all hover:shadow-md text-center"
                >
                  <Search className="w-8 h-8 mx-auto mb-2" />
                  <p className="font-semibold">{currentLang === 'ar' ? 'جميع الطعون' : 'Tous les recours'}</p>
                  <p className="text-sm text-white/70 mt-1">
                    {currentLang === 'ar' ? 'عرض وتصفية الطعون' : 'Consulter et filtrer les recours'}
                  </p>
                </Link>

                <Link
                  to="/greffier/demandes"
                  className="block bg-white hover:bg-gray-50 rounded-xl p-6 shadow-sm border border-gray-200 transition-all text-center"
                >
                  <AlertCircle className="w-8 h-8 mx-auto mb-2 text-orange-500" />
                  <p className="font-semibold text-gray-700">
                    {currentLang === 'ar' ? 'طلبات الوثائق' : 'Demandes de pièces'}
                  </p>
                  <p className="text-sm text-gray-500 mt-1">
                    {stats.demandesEnAttente} {currentLang === 'ar' ? 'قيد الانتظار' : 'en attente'}
                  </p>
                </Link>

                <Link
                  to="/greffier/statistiques"
                  className="block bg-white hover:bg-gray-50 rounded-xl p-6 shadow-sm border border-gray-200 transition-all text-center"
                >
                  <TrendingUp className="w-8 h-8 mx-auto mb-2 text-indigo-400" />
                  <p className="font-semibold text-gray-700">{currentLang === 'ar' ? 'إحصائيات' : 'Statistiques'}</p>
                  <p className="text-sm text-gray-500 mt-1">
                    {currentLang === 'ar' ? 'تقارير ورسوم بيانية' : 'Rapports et graphiques'}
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

export default GreffierDashboard;