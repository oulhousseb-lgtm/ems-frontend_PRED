// ============================================================
// FICHIER : src/components/Justiciable/RecoursList.jsx
// DESCRIPTION : Liste des recours - Version debug avec logs détaillés
// ============================================================
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import {
  Scale, FileText, User, LogOut, LayoutDashboard, Plus,
  Search, Eye, Hash
} from 'lucide-react';
import LanguageSwitcher from '../Common/LanguageSwitcher';
import { recoursAPI } from '../../services/api';

const RecoursList = () => {
  const { t, i18n } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const currentLang = i18n.language === 'ar' ? 'ar' : 'fr';
  const isRTL = currentLang === 'ar';

  const [recours, setRecours] = useState([]);
  const [filteredRecours, setFilteredRecours] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => { loadRecours(); }, []);
  useEffect(() => { filterRecours(); }, [recours, searchTerm, statusFilter]);

  const loadRecours = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const token = localStorage.getItem('token');
      
      // Vérification du token AVANT d'appeler l'API
      if (!token) {
        console.log('Pas de token, redirection...');
        navigate('/login');
        return;
      }
      
      console.log('Token OK, appel API...');
      
      const response = await recoursAPI.getAll();
      
      console.log('Reponse recue:', response.status);
      
      let raw = response.data;
      let list = [];
      
      // Normalisation simple
      if (Array.isArray(raw)) {
        list = raw;
      } else if (raw?.data && Array.isArray(raw.data)) {
        list = raw.data;
      } else if (raw?.content && Array.isArray(raw.content)) {
        list = raw.content;
      }
      
      console.log('Nombre de recours:', list.length);
      
      const normalized = list.map(r => ({
        id: r.id,
        numeroRecours: r.numeroRecours || `#${r.id}`,
        typeRecoursLibelleFr: r.typeRecoursLibelleFr || r.type_recours_libelle_fr || r.typeRecoursCode || r.type_recours_code || '',
        statut: r.statut || 'DEPOSE',
        dateDepot: r.dateDepot || r.date_depot || null,
        juridictionSourceFr: r.juridictionSourceFr || r.juridiction_source_fr || '',
        numeroDecisionAttaque: r.numeroDecisionAttaque || r.numero_decision_attaque || '',
      }));
      
      setRecours(normalized);
      
    } catch (error) {
      console.error('Erreur:', error.response?.status, error.response?.data || error.message);
      
      // Si 401, rediriger vers login
      if (error.response?.status === 401) {
        navigate('/login');
        return;
      }
      
      setError(error.response?.data?.error || error.response?.data?.message || error.message);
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
        (r.numeroRecours || '').toLowerCase().includes(term) ||
        (r.typeRecoursLibelleFr || '').toLowerCase().includes(term) ||
        (r.juridictionSourceFr || '').toLowerCase().includes(term) ||
        (r.numeroDecisionAttaque || '').toLowerCase().includes(term) ||
        (r.typeRecoursCode || '').toLowerCase().includes(term)
      );
    }
    
    if (statusFilter) {
      result = result.filter(r => r.statut === statusFilter);
    }
    
    result.sort((a, b) => new Date(b.dateDepot || 0) - new Date(a.dateDepot || 0));
    setFilteredRecours(result);
  };

  const handleLogout = () => { logout(); navigate('/login'); };

  const getStatutLabel = (s) => {
    const labels = {
      BROUILLON: { fr: 'Brouillon', ar: 'مسودة' },
      DEPOSE: { fr: 'Depose', ar: 'مودع' },
      EN_EXAMEN: { fr: 'En examen', ar: 'قيد الدراسة' },
      EN_ATTENTE_PIECES: { fr: 'Pieces attendues', ar: 'في انتظار وثائق' },
      RECEVABLE: { fr: 'Recevable', ar: 'مقبول' },
      AUDIENCE_FIXEE: { fr: 'Audience fixee', ar: 'الجلسة محددة' },
      EN_DELIBERE: { fr: 'En delibere', ar: 'قيد المداولة' },
      JUGE: { fr: 'Juge', ar: 'تم البت' },
      REJETE: { fr: 'Rejete', ar: 'مرفوض' },
    };
    return labels[s]?.[currentLang] || s;
  };

  const getStatutBadge = (s) => {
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
    return badges[s] || 'bg-gray-100 text-gray-700';
  };

  const roleDisplay = () => {
    if (user?.role === 'AVOCAT') return currentLang === 'ar' ? 'محام' : 'Avocat';
    if (user?.role === 'GREFFIER') return currentLang === 'ar' ? 'كاتب الضبط' : 'Greffier';
    if (user?.role === 'ADMIN') return currentLang === 'ar' ? 'مدير' : 'Admin';
    return currentLang === 'ar' ? 'متقاضي' : 'Justiciable';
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
                      : `${user?.prenomFr || 'Utilisateur'} ${user?.nomFr || ''}`}
                  </p>
                  <p className="text-xs text-gray-500">{roleDisplay()}</p>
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
                <h1 className="text-2xl font-bold text-gray-900 mb-2">{t('my_recours')}</h1>
                <p className="text-gray-600">
                  {filteredRecours.length} {currentLang === 'ar' ? 'طعن' : 'recours'}
                </p>
              </div>
              <Link to="/recours/new" className="flex items-center gap-2 px-4 py-2.5 bg-primary text-white rounded-lg hover:bg-primary-dark shadow-sm">
                <Plus className="w-4 h-4" />{t('new_recours')}
              </Link>
            </div>

            {/* Erreur */}
            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3">
                <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-red-600 font-bold">!</span>
                </div>
                <div>
                  <p className="text-sm font-medium text-red-800">
                    {currentLang === 'ar' ? 'خطأ في تحميل الطعون' : 'Erreur de chargement des recours'}
                  </p>
                  <p className="text-xs text-red-600 mt-1">{error}</p>
                  <button 
                    onClick={loadRecours}
                    className="text-xs text-red-700 underline mt-1 hover:text-red-900"
                  >
                    {currentLang === 'ar' ? 'إعادة المحاولة' : 'Reessayer'}
                  </button>
                </div>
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
                    placeholder={currentLang === 'ar' ? 'بحث...' : 'Rechercher...'}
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
            ) : filteredRecours.length === 0 && !error ? (
              <div className="bg-white rounded-xl shadow-sm border p-12 text-center">
                <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 text-lg mb-2">
                  {currentLang === 'ar' ? 'لا توجد طعون' : 'Aucun recours'}
                </p>
                <p className="text-gray-400 text-sm mb-4">
                  {currentLang === 'ar' ? 'لم تقم بإيداع أي طعن بعد' : 'Vous n\'avez pas encore depose de recours'}
                </p>
                <Link 
                  to="/recours/new" 
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-white rounded-lg hover:bg-primary-dark shadow-sm"
                >
                  <Plus className="w-4 h-4" />
                  {currentLang === 'ar' ? 'إيداع طعن جديد' : 'Deposer un recours'}
                </Link>
              </div>
            ) : (
              <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
                {/* En-tête tableau */}
                <div className="hidden md:grid grid-cols-12 gap-4 px-6 py-3 bg-gray-50 border-b text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <div className="col-span-3">{currentLang === 'ar' ? 'المرجع' : 'Reference'}</div>
                  <div className="col-span-3">{currentLang === 'ar' ? 'النوع' : 'Type'}</div>
                  <div className="col-span-2">{currentLang === 'ar' ? 'التاريخ' : 'Date'}</div>
                  <div className="col-span-2">{currentLang === 'ar' ? 'الحالة' : 'Statut'}</div>
                  <div className="col-span-2">{currentLang === 'ar' ? 'إجراء' : 'Action'}</div>
                </div>
                
                {/* Lignes */}
                <div className="divide-y divide-gray-100">
                  {filteredRecours.map(r => (
                    <div 
                      key={r.id} 
                      className="px-6 py-4 hover:bg-gray-50 transition-colors cursor-pointer"
                      onClick={() => navigate(`/recours/${r.id}`)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-gray-900 text-sm flex items-center gap-2">
                            <Hash className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                            <span className="font-mono">{r.numeroRecours || `#${r.id}`}</span>
                          </p>
                          <p className="text-xs text-gray-500 mt-1 truncate">
                            {r.typeRecoursLibelleFr || r.typeRecoursCode || '---'}
                          </p>
                        </div>
                        <div className="flex items-center gap-4 flex-shrink-0">
                          <span className="text-xs text-gray-400 hidden sm:block">
                            {formatDate(r.dateDepot)}
                          </span>
                          <span className={`px-2.5 py-1 text-xs font-medium rounded-full ${getStatutBadge(r.statut)}`}>
                            {getStatutLabel(r.statut)}
                          </span>
                          <Eye className="w-4 h-4 text-primary opacity-70" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default RecoursList;