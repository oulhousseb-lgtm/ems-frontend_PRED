// ============================================================
// FICHIER : src/components/Greffier/DemandesPieces.jsx
// DESCRIPTION : Gestion des demandes de pièces - Version complète
// ============================================================
import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import {
  FileText, User, LogOut, LayoutDashboard, AlertCircle,
  Eye, X, TrendingUp, Send, CheckCircle, Clock, Bell,
  RefreshCw, Trash2
} from 'lucide-react';
import LanguageSwitcher from '../Common/LanguageSwitcher';
import { greffierAPI } from '../../services/api';
import armoiriesImg from '../../IMAGES/شعارالمملكة المغربية.png';

const DemandesPieces = () => {
  const { t, i18n } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const currentLang = i18n.language === 'ar' ? 'ar' : 'fr';
  const isRTL = currentLang === 'ar';

  const [demandes, setDemandes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [showNewDemandeModal, setShowNewDemandeModal] = useState(false);
  const [selectedRecoursId, setSelectedRecoursId] = useState('');
  const [selectedRecoursNumero, setSelectedRecoursNumero] = useState('');
  const [messageFr, setMessageFr] = useState('');
  const [messageAr, setMessageAr] = useState('');
  const [delaiJour, setDelaiJour] = useState(15);
  const [sending, setSending] = useState(false);
  const [recoursList, setRecoursList] = useState([]);
  const [filter, setFilter] = useState('all');

  const [searchParams] = useSearchParams();
  const recoursIdFromUrl = searchParams.get('recoursId');
  const recoursNumeroFromUrl = searchParams.get('recoursNumero');

  useEffect(() => { loadAll(); }, []);

  useEffect(() => {
    if (recoursIdFromUrl) {
      setSelectedRecoursId(recoursIdFromUrl);
      setSelectedRecoursNumero(recoursNumeroFromUrl || '');
      setShowNewDemandeModal(true);
    }
  }, [recoursIdFromUrl, recoursNumeroFromUrl]);

const loadAll = async () => {
  try {
    setLoading(true);
    setError(null);
    
    try {
      const demandesRes = await greffierAPI.getAllDemandesList();
      
      console.log('=== DEBUG COMPLET ===');
      console.log('Type de données:', typeof demandesRes.data);
      console.log('Est un tableau:', Array.isArray(demandesRes.data));
      console.log('Longueur:', demandesRes.data?.length);
      console.log('Structure complète:', JSON.stringify(demandesRes.data, null, 2));
      
      if (demandesRes.data && Array.isArray(demandesRes.data) && demandesRes.data.length > 0) {
        // ✅ Afficher les clés du premier élément
        console.log('Clés du premier élément:', Object.keys(demandesRes.data[0]));
        console.log('Premier élément complet:', demandesRes.data[0]);
        
        const formattedDemandes = demandesRes.data.map(d => {
          console.log('Traitement élément:', d);
          return {
            id: d.id,
            recoursId: d.recoursId || d.recours_id,
            recoursNumero: d.recoursNumero || d.recours_numero || d.numeroRecours || `Recours #${d.recoursId || d.id}`,
            messageFr: d.messageFr || d.message_fr || d.message,
            messageAr: d.messageAr || d.message_ar || d.message,
            statut: d.statut || 'EN_ATTENTE',
            delaiJour: d.delaiJour || d.delai_jour || 15,
            dateEnvoi: d.dateEnvoi || d.date_envoi,
            dateExpiration: d.dateExpiration || d.date_expiration,
            joursRestants: d.joursRestants || 0,
            estExpiree: d.estExpiree || d.est_expiree || false
          };
        });
        
        console.log('Données formatées:', formattedDemandes);
        setDemandes(formattedDemandes);
      } else {
        console.log('Aucune donnée valide reçue');
        setDemandes([]);
      }
    } catch (e) {
      console.error('Erreur chargement demandes:', e);
      setError(e.response?.data?.message || 'Erreur de chargement');
      setDemandes([]);
    }
    
    try {
      const recoursRes = await greffierAPI.getAllRecours();
      if (recoursRes.data) {
        let recours = Array.isArray(recoursRes.data) ? recoursRes.data : recoursRes.data.content || [];
        setRecoursList(recours);
      }
    } catch (e) {
      console.log('Liste recours non disponible');
    }
    
  } catch (e) {
    console.error('Erreur chargement:', e);
    setError('Impossible de charger les données');
  } finally {
    setLoading(false);
    setRefreshing(false);
  }
};

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadAll();
  };

  const handleLogout = () => { logout(); navigate('/login'); };

  const handleSendDemande = async () => {
    if (!selectedRecoursId || !messageFr.trim()) {
      alert(currentLang === 'ar' ? 'الرجاء ملء جميع الحقول المطلوبة' : 'Veuillez remplir tous les champs requis');
      return;
    }
    
    setSending(true);
    try {
      await greffierAPI.demanderPieces(selectedRecoursId, { 
        messageFr, 
        messageAr: messageAr || messageFr, 
        delaiJour 
      });
      
      setShowNewDemandeModal(false);
      setSelectedRecoursId('');
      setSelectedRecoursNumero('');
      setMessageFr('');
      setMessageAr('');
      setDelaiJour(15);
      
      await loadAll();
      
    } catch (error) { 
      console.error('Erreur envoi:', error);
      alert(currentLang === 'ar' ? 'خطأ في إرسال الطلب' : 'Erreur lors de l\'envoi');
    } finally { 
      setSending(false); 
    }
  };

  const handleMarquerSatisfaite = async (demandeId) => {
    try {
      await greffierAPI.marquerDemandeSatisfaite(demandeId);
      await loadAll();
    } catch (error) {
      console.error('Erreur:', error);
      alert(currentLang === 'ar' ? 'خطأ في تحديث الطلب' : 'Erreur lors de la mise à jour');
    }
  };

  const handleDeleteDemande = async (demandeId, recoursNumero) => {
    const confirmMessage = currentLang === 'ar' 
      ? `هل أنت متأكد من حذف طلب الوثائق للطلب ${recoursNumero}؟`
      : `Confirmer la suppression de la demande pour ${recoursNumero} ?`;
    
    if (!window.confirm(confirmMessage)) return;
    
    try {
      await greffierAPI.deleteDemande(demandeId);
      setDemandes(prev => prev.filter(d => d.id !== demandeId));
    } catch (error) {
      console.error('Erreur suppression:', error);
      alert(currentLang === 'ar' ? 'خطأ في حذف الطلب' : 'Erreur lors de la suppression');
    }
  };

  const getStatutBadge = (statut, estExpiree) => {
    if (estExpiree || statut === 'EXPIREE') {
      return { label: currentLang === 'ar' ? 'منتهية' : 'Expirée', className: 'bg-red-100 text-red-700' };
    }
    if (statut === 'SATISFAITE') {
      return { label: currentLang === 'ar' ? 'مستوفاة' : 'Satisfaite', className: 'bg-green-100 text-green-700' };
    }
    return { label: currentLang === 'ar' ? 'قيد الانتظار' : 'En attente', className: 'bg-yellow-100 text-yellow-700' };
  };

  const getJoursRestantsColor = (jours) => {
    if (jours <= 0) return 'text-red-600';
    if (jours <= 3) return 'text-orange-600';
    return 'text-gray-500';
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    try {
      return new Date(dateStr).toLocaleDateString(currentLang === 'ar' ? 'ar-MA' : 'fr-FR', {
        year: 'numeric', month: 'short', day: 'numeric'
      });
    } catch {
      return dateStr;
    }
  };

  const filteredDemandes = demandes.filter(d => {
    if (filter === 'all') return true;
    if (filter === 'en_attente') return d.statut === 'EN_ATTENTE' && !d.estExpiree;
    if (filter === 'satisfaite') return d.statut === 'SATISFAITE';
    if (filter === 'expiree') return d.estExpiree || d.statut === 'EXPIREE';
    return true;
  });

  const counts = {
    all: demandes.length,
    en_attente: demandes.filter(d => d.statut === 'EN_ATTENTE' && !d.estExpiree).length,
    satisfaite: demandes.filter(d => d.statut === 'SATISFAITE').length,
    expiree: demandes.filter(d => d.estExpiree || d.statut === 'EXPIREE').length
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40 shadow-sm">
        <div className="px-6 py-4">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-4">
              <img src={armoiriesImg} alt="Armoiries du Maroc" className="h-14 w-auto" />
              <div>
                <h1 className="text-lg font-bold text-primary leading-tight">
                  {currentLang === 'ar' ? 'منصة الطلبات الإلكترونية للنيابة العامة' : 'Plateforme des Réquisitions Électroniques du Parquet'}
                </h1>
                <p className="text-sm text-gray-500">{currentLang === 'ar' ? 'فضاء كاتب الضبط' : 'Espace Greffier'}</p>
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
                <div><p className="text-sm font-medium">{currentLang === 'ar' ? `${user?.prenomAr || user?.prenomFr} ${user?.nomAr || user?.nomFr}` : `${user?.prenomFr} ${user?.nomFr}`}</p><p className="text-xs text-gray-500">{currentLang === 'ar' ? 'كاتب الضبط' : 'Greffier'}</p></div>
                <button onClick={handleLogout} className="p-2 hover:bg-red-50 rounded-lg"><LogOut className="w-5 h-5" /></button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        <aside className="w-64 bg-white border-r border-gray-200 min-h-[calc(100vh-73px)] p-4">
          <nav className="space-y-1">
            <Link to="/greffier" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg"><LayoutDashboard className="w-5 h-5" /><span>{t('dashboard')}</span></Link>
            <Link to="/greffier/recours" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg"><FileText className="w-5 h-5" /><span>{currentLang === 'ar' ? 'جميع الطلبات' : 'Toutes les requêtes'}</span></Link>
            <Link to="/greffier/demandes" className="flex items-center gap-3 px-4 py-3 bg-primary/10 text-primary rounded-lg font-medium"><Bell className="w-5 h-5" /><span>{currentLang === 'ar' ? 'طلبات الوثائق' : 'Demandes de pièces'}</span></Link>
            <Link to="/greffier/statistiques" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg"><TrendingUp className="w-5 h-5" /><span>{currentLang === 'ar' ? 'إحصائيات' : 'Statistiques'}</span></Link>
            <Link to="/greffier/profile" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg border-t border-gray-100 mt-2 pt-3">
              <User className="w-5 h-5" />
              <span>{currentLang === 'ar' ? 'الملف الشخصي' : 'Mon profil'}</span>
            </Link>
          </nav>
        </aside>

        <main className="flex-1 p-6">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{currentLang === 'ar' ? 'طلبات الوثائق' : 'Demandes de pièces'}</h1>
                <p className="text-gray-500">{demandes.length} {currentLang === 'ar' ? 'طلب' : 'demande(s)'}</p>
              </div>
              <button 
                onClick={() => { setSelectedRecoursId(''); setSelectedRecoursNumero(''); setMessageFr(''); setMessageAr(''); setShowNewDemandeModal(true); }} 
                className="flex items-center gap-2 px-4 py-2.5 bg-primary text-white rounded-lg hover:bg-primary-dark shadow-md"
              >
                <Send className="w-4 h-4" />{currentLang === 'ar' ? 'طلب جديد' : 'Nouvelle demande'}
              </button>
            </div>

            <div className="flex gap-2 mb-4 flex-wrap">
              {[
                { key: 'all', labelFr: 'Toutes', labelAr: 'الكل', count: counts.all },
                { key: 'en_attente', labelFr: 'En attente', labelAr: 'قيد الانتظار', count: counts.en_attente },
                { key: 'satisfaite', labelFr: 'Satisfaites', labelAr: 'مستوفاة', count: counts.satisfaite },
                { key: 'expiree', labelFr: 'Expirées', labelAr: 'منتهية', count: counts.expiree },
              ].map(f => (
                <button
                  key={f.key}
                  onClick={() => setFilter(f.key)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    filter === f.key 
                      ? 'bg-primary text-white' 
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {currentLang === 'ar' ? f.labelAr : f.labelFr}
                  <span className={`ml-1.5 px-1.5 py-0.5 rounded-full text-xs ${
                    filter === f.key ? 'bg-white/20' : 'bg-gray-200'
                  }`}>{f.count}</span>
                </button>
              ))}
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-700 text-sm">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
              {loading ? (
                <div className="p-12 text-center">
                  <div className="w-10 h-10 border-4 border-primary/30 border-t-primary rounded-full animate-spin mx-auto"></div>
                </div>
              ) : filteredDemandes.length === 0 ? (
                <div className="p-12 text-center">
                  <Bell className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">{currentLang === 'ar' ? 'لا توجد طلبات' : 'Aucune demande'}</p>
                  <p className="text-xs text-gray-400 mt-1">
                    {currentLang === 'ar' ? 'أرسل طلباً جديداً للظهور هنا' : 'Envoyez une nouvelle demande'}
                  </p>
                </div>
              ) : (
                <div className="divide-y">
                  {filteredDemandes.map((d) => {
                    const statutInfo = getStatutBadge(d.statut, d.estExpiree);
                    return (
                      <div key={d.id} className="px-6 py-4 hover:bg-gray-50 transition-colors">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <p className="font-medium text-sm text-gray-900">{d.recoursNumero}</p>
                              {d.recoursId && (
                                <Link 
                                  to={`/greffier/recours/${d.recoursId}`} 
                                  className="p-1 text-primary hover:bg-primary/10 rounded transition-colors"
                                  title={currentLang === 'ar' ? 'عرض التفاصيل' : 'Voir détails'}
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                </Link>
                              )}
                            </div>
                            <p className="text-xs text-gray-400 mt-0.5">
                              {currentLang === 'ar' ? 'تاريخ الإرسال' : 'Envoyé le'} : {formatDate(d.dateEnvoi)}
                            </p>
                          </div>
                          <span className={`px-2.5 py-1 text-xs rounded-full ${statutInfo.className}`}>
                            {statutInfo.label}
                          </span>
                        </div>
                        
                        <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg mt-2">
                          {currentLang === 'ar' ? (d.messageAr || d.messageFr) : d.messageFr}
                        </p>
                        
                        <div className="flex items-center justify-between mt-3">
                          <div className="flex items-center gap-3">
                            <span className="text-xs text-gray-400 flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {currentLang === 'ar' ? 'الأجل' : 'Délai'} : {d.delaiJour} {currentLang === 'ar' ? 'يوم' : 'jours'}
                            </span>
                            {d.joursRestants > 0 && !d.estExpiree && d.statut !== 'SATISFAITE' && (
                              <span className={`text-xs ${getJoursRestantsColor(d.joursRestants)}`}>
                                {currentLang === 'ar' ? `متبقي ${d.joursRestants} يوم` : `${d.joursRestants} jours restants`}
                              </span>
                            )}
                            {d.estExpiree && (
                              <span className="text-xs text-red-600">
                                {currentLang === 'ar' ? 'انتهى الأجل' : 'Délai expiré'}
                              </span>
                            )}
                          </div>
                          
                          <div className="flex items-center gap-2">
                            {d.statut === 'EN_ATTENTE' && !d.estExpiree && (
                              <button 
                                onClick={() => handleMarquerSatisfaite(d.id)} 
                                className="flex items-center gap-1 px-3 py-1.5 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 text-xs font-medium transition-colors"
                              >
                                <CheckCircle className="w-3 h-3" />
                                {currentLang === 'ar' ? 'تأكيد الاستلام' : 'Marquer satisfaite'}
                              </button>
                            )}
                            
                            <button 
                              onClick={() => handleDeleteDemande(d.id, d.recoursNumero)} 
                              className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                              title={currentLang === 'ar' ? 'حذف' : 'Supprimer'}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        {d.statut === 'SATISFAITE' && (
                          <div className="mt-2 flex justify-end">
                            <span className="flex items-center gap-1 px-3 py-1.5 bg-green-100 text-green-700 rounded-lg text-xs font-medium">
                              <CheckCircle className="w-3 h-3" />
                              {currentLang === 'ar' ? 'تم الاستلام' : 'Satisfaite'}
                            </span>
                          </div>
                        )}

                        {d.estExpiree && (
                          <div className="mt-2 flex justify-end">
                            <span className="flex items-center gap-1 px-3 py-1.5 bg-red-100 text-red-700 rounded-lg text-xs font-medium">
                              <AlertCircle className="w-3 h-3" />
                              {currentLang === 'ar' ? 'انتهى الأجل' : 'Expirée'}
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </main>
      </div>

      {/* Modal Nouvelle Demande */}
      {showNewDemandeModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-lg w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="p-5 border-b flex justify-between items-center sticky top-0 bg-white">
              <h3 className="font-semibold text-lg">
                {currentLang === 'ar' ? 'طلب وثائق جديد' : 'Nouvelle demande de pièces'}
              </h3>
              <button onClick={() => setShowNewDemandeModal(false)} className="p-1 hover:bg-gray-100 rounded">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  {currentLang === 'ar' ? 'الطلب' : 'Requête'} <span className="text-red-500">*</span>
                </label>
                <select 
                  value={selectedRecoursId} 
                  onChange={e => {
                    const recours = recoursList.find(r => r.id == e.target.value);
                    setSelectedRecoursId(e.target.value);
                    setSelectedRecoursNumero(recours?.numeroRecours || '');
                  }} 
                  className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-primary/20"
                >
                  <option value="">{currentLang === 'ar' ? '-- اختر الطلب --' : '-- Choisir une requête --'}</option>
                  {recoursList.map(r => (
                    <option key={r.id} value={r.id}>
                      {r.numeroRecours || r.numero_recours || `#${r.id}`} - {r.typeRecoursLibelleFr || r.type_recours_libelle_fr || ''}
                    </option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">
                  {currentLang === 'ar' ? 'الرسالة (بالفرنسية)' : 'Message (Français)'} <span className="text-red-500">*</span>
                </label>
                <textarea 
                  value={messageFr} 
                  onChange={e => setMessageFr(e.target.value)} 
                  rows="3" 
                  className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-primary/20"
                  placeholder={currentLang === 'ar' ? 'مثال: يرجى تقديم الوثائق التالية...' : 'Ex: Veuillez fournir les documents suivants...'}
                  required 
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">
                  {currentLang === 'ar' ? 'الرسالة (بالعربية)' : 'Message (Arabe)'}
                </label>
                <textarea 
                  value={messageAr} 
                  onChange={e => setMessageAr(e.target.value)} 
                  rows="3" 
                  className="w-full px-4 py-2.5 border rounded-lg text-right focus:ring-2 focus:ring-primary/20" 
                  dir="rtl" 
                  placeholder={currentLang === 'ar' ? 'مثال: يرجى تقديم الوثائق التالية...' : 'مثال: يرجى تقديم الوثائق التالية...'}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">
                  {currentLang === 'ar' ? 'الأجل (بالأيام)' : 'Délai (jours)'}
                </label>
                <input 
                  type="number" 
                  value={delaiJour} 
                  onChange={e => setDelaiJour(parseInt(e.target.value) || 15)} 
                  min="1" 
                  max="30" 
                  className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-primary/20"
                />
                <p className="text-xs text-gray-400 mt-1">
                  {currentLang === 'ar' ? 'المستخدم لديه هذا العدد من الأيام للرد' : 'L\'utilisateur dispose de ce nombre de jours pour répondre'}
                </p>
              </div>
            </div>
            
            <div className="p-5 border-t flex justify-end gap-3 sticky bottom-0 bg-white">
              <button 
                onClick={() => setShowNewDemandeModal(false)} 
                className="px-4 py-2 border rounded-lg hover:bg-gray-50 transition-colors"
              >
                {currentLang === 'ar' ? 'إلغاء' : 'Annuler'}
              </button>
              <button 
                onClick={handleSendDemande} 
                disabled={sending || !selectedRecoursId || !messageFr.trim()} 
                className="px-4 py-2 bg-primary text-white rounded-lg disabled:opacity-50 flex items-center gap-2 hover:bg-primary-dark transition-colors"
              >
                {sending ? (
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                ) : (
                  <Send className="w-4 h-4" />
                )}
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