// ============================================================
// FICHIER : src/components/Justiciable/NewRecours.jsx
// DESCRIPTION : Depot d'un dossier multi-affaires - PREP
// VERSION CORRIGÉE : Modèles nettoyés + Style unifié + Image header corrigée
// ============================================================
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import {
  Scale, FileText, User, LogOut, LayoutDashboard, Plus,
  Save, X, Upload, Calendar, Hash, Users, UserPlus, Heart,
  Trash2, ChevronRight, ArrowLeft, FileIcon, AlertCircle, CheckCircle,
  FolderOpen, Bell
} from 'lucide-react';
import LanguageSwitcher from '../Common/LanguageSwitcher';
import { recoursAPI, typesAPI } from '../../services/api';

// ============================================================
// FONCTIONS UTILITAIRES
// ============================================================
const calculerAge = (dateNaissance) => {
  if (!dateNaissance) return null;
  const aujourdhui = new Date();
  const naissance = new Date(dateNaissance);
  let age = aujourdhui.getFullYear() - naissance.getFullYear();
  const moisDiff = aujourdhui.getMonth() - naissance.getMonth();
  if (moisDiff < 0 || (moisDiff === 0 && aujourdhui.getDate() < naissance.getDate())) {
    age--;
  }
  return age;
};

// Import dynamique de l'image
import armoiriesImg from '../../IMAGES/شعارالمملكة المغربية.png';

// ============================================================
// COMPOSANTS INTERNES
// ============================================================
const ModalWrapper = ({ title, onClose, children }) => (
  <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
    <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
      <div className="p-6 border-b flex justify-between items-center">
        <h3 className="text-lg font-semibold">{title}</h3>
        <button type="button" onClick={onClose} className="p-1 hover:bg-gray-100 rounded"><X className="w-5 h-5" /></button>
      </div>
      <div className="p-6">{children}</div>
    </div>
  </div>
);

