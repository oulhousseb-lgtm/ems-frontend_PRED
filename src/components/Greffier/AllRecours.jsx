// ============================================================
// FICHIER : src/components/Greffier/AllRecours.jsx
// DESCRIPTION : Liste complète des recours avec changement de statut
// ============================================================
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import {
  Scale, FileText, User, LogOut, LayoutDashboard, AlertCircle,
  Search, Eye, Filter, X, ChevronDown, Calendar, TrendingUp, Edit, Save
} from 'lucide-react';
import LanguageSwitcher from '../Common/LanguageSwitcher';
import { greffierAPI, recoursAPI } from '../../services/api';

const AllRecours = () => {
  const { t, i18n } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const currentLang = i18n.language === 'ar' ? 'ar' : 'fr';
  const isRTL = currentLang === 'ar';

  const [recours, setRecours] = useState([]);
  const [filteredRecours, setFilteredRecours] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sortOrder, setSortOrder] = useState('desc');
  const [showFilters, setShowFilters] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [selectedRecours, setSelectedRecours] = useState(null);
  const [newStatus, setNewStatus] = useState('');
  const [statusComment, setStatusComment] = useState('');
  const [updating, setUpdating] = useState(false);

  useEffect(() => { loadRecours(); }, []);
  useEffect(() => { filterRecours(); }, [recours, searchTerm, statusFilter, sortOrder]);

  const loadRecours = async () => {
    try {
      // Essayer d'abord l'API greffier, puis recoursAPI.getAll comme fallback
      let response;
      try {
        response = await greffierAPI.getAllRecours();
      } catch {
        response = await recoursAPI.getAll();
      }
      
      console.log('Données reçues:', response.data);
      
      let data = [];
      if (Array.isArray(response.data)) {
        data = response.data;
      } else if (response.data?.content) {
        data = response.data.content;
      } else if (response.data && typeof response.data === 'object') {
        // Parfois l'API retourne un objet avec les recours comme valeurs
        data = Object.values(response.data).filter(item => item && item.id);
      }
      
      setRecours(data);
    } catch (error) {
      console.error('Erreur chargement recours:', error);
      setRecours([]);
    } finally {
      setLoading(false);
    }
  };

  const filterRecours = () => {
    let result = [...recours];
    
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      result = result.filter(r =>
        (r.numeroRecours || r.numero_recours || '').toLowerCase().includes(term) ||
        (r.deposantNomFr || r.deposant_nom_fr || '').toLowerCase().includes(term) ||
        (r.deposantPrenomFr || r.deposant_prenom_fr || '').toLowerCase().includes(term) ||
        (r.juridictionSourceFr || r.juridiction_source_fr || '').toLowerCase().includes(term)
      );
    }
    
    if (statusFilter) {
      result = result.filter(r => (r.statut || r.statut) === statusFilter);
    }
    
    result.sort((a, b) => {
      const dateA = new Date(a.dateDepot || a.date_depot || 0);
      const dateB = new Date(b.dateDepot || b.date_depot || 0);
      return sortOrder === 'desc' ? dateB - dateA : dateA - dateB;
    });
    
    setFilteredRecours(result);
  };

  // Helper pour obtenir les valeurs peu importe le format (camelCase ou snake_case)
  const getField = (obj, camelKey, snakeKey) => obj?.[camelKey] || obj?.[snakeKey] || '—';

  const handleLogout = () => { logout(); navigate('/login'); };

  const openStatusModal = (recours) => {
    setSelectedRecours(recours);
    setNewStatus(recours.statut);
    setStatusComment('');
    setShowStatusModal(true);
  };

  const handleChangeStatus = async () => {
    if (!newStatus || !selectedRecours) return;
    setUpdating(true);
    try {
      await greffierAPI.changerStatut(selectedRecours.id, {
        nouveauStatut: newStatus,
        commentaireFr: statusComment,
        commentaireAr: statusComment
      });
      setShowStatusModal(false);
      loadRecours();
    } catch (error) {
      console.error('Erreur changement statut:', error);
    } finally {
      setUpdating(false);
    }
  };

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

  const statusList = [
    { value: '', labelFr: 'Tous', labelAr: 'الكل' },
    { value: 'DEPOSE', labelFr: 'Déposé', labelAr: 'مودع' },
    { value: 'EN_EXAMEN', labelFr: 'En examen', labelAr: 'قيد الدراسة' },
    { value: 'EN_ATTENTE_PIECES', labelFr: 'Pièces attendues', labelAr: 'في انتظار وثائق' },
    { value: 'RECEVABLE', labelFr: 'Recevable', labelAr: 'مقبول' },
    { value: 'AUDIENCE_FIXEE', labelFr: 'Audience fixée', labelAr: 'الجلسة محددة' },
    { value: 'JUGE', labelFr: 'Jugé', labelAr: 'تم البت' },
    { value: 'REJETE', labelFr: 'Rejeté', labelAr: 'مرفوض' },
  ];

  const changeableStatuses = [
    { value: 'DEPOSE', labelFr: 'Déposé', labelAr: 'مودع' },
    { value: 'EN_EXAMEN', labelFr: 'En examen', labelAr: 'قيد الدراسة' },
    { value: 'EN_ATTENTE_PIECES', labelFr: 'Pièces attendues', labelAr: 'في انتظار وثائق' },
    { value: 'RECEVABLE', labelFr: 'Recevable', labelAr: 'مقبول' },
    { value: 'AUDIENCE_FIXEE', labelFr: 'Audience fixée', labelAr: 'الجلسة محددة' },
    { value: 'EN_DELIBERE', labelFr: 'En délibéré', labelAr: 'قيد المداولة' },
    { value: 'JUGE', labelFr: 'Jugé', labelAr: 'تم البت' },
    { value: 'REJETE', labelFr: 'Rejeté', labelAr: 'مرفوض' },
  ];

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
            <Link to="/greffier/recours" className="flex items-center gap-3 px-4 py-3 bg-indigo-50 text-indigo-700 rounded-lg font-medium">
              <FileText className="w-5 h-5" /><span>{currentLang === 'ar' ? 'جميع الطعون' : 'Tous les recours'}</span>
            </Link>
            <Link to="/greffier/demandes" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg">
              <AlertCircle className="w-5 h-5" /><span>{currentLang === 'ar' ? 'طلبات الوثائق' : 'Demandes de pièces'}</span>
            </Link>
            <Link to="/greffier/statistiques" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg">
              <TrendingUp className="w-5 h-5" /><span>{currentLang === 'ar' ? 'إحصائيات' : 'Statistiques'}</span>
            </Link>
          </nav>
        </aside>

        {/* Contenu principal */}
        <main className="flex-1 p-6">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 mb-2">
                  {currentLang === 'ar' ? 'جميع الطعون' : 'Tous les recours'}
                </h1>
                <p className="text-gray-600">
                  {filteredRecours.length} {currentLang === 'ar' ? 'طعن' : 'recours'}
                </p>
              </div>
            </div>

            {/* Barre de recherche */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-6">
              <div className="flex items-center gap-4">
                <div className="relative flex-1">
                  <Search className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400`} />
                  <input
                    type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder={currentLang === 'ar' ? 'بحث...' : 'Rechercher...'}
                    className={`w-full ${isRTL ? 'pr-10 pl-4' : 'pl-10 pr-4'} py-2.5 border border-gray-300 rounded-lg`} />
                </div>
                <button onClick={() => setShowFilters(!showFilters)}
                  className={`px-4 py-2.5 border rounded-lg ${showFilters ? 'bg-indigo-50 border-indigo-500' : 'border-gray-300'}`}>
                  <Filter className="w-4 h-4" />
                </button>
              </div>
              {showFilters && (
                <div className="mt-4 pt-4 border-t flex flex-wrap gap-2">
                  {statusList.map(s => (
                    <button key={s.value} onClick={() => setStatusFilter(s.value)}
                      className={`px-3 py-1.5 rounded-full text-sm ${statusFilter === s.value ? 'bg-indigo-600 text-white' : 'bg-gray-100'}`}>
                      {currentLang === 'ar' ? s.labelAr : s.labelFr}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Liste */}
            {loading ? (
              <div className="bg-white rounded-xl shadow-sm border p-12 text-center">
                <div className="w-10 h-10 border-4 border-indigo-300 border-t-indigo-600 rounded-full animate-spin mx-auto"></div>
              </div>
            ) : filteredRecours.length === 0 ? (
              <div className="bg-white rounded-xl shadow-sm border p-12 text-center">
                <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">{currentLang === 'ar' ? 'لا توجد طعون' : 'Aucun recours'}</p>
              </div>
            ) : (
              <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
                <div className="divide-y">
                  {filteredRecours.map(r => (
                    <div key={r.id} className="px-6 py-4 hover:bg-gray-50 flex items-center justify-between">
                      <div>
                        <p className="font-medium">{getField(r, 'numeroRecours', 'numero_recours')}</p>
                        <p className="text-xs text-gray-500">
                          {getField(r, 'deposantNomFr', 'deposant_nom_fr')} {getField(r, 'deposantPrenomFr', 'deposant_prenom_fr')}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`px-2.5 py-1 text-xs rounded-full ${getStatutBadge(r.statut)}`}>
                          {getStatutLabel(r.statut)}
                        </span>
                        <Link to={`/greffier/recours/${r.id}`} className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg">
                          <Eye className="w-4 h-4" />
                        </Link>
                        <button onClick={() => openStatusModal(r)} className="p-1.5 text-amber-600 hover:bg-amber-50 rounded-lg">
                          <Edit className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Modal changement statut */}
      {showStatusModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full mx-4">
            <div className="p-6 border-b flex justify-between">
              <h3 className="text-lg font-semibold">{currentLang === 'ar' ? 'تغيير الحالة' : 'Changer le statut'}</h3>
              <button onClick={() => setShowStatusModal(false)}><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-4">
              <select value={newStatus} onChange={(e) => setNewStatus(e.target.value)} className="w-full px-4 py-2.5 border rounded-lg">
                {changeableStatuses.map(s => (
                  <option key={s.value} value={s.value}>{currentLang === 'ar' ? s.labelAr : s.labelFr}</option>
                ))}
              </select>
              <textarea value={statusComment} onChange={(e) => setStatusComment(e.target.value)} rows="3"
                className="w-full px-4 py-2.5 border rounded-lg" placeholder="Commentaire..." />
            </div>
            <div className="p-6 border-t flex justify-end gap-3">
              <button onClick={() => setShowStatusModal(false)} className="px-4 py-2 border rounded-lg">Annuler</button>
              <button onClick={handleChangeStatus} disabled={updating}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg disabled:opacity-50">
                {updating ? '...' : 'Mettre à jour'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AllRecours;