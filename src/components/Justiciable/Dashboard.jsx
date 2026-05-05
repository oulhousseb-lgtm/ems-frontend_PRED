// ============================================================
// FICHIER : src/components/Justiciable/Dashboard.jsx
// DESCRIPTION : Dashboard Justiciable/Avocat avec stats réelles
// ============================================================
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import {
  Scale, FileText, Clock, CheckCircle, AlertCircle,
  Plus, Eye, User, LogOut, LayoutDashboard, TrendingUp
} from 'lucide-react';
import LanguageSwitcher from '../Common/LanguageSwitcher';
import { recoursAPI } from '../../services/api';

const Dashboard = () => {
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
    rejetes: 0
  });
  const [recours, setRecours] = useState([]);
  const [loading, setLoading] = useState(true);

  // Charger les données depuis l'API
  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [recoursRes, statsRes] = await Promise.all([
        recoursAPI.getAll(),
        recoursAPI.getStatistiques()
      ]);

      if (recoursRes.data) {
        const recoursList = Array.isArray(recoursRes.data) ? recoursRes.data : [];
        setRecours(recoursList.slice(0, 5)); // 5 derniers
      }

      if (statsRes.data) {
        setStats(statsRes.data);
      }
    } catch (error) {
      console.log('Données de démonstration');
      setStats({
        total: 0,
        enAttente: 0,
        enCours: 0,
        traites: 0,
        rejetes: 0
      });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Configuration des cartes statistiques
  const statCards = [
    { 
      labelFr: 'Total recours', labelAr: 'مجموع الطعون',
      value: stats.total, 
      icon: FileText, 
      color: 'blue',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-600'
    },
    { 
      labelFr: 'En attente', labelAr: 'قيد الانتظار',
      value: stats.enAttente, 
      icon: Clock, 
      color: 'yellow',
      bgColor: 'bg-yellow-50',
      textColor: 'text-yellow-600'
    },
    { 
      labelFr: 'En cours', labelAr: 'قيد الدراسة',
      value: stats.enCours, 
      icon: TrendingUp, 
      color: 'indigo',
      bgColor: 'bg-indigo-50',
      textColor: 'text-indigo-600'
    },
    { 
      labelFr: 'Traités', labelAr: 'تمت معالجتها',
      value: stats.traites, 
      icon: CheckCircle, 
      color: 'green',
      bgColor: 'bg-green-50',
      textColor: 'text-green-600'
    },
  ];

  // Traduction du statut
  const getStatutLabel = (statut) => {
    const labels = {
      BROUILLON: { fr: 'Brouillon', ar: 'مسودة' },
      DEPOSE: { fr: 'Déposé', ar: 'مودع' },
      EN_EXAMEN: { fr: 'En examen', ar: 'قيد الدراسة' },
      EN_ATTENTE_PIECES: { fr: 'En attente pièces', ar: 'في انتظار وثائق' },
      RECEVABLE: { fr: 'Recevable', ar: 'مقبول' },
      AUDIENCE_FIXEE: { fr: 'Audience fixée', ar: 'الجلسة محددة' },
      EN_DELIBERE: { fr: 'En délibéré', ar: 'قيد المداولة' },
      JUGE: { fr: 'Jugé', ar: 'تم البت' },
      REJETE: { fr: 'Rejeté', ar: 'مرفوض' },
    };
    const label = labels[statut] || { fr: statut, ar: statut };
    return currentLang === 'ar' ? label.ar : label.fr;
  };

  // Couleur du badge de statut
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

  // Rôle affiché
  const roleDisplay = () => {
    if (user?.role === 'AVOCAT') return currentLang === 'ar' ? 'محامٍ' : 'Avocat';
    return currentLang === 'ar' ? 'متقاضي' : 'Justiciable';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40 shadow-sm">
        <div className="px-6 py-4">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-primary to-primary-light rounded-xl flex items-center justify-center shadow-md">
                <Scale className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold text-primary">PRED</span>
            </div>
            <div className="flex items-center gap-4">
              <LanguageSwitcher />
              <div className="flex items-center gap-3 pl-4 border-l border-gray-200">
                <div className={isRTL ? 'text-right' : 'text-left'}>
                  <p className="text-sm font-medium text-gray-800">
                    {currentLang === 'ar' 
                      ? `${user?.prenomAr || ''} ${user?.nomAr || ''}`
                      : `${user?.prenomFr || 'Utilisateur'} ${user?.nomFr || ''}`
                    }
                  </p>
                  <p className="text-xs text-gray-500">{roleDisplay()}</p>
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
            <Link to="/dashboard" className="flex items-center gap-3 px-4 py-3 bg-primary/10 text-primary rounded-lg font-medium">
              <LayoutDashboard className="w-5 h-5" />
              <span>{t('dashboard')}</span>
            </Link>
            <Link to="/recours" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg">
              <FileText className="w-5 h-5" />
              <span>{t('my_recours')}</span>
            </Link>
            <Link to="/recours/new" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg">
              <Plus className="w-5 h-5" />
              <span>{t('new_recours')}</span>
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
                  ? `مرحباً، ${user?.prenomAr || ''} !`
                  : `Bonjour, ${user?.prenomFr || ''} !`
                }
              </h1>
              <p className="text-gray-600">{t('dashboard_subtitle')}</p>
            </div>

            {/* Cartes statistiques */}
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

            {/* Recours récents + Bouton nouveau recours */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Liste des recours récents */}
              <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                  <h2 className="font-semibold text-gray-900">{t('recent_recours')}</h2>
                  <Link to="/recours" className="text-primary text-sm font-medium hover:underline">
                    {t('view_all')} →
                  </Link>
                </div>

                {loading ? (
                  <div className="p-12 text-center">
                    <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin mx-auto"></div>
                  </div>
                ) : recours.length === 0 ? (
                  <div className="p-12 text-center">
                    <FileText className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500 mb-4">{t('no_recours')}</p>
                    <Link
                      to="/recours/new"
                      className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark"
                    >
                      <Plus className="w-4 h-4" />
                      {t('create_first_recours')}
                    </Link>
                  </div>
                ) : (
                  <div className="divide-y divide-gray-200">
                    {recours.map((r) => (
                      <div key={r.id} className="px-6 py-4 hover:bg-gray-50 flex items-center justify-between">
                        <div>
                          <p className="font-medium text-gray-900 text-sm">
                            {r.numeroRecours || `Recours #${r.id}`}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            {r.juridictionSourceFr || 'N/A'} • {r.dateDepot ? new Date(r.dateDepot).toLocaleDateString('fr-FR') : ''}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className={`px-2.5 py-1 text-xs font-medium rounded-full ${getStatutBadge(r.statut)}`}>
                            {getStatutLabel(r.statut)}
                          </span>
                          <Link
                            to={`/recours/${r.id}`}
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
                  <p className="font-semibold">{t('new_recours')}</p>
                  <p className="text-sm text-white/70 mt-1">
                    {currentLang === 'ar' ? 'إيداع طعن جديد' : 'Déposer un nouveau recours'}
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