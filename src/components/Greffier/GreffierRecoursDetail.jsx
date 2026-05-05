// ============================================================
// FICHIER : src/components/Greffier/RecoursDetails.jsx
// DESCRIPTION : Détail d'un recours pour le Greffier avec notes internes
// ============================================================
import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import {
  Scale, FileText, User, LogOut, LayoutDashboard, AlertCircle,
  ArrowLeft, Eye, Download, Calendar, Hash, Building,
  Clock, CheckCircle, Users, FileIcon, ChevronRight,
  TrendingUp, Edit, Save, MessageSquare, Send
} from 'lucide-react';
import LanguageSwitcher from '../Common/LanguageSwitcher';
import { greffierAPI } from '../../services/api';

const GreffierRecoursDetail = () => {
  const { t, i18n } = useTranslation();
  const { user, logout } = useAuth();
  const { id } = useParams();
  const navigate = useNavigate();

  const currentLang = i18n.language === 'ar' ? 'ar' : 'fr';
  const isRTL = currentLang === 'ar';

  const [recours, setRecours] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('details');

  // Notes internes
  const [notesInternes, setNotesInternes] = useState('');
  const [savingNotes, setSavingNotes] = useState(false);
  const [notesSaved, setNotesSaved] = useState(false);

  useEffect(() => { loadRecoursDetail(); }, [id]);

  const loadRecoursDetail = async () => {
    try {
      const response = await greffierAPI.getRecoursDetail(id);
      if (response.data) {
        setRecours(response.data);
        setNotesInternes(response.data.notesInternes || '');
      }
    } catch (error) {
      console.log('Chargement des détails...');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => { logout(); navigate('/login'); };

  const handleSaveNotes = async () => {
    setSavingNotes(true);
    try {
      await greffierAPI.ajouterNotes(id, notesInternes);
      setNotesSaved(true);
      setTimeout(() => setNotesSaved(false), 3000);
    } catch (error) {
      console.error('Erreur sauvegarde notes:', error);
    } finally {
      setSavingNotes(false);
    }
  };

  const statutSteps = [
    { key: 'BROUILLON', labelFr: 'Brouillon', labelAr: 'مسودة', icon: FileText, color: 'gray' },
    { key: 'DEPOSE', labelFr: 'Déposé', labelAr: 'مودع', icon: FileText, color: 'blue' },
    { key: 'EN_EXAMEN', labelFr: 'En examen', labelAr: 'قيد الدراسة', icon: Search, color: 'indigo' },
    { key: 'EN_ATTENTE_PIECES', labelFr: 'Pièces attendues', labelAr: 'في انتظار وثائق', icon: AlertCircle, color: 'orange' },
    { key: 'RECEVABLE', labelFr: 'Recevable', labelAr: 'مقبول', icon: CheckCircle, color: 'teal' },
    { key: 'AUDIENCE_FIXEE', labelFr: 'Audience fixée', labelAr: 'الجلسة محددة', icon: Calendar, color: 'purple' },
    { key: 'EN_DELIBERE', labelFr: 'En délibéré', labelAr: 'قيد المداولة', icon: Clock, color: 'pink' },
    { key: 'JUGE', labelFr: 'Jugé', labelAr: 'تم البت', icon: CheckCircle, color: 'green' },
    { key: 'REJETE', labelFr: 'Rejeté', labelAr: 'مرفوض', icon: AlertCircle, color: 'red' },
  ];

  const getCurrentStepIndex = () => {
    if (!recours) return 0;
    return statutSteps.findIndex(s => s.key === recours.statut);
  };

  const currentStepIndex = getCurrentStepIndex();

  const getStatutLabel = (statut) => {
    const step = statutSteps.find(s => s.key === statut);
    return step ? (currentLang === 'ar' ? step.labelAr : step.labelFr) : statut;
  };

  const getStatutColor = (statut) => {
    const colors = {
      BROUILLON: 'bg-gray-100 text-gray-700 border-gray-300',
      DEPOSE: 'bg-blue-50 text-blue-700 border-blue-300',
      EN_EXAMEN: 'bg-indigo-50 text-indigo-700 border-indigo-300',
      EN_ATTENTE_PIECES: 'bg-orange-50 text-orange-700 border-orange-300',
      RECEVABLE: 'bg-teal-50 text-teal-700 border-teal-300',
      AUDIENCE_FIXEE: 'bg-purple-50 text-purple-700 border-purple-300',
      EN_DELIBERE: 'bg-pink-50 text-pink-700 border-pink-300',
      JUGE: 'bg-green-50 text-green-700 border-green-300',
      REJETE: 'bg-red-50 text-red-700 border-red-300',
    };
    return colors[statut] || 'bg-gray-100 text-gray-700';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-indigo-300 border-t-indigo-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-500">{t('loading')}</p>
        </div>
      </div>
    );
  }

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
          <div className="max-w-5xl mx-auto">
            <button onClick={() => navigate('/greffier/recours')}
              className="flex items-center gap-2 text-gray-600 hover:text-indigo-600 mb-6 transition-colors">
              {isRTL ? <ChevronRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
              <span>{currentLang === 'ar' ? 'العودة إلى القائمة' : 'Retour à la liste'}</span>
            </button>

            {/* En-tête */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                    <Hash className="w-6 h-6 text-indigo-600" />
                    {recours?.numeroRecours || `Recours #${id}`}
                  </h1>
                  <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                    <span className="flex items-center gap-1">
                      <User className="w-4 h-4" />
                      {recours?.deposantNomFr} {recours?.deposantPrenomFr}
                    </span>
                    <span className="flex items-center gap-1">
                      <Mail className="w-4 h-4" />
                      {recours?.deposantEmail}
                    </span>
                  </div>
                </div>
                <span className={`px-4 py-2 rounded-full text-sm font-semibold border ${getStatutColor(recours?.statut)}`}>
                  {getStatutLabel(recours?.statut)}
                </span>
              </div>
            </div>

            {/* Diagramme de suivi */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
              <h2 className="font-semibold text-gray-900 mb-6 flex items-center gap-2">
                <Clock className="w-5 h-5 text-indigo-600" />
                {currentLang === 'ar' ? 'تتبع حالة الطعن' : 'Suivi de l\'état du recours'}
              </h2>
              <div className="relative">
                <div className="absolute top-5 left-0 right-0 h-1 bg-gray-200 rounded-full">
                  <div className="h-full bg-indigo-600 rounded-full transition-all duration-500"
                    style={{ width: `${(currentStepIndex / (statutSteps.length - 1)) * 100}%` }}></div>
                </div>
                <div className="relative flex justify-between">
                  {statutSteps.map((step, index) => {
                    const StepIcon = step.icon;
                    const isActive = index <= currentStepIndex;
                    const isCurrent = index === currentStepIndex;
                    return (
                      <div key={step.key} className="flex flex-col items-center">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center z-10 border-2 transition-all ${isActive ? 'bg-indigo-600 text-white border-indigo-600 shadow-md' : 'bg-white text-gray-400 border-gray-300'} ${isCurrent ? 'ring-4 ring-indigo-200 scale-110' : ''}`}>
                          <StepIcon className="w-5 h-5" />
                        </div>
                        <span className={`text-xs mt-2 text-center max-w-[80px] leading-tight ${isActive ? 'text-indigo-600 font-semibold' : 'text-gray-400'}`}>
                          {currentLang === 'ar' ? step.labelAr : step.labelFr}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Onglets */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mb-6">
              <div className="flex border-b border-gray-200">
                {[
                  { key: 'details', labelFr: 'Détails', labelAr: 'التفاصيل', icon: FileText },
                  { key: 'parties', labelFr: 'Parties', labelAr: 'الأطراف', icon: Users },
                  { key: 'pieces', labelFr: 'Pièces jointes', labelAr: 'الوثائق', icon: FileIcon },
                  { key: 'historique', labelFr: 'Historique', labelAr: 'السجل', icon: Clock },
                  { key: 'notes', labelFr: 'Notes internes', labelAr: 'ملاحظات داخلية', icon: Edit },
                ].map(tab => {
                  const TabIcon = tab.icon;
                  return (
                    <button key={tab.key} onClick={() => setActiveTab(tab.key)}
                      className={`flex items-center gap-2 px-6 py-3 text-sm font-medium transition-all border-b-2 ${activeTab === tab.key ? 'border-indigo-600 text-indigo-600 bg-indigo-50' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
                      <TabIcon className="w-4 h-4" />
                      <span>{currentLang === 'ar' ? tab.labelAr : tab.labelFr}</span>
                    </button>
                  );
                })}
              </div>

              <div className="p-6">
                {/* Détails */}
                {activeTab === 'details' && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="bg-gray-50 rounded-lg p-4">
                        <h3 className="text-sm font-semibold text-gray-700 mb-3">
                          {currentLang === 'ar' ? 'القرار المطعون فيه' : 'Décision attaquée'}
                        </h3>
                        <dl className="space-y-2 text-sm">
                          <div className="flex justify-between"><dt className="text-gray-500">N°</dt><dd className="text-gray-900 font-medium">{recours?.numeroDecisionAttaque || '—'}</dd></div>
                          <div className="flex justify-between"><dt className="text-gray-500">Date</dt><dd className="text-gray-900">{recours?.dateDecisionAttaque || '—'}</dd></div>
                          <div className="flex justify-between"><dt className="text-gray-500">Juridiction</dt><dd className="text-gray-900">{recours?.juridictionSourceFr || '—'}</dd></div>
                        </dl>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-4">
                        <h3 className="text-sm font-semibold text-gray-700 mb-3">
                          {currentLang === 'ar' ? 'معلومات إضافية' : 'Informations complémentaires'}
                        </h3>
                        <dl className="space-y-2 text-sm">
                          <div className="flex justify-between"><dt className="text-gray-500">Dépôt</dt><dd className="text-gray-900">{recours?.dateDepot ? new Date(recours.dateDepot).toLocaleDateString('fr-FR') : '—'}</dd></div>
                          <div className="flex justify-between"><dt className="text-gray-500">Audience</dt><dd className="text-gray-900">{recours?.dateAudience || '—'}</dd></div>
                          <div className="flex justify-between"><dt className="text-gray-500">Jugement</dt><dd className="text-gray-900">{recours?.dateJugement || '—'}</dd></div>
                        </dl>
                      </div>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-4">
                      <h3 className="text-sm font-semibold text-gray-700 mb-3">{currentLang === 'ar' ? 'أسباب الطعن' : 'Moyens de recours'}</h3>
                      <p className="text-sm text-gray-900 whitespace-pre-wrap">{recours?.moyensRecoursFr || '—'}</p>
                    </div>
                  </div>
                )}

                {/* Parties */}
                {activeTab === 'parties' && (
                  <div className="space-y-4">
                    {recours?.appelants?.length > 0 && (
                      <div>
                        <h3 className="text-sm font-semibold text-gray-700 mb-3">{currentLang === 'ar' ? 'المستأنفون' : 'Appelants'} ({recours.appelants.length})</h3>
                        <div className="space-y-2">
                          {recours.appelants.map((a, i) => (
                            <div key={i} className="flex justify-between p-3 bg-blue-50 rounded-lg border border-blue-100">
                              <div><p className="font-medium text-sm text-blue-900">{a.prenomFr} {a.nomFr}</p><p className="text-xs text-blue-700">{a.cin && `CIN: ${a.cin}`} {a.qualiteFr && `• ${a.qualiteFr}`}</p></div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    {recours?.accuses?.length > 0 && (
                      <div>
                        <h3 className="text-sm font-semibold text-gray-700 mb-3">{currentLang === 'ar' ? 'المتهمون' : 'Accusés'} ({recours.accuses.length})</h3>
                        <div className="space-y-2">
                          {recours.accuses.map((a, i) => (
                            <div key={i} className="flex justify-between p-3 bg-red-50 rounded-lg border border-red-100">
                              <div><p className="font-medium text-sm text-red-900">{a.prenomFr} {a.nomFr}</p><p className="text-xs text-red-700">{a.cin && `CIN: ${a.cin}`} {a.situationPenale && `• ${a.situationPenale}`}</p></div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Pièces jointes */}
                {activeTab === 'pieces' && (
                  <div>
                    {recours?.piecesJointes?.length > 0 ? (
                      <div className="space-y-3">
                        {recours.piecesJointes.map((p, i) => (
                          <div key={i} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200">
                            <div className="flex items-center gap-3">
                              <FileIcon className="w-8 h-8 text-indigo-500" />
                              <div>
                                <p className="font-medium text-sm">{p.nomFichier}</p>
                                <p className="text-xs text-gray-500">{p.typeDocument} • {p.dateUpload && new Date(p.dateUpload).toLocaleDateString('fr-FR')}</p>
                              </div>
                            </div>
                            <button className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg"><Download className="w-5 h-5" /></button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-center text-gray-500 py-8">{currentLang === 'ar' ? 'لا توجد وثائق' : 'Aucune pièce jointe'}</p>
                    )}
                  </div>
                )}

                {/* Historique */}
                {activeTab === 'historique' && (
                  <div className="relative">
                    {recours?.historique?.length > 0 ? (
                      <>
                        <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200"></div>
                        <div className="space-y-6">
                          {recours.historique.map((h, i) => (
                            <div key={i} className="relative pl-12">
                              <div className="absolute left-2.5 top-1 w-3 h-3 rounded-full bg-indigo-600 border-2 border-white shadow"></div>
                              <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                                <div className="flex items-center justify-between mb-2">
                                  <p className="text-sm font-semibold">{getStatutLabel(h.nouveauStatut)}</p>
                                  <span className="text-xs text-gray-500">{h.dateModification && new Date(h.dateModification).toLocaleString('fr-FR')}</span>
                                </div>
                                {h.commentaireFr && <p className="text-sm text-gray-600">{h.commentaireFr}</p>}
                                <p className="text-xs text-gray-400 mt-1">{currentLang === 'ar' ? 'بواسطة' : 'Par'} : {h.modifieParNom || '—'}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </>
                    ) : (
                      <p className="text-center text-gray-500 py-8">{currentLang === 'ar' ? 'لا يوجد سجل' : 'Aucun historique'}</p>
                    )}
                  </div>
                )}

                {/* Notes internes */}
                {activeTab === 'notes' && (
                  <div className="space-y-4">
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
                      <p className="text-xs text-yellow-700 flex items-center gap-2">
                        <AlertCircle className="w-4 h-4" />
                        {currentLang === 'ar' ? 'هذه الملاحظات داخلية ولا تظهر للمتقاضي' : 'Ces notes sont internes et ne sont pas visibles par le justiciable'}
                      </p>
                    </div>
                    <textarea value={notesInternes} onChange={(e) => setNotesInternes(e.target.value)}
                      rows="6" className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                      placeholder={currentLang === 'ar' ? 'أضف ملاحظاتك هنا...' : 'Ajoutez vos notes internes ici...'} />
                    <div className="flex items-center gap-3">
                      <button onClick={handleSaveNotes} disabled={savingNotes}
                        className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50">
                        {savingNotes ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span> : <Save className="w-4 h-4" />}
                        {currentLang === 'ar' ? 'حفظ الملاحظات' : 'Enregistrer les notes'}
                      </button>
                      {notesSaved && (
                        <span className="text-sm text-green-600 flex items-center gap-1">
                          <CheckCircle className="w-4 h-4" />
                          {currentLang === 'ar' ? 'تم الحفظ' : 'Enregistré !'}
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default GreffierRecoursDetail;