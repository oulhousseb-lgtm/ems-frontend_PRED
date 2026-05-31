// ============================================================
// FICHIER : src/components/Greffier/GreffierDashboard.jsx
// DESCRIPTION : Tableau de bord simple du Greffier
// ============================================================
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import {
  FileText, Clock, CheckCircle, AlertCircle,
  LogOut, LayoutDashboard, TrendingUp,
  FolderOpen, Send, User
} from 'lucide-react';
import LanguageSwitcher from '../Common/LanguageSwitcher';
import { greffierAPI } from '../../services/api';
import armoiriesImg from '../../IMAGES/شعارالمملكة المغربية.png';

const GreffierDashboard = () => {
  const { t, i18n } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const currentLang = i18n.language === 'ar' ? 'ar' : 'fr';
  const isRTL = currentLang === 'ar';

  const [stats, setStats] = useState({ dossiers: 0, envoyees: 0, enCours: 0, ordonnances: 0 });
  const [dossiers, setDossiers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadDashboard(); }, []);

  const loadDashboard = async () => {
    try {
      const response = await greffierAPI.getAllRecours();
      let allRequisitions = [];
      if (Array.isArray(response.data)) allRequisitions = response.data;
      else if (response.data?.content) allRequisitions = response.data.content;

      // Regrouper par dossier
      const dossiersMap = {};
      allRequisitions.forEach(r => {
        const dossierId = r.dossierId || r.dossier_id;
        if (dossierId) {
          if (!dossiersMap[dossierId]) {
            dossiersMap[dossierId] = {
              id: dossierId,
              numero: r.dossierNumero || r.dossier_numero || `DOS-${dossierId}`,
              titreFr: r.dossierTitreFr || r.dossier_titre_fr || `Dossier n°${dossierId}`,
              titreAr: r.dossierTitreAr || r.dossier_titre_ar || `ملف رقم ${dossierId}`,
              nbAffaires: 0
            };
          }
          dossiersMap[dossierId].nbAffaires++;
        }
      });

      const dossiersList = Object.values(dossiersMap).slice(0, 5);
      setDossiers(dossiersList);

      // Calculer stats
      let envoyees = 0, enCours = 0, ordonnances = 0;
      allRequisitions.forEach(r => {
        if (r.statut === 'DEPOSE') envoyees++;
        if (r.statut === 'EN_EXAMEN' || r.statut === 'EN_ATTENTE_PIECES') enCours++;
        if (r.statut === 'JUGE' || r.statut === 'REJETE') ordonnances++;
      });

      setStats({
        dossiers: dossiersList.length,
        envoyees,
        enCours,
        ordonnances
      });
    } catch (error) {
      console.log('Mode démo');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => { logout(); navigate('/login'); };

  const statCards = [
    { labelFr: 'Dossiers', labelAr: 'ملفات', value: stats.dossiers, icon: FolderOpen, color: 'blue' },
    { labelFr: 'Envoyées', labelAr: 'مرسلة', value: stats.envoyees, icon: Send, color: 'indigo' },
    { labelFr: 'En cours', labelAr: 'قيد الدراسة', value: stats.enCours, icon: Clock, color: 'yellow' },
    { labelFr: 'Ordonnances', labelAr: 'أوامر', value: stats.ordonnances, icon: CheckCircle, color: 'green' },
  ];

  const colors = {
    blue: 'bg-blue-50 text-blue-600',
    indigo: 'bg-indigo-50 text-indigo-600',
    yellow: 'bg-yellow-50 text-yellow-600',
    green: 'bg-green-50 text-green-600',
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
                  {currentLang === 'ar' ? 'فضاء كاتب الضبط' : 'Espace Greffier'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <LanguageSwitcher />
              <div className="flex items-center gap-3 pl-4 border-l border-gray-200">
                <div className={isRTL ? 'text-right' : 'text-left'}>
                  <p className="text-sm font-medium text-gray-800">
                    {currentLang === 'ar' ? `${user?.prenomAr || user?.prenomFr} ${user?.nomAr || user?.nomFr}` : `${user?.prenomFr} ${user?.nomFr}`}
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
            <Link to="/greffier" className="flex items-center gap-3 px-4 py-3 bg-primary/10 text-primary rounded-lg font-medium">
              <LayoutDashboard className="w-5 h-5" /><span>{t('dashboard')}</span>
            </Link>
            <Link to="/greffier/recours" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg">
              <FileText className="w-5 h-5" /><span>{currentLang === 'ar' ? 'جميع الطلبات' : 'Toutes les requêtes'}</span>
            </Link>
            <Link to="/greffier/demandes" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg">
              <AlertCircle className="w-5 h-5" /><span>{currentLang === 'ar' ? 'طلبات الوثائق' : 'Demandes de pièces'}</span>
            </Link>
            <Link to="/greffier/statistiques" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg">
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
          <div className="max-w-5xl mx-auto">
            <div className="mb-8">
              <h1 className="text-2xl font-bold text-gray-900">
                {currentLang === 'ar' ? `مرحباً، ${user?.prenomAr || ''} !` : `Bonjour, ${user?.prenomFr || ''} !`}
              </h1>
              <p className="text-gray-500 mt-1">{currentLang === 'ar' ? 'لوحة تحكم كاتب الضبط' : 'Tableau de bord Greffier'}</p>
            </div>

            {/* Cartes statistiques */}
            {loading ? (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                {[1,2,3,4].map(i => (
                  <div key={i} className="bg-white rounded-xl p-5 shadow-sm border animate-pulse">
                    <div className="h-10 bg-gray-200 rounded-lg mb-3"></div>
                    <div className="h-6 bg-gray-200 rounded w-1/2"></div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                {statCards.map((stat, i) => {
                  const Icon = stat.icon;
                  return (
                    <div key={i} className="bg-white rounded-xl p-5 shadow-sm border border-gray-200">
                      <div className="flex items-center gap-3 mb-3">
                        <div className={`p-2 rounded-lg ${colors[stat.color]}`}>
                          <Icon className="w-5 h-5" />
                        </div>
                      </div>
                      <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                      <p className="text-xs text-gray-500">{currentLang === 'ar' ? stat.labelAr : stat.labelFr}</p>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Derniers dossiers */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
                <h2 className="font-semibold text-gray-800 text-sm flex items-center gap-2">
                  <FolderOpen className="w-4 h-4 text-primary" />
                  {currentLang === 'ar' ? 'آخر الملفات' : 'Derniers dossiers'}
                </h2>
                <Link to="/greffier/recours" className="text-xs text-primary hover:underline">
                  {currentLang === 'ar' ? 'عرض الكل' : 'Voir tout'} →
                </Link>
              </div>
              {loading ? (
                <div className="p-8 text-center">
                  <div className="w-6 h-6 border-2 border-primary/30 border-t-primary rounded-full animate-spin mx-auto"></div>
                </div>
              ) : dossiers.length === 0 ? (
                <div className="p-8 text-center text-gray-400 text-sm">
                  {currentLang === 'ar' ? 'لا توجد ملفات بعد' : 'Aucun dossier pour le moment'}
                </div>
              ) : (
                <div className="divide-y divide-gray-50">
                  {dossiers.map(d => (
                    <Link
                      key={d.id}
                      to="/greffier/recours"
                      className="px-5 py-3 flex items-center justify-between hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <FolderOpen className="w-4 h-4 text-primary" />
                        <div>
                          <p className="text-sm font-medium text-gray-800">
                            {currentLang === 'ar' ? d.titreAr : d.titreFr}
                          </p>
                          <p className="text-xs text-gray-400 font-mono">{d.numero}</p>
                        </div>
                      </div>
                      <span className="text-xs text-gray-400">
                        {d.nbAffaires} {currentLang === 'ar' ? 'طلب' : 'req.'}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default GreffierDashboard;