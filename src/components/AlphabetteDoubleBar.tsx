import React, { useState, useEffect, useRef } from 'react';
import {
  LayoutGrid,
  Crown,
  Heart,
  BarChart2,
  Moon,
  Sun,
  Volume2,
  VolumeX,
  MoreHorizontal,
  Star,
  X,
  Check,
} from 'lucide-react';

interface SuiteApp {
  id: string;
  name: string;
  desc: string;
  url: string;
  isNew?: boolean;
}

const SUITE_APPS: SuiteApp[] = [
  {
    id: 'tribunal-des-potes',
    name: 'Le Tribunal des Potes',
    desc: 'Un jury de 3 IA tranche vos débats absurdes entre amis avec sentence et gage officiel.',
    url: 'https://alphabette.fr',
    isNew: true,
  },
  {
    id: 'iadebat',
    name: 'IADébat',
    desc: 'Arène de débats d’idées structurés, contradictoires et sourcés avec arbitrage neutre.',
    url: 'https://alphabette.fr',
    isNew: true,
  },
  {
    id: 'info-perso',
    name: 'Info Perso',
    desc: 'Votre coffre-fort de notes, démarches administratives et mémos du quotidien.',
    url: 'https://alphabette.fr',
  },
  {
    id: 'budget-clair',
    name: 'Budget Clair',
    desc: 'Suivi simple des dépenses partagées et du budget mensuel sans jargon bancaire.',
    url: 'https://alphabette.fr',
  },
  {
    id: 'courrier-express',
    name: 'Courrier Express',
    desc: 'Modèles de lettres administratives, résiliations et réclamations prêts à imprimer.',
    url: 'https://alphabette.fr',
    isNew: true,
  },
  {
    id: 'sante-memo',
    name: 'Santé Mémo',
    desc: 'Rappels de rendez-vous médicaux, ordonnances et suivi familial en toute confidentialité.',
    url: 'https://alphabette.fr',
  },
];

interface AlphabetteDoubleBarProps {
  isDark: boolean;
  onToggleDark: () => void;
  isBigMode: boolean;
  onToggleBigMode: () => void;
  isSimpleMode: boolean;
  onToggleSimpleMode: () => void;
  onResetHome: () => void;
  getReadableContent: () => string;
}

type ActiveModal =
  | null
  | 'all-apps'
  | 'new-apps'
  | 'abonnement'
  | 'don'
  | 'install'
  | 'feedback'
  | 'langue';

