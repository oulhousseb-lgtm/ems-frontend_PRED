// ============================================================
// FICHIER : src/components/Greffier/AllRecours.jsx
// MODIFIÉ : إزالة أزرار الإجراءات - فقط زر المعاينة
// ============================================================
import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import armoiriesImg from '../../IMAGES/شعارالمملكة المغربية.png';
import {
  FileText, User, LogOut, LayoutDashboard, AlertCircle,
  Search, Eye, X, Calendar, TrendingUp, Edit,
  Upload, Send, CheckCircle, Hash, FolderOpen, ChevronDown, ChevronRight
} from 'lucide-react';
import LanguageSwitcher from '../Common/LanguageSwitcher';
import { greffierAPI, recoursAPI } from '../../services/api';

const AllRecours = () => {
  const { t, i18n } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const currentLang = i18n.language === 'ar' ? 'ar' : 'fr';
  const isRTL = currentLang === 'ar';

  // Dossiers + requêtes sans dossier
  const [dossiers, setDossiers] = useState([]);
  const [sansDossier, setSansDossier] = useState([]);
  const [expandedDossiers, setExpandedDossiers] = useState({});
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => { loadData(); }, []);

  // ============================================================
  // CHARGEMENT + GROUPEMENT PAR DOSSIER
  // ============================================================
  const loadData = async () => {
    try {
      let response;
      try { response = await greffierAPI.getAllRecours(); }
      catch { response = await recoursAPI.getAll(); }
      
      let allRequisitions = [];
      if (Array.isArray(response.data)) allRequisitions = response.data;
      else if (response.data?.content) allRequisitions = response.data.content;

      // Normaliser
      const normalized = allRequisitions.map(r => ({
        id: r.id,
        numeroRecours: r.numeroRecours || r.numero_recours || `#${r.id}`,
        typeFr: r.typeRecoursLibelleFr || r.type_recours_libelle_fr || '',
        typeAr: r.typeRecoursLibelleAr || r.type_recours_libelle_ar || '',
        typeCode: r.typeRecoursCode || r.code_recours || '',
        statut: r.statut || 'DEPOSE',
        dateDepot: r.dateDepot || r.date_depot,
        dateAudience: r.dateAudience || r.date_audience,
        deposantNomFr: r.deposantNomFr || r.deposant_nom_fr || '',
        deposantPrenomFr: r.deposantPrenomFr || r.deposant_prenom_fr || '',
        dossierId: r.dossierId || r.dossier_id,
        dossierNumero: r.dossierNumero || r.dossier_numero,
        dossierTitreFr: r.dossierTitreFr || r.dossier_titre_fr,
        dossierTitreAr: r.dossierTitreAr || r.dossier_titre_ar,
      }));

      // Regrouper par dossier
      const dossiersMap = {};
      const sansDossierList = [];
      
      normalized.forEach(r => {
        if (r.dossierId) {
          if (!dossiersMap[r.dossierId]) {
            dossiersMap[r.dossierId] = {
              id: r.dossierId,
              numero: r.dossierNumero || `DOS-${r.dossierId}`,
              titreFr: r.dossierTitreFr || `Dossier n°${r.dossierId}`,
              titreAr: r.dossierTitreAr || `ملف رقم ${r.dossierId}`,
              affaires: []
            };
          }
          dossiersMap[r.dossierId].affaires.push(r);
        } else {
          sansDossierList.push(r);
        }
      });

      const dossiersList = Object.values(dossiersMap);
      dossiersList.forEach(d => d.affaires.sort((a, b) => new Date(b.dateDepot || 0) - new Date(a.dateDepot || 0)));
      dossiersList.sort((a, b) => new Date(b.affaires[0]?.dateDepot || 0) - new Date(a.affaires[0]?.dateDepot || 0));

      setDossiers(dossiersList);
      setSansDossier(sansDossierList);

      const expanded = {};
      dossiersList.forEach(d => { expanded[d.id] = true; });
      setExpandedDossiers(expanded);
    } catch (error) {
      setDossiers([]);
    } finally {
      setLoading(false);
    }
  };

  const toggleDossier = (dossierId) => {
    setExpandedDossiers(prev => ({ ...prev, [dossierId]: !prev[dossierId] }));
  };

  const handleLogout = () => { logout(); navigate('/login'); };

  // Filtrer
  const filterAffaires = (affaires) => {
    let result = [...affaires];
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      result = result.filter(r =>
        (r.numeroRecours || '').toLowerCase().includes(term) ||
        (r.deposantNomFr || '').toLowerCase().includes(term) ||
        (r.typeFr || '').toLowerCase().includes(term)
      );
    }
    if (statusFilter) result = result.filter(r => r.statut === statusFilter);
    return result;
  };

  // ============================================================
  // TRADUCTIONS
  // ============================================================
  const getStatutLabel = (s) => {
    const labels = {
      DEPOSE: { fr: 'Envoyée', ar: 'مرسلة' },
      EN_EXAMEN: { fr: 'En examen', ar: 'قيد الدراسة' },
      EN_ATTENTE_PIECES: { fr: 'Pièces requises', ar: 'وثائق مطلوبة' },
      RECEVABLE: { fr: 'Acceptée', ar: 'مقبولة' },
      AUDIENCE_FIXEE: { fr: 'Audience', ar: 'الجلسة محددة' },
      JUGE: { fr: 'Ordonnance', ar: 'أمر صادر' },
      REJETE: { fr: 'Rejetée', ar: 'مرفوضة' },
    };
    return labels[s]?.[currentLang] || s;
  };

  const getStatutBadge = (s) => {
    const b = {
      DEPOSE: 'bg-blue-100 text-blue-700', EN_EXAMEN: 'bg-indigo-100 text-indigo-700',
      EN_ATTENTE_PIECES: 'bg-orange-100 text-orange-700', AUDIENCE_FIXEE: 'bg-purple-100 text-purple-700',
      JUGE: 'bg-green-100 text-green-700', REJETE: 'bg-red-100 text-red-700',
    };
    return b[s] || 'bg-gray-100 text-gray-700';
  };

  const statusList = [
    { value: '', labelFr: 'Tous', labelAr: 'الكل' },
    { value: 'DEPOSE', labelFr: 'Envoyée', labelAr: 'مرسلة' },
    { value: 'EN_EXAMEN', labelFr: 'En examen', labelAr: 'قيد الدراسة' },
    { value: 'EN_ATTENTE_PIECES', labelFr: 'Pièces requises', labelAr: 'وثائق مطلوبة' },
    { value: 'AUDIENCE_FIXEE', labelFr: 'Audience', labelAr: 'الجلسة محددة' },
    { value: 'JUGE', labelFr: 'Ordonnance', labelAr: 'أمر صادر' },
  ];

  const formatDate = (d) => {
    if (!d) return '';
    try { return new Date(d).toLocaleDateString('fr-FR'); } catch { return d; }
  };

  const totalRequetes = dossiers.reduce((s, d) => s + d.affaires.length, 0) + sansDossier.length;

  // ============================================================
  // RENDU
  // ============================================================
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
        <aside className="w-64 bg-white border-r border-gray-200 min-h-[calc(100vh-73px)] p-4">
          <nav className="space-y-1">
            <Link to="/greffier" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg">
              <LayoutDashboard className="w-5 h-5" /><span>{t('dashboard')}</span>
            </Link>
            <Link to="/greffier/recours" className="flex items-center gap-3 px-4 py-3 bg-primary/10 text-primary rounded-lg font-medium">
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

        <main className="flex-1 p-6">
          <div className="max-w-7xl mx-auto">
            <div className="mb-6">
              <h1 className="text-2xl font-bold text-gray-900">{currentLang === 'ar' ? 'جميع الطلبات' : 'Toutes les requêtes'}</h1>
              <p className="text-gray-500">{dossiers.length} {currentLang === 'ar' ? 'ملف' : 'dossier(s)'} • {totalRequetes} {currentLang === 'ar' ? 'طلب' : 'requête(s)'}</p>
            </div>

            {/* Recherche + Filtres */}
            <div className="bg-white rounded-xl shadow-sm border p-4 mb-6">
              <div className="flex items-center gap-4">
                <div className="relative flex-1">
                  <Search className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400`} />
                  <input type="text" value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
                    placeholder={currentLang === 'ar' ? 'بحث...' : 'Rechercher...'}
                    className={`w-full ${isRTL ? 'pr-10 pl-4' : 'pl-10 pr-4'} py-2.5 border rounded-lg`} />
                </div>
                <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="px-4 py-2.5 border rounded-lg text-sm">
                  {statusList.map(s => (
                    <option key={s.value} value={s.value}>{currentLang === 'ar' ? s.labelAr : s.labelFr}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* ✅ DOSSIERS AVEC LEURS REQUÊTES */}
            {loading ? (
              <div className="p-12 text-center"><div className="w-10 h-10 border-4 border-primary/30 border-t-primary rounded-full animate-spin mx-auto"></div></div>
            ) : dossiers.length === 0 && sansDossier.length === 0 ? (
              <div className="bg-white rounded-xl shadow-sm border p-12 text-center">
                <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">{currentLang === 'ar' ? 'لا توجد طلبات' : 'Aucune requête'}</p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Afficher les dossiers */}
                {dossiers.map(dossier => {
                  const filteredAffaires = filterAffaires(dossier.affaires);
                  const isExpanded = expandedDossiers[dossier.id] !== false;
                  
                  return (
                    <div key={dossier.id} className="bg-white rounded-xl shadow-sm border overflow-hidden">
                      <div className="px-5 py-4 bg-gray-50 border-b flex items-center justify-between cursor-pointer hover:bg-gray-100" onClick={() => toggleDossier(dossier.id)}>
                        <div className="flex items-center gap-3">
                          <button className="p-1 hover:bg-gray-200 rounded">
                            {isExpanded ? <ChevronDown className="w-5 h-5 text-gray-500" /> : <ChevronRight className="w-5 h-5 text-gray-500" />}
                          </button>
                          <FolderOpen className="w-5 h-5 text-primary" />
                          <div>
                            <h3 className="font-semibold text-sm">{currentLang === 'ar' ? dossier.titreAr : dossier.titreFr}</h3>
                            <p className="text-xs text-gray-500 font-mono">{dossier.numero} • {dossier.affaires.length} req.</p>
                          </div>
                        </div>
                      </div>
                      {isExpanded && (
                        <div className="divide-y">
                          {filteredAffaires.map(r => (
                            <div key={r.id} className="px-5 py-3 hover:bg-gray-50 flex items-center justify-between">
                              <div className="flex items-center gap-3 min-w-0 flex-1">
                                <Hash className="w-4 h-4 text-gray-400 flex-shrink-0" />
                                <div className="min-w-0">
                                  <p className="text-sm font-mono font-medium">{r.numeroRecours}</p>
                                  <p className="text-xs text-gray-500 truncate">{currentLang === 'ar' ? (r.typeAr || r.typeFr) : r.typeFr}</p>
                                </div>
                              </div>
                              <div className="flex items-center gap-2 flex-shrink-0">
                                <span className={`px-2 py-0.5 text-xs rounded-full ${getStatutBadge(r.statut)}`}>{getStatutLabel(r.statut)}</span>
                                {r.dateAudience && <span className="text-xs text-gray-400"><Calendar className="w-3 h-3 inline mr-1" />{formatDate(r.dateAudience)}</span>}
                                {/* ✅ فقط زر المعاينة */}
                                <Link to={`/greffier/recours/${r.id}`} className="p-1.5 text-primary hover:bg-primary/10 rounded-lg" title={currentLang === 'ar' ? 'التفاصيل' : 'Détails'}>
                                  <Eye className="w-4 h-4" />
                                </Link>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
                
                {/* Requêtes sans dossier */}
                {sansDossier.length > 0 && (
                  <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
                    <div className="px-5 py-3 bg-yellow-50 border-b">
                      <p className="text-sm font-medium text-yellow-800">{currentLang === 'ar' ? 'طلبات بدون ملف' : 'Requêtes sans dossier'} ({sansDossier.length})</p>
                    </div>
                    <div className="divide-y">
                      {filterAffaires(sansDossier).map(r => (
                        <div key={r.id} className="px-5 py-3 hover:bg-gray-50 flex items-center justify-between">
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            <Hash className="w-4 h-4 text-gray-400 flex-shrink-0" />
                            <div className="min-w-0">
                              <p className="text-sm font-mono font-medium">{r.numeroRecours}</p>
                              <p className="text-xs text-gray-500 truncate">{currentLang === 'ar' ? (r.typeAr || r.typeFr) : r.typeFr}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 flex-shrink-0">
                            <span className={`px-2 py-0.5 text-xs rounded-full ${getStatutBadge(r.statut)}`}>{getStatutLabel(r.statut)}</span>
                            {/* ✅ فقط زر المعاينة */}
                            <Link to={`/greffier/recours/${r.id}`} className="p-1.5 text-primary hover:bg-primary/10 rounded-lg" title={currentLang === 'ar' ? 'التفاصيل' : 'Détails'}>
                              <Eye className="w-4 h-4" />
                            </Link>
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

export default AllRecours;