const InputField = ({ label, type = 'text', value, onChange, required = false, placeholder = '', maxLength, className = '', disabled = false, error = '' }) => (
  <div>
    <label className="block text-sm font-medium mb-1">{label} {required && <span className="text-red-500">*</span>}</label>
    <input type={type} value={value} onChange={onChange} placeholder={placeholder} maxLength={maxLength} 
      className={`w-full px-4 py-2 border rounded-lg ${disabled ? 'bg-gray-100 cursor-not-allowed' : ''} ${error ? 'border-red-500' : 'border-gray-300'} ${className}`} 
      required={required} disabled={disabled} />
    {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
  </div>
);

const SelectField = ({ label, value, onChange, options, required = false }) => (
  <div>
    <label className="block text-sm font-medium mb-1">{label} {required && <span className="text-red-500">*</span>}</label>
    <select value={value} onChange={onChange} className="w-full px-4 py-2 border rounded-lg" required={required}>
      {options.map(o => <option key={o.val} value={o.val}>{o.lbl}</option>)}
    </select>
  </div>
);

const DoubleInputFrAr = ({ labels, placeholders, values, onChange, textarea = false, required = false, errors = ['', ''] }) => {
  const Comp = textarea ? 'textarea' : 'input';
  return (
    <div className="grid grid-cols-2 gap-4">
      <div>
        {labels && <label className="block text-xs text-gray-500 mb-1">{labels[0]} {required && <span className="text-red-500">*</span>}</label>}
        <Comp type="text" placeholder={placeholders[0]} value={values[0]} onChange={e => onChange(0, e.target.value)}
          className={`w-full px-4 py-2 border rounded-lg ${errors[0] ? 'border-red-500' : ''}`} rows={textarea ? 3 : undefined} required={required} />
        {errors[0] && <p className="text-xs text-red-500 mt-1">{errors[0]}</p>}
      </div>
      <div>
        {labels && <label className="block text-xs text-gray-500 mb-1">{labels[1]} {required && <span className="text-red-500">*</span>}</label>}
        <Comp type="text" placeholder={placeholders[1]} value={values[1]} onChange={e => onChange(1, e.target.value)}
          className={`w-full px-4 py-2 border rounded-lg text-right ${errors[1] ? 'border-red-500' : ''}`} dir="rtl" rows={textarea ? 3 : undefined} required={required} />
        {errors[1] && <p className="text-xs text-red-500 mt-1">{errors[1]}</p>}
      </div>
    </div>
  );
};

// ============================================================
// MODELES - CORRIGÉS (sans tuteurQualite ni tuteurAdresse)
// ============================================================
const createEmptyAffaire = (index) => ({
  id: Date.now() + Math.random() + index,
  titre: `Affaire n°${index + 1}`,
  expanded: true,
  numeroSequentiel: '',
  codeRecours: '',
  anneeDecision: '',
  decodedInfo: null,
  typeRecoursId: '',
  dateDecisionAttaque: '',
  chambre: '',
  juridictionSourceFr: '',
  juridictionSourceAr: '',
  appelants: [],
  accuses: [],
  victimes: [],
  temoins: [],
  moyensRecoursFr: '',
  moyensRecoursAr: '',
  fichiers: [],
  codeError: '',
  verifyingCode: false
});

const emptyAppelant = { 
  cin: '', nomFr: '', prenomFr: '', nomAr: '', prenomAr: '', 
  genre: 'HOMME', dateNaissance: '', lieuNaissanceFr: '', lieuNaissanceAr: '', 
  situationFamiliale: 'CELIBATAIRE', professionFr: '', professionAr: '', 
  adresseFr: '', adresseAr: '', estMajeur: true, 
  qualiteFr: 'Appelant principal', qualiteAr: 'مستأنف رئيسي',
  tuteurNomFr: '', tuteurPrenomFr: '', tuteurNomAr: '', tuteurPrenomAr: '',
  tuteurCin: ''
};

const emptyAccuse = { 
  cin: '', nomFr: '', prenomFr: '', nomAr: '', prenomAr: '', 
  genre: 'HOMME', dateNaissance: '', lieuNaissanceFr: '', lieuNaissanceAr: '', 
  situationFamiliale: 'CELIBATAIRE', professionFr: '', professionAr: '', 
  adresseFr: '', adresseAr: '', estMajeur: true, 
  situationPenale: 'LIBRE', lieuDetention: '', qualificationFr: '', qualificationAr: '',
  tuteurNomFr: '', tuteurPrenomFr: '', tuteurNomAr: '', tuteurPrenomAr: '',
  tuteurCin: ''
};

const emptyVictime = { 
  cin: '', nomFr: '', prenomFr: '', nomAr: '', prenomAr: '', 
  genre: 'HOMME', dateNaissance: '', lieuNaissanceFr: '', lieuNaissanceAr: '', 
  situationFamiliale: 'CELIBATAIRE', professionFr: '', professionAr: '', 
  adresseFr: '', adresseAr: '', estMajeur: true,
  naturePrejudice: '', descriptionPrejudiceFr: '', descriptionPrejudiceAr: '',
  tuteurNomFr: '', tuteurPrenomFr: '', tuteurNomAr: '', tuteurPrenomAr: '',
  tuteurCin: ''
};

const emptyTemoin = { 
  cin: '', nomFr: '', prenomFr: '', nomAr: '', prenomAr: '', 
  professionFr: '', professionAr: '', adresseFr: '', adresseAr: '', 
  telephone: '', temoignageFr: '', temoignageAr: '',
  lieuNaissanceFr: '', lieuNaissanceAr: ''
};

// ============================================================
// COMPOSANT PRINCIPAL
// ============================================================
const NewRecours = () => {
  const { t, i18n } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const isRTL = i18n.language === 'ar';
  const currentLang = isRTL ? 'ar' : 'fr';

  const [affaires, setAffaires] = useState([createEmptyAffaire(0)]);
  const [globalError, setGlobalError] = useState('');
  const [currentStep, setCurrentStep] = useState(1);
  const [showAppelantModal, setShowAppelantModal] = useState(false);
  const [showAccuseModal, setShowAccuseModal] = useState(false);
  const [showVictimeModal, setShowVictimeModal] = useState(false);
  const [showTemoinModal, setShowTemoinModal] = useState(false);
  const [tempAppelant, setTempAppelant] = useState({ ...emptyAppelant });
  const [tempAccuse, setTempAccuse] = useState({ ...emptyAccuse });
  const [tempVictime, setTempVictime] = useState({ ...emptyVictime });
  const [tempTemoin, setTempTemoin] = useState({ ...emptyTemoin });
  const [currentAffaireIndex, setCurrentAffaireIndex] = useState(0);
  const [typesList, setTypesList] = useState([]);
  const [showInitialChoice, setShowInitialChoice] = useState(true);
  const [nombreAffaires, setNombreAffaires] = useState(1);
  const [appelantErrors, setAppelantErrors] = useState({});
  const [accuseErrors, setAccuseErrors] = useState({});
  const [victimeErrors, setVictimeErrors] = useState({});

  const verificationTimer = useRef(null);
  const affairesRef = useRef(affaires);
  useEffect(() => { affairesRef.current = affaires; }, [affaires]);

  useEffect(() => {
    const loadTypes = async () => {
      try {
        const response = await typesAPI.getAll();
        const types = Array.isArray(response.data) ? response.data : response.data?.content || [];
        setTypesList(types);
      } catch (error) { console.error('Erreur chargement types:', error); }
    };
    loadTypes();
  }, []);

  useEffect(() => {
    return () => { if (verificationTimer.current) clearTimeout(verificationTimer.current); };
  }, []);

  const initialiserAffaires = () => {
    const newAffaires = [];
    for (let i = 0; i < nombreAffaires; i++) newAffaires.push(createEmptyAffaire(i));
    setAffaires(newAffaires);
    setCurrentAffaireIndex(0);
    setShowInitialChoice(false);
  };

  const addNewAffaire = () => {
    setAffaires([...affaires, createEmptyAffaire(affaires.length)]);
    setCurrentAffaireIndex(affaires.length);
  };

  const updateAffaire = (index, field, value) => {
    setAffaires(prev => {
      const newAffaires = [...prev];
      if (newAffaires[index]) newAffaires[index] = { ...newAffaires[index], [field]: value };
      return newAffaires;
    });
  };

  const verifyCode = useCallback((index) => {
    const currentAffaires = affairesRef.current;
    const affaire = currentAffaires[index];
    if (!affaire) return;
    const code = affaire.codeRecours?.trim() || '';
    const annee = affaire.anneeDecision?.trim() || '';
    const seq = affaire.numeroSequentiel?.trim() || '';
    
    if (code.length < 3) { updateAffaire(index, 'decodedInfo', null); updateAffaire(index, 'codeError', ''); return; }
    if (annee.length !== 4) { updateAffaire(index, 'codeError', currentLang === 'ar' ? 'يرجى إدخال السنة (4 أرقام)' : 'Veuillez saisir l\'annee (4 chiffres)'); updateAffaire(index, 'decodedInfo', null); return; }
    if (seq.length === 0) { updateAffaire(index, 'codeError', currentLang === 'ar' ? 'يرجى إدخال الرقم التسلسلي' : 'Veuillez saisir le numero sequentiel'); updateAffaire(index, 'decodedInfo', null); return; }

    updateAffaire(index, 'verifyingCode', true);
    updateAffaire(index, 'codeError', '');
    const found = typesList.find(t => t.code === code);

    if (found) {
      updateAffaire(index, 'decodedInfo', { code: found.code, annee, seq, typeRecoursId: found.id, libelleFr: found.libelleFr || found.libelle_fr, libelleAr: found.libelleAr || found.libelle_ar });
      updateAffaire(index, 'typeRecoursId', found.id);
    } else {
      updateAffaire(index, 'codeError', currentLang === 'ar' ? `الرمز "${code}" غير مدرج` : `Code "${code}" non repertorie`);
      updateAffaire(index, 'decodedInfo', null);
    }
    updateAffaire(index, 'verifyingCode', false);
  }, [typesList, currentLang]);

  const handleFieldChange = (index, field, value) => {
    updateAffaire(index, field, value);
    if (verificationTimer.current) clearTimeout(verificationTimer.current);
    verificationTimer.current = setTimeout(() => {
      const currentAffaires = affairesRef.current;
      const affaire = currentAffaires[index];
      if (!affaire) return;
      const code = field === 'codeRecours' ? value : (affaire.codeRecours?.trim() || '');
      const annee = field === 'anneeDecision' ? value : (affaire.anneeDecision?.trim() || '');
      const seq = field === 'numeroSequentiel' ? value : (affaire.numeroSequentiel?.trim() || '');
      if (seq && code.length >= 3 && annee.length === 4) verifyCode(index);
    }, 800);
  };

  const handleLogout = () => { logout(); navigate('/login'); };

  const updateTempAppelant = (field, value) => {
    const updated = { ...tempAppelant, [field]: value };
    if (field === 'dateNaissance') {
      const age = calculerAge(value);
      if (age !== null) { updated.estMajeur = age >= 18; if (age < 18) updated.cin = ''; }
    }
    setTempAppelant(updated);
    if (appelantErrors[field]) setAppelantErrors(prev => ({ ...prev, [field]: '' }));
  };

  const updateTempAccuse = (field, value) => {
    const updated = { ...tempAccuse, [field]: value };
    if (field === 'dateNaissance') {
      const age = calculerAge(value);
      if (age !== null) { updated.estMajeur = age >= 18; if (age < 18) updated.cin = ''; }
    }
    setTempAccuse(updated);
    if (accuseErrors[field]) setAccuseErrors(prev => ({ ...prev, [field]: '' }));
  };

  const updateTempVictime = (field, value) => {
    const updated = { ...tempVictime, [field]: value };
    if (field === 'dateNaissance') {
      const age = calculerAge(value);
      if (age !== null) { updated.estMajeur = age >= 18; if (age < 18) updated.cin = ''; }
    }
    setTempVictime(updated);
    if (victimeErrors[field]) setVictimeErrors(prev => ({ ...prev, [field]: '' }));
  };

  const addPartie = (type) => {
    const idx = currentAffaireIndex;
    if (type === 'appelant') {
      if (!tempAppelant.nomFr?.trim() || !tempAppelant.prenomFr?.trim()) { updateAffaire(idx, 'codeError', currentLang === 'ar' ? 'الاسم والنسب إجباريان' : 'Nom et prenom obligatoires'); return; }
      const newAppelants = [...affaires[idx].appelants, { ...tempAppelant, id: Date.now() + Math.random() }];
      updateAffaire(idx, 'appelants', newAppelants);
      setTempAppelant({ ...emptyAppelant }); setAppelantErrors({}); setShowAppelantModal(false);
    } else if (type === 'accuse') {
      if (!tempAccuse.nomFr?.trim() || !tempAccuse.prenomFr?.trim()) { updateAffaire(idx, 'codeError', currentLang === 'ar' ? 'الاسم والنسب إجباريان' : 'Nom et prenom obligatoires'); return; }
      const newAccuses = [...affaires[idx].accuses, { ...tempAccuse, id: Date.now() + Math.random() }];
      updateAffaire(idx, 'accuses', newAccuses);
      setTempAccuse({ ...emptyAccuse }); setAccuseErrors({}); setShowAccuseModal(false);
    } else if (type === 'victime') {
      if (!tempVictime.nomFr?.trim() || !tempVictime.prenomFr?.trim()) { updateAffaire(idx, 'codeError', currentLang === 'ar' ? 'الاسم والنسب إجباريان' : 'Nom et prenom obligatoires'); return; }
      const newVictimes = [...(affaires[idx].victimes || []), { ...tempVictime, id: Date.now() + Math.random() }];
      updateAffaire(idx, 'victimes', newVictimes);
      setTempVictime({ ...emptyVictime }); setVictimeErrors({}); setShowVictimeModal(false);
    } else if (type === 'temoin') {
      if (!tempTemoin.nomFr?.trim() || !tempTemoin.prenomFr?.trim()) { updateAffaire(idx, 'codeError', currentLang === 'ar' ? 'الاسم والنسب إجباريان' : 'Nom et prenom obligatoires'); return; }
      const newTemoins = [...affaires[idx].temoins, { ...tempTemoin, id: Date.now() + Math.random() }];
      updateAffaire(idx, 'temoins', newTemoins);
      setTempTemoin({ ...emptyTemoin }); setShowTemoinModal(false);
    }
    updateAffaire(idx, 'codeError', '');
  };

  const removePartie = (type, id) => {
    const key = type === 'appelant' ? 'appelants' : type === 'accuse' ? 'accuses' : type === 'victime' ? 'victimes' : 'temoins';
    updateAffaire(currentAffaireIndex, key, (affaires[currentAffaireIndex][key] || []).filter(item => item.id !== id));
  };

  const handleAddFichiers = (e) => {
    const newFiles = Array.from(e.target.files);
    const affaire = affaires[currentAffaireIndex];
    if (newFiles.some(f => f.type !== 'application/pdf')) { updateAffaire(currentAffaireIndex, 'codeError', currentLang === 'ar' ? 'PDF فقط' : 'PDF uniquement'); return; }
    if (newFiles.some(f => f.size > 10 * 1024 * 1024)) { updateAffaire(currentAffaireIndex, 'codeError', currentLang === 'ar' ? 'الحد الاقصى 10 ميغابايت' : 'Max 10 Mo'); return; }

    const cheminStockage = `${affaire.anneeDecision || 'AAAA'}/${affaire.codeRecours || 'CODE'}/${affaire.numeroSequentiel || 'NN'}/`;
    const filesWithPath = newFiles.map(file => ({ id: Date.now() + Math.random(), file, name: file.name, size: file.size, cheminStockage }));
    updateAffaire(currentAffaireIndex, 'fichiers', [...affaire.fichiers, ...filesWithPath]);
  };

  const removeFichier = (id) => updateAffaire(currentAffaireIndex, 'fichiers', affaires[currentAffaireIndex].fichiers.filter(f => f.id !== id));
  const formatFileSize = (bytes) => bytes < 1024 ? bytes + ' o' : bytes < 1048576 ? (bytes / 1024).toFixed(1) + ' Ko' : (bytes / 1048576).toFixed(2) + ' Mo';

  
  const handleSubmit = async (e) => {
  e.preventDefault();
  const incomplete = affaires.filter(a => !a.decodedInfo);
  if (incomplete.length > 0) { setGlobalError(currentLang === 'ar' ? `"${incomplete[0].titre}" غير مكتملة` : `"${incomplete[0].titre}" incomplete`); return; }
  const missingDate = affaires.filter(a => !a.dateDecisionAttaque);
  if (missingDate.length > 0) { setGlobalError(currentLang === 'ar' ? `"${missingDate[0].titre}" تاريخ القرار مطلوب` : `"${missingDate[0].titre}" date de decision requise`); return; }
  
  setLoading(true); setGlobalError('');
  try {
    // ✅ الطريقة الصحيحة: استخدم createDossier فقط (وليس create)
    const titreFr = `Dossier du ${new Date().toLocaleDateString('fr-FR')}`;
    const titreAr = `ملف بتاريخ ${new Date().toLocaleDateString('ar-MA')}`;
    
    // createDossier va créer le dossier ET toutes les affaires
    const response = await recoursAPI.createDossier(titreFr, titreAr, affaires);
    const dossierId = response.data?.dossier_id || response.data?.id;
    
    // ✅ Upload des fichiers pour chaque affaire
    if (response.data?.affaires) {
      for (const affaireCreated of response.data.affaires) {
        const recoursId = affaireCreated.id || affaireCreated.recours_id;
        // Trouver l'affaire correspondante pour les fichiers
        const affaireSource = affaires.find(a => 
          `${a.numeroSequentiel}/${a.codeRecours}/${a.anneeDecision}` === affaireCreated.numero_decision_attaque
        );
        if (affaireSource && affaireSource.fichiers.length > 0 && recoursId) {
          for (const fichier of affaireSource.fichiers) {
            const formData = new FormData();
            formData.append('file', fichier.file);
            formData.append('typeDocument', 'MOYENS_RECOURS');
            formData.append('chemin', fichier.cheminStockage);
            try { await recoursAPI.uploadPiece(recoursId, formData); } catch (uploadError) { console.error('Erreur upload:', uploadError); }
          }
        }
      }
    }
    
    navigate('/recours');
  } catch (error) { 
    console.error('Erreur dépot:', error);
    setGlobalError(error.response?.data?.error || error.response?.data?.message || 'Erreur depot'); 
  } 
  finally { setLoading(false); }
};
  const roleDisplay = (r) => ({ GREFFIER_PARQUET: currentLang === 'ar' ? 'كاتب الضبط بالنيابة العامة' : 'Greffier du Parquet', ADMIN: 'Admin' }[r] || r);
  const affaireCourante = affaires[currentAffaireIndex] || affaires[0];
  const ageAppelant = calculerAge(tempAppelant.dateNaissance);
  const ageAccuse = calculerAge(tempAccuse.dateNaissance);
  const ageVictime = calculerAge(tempVictime.dateNaissance);

  // ============================================================
  // COMPOSANT HEADER RÉUTILISABLE
  // ============================================================
  const HeaderContent = () => (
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
  );

  // ============================================================
  // PAGE DE CHOIX INITIAL
  // ============================================================
  if (showInitialChoice) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100">
        <HeaderContent />
        <div className="flex">
          <aside className="w-64 bg-white border-r border-gray-200 min-h-[calc(100vh-73px)] p-4">
          <nav className="space-y-1">
            <Link to="/dashboard" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg"><LayoutDashboard className="w-5 h-5" /><span>{t('dashboard')}</span></Link>
            <Link to="/recours" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg"><FileText className="w-5 h-5" /><span>{t('my_recours')}</span></Link>
            <Link to="/recours/new" className="flex items-center gap-3 px-4 py-3 bg-primary/10 text-primary rounded-lg"><Plus className="w-5 h-5" /><span>{t('new_recours')}</span></Link>
            <Link to="/notifications" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg"><Bell className="w-5 h-5" /><span>{currentLang === 'ar' ? 'الإشعارات' : 'Notifications'}</span></Link>
            <Link to="/profile" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg"><User className="w-5 h-5" /><span>{t('profile')}</span></Link>
          </nav>
        </aside>
          <main className="flex-1 p-6 flex items-center justify-center">
            <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-8 max-w-md w-full">
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FolderOpen className="w-8 h-8 text-primary" />
                </div>
                <h2 className="text-xl font-bold text-gray-900 mb-2">
                  {currentLang === 'ar' ? 'إيداع ملف جديد' : 'Depot d\'un nouveau dossier'}
                </h2>
                <p className="text-gray-600 text-sm">
                  {currentLang === 'ar' ? 'حدد عدد القضايا التي تريد إيداعها في هذا الملف' : 'Definissez le nombre d\'affaires a deposer dans ce dossier'}
                </p>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">{currentLang === 'ar' ? 'عدد القضايا' : 'Nombre d\'affaires'}</label>
                  <div className="flex items-center gap-3">
                    <button type="button" onClick={() => setNombreAffaires(Math.max(1, nombreAffaires - 1))} className="w-10 h-10 rounded-lg border border-gray-300 flex items-center justify-center hover:bg-gray-50"><span className="text-lg font-bold">-</span></button>
                    <input type="number" min="1" max="20" value={nombreAffaires} onChange={(e) => setNombreAffaires(Math.max(1, Math.min(20, parseInt(e.target.value) || 1)))} className="w-24 px-4 py-2 border rounded-lg text-center text-lg font-bold" />
                    <button type="button" onClick={() => setNombreAffaires(Math.min(20, nombreAffaires + 1))} className="w-10 h-10 rounded-lg border border-gray-300 flex items-center justify-center hover:bg-gray-50"><span className="text-lg font-bold">+</span></button>
                  </div>
                </div>
                <button type="button" onClick={initialiserAffaires} className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-primary text-white rounded-lg hover:bg-primary-dark font-medium">
                  <CheckCircle className="w-5 h-5" />{currentLang === 'ar' ? 'بدء إدخال القضايا' : 'Commencer la saisie'}
                </button>
                <button type="button" onClick={() => { setNombreAffaires(1); initialiserAffaires(); }} className="w-full flex items-center justify-center gap-2 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
                  {currentLang === 'ar' ? 'قضية واحدة فقط' : 'Une seule affaire'}
                </button>
              </div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  // ============================================================
  // RENDU PRINCIPAL
  // ============================================================
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100">
      <HeaderContent />

      <div className="flex">
        <aside className="w-64 bg-white border-r border-gray-200 min-h-[calc(100vh-73px)] p-4">
          <nav className="space-y-1">
            <Link to="/dashboard" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg"><LayoutDashboard className="w-5 h-5" /><span>{t('dashboard')}</span></Link>
            <Link to="/recours" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg"><FileText className="w-5 h-5" /><span>{t('my_recours')}</span></Link>
            <Link to="/recours/new" className="flex items-center gap-3 px-4 py-3 bg-primary/10 text-primary rounded-lg"><Plus className="w-5 h-5" /><span>{t('new_recours')}</span></Link>
            <Link to="/notifications" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg">
              <Bell className="w-5 h-5" />
              <span>{currentLang === 'ar' ? 'الإشعارات' : 'Notifications'}</span>
            </Link>
            <Link to="/profile" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg"><User className="w-5 h-5" /><span>{t('profile')}</span></Link>
          </nav>
        </aside>

        <main className="flex-1 p-6">
          <div className="max-w-5xl mx-auto">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 mb-2">{currentLang === 'ar' ? 'إيداع ملف جديد' : 'Depot d\'un nouveau dossier'}</h1>
                <p className="text-gray-600">{affaires.length} {currentLang === 'ar' ? 'قضية' : 'affaire(s)'} | {affaireCourante?.titre}</p>
              </div>
            </div>

            {globalError && <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-700 text-sm"><AlertCircle className="w-4 h-4 flex-shrink-0" /><span>{globalError}</span></div>}

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
              <div className="flex items-center justify-between mb-8">
                {[{ num: 1, labelFr: 'Identification', labelAr: 'تحديد القرار' }, { num: 2, labelFr: 'Parties', labelAr: 'الاطراف' }, { num: 3, labelFr: 'Moyens & Documents', labelAr: 'الوسائل والوثائق' }].map(s => (
                  <div key={s.num} className="flex items-center gap-2">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${currentStep >= s.num ? 'bg-primary text-white shadow-md' : 'bg-gray-200 text-gray-500'}`}>{s.num}</div>
                    <span className={`text-sm font-medium ${currentStep >= s.num ? 'text-primary' : 'text-gray-400'}`}>{currentLang === 'ar' ? s.labelAr : s.labelFr}</span>
                    {s.num < 3 && <div className="w-12 h-px bg-gray-300 ml-2" />}
                  </div>
                ))}
              </div>

              <div className="mb-6 flex items-center gap-2 flex-wrap">
                <span className="text-sm text-gray-500">{currentLang === 'ar' ? 'القضية الحالية:' : 'Affaire courante:'}</span>
                {affaires.map((a, i) => (
                  <button key={a.id} type="button" onClick={() => setCurrentAffaireIndex(i)} className={`px-3 py-1 rounded-full text-sm transition-all ${i === currentAffaireIndex ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                    {a.titre}{a.decodedInfo && <CheckCircle className="inline w-3 h-3 ml-1" />}
                  </button>
                ))}
              </div>

              <form onSubmit={handleSubmit}>
                {/* ETAPE 1 */}
                {currentStep === 1 && (
                  <div className="space-y-6">
                    <div className="bg-blue-50/30 p-5 rounded-xl border border-blue-100">
                      <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2"><Hash className="w-5 h-5 text-primary" />{currentLang === 'ar' ? 'معلومات القرار المطعون فيه' : 'Informations de la decision attaquee'} - {affaireCourante?.titre}<span className="text-red-500">*</span></h3>
                      <div className="mb-4 p-3 bg-blue-50 rounded-lg text-sm text-blue-700">
                        <p>{currentLang === 'ar' ? 'أدخل الأرقام الثلاثة كاملة (الرقم التسلسلي + الرمز 3-4 أرقام + السنة 4 أرقام) ليتم التحقق تلقائيا' : 'Saisissez les 3 champs complets pour verification automatique'}</p>
                      </div>
                      <div className="grid grid-cols-12 gap-3">
                        <div className="col-span-4">
                          <label className="block text-xs text-gray-500 mb-1">{currentLang === 'ar' ? 'الرقم التسلسلي' : 'N° sequentiel'}<span className="text-red-500">*</span></label>
                          <input type="text" value={affaireCourante?.numeroSequentiel || ''} onChange={e => { const v = e.target.value.replace(/\D/g, ''); handleFieldChange(currentAffaireIndex, 'numeroSequentiel', v); }} placeholder="72" maxLength={10} className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary text-lg font-mono text-center" autoComplete="off" />
                        </div>
                        <div className="col-span-4">
                          <label className="block text-xs text-gray-500 mb-1">{currentLang === 'ar' ? 'الرمز' : 'Code'} <span className="text-xs text-gray-400">(3-4 chiffres)</span></label>
                          <input type="text" value={affaireCourante?.codeRecours || ''} onChange={e => { const v = e.target.value.replace(/\D/g, ''); handleFieldChange(currentAffaireIndex, 'codeRecours', v); }} placeholder="2609" maxLength={4} className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary text-lg font-mono text-center tracking-widest" autoComplete="off" />
                        </div>
                        <div className="col-span-4">
                          <label className="block text-xs text-gray-500 mb-1">{currentLang === 'ar' ? 'السنة' : 'Annee'}<span className="text-red-500">*</span></label>
                          <input type="text" value={affaireCourante?.anneeDecision || ''} onChange={e => { const v = e.target.value.replace(/\D/g, '').slice(0, 4); handleFieldChange(currentAffaireIndex, 'anneeDecision', v); }} placeholder="2023" maxLength={4} className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary text-lg font-mono text-center" autoComplete="off" />
                        </div>
                      </div>
                      <div className="mt-4 flex justify-center">
                        <button type="button" onClick={() => verifyCode(currentAffaireIndex)} disabled={!affaireCourante?.numeroSequentiel || (affaireCourante?.codeRecours?.length || 0) < 3 || (affaireCourante?.anneeDecision?.length || 0) !== 4} className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed">
                          <CheckCircle className="w-4 h-4" />{currentLang === 'ar' ? 'تحقق من الرمز' : 'Verifier le code'}
                        </button>
                      </div>
                      {affaireCourante?.decodedInfo && <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg"><div className="flex items-center gap-2 text-green-700 mb-2"><CheckCircle className="w-5 h-5" /><span className="font-semibold">{currentLang === 'ar' ? 'تم التعرف على النوع' : 'Type reconnu'}</span></div><p className="text-sm"><span className="text-gray-500">{currentLang === 'ar' ? 'النوع' : 'Type'} :</span> <strong>{currentLang === 'ar' ? affaireCourante.decodedInfo.libelleAr : affaireCourante.decodedInfo.libelleFr}</strong></p></div>}
                      {affaireCourante?.codeError && <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-700 text-sm"><AlertCircle className="w-4 h-4 flex-shrink-0" /><span>{affaireCourante.codeError}</span></div>}
                    </div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-2"><Calendar className="inline w-4 h-4 mr-1" />{t('date_decision')}<span className="text-red-500">*</span></label><input type="date" value={affaireCourante?.dateDecisionAttaque || ''} onChange={e => updateAffaire(currentAffaireIndex, 'dateDecisionAttaque', e.target.value)} className="w-full px-4 py-2.5 border rounded-lg" required /></div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-2">{currentLang === 'ar' ? 'الغرفة' : 'Chambre'}</label><input type="text" value={affaireCourante?.chambre || ''} onChange={e => updateAffaire(currentAffaireIndex, 'chambre', e.target.value)} className="w-full px-4 py-2.5 border rounded-lg" placeholder={currentLang === 'ar' ? 'مثال: الغرفة الجنحية' : 'Ex: Chambre penale'} /></div>
                    <div className="grid grid-cols-2 gap-4">
                      <div><label className="block text-sm font-medium text-gray-700 mb-2">{currentLang === 'ar' ? 'المحكمة المصدرة للقرار (بالفرنسية)' : 'Juridiction source (Francais)'}</label><input type="text" value={affaireCourante?.juridictionSourceFr || ''} onChange={e => updateAffaire(currentAffaireIndex, 'juridictionSourceFr', e.target.value)} className="w-full px-4 py-2.5 border rounded-lg" placeholder="Ex: Tribunal de premiere instance" /></div>
                      <div><label className="block text-sm font-medium text-gray-700 mb-2">{currentLang === 'ar' ? 'المحكمة المصدرة للقرار (بالعربية)' : 'Juridiction source (Arabe)'}</label><input type="text" value={affaireCourante?.juridictionSourceAr || ''} onChange={e => updateAffaire(currentAffaireIndex, 'juridictionSourceAr', e.target.value)} className="w-full px-4 py-2.5 border rounded-lg text-right" dir="rtl" placeholder="مثال: المحكمة الابتدائية" /></div>
                    </div>
                    <div className={`flex ${isRTL ? 'justify-start' : 'justify-end'}`}>
                      <button type="button" onClick={() => setCurrentStep(2)} disabled={!affaireCourante?.decodedInfo} className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-white ${affaireCourante?.decodedInfo ? 'bg-primary hover:bg-primary-dark' : 'bg-gray-400 cursor-not-allowed'}`}>
                        {isRTL ? <><ArrowLeft className="w-4 h-4" />{t('continue')}</> : <>{t('continue')}<ChevronRight className="w-4 h-4" /></>}
                      </button>
                    </div>
                  </div>
                )}

                {/* ETAPE 2 - PARTIES (STYLE OFFICIEL UNIFIÉ) */}
                {currentStep === 2 && (
                  <div className="space-y-4">
                    {/* APPELANTS */}
                    <div className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-semibold flex items-center gap-2">
                          <Users className="w-5 h-5 text-gray-600" />
                          {currentLang === 'ar' ? 'المستأنفون' : 'Appelants'}
                          <span className="text-sm text-gray-500 font-normal">({(affaireCourante?.appelants || []).length})</span>
                        </h3>
                        <button type="button" onClick={() => setShowAppelantModal(true)} className="flex items-center gap-1 px-3 py-1.5 bg-primary/10 text-primary rounded-lg hover:bg-primary/20 transition-colors">
                          <UserPlus className="w-4 h-4" />{currentLang === 'ar' ? 'إضافة مستأنف' : 'Ajouter appelant'}
                        </button>
                      </div>
                      {(affaireCourante?.appelants || []).length === 0 ? (
                        <p className="text-gray-400 text-sm text-center py-6 italic">
                          {currentLang === 'ar' ? 'لم تتم إضافة أي مستأنف بعد' : 'Aucun appelant ajoute'}
                        </p>
                      ) : (
                        <div className="space-y-2">
                          {affaireCourante.appelants.map(a => (
                            <div key={a.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-100">
                              <div>
                                <p className="font-medium text-gray-800">{currentLang === 'ar' ? `${a.prenomAr} ${a.nomAr}` : `${a.prenomFr} ${a.nomFr}`}</p>
                                <p className="text-xs text-gray-500">
                                  {a.cin && `CIN: ${a.cin}`}{!a.estMajeur && ` • ${currentLang === 'ar' ? 'قاصر' : 'Mineur'}`}
                                </p>
                              </div>
                              <button type="button" onClick={() => removePartie('appelant', a.id)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* VICTIMES */}
                    <div className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-semibold flex items-center gap-2">
                          <Heart className="w-5 h-5 text-gray-600" />
                          {currentLang === 'ar' ? 'الضحايا' : 'Victimes'}
                          <span className="text-sm text-gray-500 font-normal">({(affaireCourante?.victimes || []).length})</span>
                        </h3>
                        <button type="button" onClick={() => setShowVictimeModal(true)} className="flex items-center gap-1 px-3 py-1.5 bg-primary/10 text-primary rounded-lg hover:bg-primary/20 transition-colors">
                          <UserPlus className="w-4 h-4" />{currentLang === 'ar' ? 'إضافة ضحية' : 'Ajouter victime'}
                        </button>
                      </div>
                      {(affaireCourante?.victimes || []).length === 0 ? (
                        <p className="text-gray-400 text-sm text-center py-6 italic">
                          {currentLang === 'ar' ? 'لم تتم إضافة أي ضحية بعد' : 'Aucune victime ajoutee'}
                        </p>
                      ) : (
                        <div className="space-y-2">
                          {affaireCourante.victimes.map(v => (
                            <div key={v.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-100">
                              <div>
                                <p className="font-medium text-gray-800">{currentLang === 'ar' ? `${v.prenomAr} ${v.nomAr}` : `${v.prenomFr} ${v.nomFr}`}</p>
                                <p className="text-xs text-gray-500">
                                  {v.cin && `CIN: ${v.cin}`}{v.naturePrejudice && ` • ${v.naturePrejudice}`}
                                </p>
                              </div>
                              <button type="button" onClick={() => removePartie('victime', v.id)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* ACCUSES */}
                    <div className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-semibold flex items-center gap-2">
                          <Users className="w-5 h-5 text-gray-600" />
                          {currentLang === 'ar' ? 'المتهمون' : 'Accuses'}
                          <span className="text-sm text-gray-500 font-normal">({(affaireCourante?.accuses || []).length})</span>
                        </h3>
                        <button type="button" onClick={() => setShowAccuseModal(true)} className="flex items-center gap-1 px-3 py-1.5 bg-primary/10 text-primary rounded-lg hover:bg-primary/20 transition-colors">
                          <UserPlus className="w-4 h-4" />{currentLang === 'ar' ? 'إضافة متهم' : 'Ajouter accuse'}
                        </button>
                      </div>
                      {(affaireCourante?.accuses || []).length === 0 ? (
                        <p className="text-gray-400 text-sm text-center py-6 italic">
                          {currentLang === 'ar' ? 'لم تتم إضافة أي متهم بعد' : 'Aucun accuse ajoute'}
                        </p>
                      ) : (
                        <div className="space-y-2">
                          {affaireCourante.accuses.map(a => (
                            <div key={a.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-100">
                              <div>
                                <p className="font-medium text-gray-800">{currentLang === 'ar' ? `${a.prenomAr} ${a.nomAr}` : `${a.prenomFr} ${a.nomFr}`}</p>
                                <p className="text-xs text-gray-500">
                                  {a.cin && `CIN: ${a.cin}`}{a.situationPenale && ` • ${a.situationPenale}`}
                                </p>
                              </div>
                              <button type="button" onClick={() => removePartie('accuse', a.id)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* TEMOINS */}
                    <div className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-semibold flex items-center gap-2">
                          <Users className="w-5 h-5 text-gray-600" />
                          {currentLang === 'ar' ? 'الشهود' : 'Temoins'}
                          <span className="text-sm text-gray-500 font-normal">({(affaireCourante?.temoins || []).length})</span>
                        </h3>
                        <button type="button" onClick={() => setShowTemoinModal(true)} className="flex items-center gap-1 px-3 py-1.5 bg-primary/10 text-primary rounded-lg hover:bg-primary/20 transition-colors">
                          <UserPlus className="w-4 h-4" />{currentLang === 'ar' ? 'إضافة شاهد' : 'Ajouter temoin'}
                        </button>
                      </div>
                      {(affaireCourante?.temoins || []).length === 0 ? (
                        <p className="text-gray-400 text-sm text-center py-6 italic">
                          {currentLang === 'ar' ? 'لم تتم إضافة أي شاهد بعد' : 'Aucun temoin ajoute'}
                        </p>
                      ) : (
                        <div className="space-y-2">
                          {affaireCourante.temoins.map(t => (
                            <div key={t.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-100">
                              <div>
                                <p className="font-medium text-gray-800">{currentLang === 'ar' ? `${t.prenomAr} ${t.nomAr}` : `${t.prenomFr} ${t.nomFr}`}</p>
                                <p className="text-xs text-gray-500">
                                  {t.telephone && `Tel: ${t.telephone}`}
                                </p>
                              </div>
                              <button type="button" onClick={() => removePartie('temoin', t.id)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex justify-between pt-4">
                      <button type="button" onClick={() => setCurrentStep(1)} className="flex items-center gap-2 px-6 py-2.5 border text-gray-700 rounded-lg hover:bg-gray-50">
                        {isRTL ? <ChevronRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}{t('back')}
                      </button>
                      <button type="button" onClick={() => setCurrentStep(3)} className="flex items-center gap-2 px-6 py-2.5 bg-primary text-white rounded-lg hover:bg-primary-dark">
                        {isRTL ? <><ArrowLeft className="w-4 h-4" />{t('continue')}</> : <>{t('continue')}<ChevronRight className="w-4 h-4" /></>}
                      </button>
                    </div>
                  </div>
                )}

                {/* ETAPE 3 */}
                {currentStep === 3 && (
                  <div className="space-y-6">
                    <div><label className="block text-sm font-medium mb-2">{currentLang === 'ar' ? 'وسائل الطعن (بالفرنسية)' : 'Moyens de recours (Francais)'}<span className="text-red-500">*</span></label><textarea value={affaireCourante?.moyensRecoursFr || ''} onChange={e => updateAffaire(currentAffaireIndex, 'moyensRecoursFr', e.target.value)} rows="5" className="w-full px-4 py-2.5 border rounded-lg" required /></div>
                    <div><label className="block text-sm font-medium mb-2">{currentLang === 'ar' ? 'وسائل الطعن (بالعربية)' : 'Moyens de recours (Arabe)'}</label><textarea value={affaireCourante?.moyensRecoursAr || ''} onChange={e => updateAffaire(currentAffaireIndex, 'moyensRecoursAr', e.target.value)} rows="5" className="w-full px-4 py-2.5 border rounded-lg text-right" dir="rtl" /></div>
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-primary transition-colors cursor-pointer" onClick={() => document.getElementById('multiFileUpload').click()}>
                      <Upload className="w-10 h-10 text-gray-400 mx-auto mb-2" />
                      <p className="text-sm text-gray-600">{currentLang === 'ar' ? 'انقر لاختيار ملفات PDF' : 'Cliquez pour selectionner des fichiers PDF'}</p>
                      <p className="text-xs text-gray-400 mt-1">{currentLang === 'ar' ? 'PDF فقط، الحد الاقصى 10 ميغابايت' : 'PDF uniquement, max 10 Mo'}</p>
                      <input id="multiFileUpload" type="file" multiple accept=".pdf" onChange={handleAddFichiers} className="hidden" />
                    </div>
                    {(affaireCourante?.fichiers || []).length > 0 && (
                      <div className="space-y-2">
                        {affaireCourante.fichiers.map(f => (
                          <div key={f.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border"><div className="flex items-center gap-3"><FileIcon className="w-8 h-8 text-red-500" /><div><p className="text-sm font-medium truncate">{f.name}</p><p className="text-xs text-gray-500">{formatFileSize(f.size)}</p></div></div><button onClick={() => removeFichier(f.id)} className="text-red-500"><Trash2 className="w-4 h-4" /></button></div>
                        ))}
                      </div>
                    )}
                    <div className="bg-gray-50 rounded-lg p-4">
                      <h4 className="font-medium text-gray-800 mb-3">{currentLang === 'ar' ? 'ملخص الطعن' : 'Resume'}</h4>
                      <ul className="text-sm text-gray-600 space-y-1">
                        <li><strong>{currentLang === 'ar' ? 'رقم الطعن' : 'N° Recours'} :</strong> {affaireCourante?.numeroSequentiel}/{affaireCourante?.codeRecours}/{affaireCourante?.anneeDecision}</li>
                        <li><strong>{currentLang === 'ar' ? 'النوع' : 'Type'} :</strong> {currentLang === 'ar' ? affaireCourante?.decodedInfo?.libelleAr : affaireCourante?.decodedInfo?.libelleFr}</li>
                        <li><strong>{currentLang === 'ar' ? 'تاريخ القرار' : 'Date decision'} :</strong> {affaireCourante?.dateDecisionAttaque || '---'}</li>
                        <li><strong>{currentLang === 'ar' ? 'المستأنفون' : 'Appelants'} :</strong> {(affaireCourante?.appelants || []).length}</li>
                        <li><strong>{currentLang === 'ar' ? 'الضحايا' : 'Victimes'} :</strong> {(affaireCourante?.victimes || []).length}</li>
                        <li><strong>{currentLang === 'ar' ? 'المتهمون' : 'Accuses'} :</strong> {(affaireCourante?.accuses || []).length}</li>
                        <li><strong>{currentLang === 'ar' ? 'الشهود' : 'Temoins'} :</strong> {(affaireCourante?.temoins || []).length}</li>
                      </ul>
                    </div>
                    <div className="flex justify-between items-center pt-4 border-t">
                      <button type="button" onClick={() => setCurrentStep(2)} className="flex items-center gap-2 px-6 py-2.5 border text-gray-700 rounded-lg hover:bg-gray-50">
                        {isRTL ? <ChevronRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}{t('back')}
                      </button>
                      <div className="flex items-center gap-3">
                        <button type="button" onClick={addNewAffaire} className="flex items-center gap-2 px-5 py-2.5 border-2 border-dashed border-primary/30 text-primary rounded-lg hover:bg-primary/5">
                          <Plus className="w-4 h-4" /> {currentLang === 'ar' ? 'إضافة قضية أخرى' : 'Ajouter une autre affaire'}
                        </button>
                        <button type="submit" disabled={loading} className="flex items-center gap-2 px-8 py-2.5 bg-primary text-white rounded-lg disabled:opacity-50">
                          {loading ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />{currentLang === 'ar' ? 'جاري الإيداع...' : 'Depot en cours...'}</> : <><Save className="w-4 h-4" />{currentLang === 'ar' ? `إيداع ${affaires.length} قضية` : `Deposer ${affaires.length} affaire(s)`}</>}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </form>
            </div>
          </div>
        </main>
      </div>

      {/* ============================================================ */}
      {/* MODAL APPELANT - CORRIGÉ */}
      {/* ============================================================ */}
      {showAppelantModal && (
        <ModalWrapper title={currentLang === 'ar' ? 'إضافة مستأنف' : 'Ajouter un appelant'} onClose={() => { setShowAppelantModal(false); setTempAppelant({ ...emptyAppelant }); }}>
          <div className="space-y-4">
            <InputField label={currentLang === 'ar' ? 'تاريخ الازدياد' : 'Date de naissance'} type="date" value={tempAppelant.dateNaissance} onChange={e => updateTempAppelant('dateNaissance', e.target.value)} required />
            {ageAppelant !== null && (
              <div className={`p-3 rounded-lg ${ageAppelant >= 18 ? 'bg-green-50 border border-green-200' : 'bg-orange-50 border border-orange-200'}`}>
                <p className="text-sm font-medium">{currentLang === 'ar' ? `العمر: ${ageAppelant} سنة - ${ageAppelant >= 18 ? 'شخص بالغ' : 'شخص قاصر'}` : `Age: ${ageAppelant} ans - ${ageAppelant >= 18 ? 'Personne majeure' : 'Personne mineure'}`}</p>
              </div>
            )}
            <div className="border-b pb-4">
              <h4 className="text-sm font-semibold text-gray-700 mb-3">{currentLang === 'ar' ? 'المعلومات الشخصية' : 'Informations personnelles'}</h4>
              <div className="space-y-3">
                <DoubleInputFrAr labels={[currentLang === 'ar' ? 'الاسم العائلي (فرنسية)' : 'Nom (FR)', currentLang === 'ar' ? 'الاسم العائلي (عربية)' : 'Nom (AR)']} placeholders={['Nom', 'الاسم العائلي']} values={[tempAppelant.nomFr, tempAppelant.nomAr]} onChange={(i, v) => updateTempAppelant(i === 0 ? 'nomFr' : 'nomAr', v)} required />
                <DoubleInputFrAr labels={[currentLang === 'ar' ? 'الاسم الشخصي (فرنسية)' : 'Prenom (FR)', currentLang === 'ar' ? 'الاسم الشخصي (عربية)' : 'Prenom (AR)']} placeholders={['Prenom', 'الاسم الشخصي']} values={[tempAppelant.prenomFr, tempAppelant.prenomAr]} onChange={(i, v) => updateTempAppelant(i === 0 ? 'prenomFr' : 'prenomAr', v)} required />
                <SelectField label={currentLang === 'ar' ? 'الجنس' : 'Genre'} value={tempAppelant.genre} onChange={e => updateTempAppelant('genre', e.target.value)} options={[{ val: 'HOMME', lbl: currentLang === 'ar' ? 'ذكر' : 'Homme' }, { val: 'FEMME', lbl: currentLang === 'ar' ? 'انثى' : 'Femme' }]} />
                <DoubleInputFrAr labels={[currentLang === 'ar' ? 'مكان الازدياد (فرنسية)' : 'Lieu naissance (FR)', currentLang === 'ar' ? 'مكان الازدياد (عربية)' : 'Lieu naissance (AR)']} placeholders={['Ex: Rabat', 'مثال: الرباط']} values={[tempAppelant.lieuNaissanceFr, tempAppelant.lieuNaissanceAr]} onChange={(i, v) => updateTempAppelant(i === 0 ? 'lieuNaissanceFr' : 'lieuNaissanceAr', v)} />
                <SelectField label={currentLang === 'ar' ? 'الحالة العائلية' : 'Situation familiale'} value={tempAppelant.situationFamiliale} onChange={e => updateTempAppelant('situationFamiliale', e.target.value)} options={[{ val: 'CELIBATAIRE', lbl: currentLang === 'ar' ? 'عازب/ة' : 'Celibataire' }, { val: 'MARIE', lbl: currentLang === 'ar' ? 'متزوج/ة' : 'Marie(e)' }, { val: 'DIVORCE', lbl: currentLang === 'ar' ? 'مطلق/ة' : 'Divorce(e)' }, { val: 'VEUF', lbl: currentLang === 'ar' ? 'أرمل/ة' : 'Veuf/ve' }]} />
                <DoubleInputFrAr labels={[currentLang === 'ar' ? 'المهنة (فرنسية)' : 'Profession (FR)', currentLang === 'ar' ? 'المهنة (عربية)' : 'Profession (AR)']} placeholders={['Ex: Commercant', 'مثال: تاجر']} values={[tempAppelant.professionFr, tempAppelant.professionAr]} onChange={(i, v) => updateTempAppelant(i === 0 ? 'professionFr' : 'professionAr', v)} />
                <DoubleInputFrAr labels={[currentLang === 'ar' ? 'العنوان (فرنسية)' : 'Adresse (FR)', currentLang === 'ar' ? 'العنوان (عربية)' : 'Adresse (AR)']} placeholders={['Ex: 123 Rue Hassan II', 'مثال: 123 شارع الحسن الثاني']} values={[tempAppelant.adresseFr, tempAppelant.adresseAr]} onChange={(i, v) => updateTempAppelant(i === 0 ? 'adresseFr' : 'adresseAr', v)} textarea />
                {ageAppelant !== null && ageAppelant >= 18 && (
                  <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <InputField label={currentLang === 'ar' ? 'رقم البطاقة الوطنية' : 'N° CIN'} value={tempAppelant.cin} onChange={e => updateTempAppelant('cin', e.target.value)} placeholder="AB123456" maxLength={8} className="font-mono tracking-widest text-center" required />
                  </div>
                )}
              </div>
            </div>
            {ageAppelant !== null && ageAppelant < 18 && (
              <div className="border rounded-lg p-4 bg-orange-50/50">
                <h4 className="text-sm font-semibold text-orange-800 mb-3">{currentLang === 'ar' ? 'معلومات ولي الامر' : 'Informations du tuteur'}</h4>
                <div className="space-y-3">
                  <InputField label={currentLang === 'ar' ? 'CIN الولي' : 'CIN tuteur'} value={tempAppelant.tuteurCin} onChange={e => updateTempAppelant('tuteurCin', e.target.value)} className="font-mono tracking-widest text-center" required />
                  <DoubleInputFrAr placeholders={['Nom', 'الاسم العائلي']} values={[tempAppelant.tuteurNomFr, tempAppelant.tuteurNomAr]} onChange={(i, v) => updateTempAppelant(i === 0 ? 'tuteurNomFr' : 'tuteurNomAr', v)} required />
                  <DoubleInputFrAr placeholders={['Prenom', 'الاسم الشخصي']} values={[tempAppelant.tuteurPrenomFr, tempAppelant.tuteurPrenomAr]} onChange={(i, v) => updateTempAppelant(i === 0 ? 'tuteurPrenomFr' : 'tuteurPrenomAr', v)} required />
                </div>
              </div>
            )}
            <div className="flex justify-end gap-3 pt-4 border-t">
              <button type="button" onClick={() => { setShowAppelantModal(false); setTempAppelant({ ...emptyAppelant }); }} className="px-4 py-2 border rounded-lg">{currentLang === 'ar' ? 'إلغاء' : 'Annuler'}</button>
              <button type="button" onClick={() => addPartie('appelant')} className="px-4 py-2 bg-primary text-white rounded-lg">{currentLang === 'ar' ? 'إضافة' : 'Ajouter'}</button>
            </div>
          </div>
        </ModalWrapper>
      )}

      {/* ============================================================ */}
      {/* MODAL VICTIME - CORRIGÉ */}
      {/* ============================================================ */}
      {showVictimeModal && (
        <ModalWrapper title={currentLang === 'ar' ? 'إضافة ضحية' : 'Ajouter une victime'} onClose={() => { setShowVictimeModal(false); setTempVictime({ ...emptyVictime }); }}>
          <div className="space-y-4">
            <InputField label={currentLang === 'ar' ? 'تاريخ الازدياد' : 'Date de naissance'} type="date" value={tempVictime.dateNaissance} onChange={e => updateTempVictime('dateNaissance', e.target.value)} required />
            {ageVictime !== null && (
              <div className={`p-3 rounded-lg ${ageVictime >= 18 ? 'bg-green-50 border border-green-200' : 'bg-orange-50 border border-orange-200'}`}>
                <p className="text-sm font-medium">{currentLang === 'ar' ? `العمر: ${ageVictime} سنة - ${ageVictime >= 18 ? 'شخص بالغ' : 'شخص قاصر'}` : `Age: ${ageVictime} ans - ${ageVictime >= 18 ? 'Personne majeure' : 'Personne mineure'}`}</p>
              </div>
            )}
            <div className="border-b pb-4">
              <h4 className="text-sm font-semibold text-gray-700 mb-3">{currentLang === 'ar' ? 'المعلومات الشخصية' : 'Informations personnelles'}</h4>
              <div className="space-y-3">
                <DoubleInputFrAr labels={[currentLang === 'ar' ? 'الاسم العائلي (فرنسية)' : 'Nom (FR)', currentLang === 'ar' ? 'الاسم العائلي (عربية)' : 'Nom (AR)']} placeholders={['Nom', 'الاسم العائلي']} values={[tempVictime.nomFr, tempVictime.nomAr]} onChange={(i, v) => updateTempVictime(i === 0 ? 'nomFr' : 'nomAr', v)} required />
                <DoubleInputFrAr labels={[currentLang === 'ar' ? 'الاسم الشخصي (فرنسية)' : 'Prenom (FR)', currentLang === 'ar' ? 'الاسم الشخصي (عربية)' : 'Prenom (AR)']} placeholders={['Prenom', 'الاسم الشخصي']} values={[tempVictime.prenomFr, tempVictime.prenomAr]} onChange={(i, v) => updateTempVictime(i === 0 ? 'prenomFr' : 'prenomAr', v)} required />
                <SelectField label={currentLang === 'ar' ? 'الجنس' : 'Genre'} value={tempVictime.genre} onChange={e => updateTempVictime('genre', e.target.value)} options={[{ val: 'HOMME', lbl: currentLang === 'ar' ? 'ذكر' : 'Homme' }, { val: 'FEMME', lbl: currentLang === 'ar' ? 'انثى' : 'Femme' }]} />
                <DoubleInputFrAr labels={[currentLang === 'ar' ? 'مكان الازدياد (فرنسية)' : 'Lieu naissance (FR)', currentLang === 'ar' ? 'مكان الازدياد (عربية)' : 'Lieu naissance (AR)']} placeholders={['Ex: Casablanca', 'مثال: الدار البيضاء']} values={[tempVictime.lieuNaissanceFr, tempVictime.lieuNaissanceAr]} onChange={(i, v) => updateTempVictime(i === 0 ? 'lieuNaissanceFr' : 'lieuNaissanceAr', v)} />
                <DoubleInputFrAr labels={[currentLang === 'ar' ? 'المهنة (فرنسية)' : 'Profession (FR)', currentLang === 'ar' ? 'المهنة (عربية)' : 'Profession (AR)']} placeholders={['Ex: Etudiant', 'مثال: طالب']} values={[tempVictime.professionFr, tempVictime.professionAr]} onChange={(i, v) => updateTempVictime(i === 0 ? 'professionFr' : 'professionAr', v)} />
                <DoubleInputFrAr labels={[currentLang === 'ar' ? 'العنوان (فرنسية)' : 'Adresse (FR)', currentLang === 'ar' ? 'العنوان (عربية)' : 'Adresse (AR)']} placeholders={['Ex: 45 Avenue Mohammed V', 'مثال: 45 شارع محمد الخامس']} values={[tempVictime.adresseFr, tempVictime.adresseAr]} onChange={(i, v) => updateTempVictime(i === 0 ? 'adresseFr' : 'adresseAr', v)} textarea />
                {ageVictime !== null && ageVictime >= 18 && (
                  <InputField label={currentLang === 'ar' ? 'رقم البطاقة الوطنية' : 'N° CIN'} value={tempVictime.cin} onChange={e => updateTempVictime('cin', e.target.value)} placeholder="AB123456" maxLength={8} className="font-mono tracking-widest text-center" />
                )}
              </div>
            </div>
            {ageVictime !== null && ageVictime < 18 && (
              <div className="border rounded-lg p-4 bg-orange-50/50">
                <h4 className="text-sm font-semibold text-orange-800 mb-3">{currentLang === 'ar' ? 'معلومات ولي الامر' : 'Informations du tuteur'}</h4>
                <div className="space-y-3">
                  <InputField label={currentLang === 'ar' ? 'CIN الولي' : 'CIN tuteur'} value={tempVictime.tuteurCin} onChange={e => updateTempVictime('tuteurCin', e.target.value)} className="font-mono tracking-widest text-center" required />
                  <DoubleInputFrAr placeholders={['Nom', 'الاسم العائلي']} values={[tempVictime.tuteurNomFr, tempVictime.tuteurNomAr]} onChange={(i, v) => updateTempVictime(i === 0 ? 'tuteurNomFr' : 'tuteurNomAr', v)} required />
                  <DoubleInputFrAr placeholders={['Prenom', 'الاسم الشخصي']} values={[tempVictime.tuteurPrenomFr, tempVictime.tuteurPrenomAr]} onChange={(i, v) => updateTempVictime(i === 0 ? 'tuteurPrenomFr' : 'tuteurPrenomAr', v)} required />
                </div>
              </div>
            )}
            <div>
              <label className="block text-sm font-medium mb-1">{currentLang === 'ar' ? 'طبيعة الضرر' : 'Nature du prejudice'}</label>
              <select value={tempVictime.naturePrejudice} onChange={e => updateTempVictime('naturePrejudice', e.target.value)} className="w-full px-4 py-2 border rounded-lg">
                <option value="">{currentLang === 'ar' ? '-- اختر --' : '-- Choisir --'}</option>
                <option value="PHYSIQUE">{currentLang === 'ar' ? 'جسدي' : 'Physique'}</option>
                <option value="MORAL">{currentLang === 'ar' ? 'معنوي' : 'Moral'}</option>
                <option value="MATERIEL">{currentLang === 'ar' ? 'مادي' : 'Materiel'}</option>
                <option value="SEXUEL">{currentLang === 'ar' ? 'جنسي' : 'Sexuel'}</option>
              </select>
            </div>
            <div className="flex justify-end gap-3 pt-4 border-t">
              <button type="button" onClick={() => { setShowVictimeModal(false); setTempVictime({ ...emptyVictime }); }} className="px-4 py-2 border rounded-lg">{currentLang === 'ar' ? 'إلغاء' : 'Annuler'}</button>
              <button type="button" onClick={() => addPartie('victime')} className="px-4 py-2 bg-primary text-white rounded-lg">{currentLang === 'ar' ? 'إضافة' : 'Ajouter'}</button>
            </div>
          </div>
        </ModalWrapper>
      )}

      {/* ============================================================ */}
      {/* MODAL ACCUSE - CORRIGÉ */}
      {/* ============================================================ */}
      {showAccuseModal && (
        <ModalWrapper title={currentLang === 'ar' ? 'إضافة متهم' : 'Ajouter un accuse'} onClose={() => { setShowAccuseModal(false); setTempAccuse({ ...emptyAccuse }); }}>
          <div className="space-y-4">
            <InputField label={currentLang === 'ar' ? 'تاريخ الازدياد' : 'Date de naissance'} type="date" value={tempAccuse.dateNaissance} onChange={e => updateTempAccuse('dateNaissance', e.target.value)} required />
            {ageAccuse !== null && (
              <div className={`p-3 rounded-lg ${ageAccuse >= 18 ? 'bg-green-50 border border-green-200' : 'bg-orange-50 border border-orange-200'}`}>
                <p className="text-sm font-medium">{currentLang === 'ar' ? `العمر: ${ageAccuse} سنة - ${ageAccuse >= 18 ? 'شخص بالغ' : 'شخص قاصر'}` : `Age: ${ageAccuse} ans - ${ageAccuse >= 18 ? 'Personne majeure' : 'Personne mineure'}`}</p>
              </div>
            )}
            <div className="border-b pb-4">
              <h4 className="text-sm font-semibold text-gray-700 mb-3">{currentLang === 'ar' ? 'المعلومات الشخصية' : 'Informations personnelles'}</h4>
              <div className="space-y-3">
                <DoubleInputFrAr labels={[currentLang === 'ar' ? 'الاسم العائلي (فرنسية)' : 'Nom (FR)', currentLang === 'ar' ? 'الاسم العائلي (عربية)' : 'Nom (AR)']} placeholders={['Nom', 'الاسم العائلي']} values={[tempAccuse.nomFr, tempAccuse.nomAr]} onChange={(i, v) => updateTempAccuse(i === 0 ? 'nomFr' : 'nomAr', v)} required />
                <DoubleInputFrAr labels={[currentLang === 'ar' ? 'الاسم الشخصي (فرنسية)' : 'Prenom (FR)', currentLang === 'ar' ? 'الاسم الشخصي (عربية)' : 'Prenom (AR)']} placeholders={['Prenom', 'الاسم الشخصي']} values={[tempAccuse.prenomFr, tempAccuse.prenomAr]} onChange={(i, v) => updateTempAccuse(i === 0 ? 'prenomFr' : 'prenomAr', v)} required />
                <SelectField label={currentLang === 'ar' ? 'الجنس' : 'Genre'} value={tempAccuse.genre} onChange={e => updateTempAccuse('genre', e.target.value)} options={[{ val: 'HOMME', lbl: currentLang === 'ar' ? 'ذكر' : 'Homme' }, { val: 'FEMME', lbl: currentLang === 'ar' ? 'انثى' : 'Femme' }]} />
                <DoubleInputFrAr labels={[currentLang === 'ar' ? 'مكان الازدياد (فرنسية)' : 'Lieu naissance (FR)', currentLang === 'ar' ? 'مكان الازدياد (عربية)' : 'Lieu naissance (AR)']} placeholders={['Ex: Marrakech', 'مثال: مراكش']} values={[tempAccuse.lieuNaissanceFr, tempAccuse.lieuNaissanceAr]} onChange={(i, v) => updateTempAccuse(i === 0 ? 'lieuNaissanceFr' : 'lieuNaissanceAr', v)} />
                <DoubleInputFrAr labels={[currentLang === 'ar' ? 'المهنة (فرنسية)' : 'Profession (FR)', currentLang === 'ar' ? 'المهنة (عربية)' : 'Profession (AR)']} placeholders={['Ex: Chomeur', 'مثال: عاطل']} values={[tempAccuse.professionFr, tempAccuse.professionAr]} onChange={(i, v) => updateTempAccuse(i === 0 ? 'professionFr' : 'professionAr', v)} />
                <DoubleInputFrAr labels={[currentLang === 'ar' ? 'العنوان (فرنسية)' : 'Adresse (FR)', currentLang === 'ar' ? 'العنوان (عربية)' : 'Adresse (AR)']} placeholders={['Ex: 78 Rue Al Amal', 'مثال: 78 شارع الأمل']} values={[tempAccuse.adresseFr, tempAccuse.adresseAr]} onChange={(i, v) => updateTempAccuse(i === 0 ? 'adresseFr' : 'adresseAr', v)} textarea />
                {ageAccuse !== null && ageAccuse >= 18 && (
                  <InputField label={currentLang === 'ar' ? 'رقم البطاقة الوطنية' : 'N° CIN'} value={tempAccuse.cin} onChange={e => updateTempAccuse('cin', e.target.value)} placeholder="AB123456" maxLength={8} className="font-mono tracking-widest text-center" required />
                )}
              </div>
            </div>
            {ageAccuse !== null && ageAccuse < 18 && (
              <div className="border rounded-lg p-4 bg-orange-50/50">
                <h4 className="text-sm font-semibold text-orange-800 mb-3">{currentLang === 'ar' ? 'معلومات ولي الامر' : 'Informations du tuteur'}</h4>
                <div className="space-y-3">
                  <InputField label={currentLang === 'ar' ? 'CIN الولي' : 'CIN tuteur'} value={tempAccuse.tuteurCin} onChange={e => updateTempAccuse('tuteurCin', e.target.value)} className="font-mono tracking-widest text-center" required />
                  <DoubleInputFrAr placeholders={['Nom', 'الاسم العائلي']} values={[tempAccuse.tuteurNomFr, tempAccuse.tuteurNomAr]} onChange={(i, v) => updateTempAccuse(i === 0 ? 'tuteurNomFr' : 'tuteurNomAr', v)} required />
                  <DoubleInputFrAr placeholders={['Prenom', 'الاسم الشخصي']} values={[tempAccuse.tuteurPrenomFr, tempAccuse.tuteurPrenomAr]} onChange={(i, v) => updateTempAccuse(i === 0 ? 'tuteurPrenomFr' : 'tuteurPrenomAr', v)} required />
                </div>
              </div>
            )}
            <SelectField label={currentLang === 'ar' ? 'الوضعية الجنائية' : 'Situation penale'} value={tempAccuse.situationPenale} onChange={e => updateTempAccuse('situationPenale', e.target.value)} options={[{ val: 'LIBRE', lbl: currentLang === 'ar' ? 'حر' : 'Libre' }, { val: 'DETENU', lbl: currentLang === 'ar' ? 'معتقل' : 'Detenu' }]} />
            {tempAccuse.situationPenale === 'DETENU' && <InputField label={currentLang === 'ar' ? 'مكان الاعتقال' : 'Lieu de detention'} value={tempAccuse.lieuDetention} onChange={e => updateTempAccuse('lieuDetention', e.target.value)} />}
            <div className="flex justify-end gap-3 pt-4 border-t">
              <button type="button" onClick={() => { setShowAccuseModal(false); setTempAccuse({ ...emptyAccuse }); }} className="px-4 py-2 border rounded-lg">{currentLang === 'ar' ? 'إلغاء' : 'Annuler'}</button>
              <button type="button" onClick={() => addPartie('accuse')} className="px-4 py-2 bg-primary text-white rounded-lg">{currentLang === 'ar' ? 'إضافة' : 'Ajouter'}</button>
            </div>
          </div>
        </ModalWrapper>
      )}

      {/* ============================================================ */}
      {/* MODAL TEMOIN - CORRIGÉ avec CIN */}
      {/* ============================================================ */}
      {showTemoinModal && (
        <ModalWrapper title={currentLang === 'ar' ? 'إضافة شاهد' : 'Ajouter un temoin'} onClose={() => { setShowTemoinModal(false); setTempTemoin({ ...emptyTemoin }); }}>
          <div className="space-y-4">
            <h4 className="text-sm font-semibold text-gray-700 mb-3">{currentLang === 'ar' ? 'المعلومات الشخصية' : 'Informations personnelles'}</h4>
            <div className="space-y-3">
              <InputField 
                label={currentLang === 'ar' ? 'رقم البطاقة الوطنية' : 'N° CIN'} 
                value={tempTemoin.cin} 
                onChange={e => setTempTemoin(prev => ({ ...prev, cin: e.target.value }))} 
                placeholder="AB123456" 
                maxLength={8} 
                className="font-mono tracking-widest text-center" 
              />
              <DoubleInputFrAr labels={[currentLang === 'ar' ? 'الاسم العائلي (فرنسية)' : 'Nom (FR)', currentLang === 'ar' ? 'الاسم العائلي (عربية)' : 'Nom (AR)']} placeholders={['Nom', 'الاسم العائلي']} values={[tempTemoin.nomFr, tempTemoin.nomAr]} onChange={(i, v) => setTempTemoin(prev => ({ ...prev, [i === 0 ? 'nomFr' : 'nomAr']: v }))} required />
              <DoubleInputFrAr labels={[currentLang === 'ar' ? 'الاسم الشخصي (فرنسية)' : 'Prenom (FR)', currentLang === 'ar' ? 'الاسم الشخصي (عربية)' : 'Prenom (AR)']} placeholders={['Prenom', 'الاسم الشخصي']} values={[tempTemoin.prenomFr, tempTemoin.prenomAr]} onChange={(i, v) => setTempTemoin(prev => ({ ...prev, [i === 0 ? 'prenomFr' : 'prenomAr']: v }))} required />
              <DoubleInputFrAr labels={[currentLang === 'ar' ? 'مكان الازدياد (فرنسية)' : 'Lieu naissance (FR)', currentLang === 'ar' ? 'مكان الازدياد (عربية)' : 'Lieu naissance (AR)']} placeholders={['Ex: Tanger', 'مثال: طنجة']} values={[tempTemoin.lieuNaissanceFr, tempTemoin.lieuNaissanceAr]} onChange={(i, v) => setTempTemoin(prev => ({ ...prev, [i === 0 ? 'lieuNaissanceFr' : 'lieuNaissanceAr']: v }))} />
              <DoubleInputFrAr labels={[currentLang === 'ar' ? 'المهنة (فرنسية)' : 'Profession (FR)', currentLang === 'ar' ? 'المهنة (عربية)' : 'Profession (AR)']} placeholders={['Ex: Enseignant', 'مثال: أستاذ']} values={[tempTemoin.professionFr, tempTemoin.professionAr]} onChange={(i, v) => setTempTemoin(prev => ({ ...prev, [i === 0 ? 'professionFr' : 'professionAr']: v }))} />
              <DoubleInputFrAr labels={[currentLang === 'ar' ? 'العنوان (فرنسية)' : 'Adresse (FR)', currentLang === 'ar' ? 'العنوان (عربية)' : 'Adresse (AR)']} placeholders={['Ex: 12 Rue Ibn Sina', 'مثال: 12 شارع ابن سينا']} values={[tempTemoin.adresseFr, tempTemoin.adresseAr]} onChange={(i, v) => setTempTemoin(prev => ({ ...prev, [i === 0 ? 'adresseFr' : 'adresseAr']: v }))} textarea />
              <InputField label={currentLang === 'ar' ? 'رقم الهاتف' : 'Telephone'} value={tempTemoin.telephone} onChange={e => setTempTemoin(prev => ({ ...prev, telephone: e.target.value }))} placeholder="0612345678" />
            </div>
            <div className="flex justify-end gap-3 pt-4 border-t">
              <button type="button" onClick={() => { setShowTemoinModal(false); setTempTemoin({ ...emptyTemoin }); }} className="px-4 py-2 border rounded-lg">{currentLang === 'ar' ? 'إلغاء' : 'Annuler'}</button>
              <button type="button" onClick={() => addPartie('temoin')} className="px-4 py-2 bg-primary text-white rounded-lg">{currentLang === 'ar' ? 'إضافة' : 'Ajouter'}</button>
            </div>
          </div>
        </ModalWrapper>
      )}
    </div>
  );
};

export default NewRecours;