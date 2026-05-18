// ============================================================
// FICHIER : src/components/Justiciable/RecoursDetail.jsx
// CORRIGÉ : الأسماء بالعربية + رفع الوثائق
// ============================================================
import React, { useState, useEffect, useRef } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import {
  FileText, User, LogOut, LayoutDashboard, Plus,
  ArrowLeft, Download, Calendar, Hash, Upload,
  Clock, CheckCircle, AlertCircle, Users, FileIcon,
  ChevronRight, Search, FolderOpen, XCircle, Send, Bell
} from 'lucide-react';
import LanguageSwitcher from '../Common/LanguageSwitcher';
import { recoursAPI } from '../../services/api';
import armoiriesImg from '../../IMAGES/شعارالمملكة المغربية.png';

const RecoursDetail = () => {
  const { t, i18n } = useTranslation();
  const { user, logout } = useAuth();
  const { id } = useParams();
  const navigate = useNavigate();

  const currentLang = i18n.language === 'ar' ? 'ar' : 'fr';
  const isRTL = currentLang === 'ar';

  const [recours, setRecours] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('details');
  const [uploading, setUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState('');
  const fileInputRef = useRef(null);

  useEffect(() => {
    loadRecoursDetail();
  }, [id]);

  const loadRecoursDetail = async () => {
    try {
      setLoading(true);
      const response = await recoursAPI.getById(id);
      if (response.data) {
        setRecours(response.data);
      }
    } catch (error) {
      console.log('Chargement des détails...');
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      setUploadMessage(currentLang === 'ar' ? 'فقط ملفات PDF مسموحة' : 'Seuls les fichiers PDF sont acceptés');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setUploadMessage(currentLang === 'ar' ? 'حجم الملف كبير جداً (الحد 10 ميغابايت)' : 'Fichier trop volumineux (max 10 Mo)');
      return;
    }

    try {
      setUploading(true);
      setUploadMessage('');
      const formData = new FormData();
      formData.append('file', file);
      formData.append('typeDocument', 'MOYENS_RECOURS');
      formData.append('descriptionFr', file.name);
      formData.append('descriptionAr', file.name);

      await recoursAPI.uploadPiece(id, formData);
      setUploadMessage(currentLang === 'ar' ? 'تم رفع الملف بنجاح' : 'Fichier uploadé avec succès');
      loadRecoursDetail(); // Recharger les détails
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (error) {
      setUploadMessage(currentLang === 'ar' ? 'خطأ في رفع الملف' : 'Erreur lors de l\'upload');
    } finally {
      setUploading(false);
    }
  };

  const handleLogout = () => { logout(); navigate('/login'); };

  const statutSteps = [
    { key: 'BROUILLON', labelFr: 'Brouillon', labelAr: 'مسودة', icon: FileText },
    { key: 'DEPOSE', labelFr: 'Envoyée', labelAr: 'مرسلة', icon: Send },
    { key: 'EN_EXAMEN', labelFr: 'En examen', labelAr: 'قيد الدراسة', icon: Search },
    { key: 'EN_ATTENTE_PIECES', labelFr: 'Pièces requises', labelAr: 'وثائق مطلوبة', icon: AlertCircle },
    { key: 'RECEVABLE', labelFr: 'Acceptée', labelAr: 'مقبولة', icon: CheckCircle },
    { key: 'AUDIENCE_FIXEE', labelFr: 'Audience fixée', labelAr: 'الجلسة محددة', icon: Calendar },
    { key: 'EN_DELIBERE', labelFr: 'En délibéré', labelAr: 'قيد المداولة', icon: Clock },
    { key: 'JUGE', labelFr: 'Ordonnance rendue', labelAr: 'أمر صادر', icon: CheckCircle },
    { key: 'REJETE', labelFr: 'Rejetée', labelAr: 'مرفوضة', icon: XCircle },
  ];

  const getCurrentStepIndex = () => {
    if (!recours) return 0;
    const index = statutSteps.findIndex(s => s.key === recours.statut);
    return index >= 0 ? index : 0;
  };

  const currentStepIndex = getCurrentStepIndex();

  const getStatutLabel = (statut) => {
    const step = statutSteps.find(s => s.key === statut);
    if (!step) return statut;
    return currentLang === 'ar' ? step.labelAr : step.labelFr;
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

  const getStatutBg = (statut) => {
    const bgs = {
      BROUILLON: 'bg-gray-50 border-gray-200',
      DEPOSE: 'bg-blue-50 border-blue-200',
      EN_EXAMEN: 'bg-indigo-50 border-indigo-200',
      EN_ATTENTE_PIECES: 'bg-orange-50 border-orange-200',
      RECEVABLE: 'bg-teal-50 border-teal-200',
      AUDIENCE_FIXEE: 'bg-purple-50 border-purple-200',
      EN_DELIBERE: 'bg-pink-50 border-pink-200',
      JUGE: 'bg-green-50 border-green-200',
      REJETE: 'bg-red-50 border-red-200',
    };
    return bgs[statut] || 'bg-gray-50 border-gray-200';
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      return d.toLocaleDateString(currentLang === 'ar' ? 'ar-MA' : 'fr-FR', {
        year: 'numeric', month: 'long', day: 'numeric'
      });
    } catch { return dateStr; }
  };

  const formatDateTime = (dateStr) => {
    if (!dateStr) return '—';
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      return d.toLocaleString(currentLang === 'ar' ? 'ar-MA' : 'fr-FR', {
        year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
      });
    } catch { return dateStr; }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-white to-slate-100">
        <div className="text-center">
          <div className="w-14 h-14 border-4 border-primary/30 border-t-primary rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-500 text-lg">{currentLang === 'ar' ? 'جار التحميل...' : 'Chargement...'}</p>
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
            <div className="flex items-center gap-4">
              <img src={armoiriesImg} alt="Armoiries du Maroc" className="h-14 w-auto" />
              <div>
                <h1 className="text-lg font-bold text-primary leading-tight">
                  {currentLang === 'ar' ? 'منصة الطلبات الإلكترونية للنيابة العامة' : 'Plateforme des Réquisitions Électroniques du Parquet'}
                </h1>
                <p className="text-sm text-gray-500 leading-tight">
                  {currentLang === 'ar' ? 'إلكترونيات النيابة العامة' : 'Électroniques du Parquet'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <LanguageSwitcher />
              <div className="flex items-center gap-3 pl-4 border-l border-gray-200">
                <div className={isRTL ? 'text-right' : 'text-left'}>
                  <p className="text-sm font-medium text-gray-800">
                    {currentLang === 'ar' 
                      ? `${user?.prenomAr || user?.prenomFr} ${user?.nomAr || user?.nomFr}`
                      : `${user?.prenomFr} ${user?.nomFr}`
                    }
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

      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 bg-white border-r border-gray-200 min-h-[calc(100vh-73px)] p-4">
          <nav className="space-y-1">
            <Link to="/dashboard" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg">
              <LayoutDashboard className="w-5 h-5" /><span>{t('dashboard')}</span>
            </Link>
            <Link to="/recours" className="flex items-center gap-3 px-4 py-3 bg-primary/10 text-primary rounded-lg font-medium">
              <FileText className="w-5 h-5" /><span>{currentLang === 'ar' ? 'ملفاتي' : 'Mes dossiers'}</span>
            </Link>
            <Link to="/recours/new" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg">
              <Plus className="w-5 h-5" /><span>{currentLang === 'ar' ? 'ملف جديد' : 'Nouveau dossier'}</span>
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

        {/* Contenu principal */}
        <main className="flex-1 p-6">
          <div className="max-w-5xl mx-auto">
            <button
              onClick={() => navigate('/recours')}
              className="flex items-center gap-2 text-gray-600 hover:text-primary mb-6 transition-colors"
            >
              {isRTL ? <ChevronRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
              <span>{currentLang === 'ar' ? 'العودة إلى القائمة' : 'Retour à la liste'}</span>
            </button>

            {/* Info dossier */}
            {recours?.dossierId && (
              <div className={`mb-4 p-3 rounded-lg border flex items-center gap-3 ${getStatutBg(recours?.statut)}`}>
                <FolderOpen className="w-5 h-5 text-primary flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-gray-800">
                    {currentLang === 'ar' ? 'الملف' : 'Dossier'} : {recours?.dossierTitreFr || recours?.dossierTitreAr || `DOS-${recours?.dossierId}`}
                  </p>
                  <p className="text-xs text-gray-500">{recours?.dossierNumero || ''}</p>
                </div>
              </div>
            )}

            {/* En-tête réquisition */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                    <Hash className="w-6 h-6 text-primary" />
                    {recours?.numeroRecours || `Réquisition #${id}`}
                  </h1>
                  <p className="text-gray-500 mt-1 flex items-center gap-2">
                    <span>{currentLang === 'ar' ? 'النوع' : 'Type'} :</span>
                    <span className="font-medium">
                      {currentLang === 'ar' 
                        ? (recours?.typeRecoursLibelleAr || recours?.typeRecoursLibelleFr || '—')
                        : (recours?.typeRecoursLibelleFr || '—')
                      }
                    </span>
                    {recours?.typeRecoursCode && (
                      <span className="text-xs bg-gray-100 px-2 py-0.5 rounded font-mono">({recours.typeRecoursCode})</span>
                    )}
                  </p>
                  {recours?.chambre && (
                    <p className="text-xs text-gray-400 mt-1">
                      {currentLang === 'ar' ? 'الغرفة' : 'Chambre'} : {recours.chambre}
                    </p>
                  )}
                </div>
                <span className={`px-4 py-2 rounded-full text-sm font-semibold border self-start ${getStatutColor(recours?.statut)}`}>
                  {getStatutLabel(recours?.statut)}
                </span>
              </div>
            </div>

            {/* Diagramme de suivi */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
              <h2 className="font-semibold text-gray-900 mb-6 flex items-center gap-2">
                <Clock className="w-5 h-5 text-primary" />
                {currentLang === 'ar' ? 'تتبع حالة الطلب' : 'Suivi de l\'état de la réquisition'}
              </h2>
              <div className="relative">
                <div className="absolute top-5 left-0 right-0 h-1 bg-gray-200 rounded-full">
                  <div className="h-full bg-primary rounded-full transition-all duration-500"
                    style={{ width: `${Math.min((currentStepIndex / (statutSteps.length - 1)) * 100, 100)}%` }}></div>
                </div>
                <div className="relative flex justify-between overflow-x-auto pb-4">
                  {statutSteps.map((step, index) => {
                    const StepIcon = step.icon;
                    const isActive = index <= currentStepIndex;
                    const isCurrent = index === currentStepIndex;
                    return (
                      <div key={step.key} className="flex flex-col items-center flex-shrink-0 px-1">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center z-10 border-2 transition-all ${
                          isActive ? 'bg-primary text-white border-primary shadow-md' : 'bg-white text-gray-400 border-gray-300'
                        } ${isCurrent ? 'ring-4 ring-primary/20 scale-110' : ''}`}>
                          <StepIcon className="w-5 h-5" />
                        </div>
                        <span className={`text-[10px] sm:text-xs mt-2 text-center max-w-[70px] sm:max-w-[90px] leading-tight ${
                          isActive ? 'text-primary font-semibold' : 'text-gray-400'}`}>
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
              <div className="flex border-b border-gray-200 overflow-x-auto">
                {[
                  { key: 'details', labelFr: 'Détails', labelAr: 'التفاصيل', icon: FileText },
                  { key: 'parties', labelFr: 'Parties', labelAr: 'الأطراف', icon: Users },
                  { key: 'pieces', labelFr: 'Pièces jointes', labelAr: 'الوثائق', icon: FileIcon },
                  { key: 'historique', labelFr: 'Historique', labelAr: 'السجل', icon: Clock },
                ].map(tab => {
                  const TabIcon = tab.icon;
                  return (
                    <button key={tab.key} onClick={() => setActiveTab(tab.key)}
                      className={`flex items-center gap-2 px-4 sm:px-6 py-3 text-sm font-medium transition-all border-b-2 flex-shrink-0 ${
                        activeTab === tab.key
                          ? 'border-primary text-primary bg-primary/5'
                          : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}>
                      <TabIcon className="w-4 h-4" />
                      <span className="hidden sm:inline">{currentLang === 'ar' ? tab.labelAr : tab.labelFr}</span>
                    </button>
                  );
                })}
              </div>

              <div className="p-4 sm:p-6">
                {/* Onglet Détails */}
                {activeTab === 'details' && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="bg-gray-50 rounded-lg p-5 border border-gray-100">
                        <h3 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
                          <Hash className="w-4 h-4 text-primary" />
                          {currentLang === 'ar' ? 'القرار المطعون فيه' : 'Décision attaquée'}
                        </h3>
                        <dl className="space-y-3 text-sm">
                          <div className="flex justify-between items-center py-1 border-b border-gray-100">
                            <dt className="text-gray-500">{currentLang === 'ar' ? 'الرقم' : 'Numéro'}</dt>
                            <dd className="text-gray-900 font-medium font-mono">{recours?.numeroDecisionAttaque || '—'}</dd>
                          </div>
                          <div className="flex justify-between items-center py-1 border-b border-gray-100">
                            <dt className="text-gray-500">{currentLang === 'ar' ? 'التاريخ' : 'Date'}</dt>
                            <dd className="text-gray-900">{formatDate(recours?.dateDecisionAttaque)}</dd>
                          </div>
                          <div className="flex justify-between items-center py-1">
                            <dt className="text-gray-500">{currentLang === 'ar' ? 'المحكمة المصدرة' : 'Juridiction source'}</dt>
                            <dd className="text-gray-900 text-right max-w-[60%]">
                              {currentLang === 'ar' 
                                ? (recours?.juridictionSourceAr || recours?.juridictionSourceFr || '—')
                                : (recours?.juridictionSourceFr || '—')}
                            </dd>
                          </div>
                        </dl>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-5 border border-gray-100">
                        <h3 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-primary" />
                          {currentLang === 'ar' ? 'معلومات إضافية' : 'Informations complémentaires'}
                        </h3>
                        <dl className="space-y-3 text-sm">
                          <div className="flex justify-between items-center py-1 border-b border-gray-100">
                            <dt className="text-gray-500">{currentLang === 'ar' ? 'تاريخ الإيداع' : 'Date de dépôt'}</dt>
                            <dd className="text-gray-900">{formatDateTime(recours?.dateDepot)}</dd>
                          </div>
                          <div className="flex justify-between items-center py-1 border-b border-gray-100">
                            <dt className="text-gray-500">{currentLang === 'ar' ? 'الجلسة' : 'Audience'}</dt>
                            <dd className="text-gray-900 font-medium">{formatDate(recours?.dateAudience)}</dd>
                          </div>
                          <div className="flex justify-between items-center py-1">
                            <dt className="text-gray-500">{currentLang === 'ar' ? 'تاريخ الحكم' : 'Date jugement'}</dt>
                            <dd className="text-gray-900 font-medium">{formatDate(recours?.dateJugement)}</dd>
                          </div>
                        </dl>
                      </div>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-5 border border-gray-100">
                      <h3 className="text-sm font-semibold text-gray-700 mb-4">
                        {currentLang === 'ar' ? 'أسباب الطلب' : 'Moyens de la réquisition'}
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-white rounded-lg p-4 border border-gray-100">
                          <p className="text-xs text-gray-400 mb-2 font-medium">{currentLang === 'ar' ? 'بالفرنسية' : 'Français'}</p>
                          <p className="text-sm text-gray-800 whitespace-pre-wrap leading-relaxed">{recours?.moyensRecoursFr || '—'}</p>
                        </div>
                        <div className="bg-white rounded-lg p-4 border border-gray-100">
                          <p className="text-xs text-gray-400 mb-2 font-medium">{currentLang === 'ar' ? 'بالعربية' : 'Arabe'}</p>
                          <p className="text-sm text-gray-800 whitespace-pre-wrap leading-relaxed text-right" dir="rtl">{recours?.moyensRecoursAr || '—'}</p>
                        </div>
                      </div>
                    </div>
                    {(recours?.statut === 'JUGE' || recours?.statut === 'REJETE') && (
                      <div className={`rounded-lg p-5 border ${recours?.statut === 'JUGE' ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
                        <h3 className={`text-sm font-semibold mb-4 flex items-center gap-2 ${recours?.statut === 'JUGE' ? 'text-green-800' : 'text-red-800'}`}>
                          {recours?.statut === 'JUGE' ? <CheckCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                          {currentLang === 'ar' ? 'القرار النهائي' : 'Décision finale'}
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="bg-white rounded-lg p-4 border border-gray-100">
                            <p className="text-xs text-gray-400 mb-2">{currentLang === 'ar' ? 'بالفرنسية' : 'Français'}</p>
                            <p className="text-sm text-gray-800 whitespace-pre-wrap leading-relaxed">{recours?.decisionFinaleFr || '—'}</p>
                          </div>
                          <div className="bg-white rounded-lg p-4 border border-gray-100">
                            <p className="text-xs text-gray-400 mb-2">{currentLang === 'ar' ? 'بالعربية' : 'Arabe'}</p>
                            <p className="text-sm text-gray-800 whitespace-pre-wrap leading-relaxed text-right" dir="rtl">{recours?.decisionFinaleAr || '—'}</p>
                          </div>
                        </div>
                        {recours?.fichierDecision && (
                          <a href={recours.fichierDecision} target="_blank" rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 mt-4 px-4 py-2 bg-primary text-white text-sm rounded-lg hover:bg-primary-dark">
                            <Download className="w-4 h-4" />
                            {currentLang === 'ar' ? 'تحميل القرار PDF' : 'Télécharger la décision PDF'}
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* ✅ Onglet Parties - CORRIGÉ avec noms arabes */}
                {activeTab === 'parties' && (
                  <div className="space-y-4">
                    {recours?.appelants?.length > 0 && (
                      <div>
                        <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                          <Users className="w-4 h-4 text-blue-600" />
                          {currentLang === 'ar' ? 'المستأنفون' : 'Appelants'} ({recours.appelants.length})
                        </h3>
                        <div className="space-y-2">
                          {recours.appelants.map((a, i) => (
                            <div key={i} className="flex items-center justify-between p-3 bg-blue-50 rounded-lg border border-blue-100">
                              <div>
                                {/* ✅ عرض الاسم حسب اللغة */}
                                <p className="font-medium text-sm text-blue-900">
                                  {currentLang === 'ar' 
                                    ? `${a.prenomAr || a.prenomFr} ${a.nomAr || a.nomFr}`
                                    : `${a.prenomFr} ${a.nomFr}`
                                  }
                                </p>
                                <p className="text-xs text-blue-700">
                                  {a.cin && `CIN: ${a.cin}`} 
                                  {a.qualiteFr && ` • ${currentLang === 'ar' ? (a.qualiteAr || a.qualiteFr) : a.qualiteFr}`}
                                  {a.estMajeur === false && ` • ${currentLang === 'ar' ? 'قاصر' : 'Mineur'}`}
                                </p>
                                {a.estMajeur === false && a.tuteurNomFr && (
                                  <p className="text-xs text-blue-500 mt-1">
                                    {currentLang === 'ar' ? 'الولي' : 'Tuteur'}: {currentLang === 'ar' 
                                      ? `${a.tuteurPrenomAr || a.tuteurPrenomFr} ${a.tuteurNomAr || a.tuteurNomFr}`
                                      : `${a.tuteurPrenomFr} ${a.tuteurNomFr}`
                                    } ({a.tuteurCin})
                                  </p>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {recours?.accuses?.length > 0 && (
                      <div>
                        <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                          <Users className="w-4 h-4 text-red-600" />
                          {currentLang === 'ar' ? 'المتهمون' : 'Accusés'} ({recours.accuses.length})
                        </h3>
                        <div className="space-y-2">
                          {recours.accuses.map((a, i) => (
                            <div key={i} className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-100">
                              <div>
                                {/* ✅ عرض الاسم حسب اللغة */}
                                <p className="font-medium text-sm text-red-900">
                                  {currentLang === 'ar' 
                                    ? `${a.prenomAr || a.prenomFr} ${a.nomAr || a.nomFr}`
                                    : `${a.prenomFr} ${a.nomFr}`
                                  }
                                </p>
                                <p className="text-xs text-red-700">
                                  {a.cin && `CIN: ${a.cin}`}
                                  {a.situationPenale && ` • ${a.situationPenale}`}
                                  {a.lieuDetention && ` • ${a.lieuDetention}`}
                                  {a.estMajeur === false && ` • ${currentLang === 'ar' ? 'قاصر' : 'Mineur'}`}
                                </p>
                                {a.qualificationFr && (
                                  <p className="text-xs text-red-500 mt-1">
                                    {currentLang === 'ar' ? (a.qualificationAr || a.qualificationFr) : a.qualificationFr}
                                  </p>
                                )}
                                {a.estMajeur === false && a.tuteurNomFr && (
                                  <p className="text-xs text-red-500 mt-1">
                                    {currentLang === 'ar' ? 'الولي' : 'Tuteur'}: {currentLang === 'ar' 
                                      ? `${a.tuteurPrenomAr || a.tuteurPrenomFr} ${a.tuteurNomAr || a.tuteurNomFr}`
                                      : `${a.tuteurPrenomFr} ${a.tuteurNomFr}`
                                    } ({a.tuteurCin})
                                  </p>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {recours?.temoins?.length > 0 && (
                      <div>
                        <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                          <Users className="w-4 h-4 text-gray-600" />
                          {currentLang === 'ar' ? 'الشهود' : 'Témoins'} ({recours.temoins.length})
                        </h3>
                        <div className="space-y-2">
                          {recours.temoins.map((t, i) => (
                            <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200">
                              <div>
                                {/* ✅ عرض الاسم حسب اللغة */}
                                <p className="font-medium text-sm text-gray-900">
                                  {currentLang === 'ar' 
                                    ? `${t.prenomAr || t.prenomFr} ${t.nomAr || t.nomFr}`
                                    : `${t.prenomFr} ${t.nomFr}`
                                  }
                                </p>
                                <p className="text-xs text-gray-600">
                                  {t.cin && `CIN: ${t.cin}`}
                                  {t.professionFr && ` • ${currentLang === 'ar' ? (t.professionAr || t.professionFr) : t.professionFr}`}
                                  {t.telephone && ` • Tél: ${t.telephone}`}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {(!recours?.appelants?.length && !recours?.accuses?.length && !recours?.temoins?.length) && (
                      <div className="text-center py-12">
                        <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-500">{currentLang === 'ar' ? 'لا توجد أطراف مسجلة' : 'Aucune partie enregistrée'}</p>
                      </div>
                    )}
                  </div>
                )}

                {/* ✅ Onglet Pièces jointes - AVEC UPLOAD */}
                {activeTab === 'pieces' && (
                  <div>
                    {/* Bouton d'upload */}
                    <div className="mb-6">
                      <input 
                        type="file" 
                        ref={fileInputRef}
                        onChange={handleFileUpload} 
                        accept=".pdf" 
                        className="hidden" 
                      />
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        disabled={uploading}
                        className="flex items-center gap-2 px-4 py-2.5 bg-primary text-white rounded-lg hover:bg-primary-dark disabled:opacity-50 transition-colors"
                      >
                        {uploading ? (
                          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        ) : (
                          <Upload className="w-4 h-4" />
                        )}
                        <span className="text-sm">
                          {uploading 
                            ? (currentLang === 'ar' ? 'جار الرفع...' : 'Upload en cours...')
                            : (currentLang === 'ar' ? 'رفع وثيقة جديدة' : 'Uploader un document')
                          }
                        </span>
                      </button>
                      {uploadMessage && (
                        <p className={`text-xs mt-2 ${uploadMessage.includes('Erreur') || uploadMessage.includes('خطأ') ? 'text-red-600' : 'text-green-600'}`}>
                          {uploadMessage}
                        </p>
                      )}
                      <p className="text-xs text-gray-400 mt-1">
                        {currentLang === 'ar' ? 'PDF فقط - الحد الأقصى 10 ميغابايت' : 'PDF uniquement - Max 10 Mo'}
                      </p>
                    </div>

                    {/* Liste des pièces */}
                    {recours?.piecesJointes?.length > 0 ? (
                      <div className="space-y-3">
                        {recours.piecesJointes.map((p, i) => (
                          <div key={i} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200 hover:bg-gray-100 transition-colors">
                            <div className="flex items-center gap-3">
                              <FileIcon className="w-8 h-8 text-red-500 flex-shrink-0" />
                              <div>
                                <p className="font-medium text-sm text-gray-900">{p.nomFichier}</p>
                                <p className="text-xs text-gray-500">
                                  {p.typeDocument && `${p.typeDocument} • `}
                                  {p.tailleOctets && `${(p.tailleOctets / 1024).toFixed(1)} Ko • `}
                                  {p.dateUpload && formatDate(p.dateUpload)}
                                </p>
                                {p.descriptionFr && (
                                  <p className="text-xs text-gray-400 mt-0.5">{p.descriptionFr}</p>
                                )}
                              </div>
                            </div>
                            <a 
                              href={`/api/recours/${id}/pieces/${p.id}/download`}
                              download
                              className="p-2 text-primary hover:bg-primary/10 rounded-lg flex-shrink-0"
                              title={currentLang === 'ar' ? 'تحميل' : 'Télécharger'}
                            >
                              <Download className="w-5 h-5" />
                            </a>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-12">
                        <FileIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-500">{currentLang === 'ar' ? 'لا توجد وثائق مرفقة' : 'Aucune pièce jointe'}</p>
                      </div>
                    )}
                  </div>
                )}

                {/* Onglet Historique */}
                {activeTab === 'historique' && (
                  <div>
                    {recours?.historique?.length > 0 ? (
                      <div className="relative pl-4">
                        <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200"></div>
                        <div className="space-y-6">
                          {recours.historique.map((h, i) => (
                            <div key={i} className="relative pl-10">
                              <div className="absolute left-1.5 top-1.5 w-3 h-3 rounded-full bg-primary border-2 border-white shadow"></div>
                              <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                                <div className="flex items-center justify-between mb-2">
                                  <p className="text-sm font-semibold text-gray-900">{getStatutLabel(h.nouveauStatut)}</p>
                                  <span className="text-xs text-gray-500">{formatDateTime(h.dateModification)}</span>
                                </div>
                                {h.commentaireFr && <p className="text-sm text-gray-600">{h.commentaireFr}</p>}
                                {h.commentaireAr && <p className="text-sm text-gray-600 text-right mt-1" dir="rtl">{h.commentaireAr}</p>}
                                <p className="text-xs text-gray-400 mt-2">
                                  {currentLang === 'ar' ? 'بواسطة' : 'Par'} : {h.modifieParNom || '—'}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-12">
                        <Clock className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-500">{currentLang === 'ar' ? 'لا يوجد سجل تغييرات' : 'Aucun historique'}</p>
                      </div>
                    )}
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

export default RecoursDetail;