export const AlphabetteDoubleBar: React.FC<AlphabetteDoubleBarProps> = ({
  isDark,
  onToggleDark,
  isBigMode,
  onToggleBigMode,
  isSimpleMode,
  onToggleSimpleMode,
  onResetHome,
  getReadableContent,
}) => {
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPinned, setIsPinned] = useState<boolean>(() => {
    try {
      return localStorage.getItem('alphabette_pinned_tribunal') === 'true';
    } catch {
      return false;
    }
  });
  const [favorites, setFavorites] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem('alphabette_fav_apps');
      return raw ? JSON.parse(raw) : { 'tribunal-des-potes': true };
    } catch {
      return { 'tribunal-des-potes': true };
    }
  });
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [feedbackText, setFeedbackText] = useState('');
  const [feedbackSent, setFeedbackSent] = useState(false);
  const [selectedLang, setSelectedLang] = useState('FR');

  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 3200);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const toggleFavoriteApp = (id: string) => {
    setFavorites((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try {
        localStorage.setItem('alphabette_fav_apps', JSON.stringify(next));
      } catch {
        // ignore storage restrictions
      }
      return next;
    });
  };

  const handleTogglePin = () => {
    const next = !isPinned;
    setIsPinned(next);
    try {
      localStorage.setItem('alphabette_pinned_tribunal', String(next));
    } catch {
      // ignore
    }
    setToastMessage(
      next
        ? '⭐ « Le Tribunal des Potes » a été épinglé dans vos favoris.'
        : 'Épingle retirée pour cette application.'
    );
    setMenuOpen(false);
  };

  const handleToggleSpeech = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setToastMessage('La synthèse vocale n’est pas disponible sur ce navigateur.');
      return;
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    window.speechSynthesis.cancel();
    const text = getReadableContent();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'fr-FR';
    utterance.rate = 1.0;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleSimpleModeMenu = () => {
    onToggleSimpleMode();
    setToastMessage(
      !isSimpleMode
        ? '🧘 Mode simple activé : interface épurée et confort de lecture.'
        : 'Mode complet réactivé.'
    );
    setMenuOpen(false);
  };

  const handlePrint = () => {
    setMenuOpen(false);
    setTimeout(() => {
      window.print();
    }, 100);
  };

  const newAppsList = SUITE_APPS.filter((a) => a.isNew);

  return (
    <>
      <header
        className="alphabette-double-bar no-print sticky top-0 z-40 w-full select-none shadow-md"
        style={{ position: 'sticky', top: 0, zIndex: 40, width: '100%' }}
      >
        {/* 1. BARRE SUPÉRIEURE (Top Bar Écosystème) */}
        <div
          className="flex items-center justify-between flex-nowrap text-white px-[8px] sm:px-[16px] h-[46px] sm:h-[50px] transition-colors"
          style={{
            backgroundColor: isDark ? '#0b1220' : '#182334',
            gap: '4px',
          }}
        >
          {/* Bloc de gauche */}
          <div className="flex items-center gap-[4px] sm:gap-[10px] min-w-0 flex-nowrap">
            {/* 1. Logo + Nom alphabette */}
            <a
              href="https://alphabette.fr"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-[5px] shrink-0 focus-visible:outline-2 focus-visible:outline-amber-400 rounded-[8px]"
              aria-label="Portail Alphabette (alphabette.fr)"
            >
              <span
                className="flex items-center justify-center rounded-full font-bold text-white shrink-0 w-[25px] h-[25px] sm:w-[28px] sm:h-[28px]"
                style={{
                  backgroundColor: '#3355d1',
                  fontSize: '14px',
                }}
              >
                a
              </span>
              <span className="font-bold lowercase tracking-tight text-white text-[14.5px] sm:text-[17px]">
                alphabette
              </span>
            </a>

            {/* 2. Bouton .eu */}
            <a
              href="https://alphabette.eu"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center rounded-full font-semibold text-white shrink-0 w-[32px] h-[32px] sm:w-[36px] sm:h-[36px] hover:bg-white/20 transition-colors focus-visible:outline-2 focus-visible:outline-amber-400"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.10)',
                fontSize: '12px',
              }}
              aria-label="Laboratoire Alphabette (alphabette.eu)"
            >
              .eu
            </a>

            {/* 3. Bouton Toutes les applis */}
            <button
              type="button"
              onClick={() => setActiveModal('all-apps')}
              aria-label="Toutes les applis de la suite Alphabette"
              className="fixed-px-btn flex items-center justify-center rounded-full text-white shrink-0 w-[32px] h-[32px] sm:w-auto sm:h-[36px] sm:px-[10px] sm:gap-[6px] hover:bg-white/20 transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 cursor-pointer"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.10)',
              }}
            >
              <LayoutGrid className="w-[16px] h-[16px] sm:w-[17px] sm:h-[17px] shrink-0" />
              <span
                className="hidden sm:inline font-medium whitespace-nowrap"
                style={{ fontSize: '12.5px' }}
              >
                Toutes les applis
              </span>
            </button>

            {/* 4. Bouton NEW */}
            <button
              type="button"
              onClick={() => setActiveModal('new-apps')}
              aria-label="Nouveautés de la suite Alphabette"
              className="fixed-px-btn flex items-center justify-center rounded-full shrink-0 w-[32px] h-[32px] sm:w-[36px] sm:h-[36px] hover:bg-white/20 transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 cursor-pointer"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.10)',
              }}
            >
              <span
                className="bg-gradient-to-r from-sky-200 to-sky-400 font-extrabold uppercase tracking-tighter px-[4px] py-[1px]"
                style={{
                  borderRadius: '4px',
                  color: '#0f172a',
                  fontSize: '9px',
                  lineHeight: '11px',
                }}
              >
                NEW
              </span>
            </button>
          </div>

          {/* Bloc de droite : Bouton Abonnement */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setActiveModal('abonnement')}
              aria-label="Informations sur l'abonnement Alphabette"
              className="fixed-px-btn flex items-center justify-center rounded-full h-[32px] sm:h-[36px] px-[8px] sm:px-[14px] gap-[4px] sm:gap-[5px] hover:bg-white/15 transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 cursor-pointer"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.10)',
                border: '1.5px solid #f59e0b',
              }}
            >
              <Crown className="w-[13px] h-[13px] sm:w-[14px] sm:h-[14px] shrink-0" style={{ color: '#f59e0b' }} />
              <span
                className="font-bold whitespace-nowrap text-[12px] sm:text-[13.5px]"
                style={{ color: '#fbbf24' }}
              >
                Abonnement
              </span>
            </button>
          </div>
        </div>

        {/* 2. BARRE INFÉRIEURE (Barre d’Application & Accessibilité) */}
        <div
          className="flex items-center justify-between flex-nowrap px-[8px] sm:px-[16px] h-[54px] sm:h-[58px] transition-colors"
          style={{
            backgroundColor: isDark ? '#0f172a' : '#ffffff',
            borderBottom: isDark ? '1px solid #334155' : '1px solid #e2e8f0',
            gap: '4px',
          }}
        >
          {/* Bloc de gauche : Titre & Sous-titre */}
          <div className="min-w-0 flex-1 flex flex-col justify-center">
            <button
              type="button"
              onClick={onResetHome}
              className="fixed-px-btn flex items-center gap-[5px] text-left min-w-0 group focus-visible:outline-2 focus-visible:outline-indigo-500 rounded-[4px] cursor-pointer"
              aria-label="Retour à l'accueil du Tribunal des Potes"
            >
              <span
                className="font-bold tracking-tight truncate text-[14.5px] sm:text-[20px]"
                style={{ color: isDark ? '#ffffff' : '#3f51b5' }}
              >
                Tribunal des Potes
              </span>
              {isPinned && (
                <Star
                  className="w-[13px] h-[13px] shrink-0 fill-amber-400 text-amber-400"
                  aria-label="Application épinglée"
                />
              )}
            </button>
            <span
              className="uppercase truncate font-semibold text-[9px] sm:text-[10.5px]"
              style={{
                color: '#64748b',
                letterSpacing: '0.04em',
              }}
            >
              JUSTICE ENTRE AMIS
            </span>
          </div>

          {/* Bloc de droite : 5 boutons d'action strictement sur une ligne */}
          <div className="flex items-center gap-[4px] sm:gap-[7px] shrink-0">
            {/* 1. Bouton Don */}
            <button
              type="button"
              onClick={() => setActiveModal('don')}
              aria-label="Soutenir Alphabette par un don"
              className="fixed-px-btn flex items-center justify-center w-[34px] h-[34px] sm:w-[38px] sm:h-[38px] rounded-[10px] sm:rounded-[11px] hover:opacity-90 transition-opacity focus-visible:outline-2 focus-visible:outline-pink-400 cursor-pointer"
              style={{ backgroundColor: '#db2777' }}
            >
              <Heart className="w-[17px] h-[17px] sm:w-[18px] sm:h-[18px] text-white fill-white" />
            </button>

            {/* 2. Bouton BIG */}
            <button
              type="button"
              onClick={onToggleBigMode}
              aria-pressed={isBigMode}
              aria-label="Activer ou désactiver le mode grand texte BIG"
              className="fixed-px-btn flex items-center justify-center h-[34px] sm:h-[38px] px-[8px] sm:px-[11px] rounded-[10px] sm:rounded-[11px] gap-[4px] hover:opacity-95 transition-all focus-visible:outline-2 focus-visible:outline-amber-400 cursor-pointer"
              style={{
                backgroundColor: isBigMode ? '#312e81' : '#4338ca',
                boxShadow: isBigMode ? '0 0 0 2px #fbbf24' : 'none',
              }}
            >
              <span className="font-bold text-white text-[12px] sm:text-[14px]">BIG</span>
              <BarChart2 className="w-[14px] h-[14px] sm:w-[15px] sm:h-[15px] text-white" />
            </button>

            {/* 3. Bouton Mode Nuit / Jour */}
            <button
              type="button"
              onClick={onToggleDark}
              aria-label={isDark ? 'Passer en mode jour' : 'Passer en mode nuit'}
              className="fixed-px-btn flex items-center justify-center rounded-full w-[34px] h-[34px] sm:w-[38px] sm:h-[38px] transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 cursor-pointer"
              style={{
                backgroundColor: isDark ? '#1e293b' : '#f1f5f9',
                border: isDark ? '1px solid #334155' : '1px solid #e2e8f0',
              }}
            >
              {isDark ? (
                <Sun className="w-[17px] h-[17px] sm:w-[18px] sm:h-[18px]" style={{ color: '#fbbf24' }} />
              ) : (
                <Moon className="w-[17px] h-[17px] sm:w-[18px] sm:h-[18px]" style={{ color: '#334155' }} />
              )}
            </button>

            {/* 4. Bouton Lecture à haute voix */}
            <button
              type="button"
              onClick={handleToggleSpeech}
              aria-pressed={isSpeaking}
              aria-label={
                isSpeaking
                  ? 'Arrêter la lecture à haute voix'
                  : 'Lire le contenu principal à haute voix'
              }
              className="fixed-px-btn flex items-center justify-center rounded-full w-[34px] h-[34px] sm:w-[38px] sm:h-[38px] transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 cursor-pointer"
              style={{
                backgroundColor: isSpeaking ? '#047857' : isDark ? '#1e293b' : '#f1f5f9',
                border: isDark ? '1px solid #334155' : '1px solid #e2e8f0',
              }}
            >
              {isSpeaking ? (
                <VolumeX className="w-[17px] h-[17px] sm:w-[18px] sm:h-[18px] text-white" />
              ) : (
                <Volume2
                  className="w-[17px] h-[17px] sm:w-[18px] sm:h-[18px]"
                  style={{ color: isDark ? '#e2e8f0' : '#334155' }}
                />
              )}
            </button>

            {/* 5. Bouton Plus d'options (...) */}
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                aria-label="Plus d'options"
                className="fixed-px-btn flex items-center justify-center rounded-full w-[34px] h-[34px] sm:w-[38px] sm:h-[38px] transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 cursor-pointer"
                style={{
                  backgroundColor: isDark ? '#1e293b' : '#f1f5f9',
                  border: isDark ? '1px solid #334155' : '1px solid #e2e8f0',
                }}
              >
                <MoreHorizontal
                  className="w-[17px] h-[17px] sm:w-[18px] sm:h-[18px]"
                  style={{ color: isDark ? '#e2e8f0' : '#334155' }}
                />
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  aria-label="Menu d'options de l'application"
                  className="absolute right-0 mt-[8px] rounded-[14px] shadow-2xl overflow-hidden z-50 border"
                  style={{
                    width: '260px',
                    backgroundColor: isDark ? '#0f172a' : '#ffffff',
                    borderColor: isDark ? '#334155' : '#e2e8f0',
                  }}
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleTogglePin}
                    className="fixed-px-btn w-full flex items-center justify-between px-[14px] py-[11px] text-left hover:bg-slate-500/10 transition-colors cursor-pointer"
                    style={{
                      fontSize: '14px',
                      color: isDark ? '#f1f5f9' : '#0f172a',
                    }}
                  >
                    <span>⭐ Épingler cette appli</span>
                    {isPinned && <Check className="w-[15px] h-[15px] text-amber-400" />}
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      setActiveModal('abonnement');
                    }}
                    className="fixed-px-btn w-full flex items-center px-[14px] py-[11px] text-left hover:bg-slate-500/10 transition-colors cursor-pointer"
                    style={{
                      fontSize: '14px',
                      color: isDark ? '#f1f5f9' : '#0f172a',
                    }}
                  >
                    <span>👤 Mon inscription</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleSimpleModeMenu}
                    className="fixed-px-btn w-full flex items-center justify-between px-[14px] py-[11px] text-left hover:bg-slate-500/10 transition-colors cursor-pointer"
                    style={{
                      fontSize: '14px',
                      color: isDark ? '#f1f5f9' : '#0f172a',
                    }}
                  >
                    <span>🧘 Mode simple</span>
                    {isSimpleMode && <Check className="w-[15px] h-[15px] text-emerald-400" />}
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      setActiveModal('install');
                    }}
                    className="fixed-px-btn w-full flex items-center px-[14px] py-[11px] text-left hover:bg-slate-500/10 transition-colors cursor-pointer"
                    style={{
                      fontSize: '14px',
                      color: isDark ? '#f1f5f9' : '#0f172a',
                    }}
                  >
                    <span>📱 Installer sur mon téléphone</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      setFeedbackSent(false);
                      setActiveModal('feedback');
                    }}
                    className="fixed-px-btn w-full flex items-center px-[14px] py-[11px] text-left hover:bg-slate-500/10 transition-colors cursor-pointer"
                    style={{
                      fontSize: '14px',
                      color: isDark ? '#f1f5f9' : '#0f172a',
                    }}
                  >
                    <span>💬 Donner mon avis</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={handlePrint}
                    className="fixed-px-btn w-full flex items-center px-[14px] py-[11px] text-left hover:bg-slate-500/10 transition-colors cursor-pointer"
                    style={{
                      fontSize: '14px',
                      color: isDark ? '#f1f5f9' : '#0f172a',
                    }}
                  >
                    <span>🖨️ Imprimer</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      setActiveModal('langue');
                    }}
                    className="fixed-px-btn w-full flex items-center justify-between px-[14px] py-[11px] text-left hover:bg-slate-500/10 transition-colors cursor-pointer"
                    style={{
                      fontSize: '14px',
                      color: isDark ? '#f1f5f9' : '#0f172a',
                    }}
                  >
                    <span>🌐 Langue</span>
                    <span
                      className="font-bold px-[6px] py-[2px] rounded-[6px]"
                      style={{
                        fontSize: '11px',
                        backgroundColor: isDark ? '#1e293b' : '#f1f5f9',
                        color: '#f59e0b',
                      }}
                    >
                      {selectedLang}
                    </span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Notification Toast légère */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed bottom-5 right-5 z-50 max-w-sm rounded-xl bg-slate-900 text-white border border-amber-500/40 px-4 py-3 shadow-2xl text-sm font-medium flex items-center justify-between gap-3"
        >
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            aria-label="Fermer la notification"
            className="text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* MODALE 1 : TOUTES LES APPLIS */}
      {activeModal === 'all-apps' && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-all-apps-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
        >
          <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
              <h2
                id="modal-all-apps-title"
                className="text-lg font-bold text-slate-900 dark:text-white"
              >
                Toutes les applis Alphabette
              </h2>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                aria-label="Fermer la fenêtre Toutes les applis"
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 max-h-[65vh] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
              {SUITE_APPS.map((app) => {
                const isFav = !!favorites[app.id];
                return (
                  <div
                    key={app.id}
                    className="py-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 dark:text-white text-base">
                          {app.name}
                        </span>
                        {app.isNew && (
                          <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">
                            · Nouveau
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                        {app.desc}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleFavoriteApp(app.id)}
                      aria-label={
                        isFav
                          ? `Retirer ${app.name} des favoris`
                          : `Ajouter ${app.name} aux favoris`
                      }
                      className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-xl cursor-pointer"
                    >
                      {isFav ? '⭐' : '☆'}
                    </button>
                  </div>
                );
              })}
            </div>
            <div className="px-5 py-3.5 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 flex justify-end">
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 font-bold text-sm cursor-pointer"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODALE 2 : NOUVEAUTÉS (NEW) */}
      {activeModal === 'new-apps' && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-new-apps-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
        >
          <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
              <h2
                id="modal-new-apps-title"
                className="text-lg font-bold text-slate-900 dark:text-white"
              >
                Nouveautés de l’écosystème Alphabette
              </h2>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                aria-label="Fermer la fenêtre Nouveautés"
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 divide-y divide-slate-100 dark:divide-slate-800">
              {newAppsList.map((app) => {
                const isFav = !!favorites[app.id];
                return (
                  <div
                    key={app.id}
                    className="py-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-slate-900 dark:text-white text-base">
                        {app.name}
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                        {app.desc}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleFavoriteApp(app.id)}
                      aria-label={
                        isFav
                          ? `Retirer ${app.name} des favoris`
                          : `Ajouter ${app.name} aux favoris`
                      }
                      className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-xl cursor-pointer"
                    >
                      {isFav ? '⭐' : '☆'}
                    </button>
                  </div>
                );
              })}
            </div>
            <div className="px-5 py-3.5 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 flex justify-end">
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 font-bold text-sm cursor-pointer"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODALE 3 : ABONNEMENT */}
      {activeModal === 'abonnement' && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-abonnement-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
        >
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-amber-500/40 shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Crown className="w-5 h-5 text-amber-500" />
                <h2
                  id="modal-abonnement-title"
                  className="text-lg font-bold text-slate-900 dark:text-white"
                >
                  Abonnement Alphabette
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                aria-label="Fermer la fenêtre Abonnement"
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4 text-sm text-slate-700 dark:text-slate-300">
              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-slate-900 dark:text-amber-100 font-semibold leading-relaxed">
                Lancement de l’abonnement payant le <span className="underline">7 mai</span> au
                tarif de <strong>15 € / an pour une appli</strong>, ou{' '}
                <strong>40 € / an pour toutes les applis</strong>.
              </div>
              <p>
                D’ici là, profitez gratuitement de l’ensemble des fonctionnalités du{' '}
                <strong>Tribunal des Potes</strong> et de la suite citoyenne sans création de compte
                et sans pistage publicitaire.
              </p>
            </div>
            <div className="px-5 py-3.5 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 flex justify-end">
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="px-5 py-2.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-sm cursor-pointer"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODALE 4 : DON / SOUTIEN */}
      {activeModal === 'don' && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-don-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
        >
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-pink-500/40 shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Heart className="w-5 h-5 text-pink-600 fill-pink-600" />
                <h2
                  id="modal-don-title"
                  className="text-lg font-bold text-slate-900 dark:text-white"
                >
                  Soutenir l’écosystème Alphabette
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                aria-label="Fermer la fenêtre Don"
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-sm text-slate-700 dark:text-slate-300">
              <p>
                Toutes les applications Alphabette sont conçues sans publicité intrusive ni revente
                de données personnelles.
              </p>
              <p>
                Votre soutien permet de financer l’hébergement souverain sur serveur européen et le
                développement de nouveaux outils accessibles à tous.
              </p>
            </div>
            <div className="px-5 py-3.5 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-2">
              <a
                href="https://alphabette.fr"
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-xl bg-pink-600 text-white font-bold text-sm"
              >
                Soutenir sur alphabette.fr
              </a>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="px-4 py-2.5 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-semibold text-sm cursor-pointer"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODALE 5 : INSTALLER SUR MON TÉLÉPHONE */}
      {activeModal === 'install' && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-install-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
        >
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
              <h2
                id="modal-install-title"
                className="text-lg font-bold text-slate-900 dark:text-white"
              >
                📱 Installer sur mon téléphone
              </h2>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                aria-label="Fermer la fenêtre Installer"
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-sm text-slate-700 dark:text-slate-300">
              <p className="font-semibold text-slate-900 dark:text-white">
                Sur Android (Chrome / Firefox) :
              </p>
              <p>
                Appuyez sur le menu <strong>⋮</strong> du navigateur puis sélectionnez{' '}
                <strong>« Ajouter à l’écran d’accueil »</strong>.
              </p>
              <p className="font-semibold text-slate-900 dark:text-white pt-2">
                Sur iPhone / iPad (Safari) :
              </p>
              <p>
                Appuyez sur le bouton <strong>Partager</strong> en bas de l’écran puis choisissez{' '}
                <strong>« Sur l’écran d’accueil »</strong>.
              </p>
            </div>
            <div className="px-5 py-3.5 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 flex justify-end">
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 font-bold text-sm cursor-pointer"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODALE 6 : DONNER MON AVIS */}
      {activeModal === 'feedback' && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-feedback-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
        >
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
              <h2
                id="modal-feedback-title"
                className="text-lg font-bold text-slate-900 dark:text-white"
              >
                💬 Donner mon avis
              </h2>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                aria-label="Fermer la fenêtre Avis"
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4 text-sm">
              {feedbackSent ? (
                <p className="text-emerald-600 dark:text-emerald-400 font-semibold">
                  Merci ! Votre retour sur Le Tribunal des Potes a bien été enregistré.
                </p>
              ) : (
                <>
                  <label
                    htmlFor="feedback-textarea"
                    className="block font-medium text-slate-700 dark:text-slate-300"
                  >
                    Une idée de juge IA, un bug ou une suggestion de gage ?
                  </label>
                  <textarea
                    id="feedback-textarea"
                    rows={3}
                    value={feedbackText}
                    onChange={(e) => setFeedbackText(e.target.value)}
                    placeholder="Votre message pour l'équipe Alphabette..."
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-slate-900 dark:text-white"
                  />
                </>
              )}
            </div>
            <div className="px-5 py-3.5 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-2">
              {!feedbackSent && (
                <button
                  type="button"
                  onClick={() => {
                    if (feedbackText.trim()) {
                      setFeedbackSent(true);
                      setFeedbackText('');
                    }
                  }}
                  className="px-4 py-2.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-sm cursor-pointer"
                >
                  Envoyer
                </button>
              )}
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="px-4 py-2.5 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-semibold text-sm cursor-pointer"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODALE 7 : LANGUE */}
      {activeModal === 'langue' && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-lang-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
        >
          <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
              <h2
                id="modal-lang-title"
                className="text-lg font-bold text-slate-900 dark:text-white"
              >
                🌐 Choisir la langue
              </h2>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                aria-label="Fermer la fenêtre Langue"
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 space-y-2">
              {[
                { code: 'FR', label: 'Français (Juridiction officielle)' },
                { code: 'BE', label: 'Français (Belgique)' },
                { code: 'CH', label: 'Français (Suisse)' },
              ].map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => {
                    setSelectedLang(lang.code);
                    setActiveModal(null);
                  }}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold border transition-colors cursor-pointer ${
                    selectedLang === lang.code
                      ? 'border-amber-500 bg-amber-500/10 text-slate-900 dark:text-white'
                      : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <span>{lang.label}</span>
                  <span className="font-mono-num text-xs text-amber-500">{lang.code}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
