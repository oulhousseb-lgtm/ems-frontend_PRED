// ============================================================
// FICHIER : src/components/Greffier/GreffierRecoursDetail.jsx
// CORRIGÉ : Search dans imports + تبسيط + Ajout suppression
// ============================================================
import React, { useState, useEffect, useRef } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import {
  FileText, User, LogOut, LayoutDashboard, AlertCircle,
  ArrowLeft, Download, Calendar, Hash, Eye,
  Clock, CheckCircle, Users, FileIcon, ChevronRight,
  TrendingUp, Edit, Save, Send, Upload, X, Search, FolderOpen, XCircle,
  MapPin, Briefcase, Phone, Shield, BookOpen, Gavel, UserCheck, UserX,
  Trash2, AlertTriangle, MessageSquare
} from 'lucide-react';
import LanguageSwitcher from '../Common/LanguageSwitcher';
import { greffierAPI, recoursAPI } from '../../services/api';
import armoiriesImg from '../../IMAGES/شعارالمملكة المغربية.png';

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

  // Modals
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [showDemandeModal, setShowDemandeModal] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showDecisionModal, setShowDecisionModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [newStatus, setNewStatus] = useState('');
  const [statusComment, setStatusComment] = useState('');
  const [dateAudience, setDateAudience] = useState('');
  const [updating, setUpdating] = useState(false);
  const [demandeMessageFr, setDemandeMessageFr] = useState('');
  const [demandeMessageAr, setDemandeMessageAr] = useState('');
  const [delaiJour, setDelaiJour] = useState(15);
  const [sending, setSending] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState('');
  const fileInputRef = useRef(null);

  // Décision finale
  const [decisionFr, setDecisionFr] = useState('');
  const [decisionAr, setDecisionAr] = useState('');
  const [dateJugement, setDateJugement] = useState('');
  const [typeDecision, setTypeDecision] = useState('CONTRADICTOIRE');
  const [presidentNom, setPresidentNom] = useState('');
  const [membre1Nom, setMembre1Nom] = useState('');
  const [membre2Nom, setMembre2Nom] = useState('');
  const [representantMinistere, setRepresentantMinistere] = useState('');
  const [greffierAudience, setGreffierAudience] = useState('');
  const [savingDecision, setSavingDecision] = useState(false);

  // Suppression
  const [deleting, setDeleting] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState('');
  const [deleteError, setDeleteError] = useState('');

  useEffect(() => { loadRecoursDetail(); }, [id]);

  const loadRecoursDetail = async () => {
    try {
      const response = await greffierAPI.getRecoursDetail(id);
      if (response.data) {
        setRecours(response.data);
        setNotesInternes(response.data.notesInternes || '');
        setNewStatus(response.data.statut || 'DEPOSE');
        setDateAudience(response.data.dateAudience || response.data.date_audience || '');
        setDecisionFr(response.data.decisionFinaleFr || '');
        setDecisionAr(response.data.decisionFinaleAr || '');
        setDateJugement(response.data.dateJugement || response.data.date_jugement || '');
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
    try { await greffierAPI.ajouterNotes(id, notesInternes); setNotesSaved(true); setTimeout(() => setNotesSaved(false), 3000); }
    catch (error) { console.error('Erreur:', error); }
    finally { setSavingNotes(false); }
  };

  const handleChangeStatus = async () => {
    if (!newStatus) return;
    setUpdating(true);
    try {
      await greffierAPI.changerStatut(id, { nouveauStatut: newStatus, commentaireFr: statusComment, commentaireAr: statusComment, dateAudience: dateAudience || null });
      setShowStatusModal(false); loadRecoursDetail();
    } catch (error) { console.error('Erreur:', error); }
    finally { setUpdating(false); }
  };

  const handleSendDemande = async () => {
    if (!demandeMessageFr.trim()) return;
    setSending(true);
    try { await greffierAPI.demanderPieces(id, { messageFr: demandeMessageFr, messageAr: demandeMessageAr || demandeMessageFr, delaiJour }); setShowDemandeModal(false); }
    catch (error) { console.error('Erreur:', error); }
    finally { setSending(false); }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== 'application/pdf') { setUploadMessage('PDF uniquement'); return; }
    setUploading(true);
    try {
      const formData = new FormData(); formData.append('file', file); formData.append('typeDocument', 'MOYENS_RECOURS');
      await recoursAPI.uploadPiece(id, formData);
      setUploadMessage('✓ Upload réussi'); setTimeout(() => { setShowUploadModal(false); loadRecoursDetail(); }, 1000);
    } catch (error) { setUploadMessage('✗ Erreur'); }
    finally { setUploading(false); }
  };

const handleSaveDecision = async () => {
    setSavingDecision(true);
    try {
        const fullDecisionFr = `[${typeDecision}]\n\n${decisionFr}`;
        const fullDecisionAr = `[${currentLang === 'ar' ? getTypeDecisionLabel(typeDecision) : typeDecision}]\n\n${decisionAr || decisionFr}`;
        
        await greffierAPI.changerStatut(id, {
            nouveauStatut: 'JUGE',
            commentaireFr: fullDecisionFr,
            commentaireAr: fullDecisionAr,
            dateAudience: dateAudience || null,
            presidentNom: presidentNom,
            membre1Nom: membre1Nom,
            membre2Nom: membre2Nom,
            representantMinistere: representantMinistere,
            greffierAudience: greffierAudience,
            decisionFinaleFr: fullDecisionFr,
            decisionFinaleAr: fullDecisionAr
        });
        
        setShowDecisionModal(false); 
        loadRecoursDetail();
    } catch (error) { 
        console.error('Erreur:', error);
        alert(currentLang === 'ar' ? 'خطأ في إصدار القرار' : 'Erreur lors du rendu de la décision');
    } finally { 
        setSavingDecision(false); 
    }
};

  const handleDeleteRecours = async () => {
    if (deleteConfirmation !== recours?.numeroRecours) {
      setDeleteError(currentLang === 'ar' 
        ? 'رقم الطعن غير متطابق' 
        : 'Le numéro de recours ne correspond pas');
      return;
    }

    setDeleting(true);
    setDeleteError('');

    try {
      await greffierAPI.deleteRecours(id);
      navigate('/greffier/recours', { 
        state: { 
          message: currentLang === 'ar' 
            ? `تم حذف الطعن ${recours?.numeroRecours} بنجاح` 
            : `Recours ${recours?.numeroRecours} supprimé avec succès`,
          type: 'success'
        } 
      });
    } catch (error) {
      console.error('Erreur suppression:', error);
      setDeleteError(currentLang === 'ar'
        ? 'حدث خطأ أثناء الحذف'
        : 'Erreur lors de la suppression');
    } finally {
      setDeleting(false);
    }
  };

  const statutSteps = [
    { key: 'BROUILLON', labelFr: 'Brouillon', labelAr: 'مسودة', icon: FileText },
    { key: 'DEPOSE', labelFr: 'Envoyée', labelAr: 'مرسلة', icon: Send },
    { key: 'EN_EXAMEN', labelFr: 'En examen', labelAr: 'قيد الدراسة', icon: Search },
    { key: 'EN_ATTENTE_PIECES', labelFr: 'Pièces requises', labelAr: 'وثائق مطلوبة', icon: AlertCircle },
    { key: 'RECEVABLE', labelFr: 'Acceptée', labelAr: 'مقبولة', icon: CheckCircle },
    { key: 'AUDIENCE_FIXEE', labelFr: 'Audience fixée', labelAr: 'الجلسة محددة', icon: Calendar },
    { key: 'EN_DELIBERE', labelFr: 'En délibéré', labelAr: 'قيد المداولة', icon: Clock },
    { key: 'JUGE', labelFr: 'Ordonnance', labelAr: 'أمر صادر', icon: CheckCircle },
    { key: 'REJETE', labelFr: 'Rejetée', labelAr: 'مرفوضة', icon: XCircle },
  ];

  const getCurrentStepIndex = () => recours ? statutSteps.findIndex(s => s.key === recours.statut) : 0;
  const getStatutLabel = (s) => { const step = statutSteps.find(x => x.key === s); return step ? (currentLang === 'ar' ? step.labelAr : step.labelFr) : s; };
  const getStatutColor = (s) => {
    const c = { DEPOSE: 'bg-blue-50 text-blue-700', EN_EXAMEN: 'bg-indigo-50 text-indigo-700', EN_ATTENTE_PIECES: 'bg-orange-50 text-orange-700', AUDIENCE_FIXEE: 'bg-purple-50 text-purple-700', JUGE: 'bg-green-50 text-green-700', REJETE: 'bg-red-50 text-red-700' };
    return c[s] || 'bg-gray-100 text-gray-700';
  };

  const typeDecisionOptions = [
    { value: 'CONTRADICTOIRE', labelFr: 'Contradictoire', labelAr: 'حضوري' },
    { value: 'PAR_DEFAUT', labelFr: 'Par défaut', labelAr: 'غيابي' },
    { value: 'REPUTE_CONTRADICTOIRE', labelFr: 'Réputé contradictoire', labelAr: 'بمثابة حضوري' },
  ];
  const getTypeDecisionLabel = (v) => { const o = typeDecisionOptions.find(x => x.value === v); return o ? (currentLang === 'ar' ? o.labelAr : o.labelFr) : v; };

  const formatDate = (d) => { if (!d) return '—'; try { return new Date(d).toLocaleDateString(currentLang === 'ar' ? 'ar-MA' : 'fr-FR', { year: 'numeric', month: 'long', day: 'numeric' }); } catch { return d; } };
  const formatDateTime = (d) => { if (!d) return '—'; try { return new Date(d).toLocaleString(currentLang === 'ar' ? 'ar-MA' : 'fr-FR', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' }); } catch { return d; } };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin"></div></div>;

  const currentStepIndex = getCurrentStepIndex();

  // Helper pour afficher les infos d'une partie
  const renderPartieCard = (p, typePartie) => {
    const styles = {
      appelant: { bg: 'bg-blue-50', border: 'border-blue-100', text: 'text-blue-600', title: 'text-blue-800' },
      accuse:   { bg: 'bg-red-50', border: 'border-red-100', text: 'text-red-600', title: 'text-red-800' },
      victime:  { bg: 'bg-green-50', border: 'border-green-100', text: 'text-green-600', title: 'text-green-800' },
      temoin:   { bg: 'bg-gray-50', border: 'border-gray-200', text: 'text-gray-600', title: 'text-gray-800' },
    };
    const s = styles[typePartie] || styles.temoin;

    return (
      <div className={`bg-white rounded-lg p-4 border ${s.border}`}>
        <p className="font-semibold text-gray-900 text-base">
          {currentLang === 'ar' 
            ? `${p.prenomAr || p.prenomFr} ${p.nomAr || p.nomFr}`
            : `${p.prenomFr} ${p.nomFr}`
          }
        </p>
        
        <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-2 mt-3 text-xs text-gray-600">
          {p.cin && (
            <span className="flex items-center gap-1.5">
              <Shield className="w-3 h-3 text-gray-400 flex-shrink-0" />
              <span><span className="text-gray-400">CIN:</span> {p.cin}</span>
            </span>
          )}
          {p.dateNaissance && (
            <span className="flex items-center gap-1.5">
              <Calendar className="w-3 h-3 text-gray-400 flex-shrink-0" />
              <span>{formatDate(p.dateNaissance)}</span>
            </span>
          )}
          <span className="flex items-center gap-1.5">
            <UserCheck className="w-3 h-3 text-gray-400 flex-shrink-0" />
            <span>{p.estMajeur !== false ? (currentLang === 'ar' ? 'بالغ' : 'Majeur') : (currentLang === 'ar' ? 'قاصر' : 'Mineur')}</span>
          </span>
          {p.genre && (
            <span className="flex items-center gap-1.5">
              <Users className="w-3 h-3 text-gray-400 flex-shrink-0" />
              <span>{p.genre === 'HOMME' ? (currentLang === 'ar' ? 'ذكر' : 'Homme') : (currentLang === 'ar' ? 'أنثى' : 'Femme')}</span>
            </span>
          )}
          {p.lieuNaissanceFr && (
            <span className="flex items-center gap-1.5 col-span-2">
              <MapPin className="w-3 h-3 text-gray-400 flex-shrink-0" />
              <span>{currentLang === 'ar' ? (p.lieuNaissanceAr || p.lieuNaissanceFr) : p.lieuNaissanceFr}</span>
            </span>
          )}
          {p.situationFamiliale && (
            <span className="flex items-center gap-1.5">
              <Users className="w-3 h-3 text-gray-400 flex-shrink-0" />
              <span>{p.situationFamiliale}</span>
            </span>
          )}
          {p.professionFr && (
            <span className="flex items-center gap-1.5 col-span-2">
              <Briefcase className="w-3 h-3 text-gray-400 flex-shrink-0" />
              <span>{currentLang === 'ar' ? (p.professionAr || p.professionFr) : p.professionFr}</span>
            </span>
          )}
          {p.adresseFr && (
            <span className="flex items-center gap-1.5 col-span-2 md:col-span-3">
              <MapPin className="w-3 h-3 text-gray-400 flex-shrink-0" />
              <span>{currentLang === 'ar' ? (p.adresseAr || p.adresseFr) : p.adresseFr}</span>
            </span>
          )}
          {p.qualiteFr && (
            <span className="flex items-center gap-1.5 col-span-2">
              <UserCheck className="w-3 h-3 text-gray-400 flex-shrink-0" />
              <span className={`font-medium ${s.text}`}>{currentLang === 'ar' ? (p.qualiteAr || p.qualiteFr) : p.qualiteFr}</span>
            </span>
          )}
          {p.situationPenale && (
            <span className="flex items-center gap-1.5">
              <AlertCircle className="w-3 h-3 text-gray-400 flex-shrink-0" />
              <span className="font-medium">{p.situationPenale}</span>
            </span>
          )}
          {p.lieuDetention && (
            <span className="flex items-center gap-1.5 col-span-2">
              <MapPin className="w-3 h-3 text-red-400 flex-shrink-0" />
              <span className="text-red-600">{p.lieuDetention}</span>
            </span>
          )}
          {p.qualificationFr && (
            <span className={`flex items-center gap-1.5 col-span-2 md:col-span-3 font-medium ${s.text}`}>
              <BookOpen className="w-3 h-3 flex-shrink-0" />
              <span>{currentLang === 'ar' ? (p.qualificationAr || p.qualificationFr) : p.qualificationFr}</span>
            </span>
          )}
          {p.naturePrejudice && (
            <span className="flex items-center gap-1.5">
              <AlertCircle className="w-3 h-3 text-gray-400 flex-shrink-0" />
              <span className="font-medium">{p.naturePrejudice}</span>
            </span>
          )}
          {p.descriptionPrejudiceFr && (
            <span className="flex items-start gap-1.5 col-span-2 md:col-span-3">
              <FileText className="w-3 h-3 text-gray-400 flex-shrink-0 mt-0.5" />
              <span>{currentLang === 'ar' ? (p.descriptionPrejudiceAr || p.descriptionPrejudiceFr) : p.descriptionPrejudiceFr}</span>
            </span>
          )}
          {p.telephone && (
            <span className="flex items-center gap-1.5">
              <Phone className="w-3 h-3 text-gray-400 flex-shrink-0" />
              <span>{p.telephone}</span>
            </span>
          )}
          {p.temoignageFr && (
            <span className="flex items-start gap-1.5 col-span-2 md:col-span-3">
              <MessageSquare className="w-3 h-3 text-gray-400 flex-shrink-0 mt-0.5" />
              <span className="italic">{currentLang === 'ar' ? (p.temoignageAr || p.temoignageFr) : p.temoignageFr}</span>
            </span>
          )}
        </div>
        
        {p.estMajeur === false && p.tuteurNomFr && (
          <div className={`mt-3 pt-3 border-t ${s.border}`}>
            <p className={`text-xs font-semibold ${s.text} mb-1`}>
              {currentLang === 'ar' ? 'معلومات الولي' : 'Informations du tuteur'}
            </p>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-gray-500">
              <span>
                {currentLang === 'ar' 
                  ? `${p.tuteurPrenomAr || p.tuteurPrenomFr} ${p.tuteurNomAr || p.tuteurNomFr}`
                  : `${p.tuteurPrenomFr} ${p.tuteurNomFr}`
                }
              </span>
              {p.tuteurCin && <span>CIN: {p.tuteurCin}</span>}
            </div>
          </div>
        )}
      </div>
    );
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
                <h1 className="text-lg font-bold text-primary leading-tight">{currentLang === 'ar' ? 'منصة الطلبات الإلكترونية للنيابة العامة' : 'Plateforme des Réquisitions Électroniques du Parquet'}</h1>
                <p className="text-sm text-gray-500">{currentLang === 'ar' ? 'فضاء كاتب الضبط' : 'Espace Greffier'}</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <LanguageSwitcher />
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
            <Link to="/greffier/recours" className="flex items-center gap-3 px-4 py-3 bg-primary/10 text-primary rounded-lg font-medium"><FileText className="w-5 h-5" /><span>{currentLang === 'ar' ? 'جميع الطلبات' : 'Toutes les requêtes'}</span></Link>
            <Link to="/greffier/demandes" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg"><AlertCircle className="w-5 h-5" /><span>{currentLang === 'ar' ? 'طلبات الوثائق' : 'Demandes de pièces'}</span></Link>
            <Link to="/greffier/statistiques" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg"><TrendingUp className="w-5 h-5" /><span>{currentLang === 'ar' ? 'إحصائيات' : 'Statistiques'}</span></Link>
            <Link to="/greffier/profile" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg border-t border-gray-100 mt-2 pt-3">
              <User className="w-5 h-5" />
              <span>{currentLang === 'ar' ? 'الملف الشخصي' : 'Mon profil'}</span>
            </Link>
          </nav>
        </aside>

        <main className="flex-1 p-6">
          <div className="max-w-6xl mx-auto">
            <button onClick={() => navigate('/greffier/recours')} className="flex items-center gap-2 text-gray-600 hover:text-primary mb-6">
              {isRTL ? <ChevronRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
              <span>{currentLang === 'ar' ? 'العودة' : 'Retour'}</span>
            </button>

            {/* BARRE D'ACTIONS avec bouton supprimer */}
            <div className="bg-white rounded-xl shadow-sm border p-4 mb-4 flex flex-wrap items-center gap-2">
              <span className="text-sm font-medium text-gray-700 mr-2">{currentLang === 'ar' ? 'إجراءات' : 'Actions'} :</span>
              <button onClick={() => setShowStatusModal(true)} className="flex items-center gap-1.5 px-3 py-2 bg-amber-50 text-amber-700 border border-amber-200 rounded-lg text-sm font-medium hover:bg-amber-100"><Edit className="w-4 h-4" />{currentLang === 'ar' ? 'الحالة والجلسة' : 'Statut & audience'}</button>
              <button 
                  onClick={() => navigate(`/greffier/demandes?recoursId=${id}&recoursNumero=${encodeURIComponent(recours?.numeroRecours || '')}`)} 
                  className="flex items-center gap-1.5 px-3 py-2 bg-orange-50 text-orange-700 border border-orange-200 rounded-lg text-sm font-medium hover:bg-orange-100"
                >
                <Send className="w-4 h-4" />
                {currentLang === 'ar' ? 'طلب وثائق' : 'Demander pièces'}
              </button>
              <button onClick={() => setShowUploadModal(true)} className="flex items-center gap-1.5 px-3 py-2 bg-green-50 text-green-700 border border-green-200 rounded-lg text-sm font-medium hover:bg-green-100"><Upload className="w-4 h-4" />{currentLang === 'ar' ? 'رفع وثيقة' : 'Uploader'}</button>
              <button onClick={() => setShowDecisionModal(true)} className="flex items-center gap-1.5 px-3 py-2 bg-purple-50 text-purple-700 border border-purple-200 rounded-lg text-sm font-medium hover:bg-purple-100"><Gavel className="w-4 h-4" />{currentLang === 'ar' ? 'إصدار القرار' : 'Rendre décision'}</button>
              <button onClick={() => { setDeleteConfirmation(''); setDeleteError(''); setShowDeleteModal(true); }} className="flex items-center gap-1.5 px-3 py-2 bg-red-50 text-red-700 border border-red-200 rounded-lg text-sm font-medium hover:bg-red-100 ml-auto">
                <Trash2 className="w-4 h-4" />
                {currentLang === 'ar' ? 'حذف الطعن' : 'Supprimer'}
              </button>
            </div>

            {/* En-tête */}
            <div className="bg-white rounded-xl shadow-sm border p-6 mb-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3"><Hash className="w-6 h-6 text-primary" />{recours?.numeroRecours || `#${id}`}</h1>
                  <div className="flex items-center gap-3 mt-2 text-sm text-gray-500 flex-wrap">
                    <span><User className="w-4 h-4 inline mr-1" />{recours?.deposantNomFr} {recours?.deposantPrenomFr}</span>
                    {recours?.dossierTitreFr && <span className="bg-gray-100 px-2 py-0.5 rounded text-xs"><FolderOpen className="w-3 h-3 inline mr-1" />{recours.dossierTitreFr}</span>}
                  </div>
                </div>
                <span className={`px-4 py-2 rounded-full text-sm font-semibold border ${getStatutColor(recours?.statut)}`}>{getStatutLabel(recours?.statut)}</span>
              </div>
            </div>

            {/* Diagramme */}
            <div className="bg-white rounded-xl shadow-sm border p-6 mb-6">
              <h2 className="font-semibold text-gray-900 mb-6"><Clock className="w-5 h-5 text-primary inline mr-2" />{currentLang === 'ar' ? 'تتبع الحالة' : 'Suivi'}</h2>
              <div className="relative">
                <div className="absolute top-5 left-0 right-0 h-1 bg-gray-200 rounded-full"><div className="h-full bg-primary rounded-full" style={{ width: `${Math.min((currentStepIndex / (statutSteps.length - 1)) * 100, 100)}%` }}></div></div>
                <div className="relative flex justify-between overflow-x-auto pb-4">
                  {statutSteps.map((step, index) => {
                    const StepIcon = step.icon;
                    return (
                      <div key={step.key} className="flex flex-col items-center flex-shrink-0 px-1">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center z-10 border-2 ${index <= currentStepIndex ? 'bg-primary text-white border-primary' : 'bg-white text-gray-400 border-gray-300'} ${index === currentStepIndex ? 'ring-4 ring-primary/20 scale-110' : ''}`}><StepIcon className="w-5 h-5" /></div>
                        <span className={`text-[10px] sm:text-xs mt-2 text-center ${index <= currentStepIndex ? 'text-primary font-semibold' : 'text-gray-400'}`}>{currentLang === 'ar' ? step.labelAr : step.labelFr}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Onglets */}
            <div className="bg-white rounded-xl shadow-sm border overflow-hidden mb-6">
              <div className="flex border-b overflow-x-auto">
                {[
                  { key: 'details', labelFr: 'Détails', labelAr: 'التفاصيل', icon: FileText },
                  { key: 'parties', labelFr: 'Parties', labelAr: 'الأطراف', icon: Users },
                  { key: 'pieces', labelFr: 'Pièces', labelAr: 'الوثائق', icon: FileIcon },
                  { key: 'decision', labelFr: 'Décision', labelAr: 'القرار', icon: Gavel },
                  { key: 'historique', labelFr: 'Historique', labelAr: 'السجل', icon: Clock },
                ].map(tab => (
                  <button key={tab.key} onClick={() => setActiveTab(tab.key)} className={`flex items-center gap-2 px-4 sm:px-6 py-3 text-sm font-medium border-b-2 flex-shrink-0 ${activeTab === tab.key ? 'border-primary text-primary bg-primary/5' : 'border-transparent text-gray-500'}`}>
                    <tab.icon className="w-4 h-4" /><span className="hidden sm:inline">{currentLang === 'ar' ? tab.labelAr : tab.labelFr}</span>
                  </button>
                ))}
              </div>

              <div className="p-4 sm:p-6">
                {/* Détails */}
                {activeTab === 'details' && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="bg-gray-50 rounded-lg p-5 border">
                        <h3 className="text-sm font-semibold mb-4">{currentLang === 'ar' ? 'القرار المطعون فيه' : 'Décision attaquée'}</h3>
                        <dl className="space-y-2 text-sm">
                          <div className="flex justify-between"><dt className="text-gray-500">N°</dt><dd className="font-mono">{recours?.numeroDecisionAttaque || '—'}</dd></div>
                          <div className="flex justify-between"><dt className="text-gray-500">{currentLang === 'ar' ? 'التاريخ' : 'Date'}</dt><dd>{formatDate(recours?.dateDecisionAttaque)}</dd></div>
                          <div className="flex justify-between"><dt className="text-gray-500">{currentLang === 'ar' ? 'المحكمة' : 'Juridiction'}</dt><dd className="text-right max-w-[60%]">{currentLang === 'ar' ? (recours?.juridictionSourceAr || recours?.juridictionSourceFr || '—') : (recours?.juridictionSourceFr || '—')}</dd></div>
                        </dl>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-5 border">
                        <h3 className="text-sm font-semibold mb-4">{currentLang === 'ar' ? 'معلومات إضافية' : 'Infos'}</h3>
                        <dl className="space-y-2 text-sm">
                          <div className="flex justify-between"><dt className="text-gray-500">{currentLang === 'ar' ? 'الإيداع' : 'Dépôt'}</dt><dd>{formatDateTime(recours?.dateDepot)}</dd></div>
                          <div className="flex justify-between"><dt className="text-gray-500">{currentLang === 'ar' ? 'الجلسة' : 'Audience'}</dt><dd className="font-medium">{formatDate(recours?.dateAudience)}</dd></div>
                          <div className="flex justify-between"><dt className="text-gray-500">{currentLang === 'ar' ? 'الحكم' : 'Jugement'}</dt><dd className="font-medium">{formatDate(recours?.dateJugement)}</dd></div>
                        </dl>
                      </div>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-5 border">
                      <h3 className="text-sm font-semibold mb-4">{currentLang === 'ar' ? 'أسباب الطلب' : 'Moyens'}</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-white rounded p-4 border"><p className="text-xs text-gray-400 mb-1">Français</p><p className="text-sm whitespace-pre-wrap">{recours?.moyensRecoursFr || '—'}</p></div>
                        <div className="bg-white rounded p-4 border"><p className="text-xs text-gray-400 mb-1">العربية</p><p className="text-sm whitespace-pre-wrap text-right" dir="rtl">{recours?.moyensRecoursAr || '—'}</p></div>
                      </div>
                    </div>
                  </div>
                )}

                {/* PARTIES - TOUTES LES INFOS */}
                {activeTab === 'parties' && (
                <div className="space-y-6">
                  {/* APPELANTS */}
                  <div className="bg-blue-50/30 rounded-lg border border-blue-100 p-5">
                    <h3 className="text-sm font-semibold text-blue-800 mb-4">
                      <Users className="w-4 h-4 inline mr-2" />
                      {currentLang === 'ar' ? 'المستأنفون' : 'Appelants'} ({recours?.appelants?.length || 0})
                    </h3>
                    {recours?.appelants?.length > 0 
                      ? <div className="space-y-3">{recours.appelants.map((a, i) => <div key={i}>{renderPartieCard(a, 'appelant')}</div>)}</div> 
                      : <p className="text-sm text-gray-400 text-center py-4">{currentLang === 'ar' ? 'لا يوجد' : 'Aucun'}</p>}
                  </div>

                  {/* ACCUSÉS */}
                  <div className="bg-red-50/30 rounded-lg border border-red-100 p-5">
                    <h3 className="text-sm font-semibold text-red-800 mb-4">
                      <Users className="w-4 h-4 inline mr-2" />
                      {currentLang === 'ar' ? 'المتهمون' : 'Accusés'} ({recours?.accuses?.length || 0})
                    </h3>
                    {recours?.accuses?.length > 0 
                      ? <div className="space-y-3">{recours.accuses.map((a, i) => <div key={i}>{renderPartieCard(a, 'accuse')}</div>)}</div> 
                      : <p className="text-sm text-gray-400 text-center py-4">{currentLang === 'ar' ? 'لا يوجد' : 'Aucun'}</p>}
                  </div>

                  {/* VICTIMES */}
                  <div className="bg-green-50/30 rounded-lg border border-green-100 p-5">
                    <h3 className="text-sm font-semibold text-green-800 mb-4">
                      <Users className="w-4 h-4 inline mr-2" />
                      {currentLang === 'ar' ? 'الضحايا' : 'Victimes'} ({recours?.victimes?.length || 0})
                    </h3>
                    {recours?.victimes?.length > 0 
                      ? <div className="space-y-3">{recours.victimes.map((v, i) => <div key={i}>{renderPartieCard(v, 'victime')}</div>)}</div> 
                      : <p className="text-sm text-gray-400 text-center py-4">{currentLang === 'ar' ? 'لا يوجد' : 'Aucun'}</p>}
                  </div>

                  {/* TÉMOINS */}
                  <div className="bg-gray-50 rounded-lg border p-5">
                    <h3 className="text-sm font-semibold mb-4">
                      <Users className="w-4 h-4 inline mr-2" />
                      {currentLang === 'ar' ? 'الشهود' : 'Témoins'} ({recours?.temoins?.length || 0})
                    </h3>
                    {recours?.temoins?.length > 0 
                      ? <div className="space-y-3">{recours.temoins.map((t, i) => <div key={i}>{renderPartieCard(t, 'temoin')}</div>)}</div> 
                      : <p className="text-sm text-gray-400 text-center py-4">{currentLang === 'ar' ? 'لا يوجد' : 'Aucun'}</p>}
                  </div>
                </div>
                )}

                {/* Pièces */}
                {activeTab === 'pieces' && (
                  <div>
                    <button onClick={() => setShowUploadModal(true)} className="flex items-center gap-2 px-4 py-2 bg-green-50 text-green-700 border border-green-200 rounded-lg hover:bg-green-100 text-sm font-medium mb-4"><Upload className="w-4 h-4" />{currentLang === 'ar' ? 'رفع وثيقة' : 'Uploader'}</button>
                    {recours?.piecesJointes?.length > 0 ? (
                      <div className="space-y-3">
                        {recours.piecesJointes.map((p, i) => (
                          <div key={i} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border">
                            <div className="flex items-center gap-3"><FileIcon className="w-8 h-8 text-red-500" /><div><p className="font-medium text-sm">{p.nomFichier}</p><p className="text-xs text-gray-500">{p.tailleOctets && `${(p.tailleOctets / 1024).toFixed(1)} Ko`} • {p.dateUpload && formatDate(p.dateUpload)}</p></div></div>
                            <div className="flex items-center gap-2">
                              <button onClick={() => window.open(`/api/recours/${id}/pieces/${p.id}/download`, '_blank')} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"><Eye className="w-5 h-5" /></button>
                              <a href={`/api/recours/${id}/pieces/${p.id}/download`} download className="p-2 text-primary hover:bg-primary/10 rounded-lg"><Download className="w-5 h-5" /></a>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : <p className="text-center text-gray-500 py-12">{currentLang === 'ar' ? 'لا توجد وثائق' : 'Aucune pièce'}</p>}
                  </div>
                )}

                {/* Décision */}
                {activeTab === 'decision' && (
                  <div>
                    {(recours?.statut === 'JUGE' || recours?.statut === 'REJETE') && recours?.decisionFinaleFr ? (
                      <div className="space-y-6">
                        <div className={`rounded-lg p-5 border ${recours?.statut === 'JUGE' ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
                          <h3 className="text-sm font-semibold mb-4"><Gavel className="w-4 h-4 inline mr-2" />{currentLang === 'ar' ? 'منطوق القرار' : 'Décision finale'}</h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="bg-white rounded p-4 border"><p className="text-xs text-gray-400 mb-1">Français</p><p className="text-sm whitespace-pre-wrap">{recours?.decisionFinaleFr}</p></div>
                            <div className="bg-white rounded p-4 border"><p className="text-xs text-gray-400 mb-1">العربية</p><p className="text-sm whitespace-pre-wrap text-right" dir="rtl">{recours?.decisionFinaleAr}</p></div>
                          </div>
                        </div>
                        <div className="bg-gray-50 rounded-lg p-5 border">
                          <h3 className="text-sm font-semibold mb-4"><Users className="w-4 h-4 inline mr-2" />{currentLang === 'ar' ? 'أعضاء الهيئة' : 'Composition'}</h3>
                          <div className="grid grid-cols-2 gap-3 text-sm">
                            <div className="flex justify-between"><span className="text-gray-500">{currentLang === 'ar' ? 'الرئيس' : 'Président'}</span><span className="font-medium">{recours?.presidentNom || '—'}</span></div>
                            <div className="flex justify-between"><span className="text-gray-500">{currentLang === 'ar' ? 'العضو 1' : 'Membre 1'}</span><span>{recours?.membre1Nom || '—'}</span></div>
                            <div className="flex justify-between"><span className="text-gray-500">{currentLang === 'ar' ? 'العضو 2' : 'Membre 2'}</span><span>{recours?.membre2Nom || '—'}</span></div>
                            <div className="flex justify-between"><span className="text-gray-500">{currentLang === 'ar' ? 'ممثل النيابة' : 'Rep. ministère'}</span><span>{recours?.representantMinistere || '—'}</span></div>
                            <div className="flex justify-between"><span className="text-gray-500">{currentLang === 'ar' ? 'كاتب الضبط' : 'Greffier'}</span><span>{recours?.greffierAudience || '—'}</span></div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-12">
                        <Gavel className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-500 mb-4">{currentLang === 'ar' ? 'لم يصدر قرار بعد' : 'Aucune décision'}</p>
                        <button onClick={() => setShowDecisionModal(true)} className="px-4 py-2 bg-primary text-white rounded-lg">{currentLang === 'ar' ? 'إصدار القرار' : 'Rendre la décision'}</button>
                      </div>
                    )}
                  </div>
                )}

                {/* Historique */}
                {activeTab === 'historique' && (
                  <div className="relative pl-4">
                    {recours?.historique?.length > 0 ? (
                      <>
                        <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200"></div>
                        <div className="space-y-6">
                          {recours.historique.map((h, i) => (
                            <div key={i} className="relative pl-10">
                              <div className="absolute left-1.5 top-1.5 w-3 h-3 rounded-full bg-primary border-2 border-white shadow"></div>
                              <div className="bg-gray-50 rounded-lg p-4 border">
                                <div className="flex justify-between mb-2"><p className="text-sm font-semibold">{getStatutLabel(h.nouveauStatut)}</p><span className="text-xs text-gray-500">{formatDateTime(h.dateModification)}</span></div>
                                {h.commentaireFr && <p className="text-sm text-gray-600">{h.commentaireFr}</p>}
                                {h.commentaireAr && <p className="text-sm text-gray-600 text-right mt-1" dir="rtl">{h.commentaireAr}</p>}
                              </div>
                            </div>
                          ))}
                        </div>
                      </>
                    ) : <p className="text-center text-gray-500 py-12">{currentLang === 'ar' ? 'لا يوجد سجل' : 'Aucun historique'}</p>}
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* MODAL STATUT */}
      {showStatusModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full mx-4 p-5">
            <h3 className="font-semibold text-lg mb-4">{currentLang === 'ar' ? 'تغيير الحالة والجلسة' : 'Statut & audience'}</h3>
            <div className="space-y-4">
              <div><label className="block text-sm font-medium mb-1">{currentLang === 'ar' ? 'الحالة' : 'Statut'}</label><select value={newStatus} onChange={e => setNewStatus(e.target.value)} className="w-full px-4 py-2.5 border rounded-lg">{statutSteps.slice(1).map(s => <option key={s.key} value={s.key}>{currentLang === 'ar' ? s.labelAr : s.labelFr}</option>)}</select></div>
              <div><label className="block text-sm font-medium mb-1"><Calendar className="w-4 h-4 inline mr-1" />{currentLang === 'ar' ? 'تاريخ الجلسة' : 'Date audience'}</label><input type="date" value={dateAudience} onChange={e => setDateAudience(e.target.value)} className="w-full px-4 py-2.5 border rounded-lg" /></div>
              <div><label className="block text-sm font-medium mb-1">{currentLang === 'ar' ? 'تعليق' : 'Commentaire'}</label><textarea value={statusComment} onChange={e => setStatusComment(e.target.value)} rows="2" className="w-full px-4 py-2.5 border rounded-lg" /></div>
            </div>
            <div className="flex justify-end gap-3 mt-4">
              <button onClick={() => setShowStatusModal(false)} className="px-4 py-2 border rounded-lg">{currentLang === 'ar' ? 'إلغاء' : 'Annuler'}</button>
              <button onClick={handleChangeStatus} disabled={updating} className="px-4 py-2 bg-primary text-white rounded-lg">{updating ? '...' : currentLang === 'ar' ? 'تحديث' : 'Mettre à jour'}</button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DEMANDE PIÈCES */}
      {showDemandeModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-lg w-full mx-4 p-5">
            <h3 className="font-semibold text-lg mb-4"><Send className="w-5 h-5 inline mr-2 text-orange-500" />{currentLang === 'ar' ? 'طلب وثائق' : 'Demander pièces'}</h3>
            <div className="space-y-4">
              <div><label className="block text-sm font-medium mb-1">Message (FR) *</label><textarea value={demandeMessageFr} onChange={e => setDemandeMessageFr(e.target.value)} rows="3" className="w-full px-4 py-2.5 border rounded-lg" required /></div>
              <div><label className="block text-sm font-medium mb-1">Message (AR)</label><textarea value={demandeMessageAr} onChange={e => setDemandeMessageAr(e.target.value)} rows="3" className="w-full px-4 py-2.5 border rounded-lg text-right" dir="rtl" /></div>
              <div><label className="block text-sm font-medium mb-1">{currentLang === 'ar' ? 'الأجل' : 'Délai'} ({currentLang === 'ar' ? 'أيام' : 'jours'})</label><input type="number" value={delaiJour} onChange={e => setDelaiJour(parseInt(e.target.value) || 15)} min="1" max="30" className="w-full px-4 py-2.5 border rounded-lg" /></div>
            </div>
            <div className="flex justify-end gap-3 mt-4">
              <button onClick={() => setShowDemandeModal(false)} className="px-4 py-2 border rounded-lg">{currentLang === 'ar' ? 'إلغاء' : 'Annuler'}</button>
              <button onClick={handleSendDemande} disabled={sending} className="px-4 py-2 bg-orange-600 text-white rounded-lg">{sending ? '...' : currentLang === 'ar' ? 'إرسال' : 'Envoyer'}</button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL UPLOAD */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full mx-4 p-5 text-center">
            <h3 className="font-semibold text-lg mb-4"><Upload className="w-5 h-5 inline mr-2 text-green-500" />{currentLang === 'ar' ? 'رفع وثيقة' : 'Uploader pièce'}</h3>
            <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept=".pdf" className="hidden" />
            <button onClick={() => fileInputRef.current?.click()} disabled={uploading} className="w-full py-8 border-2 border-dashed border-gray-300 rounded-xl hover:border-primary">
              {uploading ? <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin mx-auto mb-2"></div> : <Upload className="w-10 h-10 text-gray-400 mx-auto mb-2" />}
              <p className="text-sm text-gray-500">{uploading ? 'Upload...' : 'Cliquez pour PDF'}</p>
              <p className="text-xs text-gray-400 mt-1">PDF - Max 10 Mo</p>
            </button>
            {uploadMessage && <p className={`text-sm mt-2 ${uploadMessage.includes('✓') ? 'text-green-600' : 'text-red-600'}`}>{uploadMessage}</p>}
            <button onClick={() => setShowUploadModal(false)} className="mt-4 px-4 py-2 border rounded-lg">{currentLang === 'ar' ? 'إغلاق' : 'Fermer'}</button>
          </div>
        </div>
      )}

      {/* MODAL DÉCISION */}
      {showDecisionModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="p-5 border-b flex justify-between sticky top-0 bg-white z-10">
              <h3 className="font-semibold text-lg"><Gavel className="w-5 h-5 inline mr-2 text-purple-500" />{currentLang === 'ar' ? 'إصدار القرار النهائي' : 'Rendre la décision finale'}</h3>
              <button onClick={() => setShowDecisionModal(false)}><X className="w-5 h-5" /></button>
            </div>
            <div className="p-5 space-y-5">
              <div className="bg-gray-50 rounded-lg p-3"><p className="text-sm font-mono">{recours?.numeroRecours}</p></div>
              
              <div>
                <label className="block text-sm font-medium mb-1"><Calendar className="w-4 h-4 inline mr-1" />{currentLang === 'ar' ? 'تاريخ النطق بالحكم' : 'Date du jugement'} *</label>
                <input type="date" value={dateJugement} onChange={e => setDateJugement(e.target.value)} className="w-full px-4 py-2.5 border rounded-lg" required />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">{currentLang === 'ar' ? 'نوع القرار' : 'Type de décision'}</label>
                <div className="grid grid-cols-3 gap-3">
                  {typeDecisionOptions.map(o => (
                    <button key={o.value} onClick={() => setTypeDecision(o.value)}
                      className={`px-4 py-3 border-2 rounded-lg text-sm font-medium transition-colors ${typeDecision === o.value ? 'border-primary bg-primary/5 text-primary' : 'border-gray-200 text-gray-600 hover:border-gray-300'}`}>
                      {currentLang === 'ar' ? o.labelAr : o.labelFr}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">{currentLang === 'ar' ? 'منطوق القرار (بالفرنسية)' : 'Dispositif (Français)'} *</label>
                <textarea value={decisionFr} onChange={e => setDecisionFr(e.target.value)} rows="6" className="w-full px-4 py-2.5 border rounded-lg" placeholder="Attendu que...&#10;Par ces motifs...&#10;..." required />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">{currentLang === 'ar' ? 'منطوق القرار (بالعربية)' : 'Dispositif (Arabe)'}</label>
                <textarea value={decisionAr} onChange={e => setDecisionAr(e.target.value)} rows="6" className="w-full px-4 py-2.5 border rounded-lg text-right" dir="rtl" placeholder="حيث أن...&#10;لهذه الأسباب...&#10;..." />
              </div>

              <div className="bg-gray-50 rounded-lg p-4 border">
                <h4 className="text-sm font-semibold mb-4"><Users className="w-4 h-4 inline mr-1" />{currentLang === 'ar' ? 'أعضاء الهيئة' : 'Composition'}</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div><label className="block text-xs text-gray-500 mb-1">{currentLang === 'ar' ? 'الرئيس' : 'Président'}</label><input type="text" value={presidentNom} onChange={e => setPresidentNom(e.target.value)} className="w-full px-4 py-2 border rounded-lg" /></div>
                  <div><label className="block text-xs text-gray-500 mb-1">{currentLang === 'ar' ? 'العضو الأول' : '1er membre'}</label><input type="text" value={membre1Nom} onChange={e => setMembre1Nom(e.target.value)} className="w-full px-4 py-2 border rounded-lg" /></div>
                  <div><label className="block text-xs text-gray-500 mb-1">{currentLang === 'ar' ? 'العضو الثاني' : '2ème membre'}</label><input type="text" value={membre2Nom} onChange={e => setMembre2Nom(e.target.value)} className="w-full px-4 py-2 border rounded-lg" /></div>
                  <div><label className="block text-xs text-gray-500 mb-1">{currentLang === 'ar' ? 'ممثل النيابة العامة' : 'Rep. ministère public'}</label><input type="text" value={representantMinistere} onChange={e => setRepresentantMinistere(e.target.value)} className="w-full px-4 py-2 border rounded-lg" /></div>
                  <div><label className="block text-xs text-gray-500 mb-1">{currentLang === 'ar' ? 'كاتب الضبط بالجلسة' : 'Greffier d\'audience'}</label><input type="text" value={greffierAudience} onChange={e => setGreffierAudience(e.target.value)} className="w-full px-4 py-2 border rounded-lg" /></div>
                </div>
              </div>
            </div>
            <div className="p-5 border-t flex justify-end gap-3 sticky bottom-0 bg-white">
              <button onClick={() => setShowDecisionModal(false)} className="px-4 py-2 border rounded-lg">{currentLang === 'ar' ? 'إلغاء' : 'Annuler'}</button>
              <button onClick={handleSaveDecision} disabled={savingDecision || !decisionFr.trim() || !dateJugement}
                className="px-6 py-2 bg-purple-600 text-white rounded-lg disabled:opacity-50 flex items-center gap-2">
                {savingDecision ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span> : <CheckCircle className="w-4 h-4" />}
                {currentLang === 'ar' ? 'إصدار القرار' : 'Rendre la décision'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL CONFIRMATION SUPPRESSION */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-lg w-full mx-4 p-6">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertTriangle className="w-8 h-8 text-red-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                {currentLang === 'ar' ? 'تأكيد حذف الطعن' : 'Confirmation de suppression'}
              </h3>
              <p className="text-gray-600 text-sm">
                {currentLang === 'ar' 
                  ? `أنت على وشك حذف الطعن رقم ${recours?.numeroRecours} بشكل نهائي. لا يمكن التراجع عن هذا الإجراء.`
                  : `Vous êtes sur le point de supprimer définitivement le recours n° ${recours?.numeroRecours}. Cette action est irréversible.`
                }
              </p>
            </div>

            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
              <p className="text-sm text-red-800 font-medium mb-2">
                {currentLang === 'ar' 
                  ? 'اكتب رقم الطعن للتأكيد:'
                  : 'Tapez le numéro du recours pour confirmer :'
                }
              </p>
              <p className="text-xs text-red-600 mb-3 font-mono bg-white px-3 py-1.5 rounded border border-red-200">
                {recours?.numeroRecours}
              </p>
              <input
                type="text"
                value={deleteConfirmation}
                onChange={(e) => {
                  setDeleteConfirmation(e.target.value);
                  setDeleteError('');
                }}
                placeholder={recours?.numeroRecours || ''}
                className="w-full px-4 py-2.5 border border-red-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 text-sm"
                autoFocus
              />
              {deleteError && (
                <p className="text-sm text-red-600 mt-2 flex items-center gap-1">
                  <XCircle className="w-4 h-4" />
                  {deleteError}
                </p>
              )}
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowDeleteModal(false)}
                disabled={deleting}
                className="px-4 py-2.5 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 text-sm font-medium disabled:opacity-50"
              >
                {currentLang === 'ar' ? 'إلغاء' : 'Annuler'}
              </button>
              <button
                onClick={handleDeleteRecours}
                disabled={deleting || deleteConfirmation !== recours?.numeroRecours}
                className="px-6 py-2.5 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {deleting ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                    {currentLang === 'ar' ? 'جاري الحذف...' : 'Suppression...'}
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4" />
                    {currentLang === 'ar' ? 'تأكيد الحذف النهائي' : 'Confirmer la suppression'}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GreffierRecoursDetail;