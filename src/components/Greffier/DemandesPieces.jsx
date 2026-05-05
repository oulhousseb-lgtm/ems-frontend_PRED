// ============================================================
// FICHIER : src/components/Greffier/DemandesPieces.jsx
// DESCRIPTION : Gestion des demandes de pièces complémentaires
// ============================================================
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import {
  Scale, FileText, User, LogOut, LayoutDashboard, AlertCircle,
  Search, Eye, Filter, X, ChevronDown, Clock, TrendingUp,
  Send, CheckCircle, Calendar, Hash
} from 'lucide-react';
import LanguageSwitcher from '../Common/LanguageSwitcher';
import { greffierAPI } from '../../services/api';

const DemandesPieces = () => {
  const { t, i18n } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const currentLang = i18n.language === 'ar' ? 'ar' : 'fr';
  const isRTL = currentLang === 'ar';

  const [demandes, setDemandes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('en-attente'); // 'en-attente', 'satisfaites', 'expirees'
  const [searchTerm, setSearchTerm] = useState('');

  // Modal nouvelle demande
  const [showNewDemandeModal, setShowNewDemandeModal] = useState(false);
  const [selectedRecoursId, setSelectedRecoursId] = useState('');
  const [messageFr, setMessageFr] = useState('');
  const [messageAr, setMessageAr] = useState('');
  const [delaiJour, setDelaiJour] = useState(15);
  const [sending, setSending] = useState(false);
  const [recoursList, setRecoursList] = useState([]);

  useEffect(() => {
    loadDemandes();
    loadRecoursList();
  }, [activeTab]);

  const loadDemandes = async () => {
    try {
      setLoading(true);
      let response;
      if (activeTab === 'en-attente') {
        response = await greffierAPI.getDemandesEnAttente();
      } else if (activeTab === 'expirees') {
        response = await greffierAPI.getDemandesExpirees();
      } else {
        response = await greffierAPI.getDemandesEnAttente();
      }
      if (response.data) {
        setDemandes(Array.isArray(response.data) ? response.data : response.data.content || []);
      }
    } catch (error) {
      console.log('Chargement des demandes...');
      setDemandes([]);
    } finally {
      setLoading(false);
    }
  };

  const loadRecoursList = async () => {
    try {
      const response = await greffierAPI.getAllRecours();
      if (response.data) {
        setRecoursList(Array.isArray(response.data) ? response.data : response.data.content || []);
      }
    } catch (error) {
      console.log('Chargement liste recours...');
    }
  };

  const handleLogout = () => { logout(); navigate('/login'); };

  const handleSendDemande = async () => {
    if (!selectedRecoursId || !messageFr.trim()) return;
    setSending(true);
    try {
      await greffierAPI.demanderPieces(selectedRecoursId, {
        messageFr,
        messageAr: messageAr || messageFr,
        delaiJour
      });
      setShowNewDemandeModal(false);
      setSelectedRecoursId('');
      setMessageFr('');
      setMessageAr('');
      setDelaiJour(15);
      loadDemandes();
    } catch (error) {
      console.error('Erreur envoi demande:', error);
    } finally {
      setSending(false);
    }
  };

  const handleSatisfaire = async (demandeId) => {
    try {
      await greffierAPI.marquerDemandeSatisfaite(demandeId);
      loadDemandes();
    } catch (error) {
      console.error('Erreur:', error);
    }
  };

  const getStatusBadge = (statut, dateExpiration) => {
    if (statut === 'SATISFAITE') return 'bg-green-100 text-green-700';
    if (statut === 'EXPIREE') return 'bg-red-100 text-red-700';
    if (dateExpiration && new Date(dateExpiration) < new Date()) return 'bg-red-100 text-red-700';
    return 'bg-yellow-100 text-yellow-700';
  };

  const getStatusLabel = (statut, dateExpiration) => {
    if (statut === 'SATISFAITE') return currentLang === 'ar' ? 'مستوفاة' : 'Satisfaite';
    if (statut === 'EXPIREE') return currentLang === 'ar' ? 'منتهية' : 'Expirée';
    if (dateExpiration && new Date(dateExpiration) < new Date()) return currentLang === 'ar' ? 'منتهية' : 'Expirée';
    return currentLang === 'ar' ? 'قيد الانتظار' : 'En attente';
  };

  const getJoursRestants = (dateExpiration) => {
    if (!dateExpiration) return null;
    const diff = new Date(dateExpiration) - new Date();
    const jours = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return jours;
  };

  const filteredDemandes = demandes.filter(d => {
    if (!searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase();
    return (d.recoursNumero || '').toLowerCase().includes(term) ||
           (d.messageFr || '').toLowerCase().includes(term);
  });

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
            <Link to="/greffier/demandes" className="flex items-center gap-3 px-4 py-3 bg-indigo-50 text-indigo-700 rounded-lg font-medium">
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
                  {currentLang === 'ar' ? 'طلبات الوثائق' : 'Demandes de pièces complémentaires'}
                </h1>
                <p className="text-gray-600">
                  {filteredDemandes.length} {currentLang === 'ar' ? 'طلب' : 'demande(s)'}
                </p>
              </div>
              <button onClick={() => setShowNewDemandeModal(true)}
                className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 shadow-md">
                <Send className="w-4 h-4" />
                {currentLang === 'ar' ? 'إرسال طلب جديد' : 'Nouvelle demande'}
              </button>
            </div>

            {/* Onglets */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mb-6">
              <div className="flex border-b border-gray-200">
                {[
                  { key: 'en-attente', labelFr: 'En attente', labelAr: 'قيد الانتظار', count: demandes.filter(d => d.statut === 'EN_ATTENTE').length },
                  { key: 'satisfaites', labelFr: 'Satisfaites', labelAr: 'مستوفاة', count: demandes.filter(d => d.statut === 'SATISFAITE').length },
                  { key: 'expirees', labelFr: 'Expirées', labelAr: 'منتهية', count: demandes.filter(d => d.statut === 'EXPIREE').length },
                ].map(tab => (
                  <button key={tab.key} onClick={() => setActiveTab(tab.key)}
                    className={`px-6 py-3 text-sm font-medium border-b-2 transition-all ${activeTab === tab.key ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
                    {currentLang === 'ar' ? tab.labelAr : tab.labelFr}
                    <span className="ml-2 bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full text-xs">{tab.count}</span>
                  </button>
                ))}
              </div>

              {/* Recherche */}
              <div className="p-4 border-b border-gray-200">
                <div className="relative">
                  <Search className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400`} />
                  <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder={currentLang === 'ar' ? 'بحث...' : 'Rechercher...'}
                    className={`w-full ${isRTL ? 'pr-10 pl-4' : 'pl-10 pr-4'} py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500/20`} />
                </div>
              </div>

              {/* Liste */}
              {loading ? (
                <div className="p-12 text-center">
                  <div className="w-10 h-10 border-4 border-indigo-300 border-t-indigo-600 rounded-full animate-spin mx-auto"></div>
                </div>
              ) : filteredDemandes.length === 0 ? (
                <div className="p-12 text-center">
                  <Send className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">{currentLang === 'ar' ? 'لا توجد طلبات' : 'Aucune demande'}</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-200">
                  {filteredDemandes.map(d => {
                    const joursRestants = getJoursRestants(d.dateExpiration);
                    return (
                      <div key={d.id} className="px-6 py-4 hover:bg-gray-50">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <p className="font-medium text-gray-900 text-sm">
                              {currentLang === 'ar' ? 'الطعن' : 'Recours'} : {d.recoursNumero || `#${d.recoursId}`}
                            </p>
                            <p className="text-xs text-gray-500">
                              {currentLang === 'ar' ? 'الكاتب' : 'Greffier'} : {d.greffierNom} {d.greffierPrenom} • {d.dateEnvoi && new Date(d.dateEnvoi).toLocaleDateString('fr-FR')}
                            </p>
                          </div>
                          <span className={`px-2.5 py-1 text-xs font-medium rounded-full ${getStatusBadge(d.statut, d.dateExpiration)}`}>
                            {getStatusLabel(d.statut, d.dateExpiration)}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">{d.messageFr}</p>
                        <div className="flex items-center justify-between mt-2">
                          <div className="flex items-center gap-2 text-xs">
                            <Clock className="w-3 h-3" />
                            {joursRestants !== null && joursRestants > 0 ? (
                              <span className="text-orange-600 font-medium">
                                {joursRestants} {currentLang === 'ar' ? 'يوم متبقي' : 'jours restants'}
                              </span>
                            ) : joursRestants !== null && joursRestants <= 0 ? (
                              <span className="text-red-600 font-medium">{currentLang === 'ar' ? 'منتهية' : 'Expirée'}</span>
                            ) : null}
                            <span className="text-gray-400">
                              {currentLang === 'ar' ? 'الأجل' : 'Délai'} : {d.delaiJour} {currentLang === 'ar' ? 'يوم' : 'jours'}
                            </span>
                          </div>
                          {d.statut === 'EN_ATTENTE' && (!d.dateExpiration || new Date(d.dateExpiration) >= new Date()) && (
                            <button onClick={() => handleSatisfaire(d.id)}
                              className="flex items-center gap-1 px-3 py-1.5 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 text-xs font-medium">
                              <CheckCircle className="w-3 h-3" />
                              {currentLang === 'ar' ? 'مستوفاة' : 'Satisfaire'}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </main>
      </div>

      {/* Modal nouvelle demande */}
      {showNewDemandeModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-lg w-full mx-4">
            <div className="p-6 border-b flex justify-between items-center">
              <h3 className="text-lg font-semibold">{currentLang === 'ar' ? 'طلب وثائق جديد' : 'Nouvelle demande de pièces'}</h3>
              <button onClick={() => setShowNewDemandeModal(false)} className="p-1 hover:bg-gray-100 rounded"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{currentLang === 'ar' ? 'اختر الطعن' : 'Sélectionnez le recours'}</label>
                <select value={selectedRecoursId} onChange={(e) => setSelectedRecoursId(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500/20">
                  <option value="">{currentLang === 'ar' ? 'اختر...' : 'Choisir...'}</option>
                  {recoursList.map(r => (
                    <option key={r.id} value={r.id}>{r.numeroRecours} - {r.deposantNomFr} {r.deposantPrenomFr}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{currentLang === 'ar' ? 'الرسالة (بالفرنسية)' : 'Message (Français)'}</label>
                <textarea value={messageFr} onChange={(e) => setMessageFr(e.target.value)} rows="3"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500/20" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{currentLang === 'ar' ? 'الرسالة (بالعربية)' : 'Message (Arabe)'}</label>
                <textarea value={messageAr} onChange={(e) => setMessageAr(e.target.value)} rows="3"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500/20 text-right" dir="rtl" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{currentLang === 'ar' ? 'الأجل (أيام)' : 'Délai (jours)'}</label>
                <input type="number" value={delaiJour} onChange={(e) => setDelaiJour(parseInt(e.target.value) || 15)}
                  min="1" max="30" className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500/20" />
              </div>
            </div>
            <div className="p-6 border-t flex justify-end gap-3">
              <button onClick={() => setShowNewDemandeModal(false)} className="px-4 py-2 border rounded-lg hover:bg-gray-50">
                {currentLang === 'ar' ? 'إلغاء' : 'Annuler'}
              </button>
              <button onClick={handleSendDemande} disabled={sending || !selectedRecoursId || !messageFr.trim()}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50">
                {sending ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span> : <Send className="w-4 h-4" />}
                {currentLang === 'ar' ? 'إرسال' : 'Envoyer'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DemandesPieces;