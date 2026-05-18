// ============================================================
// FICHIER : src/components/Justiciable/RecoursList.jsx
// DESCRIPTION : Liste des dossiers avec leurs affaires - Version améliorée
// ============================================================
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import {
  Scale, FileText, User, LogOut, LayoutDashboard, Plus,
  Search, Eye, Hash, FolderOpen, ChevronDown, ChevronRight,
  Calendar, AlertCircle, CheckCircle, Clock, XCircle,Bell
} from 'lucide-react';
import LanguageSwitcher from '../Common/LanguageSwitcher';
import { recoursAPI } from '../../services/api';

// Import de l'image des armoiries
import armoiriesImg from '../../IMAGES/شعارالمملكة المغربية.png';

const RecoursList = () => {
  const { t, i18n } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const currentLang = i18n.language === 'ar' ? 'ar' : 'fr';
  const isRTL = currentLang === 'ar';

  const [dossiers, setDossiers] = useState([]);
  const [recoursSansDossier, setRecoursSansDossier] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [expandedDossiers, setExpandedDossiers] = useState({});

  useEffect(() => { loadData(); }, []);
  useEffect(() => { filterData(); }, [dossiers, recoursSansDossier, searchTerm, statusFilter]);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }
      
      // Appel API pour récupérer tous les recours
      const response = await recoursAPI.getAll();
      
      let raw = response.data;
      let allRecours = [];
      
      if (Array.isArray(raw)) {
        allRecours = raw;
      } else if (raw?.data && Array.isArray(raw.data)) {
        allRecours = raw.data;
      } else if (raw?.content && Array.isArray(raw.content)) {
        allRecours = raw.content;
      }
      
      // Normaliser les recours
      const normalized = allRecours.map(r => ({
        id: r.id,
        numeroRecours: r.numeroRecours || `PRED-${r.id}`,
        typeRecoursLibelleFr: r.typeRecoursLibelleFr || r.type_recours_libelle_fr || r.typeRecoursCode || '',
        typeRecoursLibelleAr: r.typeRecoursLibelleAr || r.type_recours_libelle_ar || '',
        typeRecoursCode: r.typeRecoursCode || r.type_recours_code || '',
        typeRecoursCategorie: r.typeRecoursCategorie || r.type_recours_categorie || '',
        statut: r.statut || 'DEPOSE',
        dateDepot: r.dateDepot || r.date_depot || null,
        dateDecisionAttaque: r.dateDecisionAttaque || r.date_decision_attaque || null,
        juridictionSourceFr: r.juridictionSourceFr || r.juridiction_source_fr || '',
        juridictionSourceAr: r.juridictionSourceAr || r.juridiction_source_ar || '',
        numeroDecisionAttaque: r.numeroDecisionAttaque || r.numero_decision_attaque || '',
        dossierId: r.dossierId || r.dossier_id || null,
        dossierNumero: r.dossierNumero || r.dossier_numero || null,
        dossierTitreFr: r.dossierTitreFr || r.dossier_titre_fr || null,
        dossierTitreAr: r.dossierTitreAr || r.dossier_titre_ar || null,
        nombreAppelants: r.nombreAppelants || r.nb_appelants || 0,
        nombreAccuses: r.nombreAccuses || r.nb_accuses || 0,
        nombreVictimes: r.nombreVictimes || r.nb_victimes || 0,
      }));
      
      // Regrouper par dossier
      const dossiersMap = {};
      const sansDossier = [];
      
      normalized.forEach(recours => {
        if (recours.dossierId) {
          if (!dossiersMap[recours.dossierId]) {
            dossiersMap[recours.dossierId] = {
              id: recours.dossierId,
              numero: recours.dossierNumero || `DOS-${recours.dossierId}`,
              titreFr: recours.dossierTitreFr || `Dossier n°${recours.dossierId}`,
              titreAr: recours.dossierTitreAr || `ملف رقم ${recours.dossierId}`,
              affaires: []
            };
          }
          dossiersMap[recours.dossierId].affaires.push(recours);
        } else {
          sansDossier.push(recours);
        }
      });
      
      const dossiersList = Object.values(dossiersMap);
      
      // Trier les affaires dans chaque dossier
      dossiersList.forEach(d => {
        d.affaires.sort((a, b) => new Date(b.dateDepot || 0) - new Date(a.dateDepot || 0));
      });
      
      // Trier les dossiers par date (plus récent d'abord)
      dossiersList.sort((a, b) => {
        const dateA = a.affaires[0]?.dateDepot || 0;
        const dateB = b.affaires[0]?.dateDepot || 0;
        return new Date(dateB) - new Date(dateA);
      });
      
      setDossiers(dossiersList);
      setRecoursSansDossier(sansDossier);
      
      // Initialiser l'expansion
      const expanded = {};
      dossiersList.forEach(d => { expanded[d.id] = true; });
      setExpandedDossiers(expanded);
      
    } catch (error) {
      console.error('Erreur chargement:', error);
      if (error.response?.status === 401) {
        navigate('/login');
        return;
      }
      setError(error.response?.data?.error || error.message);
    } finally {
      setLoading(false);
    }
  };

  const filterData = () => {
    // Le filtrage se fait côté serveur idéalement, ici on filtre côté client
  };

  const toggleDossier = (dossierId) => {
    setExpandedDossiers(prev => ({
      ...prev,
      [dossierId]: !prev[dossierId]
    }));
  };

  const handleLogout = () => { logout(); navigate('/login'); };

  const getStatutLabel = (s) => {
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
    return labels[s]?.[currentLang] || s;
  };

  const getStatutBadge = (s) => {
    const badges = {
      BROUILLON: 'bg-gray-100 text-gray-700 border-gray-200',
      DEPOSE: 'bg-blue-50 text-blue-700 border-blue-200',
      EN_EXAMEN: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      EN_ATTENTE_PIECES: 'bg-orange-50 text-orange-700 border-orange-200',
      RECEVABLE: 'bg-teal-50 text-teal-700 border-teal-200',
      AUDIENCE_FIXEE: 'bg-purple-50 text-purple-700 border-purple-200',
      EN_DELIBERE: 'bg-pink-50 text-pink-700 border-pink-200',
      JUGE: 'bg-green-50 text-green-700 border-green-200',
      REJETE: 'bg-red-50 text-red-700 border-red-200',
    };
    return badges[s] || 'bg-gray-100 text-gray-700 border-gray-200';
  };

  const getStatutIcon = (s) => {
    const icons = {
      BROUILLON: <Clock className="w-3.5 h-3.5" />,
      DEPOSE: <CheckCircle className="w-3.5 h-3.5" />,
      EN_EXAMEN: <Clock className="w-3.5 h-3.5" />,
      EN_ATTENTE_PIECES: <AlertCircle className="w-3.5 h-3.5" />,
      RECEVABLE: <CheckCircle className="w-3.5 h-3.5" />,
      AUDIENCE_FIXEE: <Calendar className="w-3.5 h-3.5" />,
      EN_DELIBERE: <Clock className="w-3.5 h-3.5" />,
      JUGE: <CheckCircle className="w-3.5 h-3.5" />,
      REJETE: <XCircle className="w-3.5 h-3.5" />,
    };
    return icons[s] || <Clock className="w-3.5 h-3.5" />;
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      return d.toLocaleDateString(currentLang === 'ar' ? 'ar-MA' : 'fr-FR', {
        year: 'numeric', month: 'short', day: 'numeric'
      });
    } catch {
      return dateStr;
    }
  };

  // Filtrer les recours
  const getFilteredAffaires = (affaires) => {
    let result = [...affaires];
    
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      result = result.filter(r => 
        (r.numeroRecours || '').toLowerCase().includes(term) ||
        (r.typeRecoursLibelleFr || '').toLowerCase().includes(term) ||
        (r.typeRecoursLibelleAr || '').toLowerCase().includes(term) ||
        (r.typeRecoursCode || '').toLowerCase().includes(term)
      );
    }
    
    if (statusFilter) {
      result = result.filter(r => r.statut === statusFilter);
    }
    
    return result;
  };

  // Vérifier si un dossier a des affaires visibles après filtrage
  const dossierHasVisibleAffaires = (dossier) => {
    const filtered = getFilteredAffaires(dossier.affaires);
    return filtered.length > 0;
  };

  const totalAffaires = dossiers.reduce((sum, d) => sum + d.affaires.length, 0) + recoursSansDossier.length;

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
                  {currentLang === 'ar' ? 'منصة الطلبات الإلكترونية للنيابة العامة' : 'Plateforme des Requisitions'}
                </h1>
                <p className="text-sm text-gray-500 leading-tight">
                  {currentLang === 'ar' ? 'إلكترونيات النيابة العامة' : 'Electroniques du Parquet'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <LanguageSwitcher />
              <div className="flex items-center gap-3 pl-4 border-l border-gray-200">
                <div className={isRTL ? 'text-right' : 'text-left'}>
                  <p className="text-sm font-medium text-gray-800">
                    {user?.prenomFr} {user?.nomFr}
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
        </div>
      </header>

      {/* Layout */}
      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 bg-white border-r border-gray-200 min-h-[calc(100vh-73px)] p-4">
          <nav className="space-y-1">
            <Link to="/dashboard" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg">
              <LayoutDashboard className="w-5 h-5" /><span>{t('dashboard')}</span>
            </Link>
            <Link to="/recours" className="flex items-center gap-3 px-4 py-3 bg-primary/10 text-primary rounded-lg font-medium">
              <FileText className="w-5 h-5" /><span>{t('my_recours')}</span>
            </Link>
            <Link to="/recours/new" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg">
              <Plus className="w-5 h-5" /><span>{t('new_recours')}</span>
            </Link>
            <Link to="/notifications" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg">
              <Bell className="w-5 h-5" />
              <span>{currentLang === 'ar' ? 'الإشعارات' : 'Notifications'}</span>
            </Link>
            <Link to="/profile" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg">
              <User className="w-5 h-5" /><span>{t('profile')}</span>
            </Link>
          </nav>
        </aside>

        {/* Main */}
        <main className="flex-1 p-6">
          <div className="max-w-7xl mx-auto">
            {/* En-tête */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 mb-2">
                  {currentLang === 'ar' ? 'طعوني وملفاتي' : 'Mes recours et dossiers'}
                </h1>
                <p className="text-gray-600">
                  {dossiers.length} {currentLang === 'ar' ? 'ملف' : 'dossier(s)'} • {totalAffaires} {currentLang === 'ar' ? 'قضية' : 'affaire(s)'}
                </p>
              </div>
              <Link to="/recours/new" className="flex items-center gap-2 px-4 py-2.5 bg-primary text-white rounded-lg hover:bg-primary-dark shadow-sm">
                <Plus className="w-4 h-4" />{t('new_recours')}
              </Link>
            </div>

            {/* Erreur */}
            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3">
                <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-red-800">
                    {currentLang === 'ar' ? 'خطأ في تحميل البيانات' : 'Erreur de chargement'}
                  </p>
                  <p className="text-xs text-red-600 mt-1">{error}</p>
                </div>
                <button onClick={loadData} className="ml-auto text-xs text-red-700 underline hover:text-red-900">
                  {currentLang === 'ar' ? 'إعادة المحاولة' : 'Réessayer'}
                </button>
              </div>
            )}

            {/* Filtres */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-6">
              <div className="flex items-center gap-4">
                <div className="relative flex-1">
                  <Search className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400`} />
                  <input 
                    type="text" 
                    value={searchTerm} 
                    onChange={e => setSearchTerm(e.target.value)}
                    placeholder={currentLang === 'ar' ? 'بحث عن رقم الطعن أو النوع...' : 'Rechercher par numéro ou type...'}
                    className={`w-full ${isRTL ? 'pr-10 pl-4' : 'pl-10 pr-4'} py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary`} 
                  />
                </div>
                <select 
                  value={statusFilter} 
                  onChange={e => setStatusFilter(e.target.value)}
                  className="px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary/20"
                >
                  <option value="">{currentLang === 'ar' ? 'جميع الحالات' : 'Tous les statuts'}</option>
                  <option value="DEPOSE">{getStatutLabel('DEPOSE')}</option>
                  <option value="EN_EXAMEN">{getStatutLabel('EN_EXAMEN')}</option>
                  <option value="EN_ATTENTE_PIECES">{getStatutLabel('EN_ATTENTE_PIECES')}</option>
                  <option value="AUDIENCE_FIXEE">{getStatutLabel('AUDIENCE_FIXEE')}</option>
                  <option value="JUGE">{getStatutLabel('JUGE')}</option>
                  <option value="REJETE">{getStatutLabel('REJETE')}</option>
                </select>
              </div>
            </div>

            {/* Contenu */}
            {loading ? (
              <div className="bg-white rounded-xl shadow-sm border p-12 text-center">
                <div className="w-10 h-10 border-4 border-primary/30 border-t-primary rounded-full animate-spin mx-auto"></div>
                <p className="text-gray-500 mt-4">{currentLang === 'ar' ? 'جار التحميل...' : 'Chargement...'}</p>
              </div>
            ) : dossiers.length === 0 && recoursSansDossier.length === 0 && !error ? (
              <div className="bg-white rounded-xl shadow-sm border p-12 text-center">
                <FolderOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 text-lg mb-2">
                  {currentLang === 'ar' ? 'لا توجد ملفات أو طعون' : 'Aucun dossier ou recours'}
                </p>
                <p className="text-gray-400 text-sm mb-4">
                  {currentLang === 'ar' ? 'لم تقم بإيداع أي ملف بعد' : 'Vous n\'avez pas encore déposé de dossier'}
                </p>
                <Link to="/recours/new" className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-white rounded-lg hover:bg-primary-dark shadow-sm">
                  <Plus className="w-4 h-4" />
                  {currentLang === 'ar' ? 'إيداع ملف جديد' : 'Déposer un dossier'}
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Affichage des dossiers avec leurs affaires */}
                {dossiers.map(dossier => {
                  const filteredAffaires = getFilteredAffaires(dossier.affaires);
                  const isExpanded = expandedDossiers[dossier.id];
                  
                  if (filteredAffaires.length === 0 && statusFilter) return null;
                  
                  return (
                    <div key={dossier.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                      {/* En-tête du dossier */}
                      <div 
                        className="px-6 py-4 bg-gray-50 border-b border-gray-100 flex items-center justify-between cursor-pointer hover:bg-gray-100 transition-colors"
                        onClick={() => toggleDossier(dossier.id)}
                      >
                        <div className="flex items-center gap-4">
                          <button className="p-1 hover:bg-gray-200 rounded transition-colors">
                            {isExpanded ? 
                              <ChevronDown className="w-5 h-5 text-gray-500" /> : 
                              <ChevronRight className="w-5 h-5 text-gray-500" />
                            }
                          </button>
                          <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                            <FolderOpen className="w-5 h-5 text-primary" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-gray-900">
                              {currentLang === 'ar' ? dossier.titreAr : dossier.titreFr}
                            </h3>
                            <p className="text-xs text-gray-500">
                              <span className="font-mono">{dossier.numero}</span>
                              <span className="mx-2">•</span>
                              {dossier.affaires.length} {currentLang === 'ar' ? 'قضية' : 'affaire(s)'}
                            </p>
                          </div>
                        </div>
                        <span className="text-xs text-gray-400">
                          {formatDate(dossier.affaires[0]?.dateDepot)}
                        </span>
                      </div>
                      
                      {/* Affaires du dossier */}
                      {isExpanded && (
                        <div className="divide-y divide-gray-50">
                          {filteredAffaires.length === 0 ? (
                            <div className="px-6 py-8 text-center text-gray-400">
                              <Search className="w-8 h-8 mx-auto mb-2 opacity-50" />
                              <p className="text-sm">
                                {currentLang === 'ar' ? 'لا توجد نتائج تطابق البحث' : 'Aucun résultat ne correspond à la recherche'}
                              </p>
                            </div>
                          ) : (
                            filteredAffaires.map(affaire => (
                              <div 
                                key={affaire.id}
                                className="px-6 py-3 hover:bg-gray-50 transition-colors cursor-pointer flex items-center justify-between"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  navigate(`/recours/${affaire.id}`);
                                }}
                              >
                                <div className="flex items-center gap-4 min-w-0 flex-1">
                                  <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                                    <Hash className="w-4 h-4 text-gray-500" />
                                  </div>
                                  <div className="min-w-0">
                                    <p className="text-sm font-medium text-gray-800 font-mono">
                                      {affaire.numeroRecours}
                                    </p>
                                    <p className="text-xs text-gray-500 truncate">
                                      {currentLang === 'ar' ? affaire.typeRecoursLibelleAr : affaire.typeRecoursLibelleFr}
                                      {affaire.typeRecoursCode && ` (${affaire.typeRecoursCode})`}
                                    </p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-4 flex-shrink-0 ml-4">
                                  <span className={`px-2.5 py-0.5 text-xs font-medium rounded-full border flex items-center gap-1 ${getStatutBadge(affaire.statut)}`}>
                                    {getStatutIcon(affaire.statut)}
                                    {getStatutLabel(affaire.statut)}
                                  </span>
                                  <Eye className="w-4 h-4 text-gray-400 hover:text-primary transition-colors" />
                                </div>
                              </div>
                            ))
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
                
                {/* Affaires sans dossier */}
                {recoursSansDossier.length > 0 && (
                  <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    <div className="px-6 py-4 bg-yellow-50 border-b border-yellow-100">
                      <div className="flex items-center gap-3">
                        <AlertCircle className="w-5 h-5 text-yellow-600" />
                        <h3 className="font-semibold text-yellow-800 text-sm">
                          {currentLang === 'ar' ? 'قضايا بدون ملف' : 'Affaires sans dossier'}
                          <span className="font-normal text-yellow-600 ml-2">({recoursSansDossier.length})</span>
                        </h3>
                      </div>
                    </div>
                    <div className="divide-y divide-gray-50">
                      {recoursSansDossier.map(affaire => (
                        <div 
                          key={affaire.id}
                          className="px-6 py-3 hover:bg-gray-50 transition-colors cursor-pointer flex items-center justify-between"
                          onClick={() => navigate(`/recours/${affaire.id}`)}
                        >
                          <div className="flex items-center gap-4 min-w-0 flex-1">
                            <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                              <FileText className="w-4 h-4 text-gray-500" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-gray-800 font-mono">
                                {affaire.numeroRecours}
                              </p>
                              <p className="text-xs text-gray-500 truncate">
                                {currentLang === 'ar' ? affaire.typeRecoursLibelleAr : affaire.typeRecoursLibelleFr}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-4 flex-shrink-0">
                            <span className={`px-2.5 py-0.5 text-xs font-medium rounded-full border flex items-center gap-1 ${getStatutBadge(affaire.statut)}`}>
                              {getStatutIcon(affaire.statut)}
                              {getStatutLabel(affaire.statut)}
                            </span>
                            <Eye className="w-4 h-4 text-gray-400" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default RecoursList;