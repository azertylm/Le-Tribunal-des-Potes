import React, { useState, useEffect, useRef } from 'react';
import {
  Gavel,
  Mic,
  MicOff,
  SlidersHorizontal,
  Sparkles,
  FileText,
  Scale,
  Flame,
  History,
  Volume2,
  VolumeX,
  ExternalLink,
} from 'lucide-react';
import { AlphabetteDoubleBar } from './components/AlphabetteDoubleBar';
import { VerdictStage } from './components/VerdictStage';
import { SettingsDrawer } from './components/SettingsDrawer';
import {
  DebateInput,
  TribunalVerdict,
  DEMO_PRESETS,
  DemoPreset,
  validateDebateInput,
  normalizeVerdictSplit,
  buildSimulatedVerdict,
  buildSimulatedAppeal,
  JudgeOpinion,
} from './utils/tribunalLogic';
import { playGavelStrikeSound } from './utils/soundEffects';

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export default function App() {
  // Theme state (default Dark mode for Tribunal Pop / Néonslate-950 ambiance)
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('alphabette_theme_dark');
      return saved !== null ? saved === 'true' : true;
    } catch {
      return true;
    }
  });

  const [isBigMode, setIsBigMode] = useState<boolean>(false);
  const [isSimpleMode, setIsSimpleMode] = useState<boolean>(false);
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);
  const [engineMode, setEngineMode] = useState<'demo' | 'ai'>('demo');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  // Debate Form State
  const [formInput, setFormInput] = useState<DebateInput>(DEMO_PRESETS[0].input);
  const [activePresetId, setActivePresetId] = useState<string>('grec');
  const [formError, setFormError] = useState<string | null>(null);
  const [isDeliberating, setIsDeliberating] = useState<boolean>(false);
  const [isAppealing, setIsAppealing] = useState<boolean>(false);

  // Active Verdict & History
  const [currentVerdict, setCurrentVerdict] = useState<TribunalVerdict | null>(null);
  const [caseHistory, setCaseHistory] = useState<TribunalVerdict[]>(() => {
    try {
      const raw = localStorage.getItem('tribunal_potes_history');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  // Web Speech API Voice Dictation State
  const [recordingTarget, setRecordingTarget] = useState<'player1' | 'player2' | null>(null);
  const [dictationNotice, setDictationNotice] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const verdictAnchorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('alphabette_theme_dark', String(isDark));
    } catch {
      // ignore storage errors
    }
  }, [isDark]);

  const saveToHistory = (verdict: TribunalVerdict) => {
    setCaseHistory((prev) => {
      const filtered = prev.filter((item) => item.id !== verdict.id);
      const updated = [verdict, ...filtered].slice(0, 8);
      try {
        localStorage.setItem('tribunal_potes_history', JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
  };

  const handleLoadDemoPreset = (preset: DemoPreset, autoJudge: boolean) => {
    setActivePresetId(preset.id);
    setFormInput({ ...preset.input });
    setFormError(null);

    if (autoJudge) {
      playGavelStrikeSound(soundEnabled);
      const built = buildSimulatedVerdict(preset.input);
      setCurrentVerdict(built);
      saveToHistory(built);
      setTimeout(() => {
        verdictAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
    }
  };

  const handleToggleDictation = (target: 'player1' | 'player2') => {
    if (recordingTarget === target) {
      recognitionRef.current?.stop();
      setRecordingTarget(null);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      setDictationNotice(
        'La dictée vocale Web Speech API nécessite un navigateur compatible (Chrome/Edge/Safari). Vous pouvez saisir votre plaidoyer au clavier.'
      );
      setTimeout(() => setDictationNotice(null), 4000);
      return;
    }

    try {
      recognitionRef.current?.stop();
      const recognition = new SpeechRec();
      recognition.lang = 'fr-FR';
      recognition.interimResults = false;
      recognition.continuous = false;

      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript || '';
        if (transcript) {
          setFormInput((prev) => {
            const field = target === 'player1' ? 'player1Plea' : 'player2Plea';
            const existing = prev[field].trim();
            return {
              ...prev,
              [field]: existing ? `${existing} ${transcript}` : transcript,
            };
          });
        }
      };

      recognition.onerror = () => {
        setRecordingTarget(null);
      };

      recognition.onend = () => {
        setRecordingTarget(null);
      };

      recognitionRef.current = recognition;
      setRecordingTarget(target);
      recognition.start();
    } catch {
      setRecordingTarget(null);
    }
  };

  const handleSubmitLitige = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateDebateInput(formInput);
    if (!validation.valid) {
      setFormError(validation.error || 'Veuillez compléter les champs du litige.');
      return;
    }
    setFormError(null);
    setIsDeliberating(true);

    try {
      if (engineMode === 'ai') {
        const response = await fetch('/api/judge', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formInput),
        });

        if (response.ok) {
          const data = await response.json();
          const split = normalizeVerdictSplit(data.scorePlayer1);
          const p1Name = formInput.player1Name.trim() || 'Joueur 1';
          const p2Name = formInput.player2Name.trim() || 'Joueur 2';

          const fallbackSim = buildSimulatedVerdict(formInput);
          const rawJudges = Array.isArray(data.judges) && data.judges.length >= 3 ? data.judges : fallbackSim.judges;

          const judges: [JudgeOpinion, JudgeOpinion, JudgeOpinion] = [
            {
              id: 'severe',
              name: rawJudges[0]?.name || 'Maître Hautecour',
              roleLabel: 'Juge Sévère',
              favoredPlayer: rawJudges[0]?.favoredPlayer === 'player2' ? 'player2' : 'player1',
              scorePlayer1: Number(rawJudges[0]?.scorePlayer1) || split.scorePlayer1,
              headline: rawJudges[0]?.headline || 'Qualification juridique du litige',
              verdictText: rawJudges[0]?.verdictText || fallbackSim.judges[0].verdictText,
              legalReference: rawJudges[0]?.legalReference || 'Art. 404 du Code des Potes',
            },
            {
              id: 'cynique',
              name: rawJudges[1]?.name || 'Juge Vénère',
              roleLabel: 'Juge Cynique',
              favoredPlayer: rawJudges[1]?.favoredPlayer === 'player2' ? 'player2' : 'player1',
              scorePlayer1: Number(rawJudges[1]?.scorePlayer1) || split.scorePlayer1,
              headline: rawJudges[1]?.headline || 'Mauvaise foi flagrante',
              verdictText: rawJudges[1]?.verdictText || fallbackSim.judges[1].verdictText,
              legalReference: rawJudges[1]?.legalReference || 'Jurisprudence de la Mauvaise Foi',
            },
            {
              id: 'chaos',
              name: rawJudges[2]?.name || 'Baron Dada',
              roleLabel: 'Juge Chaos',
              favoredPlayer: rawJudges[2]?.favoredPlayer === 'player2' ? 'player2' : 'player1',
              scorePlayer1: Number(rawJudges[2]?.scorePlayer1) || split.scorePlayer1,
              headline: rawJudges[2]?.headline || 'Alignement cosmique des arguments',
              verdictText: rawJudges[2]?.verdictText || fallbackSim.judges[2].verdictText,
              legalReference: rawJudges[2]?.legalReference || 'Décret Cosmique n°42',
            },
          ];

          const aiVerdict: TribunalVerdict = {
            id: `case-ai-${Date.now()}`,
            caseNumber: `AFF-2026-${Math.floor(100 + Math.random() * 899)}`,
            createdAt: new Date().toISOString(),
            input: {
              ...formInput,
              player1Name: p1Name,
              player2Name: p2Name,
            },
            judges,
            scorePlayer1: split.scorePlayer1,
            scorePlayer2: split.scorePlayer2,
            winner: split.winner,
            loser: split.loser,
            winnerName: split.winner === 'player1' ? p1Name : p2Name,
            loserName: split.loser === 'player1' ? p1Name : p2Name,
            officialSummary: data.officialSummary || fallbackSim.officialSummary,
            officialPenalty: data.officialPenalty || fallbackSim.officialPenalty,
            mode: 'ai',
          };

          playGavelStrikeSound(soundEnabled);
          setCurrentVerdict(aiVerdict);
          saveToHistory(aiVerdict);
          setIsDeliberating(false);
          setTimeout(() => {
            verdictAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 80);
          return;
        }
      }

      // Deterministic Local Demo Engine (instant & reliable)
      await new Promise((r) => setTimeout(r, 280));
      const localVerdict = buildSimulatedVerdict(formInput);
      playGavelStrikeSound(soundEnabled);
      setCurrentVerdict(localVerdict);
      saveToHistory(localVerdict);
    } catch {
      const localVerdict = buildSimulatedVerdict(formInput);
      playGavelStrikeSound(soundEnabled);
      setCurrentVerdict(localVerdict);
      saveToHistory(localVerdict);
    } finally {
      setIsDeliberating(false);
      setTimeout(() => {
        verdictAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
    }
  };

  const handleSubmitAppeal = async (appealArgument: string) => {
    if (!currentVerdict || currentVerdict.appeal) return;
    setIsAppealing(true);

    try {
      if (engineMode === 'ai') {
        const response = await fetch('/api/appeal', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            verdict: currentVerdict,
            appealArgument,
          }),
        });

        if (response.ok) {
          const data = await response.json();
          const split = normalizeVerdictSplit(data.newScorePlayer1);
          const updated: TribunalVerdict = {
            ...currentVerdict,
            appeal: {
              appellant: currentVerdict.loser,
              appellantName: currentVerdict.loserName,
              appealArgument,
              supremeJudgeName: 'Présidente Athéna — Cour Suprême de Cassation (4e Juge)',
              outcome:
                data.outcome === 'overturned' || data.outcome === 'aggravated'
                  ? data.outcome
                  : 'upheld',
              outcomeLabel: data.outcomeLabel || 'ARRÊT DE LA COUR SUPRÊME DE CASSATION',
              verdictText: data.verdictText,
              newScorePlayer1: split.scorePlayer1,
              newScorePlayer2: split.scorePlayer2,
              newWinner: split.winner,
              newPenalty: data.newPenalty || currentVerdict.officialPenalty,
            },
          };
          playGavelStrikeSound(soundEnabled);
          setCurrentVerdict(updated);
          saveToHistory(updated);
          setIsAppealing(false);
          return;
        }
      }

      await new Promise((r) => setTimeout(r, 240));
      const appealDecision = buildSimulatedAppeal(currentVerdict, appealArgument);
      const updated: TribunalVerdict = {
        ...currentVerdict,
        appeal: appealDecision,
      };
      playGavelStrikeSound(soundEnabled);
      setCurrentVerdict(updated);
      saveToHistory(updated);
    } catch {
      const appealDecision = buildSimulatedAppeal(currentVerdict, appealArgument);
      const updated: TribunalVerdict = {
        ...currentVerdict,
        appeal: appealDecision,
      };
      playGavelStrikeSound(soundEnabled);
      setCurrentVerdict(updated);
      saveToHistory(updated);
    } finally {
      setIsAppealing(false);
    }
  };

  const getReadablePageText = () => {
    if (currentVerdict) {
      const activeWinner = currentVerdict.appeal
        ? currentVerdict.appeal.newWinner === 'player1'
          ? currentVerdict.input.player1Name
          : currentVerdict.input.player2Name
        : currentVerdict.winnerName;
      const activePenalty = currentVerdict.appeal
        ? currentVerdict.appeal.newPenalty
        : currentVerdict.officialPenalty;
      return `Verdict du Tribunal des Potes sur le litige : ${currentVerdict.input.topic}. Victoire de ${activeWinner}. ${currentVerdict.officialSummary}. Gage officiel : ${activePenalty}.`;
    }
    return `Bienvenue au Tribunal des Potes. Litige actuellement saisi : ${formInput.topic}. Plaidoyer de ${formInput.player1Name} : ${formInput.player1Plea}. Plaidoyer de ${formInput.player2Name} : ${formInput.player2Plea}.`;
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors">
      {/* DOUBLE BARRE ALPHABETTE OBLIGATOIRE (Fixe en px, isolée du mode BIG) */}
      <AlphabetteDoubleBar
        isDark={isDark}
        onToggleDark={() => setIsDark((d) => !d)}
        isBigMode={isBigMode}
        onToggleBigMode={() => setIsBigMode((b) => !b)}
        isSimpleMode={isSimpleMode}
        onToggleSimpleMode={() => setIsSimpleMode((s) => !s)}
        onResetHome={() => {
          setCurrentVerdict(null);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        getReadableContent={getReadablePageText}
      />

      {/* CONTENU PRINCIPAL (S'adapte au mode BIG sans affecter la double barre) */}
      <main
        className={`flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-8 ${
          isBigMode ? 'mode-big-content' : ''
        }`}
      >
        {/* En-tête Tribunal Pop / Néon + Barre d'outils Mode Démo */}
        <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-lg">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-amber-600 dark:text-amber-400">
                <span>CHAMBRE SUPRÊME DES LITIGES ENTRE POTES</span>
                <span aria-hidden="true">·</span>
                <span>3 JUGES IA</span>
                <span aria-hidden="true">·</span>
                <span>SENTENCE & GAGE OFFICIEL</span>
              </div>
              <h1
                className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white"
                style={{ textWrap: 'balance' }}
              >
                Un désaccord absurde ? Laissez les 3 Juges IA trancher.
              </h1>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                Exposez vos arguments, glissez une pièce à conviction compromettante et obtenez un
                verdict officiel avec pourcentage de raison, gage exécutoire et carte Story 9:16.
              </p>
            </div>

            {/* Contrôles Rapides : Son Marteau & Tiroir Paramètres */}
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setSoundEnabled((s) => !s)}
                aria-pressed={soundEnabled}
                className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-bold flex items-center gap-2 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {soundEnabled ? (
                  <>
                    <Volume2 className="w-4 h-4 text-amber-500" />
                    <span>Marteau Audio : ON</span>
                  </>
                ) : (
                  <>
                    <VolumeX className="w-4 h-4 text-slate-400" />
                    <span>Marteau Audio : OFF</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setSettingsOpen(true)}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300 text-xs font-bold flex items-center gap-2 hover:bg-amber-500/20 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <SlidersHorizontal className="w-4 h-4" />
                <span>
                  Paramètres ({engineMode === 'demo' ? 'Mode Démo' : 'Mode IA Direct'})
                </span>
              </button>
            </div>
          </div>

          {/* Barre Mode Démo : 3 Débats Pré-remplis testables en 1 clic */}
          <div className="mt-6 pt-6 border-t border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <span>Mode Démo : Testez un débat pré-rempli en 1 clic (sans clé API)</span>
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Cliquez pour charger et juger instantanément
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {DEMO_PRESETS.map((preset, index) => {
                const isSelected = activePresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleLoadDemoPreset(preset, true)}
                    className={`min-h-[56px] p-3.5 rounded-2xl border text-left transition-all flex flex-col justify-between gap-1.5 cursor-pointer ${
                      isSelected
                        ? 'border-amber-500 bg-amber-500/10 text-slate-900 dark:text-white shadow-sm'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 hover:border-amber-500/50 text-slate-800 dark:text-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs text-amber-600 dark:text-amber-400 font-semibold">
                      <span>
                        0{index + 1}. {preset.badge}
                      </span>
                      <span className="font-mono-num text-[11px]">
                        {preset.input.player1Name} vs {preset.input.player2Name}
                      </span>
                    </div>
                    <p className="font-bold text-sm truncate">{preset.shortLabel}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Présentation concise du Jury des 3 IA (masquée en Mode Simple pour épurer) */}
        {!isSimpleMode && (
          <section aria-label="Présentation du Jury des 3 IA" className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-2xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 p-4 flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-500 flex items-center justify-center shrink-0">
                <Scale className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-bold text-sm text-slate-900 dark:text-white">
                  1. Maître Hautecour · Juge Sévère
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                  Magistrat ultra-solennel qui applique du vrai jargon juridique aux litiges les
                  plus ridicules.
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 p-4 flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-rose-500/15 text-rose-500 flex items-center justify-center shrink-0">
                <Flame className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-bold text-sm text-slate-900 dark:text-white">
                  2. Juge Vénère · Juge Cynique
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                  Sarcastique et sans filtre, il démonte la mauvaise foi des deux potes avant de
                  trancher.
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 p-4 flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-violet-500/15 text-violet-400 flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-bold text-sm text-slate-900 dark:text-white">
                  3. Baron Dada · Juge Chaos
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                  Totalement imprévisible, il tranche selon des détails cosmiques et absurdes du
                  dossier.
                </p>
              </div>
            </div>
          </section>
        )}

        {/* Formulaire de Saisie Ultra-Rapide du Litige */}
        <section
          aria-label="Saisie du litige"
          className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-lg"
        >
          <form onSubmit={handleSubmitLitige} className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-200 dark:border-slate-800">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                Dépôt de plainte & Plaidoyers
              </h2>
              <button
                type="button"
                onClick={() => {
                  setActivePresetId('');
                  setFormInput({
                    topic: '',
                    player1Name: 'Joueur 1',
                    player1Plea: '',
                    player2Name: 'Joueur 2',
                    player2Plea: '',
                    evidence: '',
                    evidenceOwner: 'neutral',
                  });
                  setFormError(null);
                }}
                className="text-xs font-semibold text-slate-500 hover:text-amber-500 transition-colors cursor-pointer"
              >
                Vider le formulaire
              </button>
            </div>

            {/* 1. Sujet du litige */}
            <div className="space-y-2">
              <label
                htmlFor="litige-topic"
                className="block text-sm font-bold text-slate-800 dark:text-slate-200"
              >
                Sujet du litige
              </label>
              <input
                id="litige-topic"
                type="text"
                value={formInput.topic}
                onChange={(e) => {
                  setFormInput({ ...formInput, topic: e.target.value });
                  if (formError) setFormError(null);
                }}
                placeholder="Ex: Qui doit payer le grec ? / Goku bat-il Saitama ?"
                className="w-full min-h-[48px] rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-4 py-3 text-base font-semibold text-slate-900 dark:text-white focus:outline-2 focus:outline-amber-500"
              />
            </div>

            {dictationNotice && (
              <div
                role="status"
                className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-700 dark:text-amber-300 font-medium"
              >
                {dictationNotice}
              </div>
            )}

            {/* 2. Plaidoyers Joueur 1 & Joueur 2 côte à côte sur desktop */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
              {/* Joueur 1 */}
              <div className="rounded-2xl bg-slate-50 dark:bg-slate-950/80 border border-amber-500/30 p-5 space-y-4 flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <label
                      htmlFor="player1-name"
                      className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400"
                    >
                      Identité Joueur 1
                    </label>
                    <span className="text-xs font-mono-num text-slate-400">PARTIE A</span>
                  </div>
                  <input
                    id="player1-name"
                    type="text"
                    value={formInput.player1Name}
                    onChange={(e) => setFormInput({ ...formInput, player1Name: e.target.value })}
                    placeholder="Prénom ou pseudo du Joueur 1"
                    className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm font-bold text-slate-900 dark:text-white"
                  />

                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="player1-plea"
                      className="text-sm font-bold text-slate-800 dark:text-slate-200"
                    >
                      Plaidoyer de {formInput.player1Name || 'Joueur 1'}
                    </label>
                    <button
                      type="button"
                      onClick={() => handleToggleDictation('player1')}
                      aria-pressed={recordingTarget === 'player1'}
                      aria-label={`Dictée vocale pour le plaidoyer de ${formInput.player1Name || 'Joueur 1'}`}
                      className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                        recordingTarget === 'player1'
                          ? 'bg-rose-600 text-white'
                          : 'bg-amber-500/15 text-amber-700 dark:text-amber-300 hover:bg-amber-500/25'
                      }`}
                    >
                      {recordingTarget === 'player1' ? (
                        <>
                          <MicOff className="w-3.5 h-3.5" />
                          <span>Stop dictée</span>
                        </>
                      ) : (
                        <>
                          <Mic className="w-3.5 h-3.5" />
                          <span>Dictée vocale</span>
                        </>
                      )}
                    </button>
                  </div>

                  <textarea
                    id="player1-plea"
                    rows={4}
                    value={formInput.player1Plea}
                    onChange={(e) => {
                      setFormInput({ ...formInput, player1Plea: e.target.value });
                      if (formError) setFormError(null);
                    }}
                    placeholder="Exposez vos arguments avec toute la mauvaise foi ou la rigueur nécessaire..."
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white leading-relaxed"
                  />
                </div>
              </div>

              {/* Joueur 2 */}
              <div className="rounded-2xl bg-slate-50 dark:bg-slate-950/80 border border-violet-500/30 p-5 space-y-4 flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <label
                      htmlFor="player2-name"
                      className="text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400"
                    >
                      Identité Joueur 2
                    </label>
                    <span className="text-xs font-mono-num text-slate-400">PARTIE B</span>
                  </div>
                  <input
                    id="player2-name"
                    type="text"
                    value={formInput.player2Name}
                    onChange={(e) => setFormInput({ ...formInput, player2Name: e.target.value })}
                    placeholder="Prénom ou pseudo du Joueur 2"
                    className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm font-bold text-slate-900 dark:text-white"
                  />

                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="player2-plea"
                      className="text-sm font-bold text-slate-800 dark:text-slate-200"
                    >
                      Plaidoyer de {formInput.player2Name || 'Joueur 2'}
                    </label>
                    <button
                      type="button"
                      onClick={() => handleToggleDictation('player2')}
                      aria-pressed={recordingTarget === 'player2'}
                      aria-label={`Dictée vocale pour le plaidoyer de ${formInput.player2Name || 'Joueur 2'}`}
                      className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                        recordingTarget === 'player2'
                          ? 'bg-rose-600 text-white'
                          : 'bg-violet-500/15 text-violet-700 dark:text-violet-300 hover:bg-violet-500/25'
                      }`}
                    >
                      {recordingTarget === 'player2' ? (
                        <>
                          <MicOff className="w-3.5 h-3.5" />
                          <span>Stop dictée</span>
                        </>
                      ) : (
                        <>
                          <Mic className="w-3.5 h-3.5" />
                          <span>Dictée vocale</span>
                        </>
                      )}
                    </button>
                  </div>

                  <textarea
                    id="player2-plea"
                    rows={4}
                    value={formInput.player2Plea}
                    onChange={(e) => {
                      setFormInput({ ...formInput, player2Plea: e.target.value });
                      if (formError) setFormError(null);
                    }}
                    placeholder="Répliquez aux accusations du Joueur 1 point par point..."
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white leading-relaxed"
                  />
                </div>
              </div>
            </div>

            {/* 3. Pièce à conviction (Nouveau : Citation choc / Preuve optionnelle) */}
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <label
                  htmlFor="evidence-input"
                  className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2"
                >
                  <FileText className="w-4 h-4 text-amber-500" />
                  <span>Pièce à conviction : Citation choc / Preuve (Optionnel)</span>
                </label>

                <div className="grid grid-cols-3 sm:flex items-center gap-1.5 bg-slate-200/70 dark:bg-slate-900 p-1 rounded-xl w-full sm:w-auto">
                  {(
                    [
                      { key: 'player1', label: `Pro-${formInput.player1Name || 'J1'}` },
                      { key: 'player2', label: `Pro-${formInput.player2Name || 'J2'}` },
                      { key: 'neutral', label: 'Neutre' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => setFormInput({ ...formInput, evidenceOwner: opt.key })}
                      className={`fixed-px-btn px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors truncate cursor-pointer ${
                        formInput.evidenceOwner === opt.key
                          ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <input
                id="evidence-input"
                type="text"
                value={formInput.evidence}
                onChange={(e) => setFormInput({ ...formInput, evidence: e.target.value })}
                placeholder="Collez un vieux message WhatsApp, une promesse non tenue ou une anecdote accablante..."
                className="w-full min-h-[46px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 text-sm text-slate-900 dark:text-white"
              />
            </div>

            {formError && (
              <div
                role="alert"
                className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-sm font-bold"
              >
                {formError}
              </div>
            )}

            {/* Bouton Principal d'Audience */}
            <button
              type="submit"
              disabled={isDeliberating}
              className="w-full min-h-[54px] px-6 py-4 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-base sm:text-lg flex items-center justify-center gap-3 shadow-lg shadow-amber-500/20 transition-all active:scale-[0.99] disabled:opacity-60 cursor-pointer"
            >
              <Gavel className={`w-6 h-6 ${isDeliberating ? 'animate-gavel' : ''}`} />
              <span>
                {isDeliberating
                  ? 'Le Jury des 3 IA délibère à huis clos...'
                  : 'Frapper le Marteau & Rendre le Verdict Officiel'}
              </span>
            </button>
          </form>
        </section>

        {/* Affichage du Verdict Officiel */}
        <div ref={verdictAnchorRef}>
          {currentVerdict && (
            <VerdictStage
              verdict={currentVerdict}
              isAppealing={isAppealing}
              onSubmitAppeal={handleSubmitAppeal}
              onNewCase={() => {
                setCurrentVerdict(null);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              isSimpleMode={isSimpleMode}
            />
          )}
        </div>

        {/* Archives locales des audiences récentes */}
        {caseHistory.length > 0 && !isSimpleMode && (
          <section
            aria-label="Archives des affaires jugées"
            className="rounded-3xl bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <History className="w-4 h-4 text-amber-500" />
                <span>Greffe du Tribunal ({caseHistory.length} dernière(s) affaire(s))</span>
              </h2>
              <span className="text-xs text-slate-500">Stockage local 100 % privé</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {caseHistory.map((item) => {
                const winName = item.appeal
                  ? item.appeal.newWinner === 'player1'
                    ? item.input.player1Name
                    : item.input.player2Name
                  : item.winnerName;
                const s1 = item.appeal ? item.appeal.newScorePlayer1 : item.scorePlayer1;
                const s2 = item.appeal ? item.appeal.newScorePlayer2 : item.scorePlayer2;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setCurrentVerdict(item);
                      setFormInput(item.input);
                      verdictAnchorRef.current?.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start',
                      });
                    }}
                    className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-amber-500/50 bg-slate-50 dark:bg-slate-950/60 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-mono-num text-slate-500">
                        {item.caseNumber} · {item.input.player1Name} ({s1}%) vs{' '}
                        {item.input.player2Name} ({s2}%)
                      </p>
                      <p className="font-bold text-sm text-slate-900 dark:text-white truncate mt-0.5">
                        {item.input.topic}
                      </p>
                    </div>
                    <span className="text-xs font-bold text-amber-600 dark:text-amber-400 shrink-0">
                      🏆 {winName}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        )}
      </main>

      {/* Tiroir Paramètres */}
      <SettingsDrawer
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        engineMode={engineMode}
        onChangeEngineMode={(m) => setEngineMode(m)}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled((s) => !s)}
        onClearHistory={() => {
          setCaseHistory([]);
          try {
            localStorage.removeItem('tribunal_potes_history');
          } catch {
            // ignore
          }
        }}
        historyCount={caseHistory.length}
      />

      {/* Pied de page discret demandé */}
      <footer className="no-print border-t border-slate-200 dark:border-slate-900 py-6 px-4 text-center text-xs text-slate-500 dark:text-slate-400">
        <p className="flex flex-wrap items-center justify-center gap-1.5">
          <span>Propulsé par</span>
          <a
            href="https://alphabette.fr"
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold text-slate-700 dark:text-slate-200 hover:text-amber-500 transition-colors"
          >
            Alphabette
          </a>
          <span>— Envie de débats plus sérieux ? Teste</span>
          <a
            href="https://alphabette.fr"
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold text-amber-600 dark:text-amber-400 hover:underline inline-flex items-center gap-0.5"
          >
            <span>IADébat</span>
            <ExternalLink className="w-3 h-3" />
          </a>
          <span>.</span>
        </p>
      </footer>
    </div>
  );
}
