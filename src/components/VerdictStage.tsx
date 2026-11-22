import React, { useState } from 'react';
import {
  Gavel,
  Scale,
  Flame,
  Sparkles,
  Download,
  Copy,
  Check,
  ShieldAlert,
  RotateCcw,
  Share2,
  Award,
} from 'lucide-react';
import {
  TribunalVerdict,
  MAX_APPEAL_LENGTH,
  validateAppealArgument,
} from '../utils/tribunalLogic';
import { renderVerdictStoryCardPng } from '../utils/storyCardRenderer';

interface VerdictStageProps {
  verdict: TribunalVerdict;
  isAppealing: boolean;
  onSubmitAppeal: (argument: string) => void;
  onNewCase: () => void;
  isSimpleMode: boolean;
}

export const VerdictStage: React.FC<VerdictStageProps> = ({
  verdict,
  isAppealing,
  onSubmitAppeal,
  onNewCase,
  isSimpleMode,
}) => {
  const [appealInput, setAppealInput] = useState('');
  const [appealError, setAppealError] = useState<string | null>(null);
  const [copiedVerdict, setCopiedVerdict] = useState(false);
  const [storyDataUrl, setStoryDataUrl] = useState<string | null>(null);
  const [isGeneratingPng, setIsGeneratingPng] = useState(false);

  const activeScoreP1 = verdict.appeal ? verdict.appeal.newScorePlayer1 : verdict.scorePlayer1;
  const activeScoreP2 = verdict.appeal ? verdict.appeal.newScorePlayer2 : verdict.scorePlayer2;
  const activeWinnerKey = verdict.appeal ? verdict.appeal.newWinner : verdict.winner;
  const activeWinnerName =
    activeWinnerKey === 'player1' ? verdict.input.player1Name : verdict.input.player2Name;
  const activeLoserName =
    activeWinnerKey === 'player1' ? verdict.input.player2Name : verdict.input.player1Name;
  const activePenalty = verdict.appeal ? verdict.appeal.newPenalty : verdict.officialPenalty;

  const handleAppealFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateAppealArgument(appealInput);
    if (!check.valid) {
      setAppealError(check.error || 'Argument invalide.');
      return;
    }
    setAppealError(null);
    onSubmitAppeal(appealInput.trim());
  };

  const handleCopyText = async () => {
    const summaryText = [
      `⚖️ LE TRIBUNAL DES POTES (${verdict.caseNumber})`,
      `Litige : « ${verdict.input.topic} »`,
      `🏆 Gagnant : ${activeWinnerName} (${activeWinnerKey === 'player1' ? activeScoreP1 : activeScoreP2}%) vs ${activeLoserName} (${activeWinnerKey === 'player1' ? activeScoreP2 : activeScoreP1}%)`,
      `🎯 Gage Officiel : ${activePenalty}`,
      `Jugé par Alphabette — alphabette.fr`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(summaryText);
      setCopiedVerdict(true);
      setTimeout(() => setCopiedVerdict(false), 2500);
    } catch {
      setCopiedVerdict(true);
      setTimeout(() => setCopiedVerdict(false), 2500);
    }
  };

  const handleGenerateAndDownloadPng = () => {
    setIsGeneratingPng(true);
    setTimeout(() => {
      const dataUrl = renderVerdictStoryCardPng(verdict);
      setStoryDataUrl(dataUrl);
      setIsGeneratingPng(false);

      if (dataUrl) {
        const link = document.createElement('a');
        link.download = `verdict-${verdict.caseNumber.toLowerCase()}.png`;
        link.href = dataUrl;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    }, 60);
  };

  const getJudgeIcon = (id: 'severe' | 'cynique' | 'chaos') => {
    if (id === 'severe') return <Scale className="w-5 h-5 text-amber-500 shrink-0" />;
    if (id === 'cynique') return <Flame className="w-5 h-5 text-rose-500 shrink-0" />;
    return <Sparkles className="w-5 h-5 text-violet-400 shrink-0" />;
  };

  return (
    <section aria-label="Verdict officiel du Tribunal" className="space-y-6">
      {/* Bannière Principale du Verdict + Barre de Raison */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-amber-500/40 p-6 sm:p-8 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono-num text-slate-500 dark:text-slate-400 mb-3">
          <span>DOSSIER N° {verdict.caseNumber}</span>
          <span aria-hidden="true">·</span>
          <span>
            {verdict.mode === 'ai' ? 'JURY IA GEMINI EN DIRECT' : 'JURY DÉTERMINISTE ALPHABETTE'}
          </span>
          {verdict.appeal && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-amber-600 dark:text-amber-400 font-bold">
                ARRÊT DE CASSATION RENDU
              </span>
            </>
          )}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              Litige tranché : « {verdict.input.topic} »
            </p>
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
              <span className="inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-amber-500 text-slate-950 shrink-0 animate-gavel">
                <Gavel className="w-6 h-6" />
              </span>
              <span>{activeWinnerName} a raison !</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopyText}
              className="fixed-px-btn min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm font-semibold flex items-center gap-2 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copiedVerdict ? (
                <>
                  <Check className="w-4 h-4 text-emerald-500" />
                  <span>Copié !</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Copier le verdict</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onNewCase}
              className="fixed-px-btn min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-sm font-semibold flex items-center gap-2 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Nouveau litige</span>
            </button>
          </div>
        </div>

        {/* Barre de Pourcentage de Raison */}
        <div className="pt-6 space-y-3">
          <div className="flex items-center justify-between text-sm sm:text-base font-bold">
            <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
              <span>{verdict.input.player1Name}</span>
              <span className="font-mono-num text-lg sm:text-2xl">{activeScoreP1}%</span>
            </div>
            <span className="text-xs uppercase tracking-widest text-slate-400">
              Indice de raison
            </span>
            <div className="flex items-center gap-2 text-violet-600 dark:text-violet-400">
              <span className="font-mono-num text-lg sm:text-2xl">{activeScoreP2}%</span>
              <span>{verdict.input.player2Name}</span>
            </div>
          </div>

          <div
            className="w-full h-5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden flex p-0.5"
            role="meter"
            aria-label={`Répartition de raison : ${verdict.input.player1Name} ${activeScoreP1}%, ${verdict.input.player2Name} ${activeScoreP2}%`}
            aria-valuenow={activeScoreP1}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full bg-amber-500 rounded-l-full transition-all duration-300"
              style={{ width: `${activeScoreP1}%` }}
            />
            <div
              className="h-full bg-violet-600 rounded-r-full transition-all duration-300"
              style={{ width: `${activeScoreP2}%` }}
            />
          </div>

          <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 pt-1 leading-relaxed">
            {verdict.officialSummary}
          </p>
        </div>
      </div>

      {/* Le Gage Officiel */}
      <div className="rounded-3xl bg-violet-950/10 dark:bg-violet-950/30 border border-violet-500/40 p-6 sm:p-7">
        <div className="flex items-center gap-2.5 text-violet-700 dark:text-violet-300 font-bold text-sm uppercase tracking-wider mb-2">
          <Award className="w-5 h-5 shrink-0" />
          <span>Sentence & Gage Officiel infligé à {activeLoserName}</span>
        </div>
        <p className="text-base sm:text-xl font-bold text-slate-900 dark:text-white leading-snug">
          {activePenalty}
        </p>
      </div>

      {/* Les 3 Juges IA */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
            Délibérations des 3 Magistrats IA
          </h3>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Vote unanime ou majoritaire
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
          {verdict.judges.map((judge) => {
            const favoredName =
              judge.favoredPlayer === 'player1'
                ? verdict.input.player1Name
                : verdict.input.player2Name;
            const favoredScore =
              judge.favoredPlayer === 'player1' ? judge.scorePlayer1 : 100 - judge.scorePlayer1;

            return (
              <article
                key={judge.id}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      {getJudgeIcon(judge.id)}
                      <div>
                        <p className="font-bold text-slate-900 dark:text-white text-base leading-tight">
                          {judge.roleLabel}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{judge.name}</p>
                      </div>
                    </div>
                    <span className="font-mono-num text-xs font-bold text-amber-600 dark:text-amber-400">
                      Pro-{favoredName} ({favoredScore}%)
                    </span>
                  </div>

                  <h4 className="font-bold text-sm sm:text-base text-slate-800 dark:text-slate-100">
                    « {judge.headline} »
                  </h4>

                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {judge.verdictText}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 font-mono-num">
                  Réf. : {judge.legalReference}
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Grille 2 colonnes sur Desktop : Appel en Cassation (4e Juge) + Carte Verdict 9:16 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Colonne Gauche (7 cols) : Appel en Cassation */}
        <div className="lg:col-span-7 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between">
          {!verdict.appeal ? (
            <form onSubmit={handleAppealFormSubmit} className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-bold text-sm">
                  <ShieldAlert className="w-5 h-5 shrink-0" />
                  <span>Recours unique : Appel en Cassation (4e Juge Suprême)</span>
                </div>
                <span className="font-mono-num text-xs text-slate-500">
                  {appealInput.length} / {MAX_APPEAL_LENGTH} car.
                </span>
              </div>

              <p className="text-sm text-slate-600 dark:text-slate-300">
                <strong>{verdict.loserName}</strong>, tu contestes ce jugement ? Tu disposes d’un
                seul recours devant la <strong>Présidente Athéna (4e Juge Suprême)</strong>. Ajoute
                un ultime argument de 100 caractères maximum (attention : en cas d’appel abusif, le
                gage peut être alourdi !).
              </p>

              <div className="space-y-2">
                <label
                  htmlFor="appeal-argument-input"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Ultime argument de {verdict.loserName} (max 100 caractères)
                </label>
                <input
                  id="appeal-argument-input"
                  type="text"
                  maxLength={MAX_APPEAL_LENGTH}
                  value={appealInput}
                  onChange={(e) => {
                    setAppealInput(e.target.value);
                    if (appealError) setAppealError(null);
                  }}
                  placeholder="Ex: J'ai la preuve photo qu'il avait déjà mangé la moitié de mes frites !"
                  className="w-full min-h-[46px] rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-2 focus:outline-amber-500"
                />
                {appealError && (
                  <p role="alert" className="text-xs font-semibold text-rose-500">
                    {appealError}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isAppealing}
                className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50 cursor-pointer"
              >
                <Gavel className="w-4 h-4" />
                <span>
                  {isAppealing
                    ? 'Convocation du 4e Juge Suprême...'
                    : 'Saisir la Cour de Cassation (1 seule tentative)'}
                </span>
              </button>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-mono-num font-bold text-amber-600 dark:text-amber-400">
                  {verdict.appeal.supremeJudgeName}
                </span>
                <span className="text-xs font-bold text-violet-600 dark:text-violet-400">
                  DÉCISION IRRÉVOCABLE
                </span>
              </div>

              <h4 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
                {verdict.appeal.outcomeLabel}
              </h4>

              <div className="p-3.5 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
                Ultime argument de <strong>{verdict.appeal.appellantName}</strong> : «{' '}
                {verdict.appeal.appealArgument} »
              </div>

              <p className="text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed">
                {verdict.appeal.verdictText}
              </p>
            </div>
          )}
        </div>

        {/* Colonne Droite (5 cols) : Carte Verdict Story 9:16 partageable */}
        {!isSimpleMode && (
          <div className="lg:col-span-5 rounded-3xl bg-slate-900 text-white border border-amber-500/30 p-6 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
                  <Share2 className="w-4 h-4" />
                  <span>Carte Verdict Story 9:16</span>
                </div>
                <span className="text-xs font-mono-num text-slate-400">1080 × 1920 PNG</span>
              </div>

              {/* Aperçu visuel 9:16 fidèle avec tampon JUGÉ PAR ALPHABETTE */}
              <div
                data-testid="story-card-preview"
                className="relative mx-auto w-full max-w-[270px] aspect-[9/16] rounded-2xl bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 border-2 border-amber-500/50 p-4 flex flex-col justify-between overflow-hidden shadow-2xl"
              >
                <div className="text-center space-y-1">
                  <p className="text-[9px] font-mono-num text-amber-400 tracking-wider">
                    DOSSIER {verdict.caseNumber}
                  </p>
                  <p className="font-display font-extrabold text-sm tracking-tight text-white">
                    LE TRIBUNAL DES POTES
                  </p>
                  <p className="text-[10px] text-slate-300 line-clamp-2">
                    « {verdict.input.topic} »
                  </p>
                </div>

                <div className="rounded-xl bg-amber-500/15 border border-amber-500/50 p-2.5 text-center space-y-1.5">
                  <p className="text-[9px] font-mono-num text-amber-300 uppercase">
                    VICTOIRE OFFICIELLE
                  </p>
                  <p className="font-display font-extrabold text-base text-white truncate">
                    {activeWinnerName} ({activeWinnerKey === 'player1' ? activeScoreP1 : activeScoreP2}%)
                  </p>
                  <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden flex">
                    <div
                      className="h-full bg-amber-500"
                      style={{ width: `${activeScoreP1}%` }}
                    />
                    <div
                      className="h-full bg-violet-500"
                      style={{ width: `${activeScoreP2}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[9px] font-mono-num text-slate-300">
                    <span>
                      {verdict.input.player1Name} {activeScoreP1}%
                    </span>
                    <span>
                      {verdict.input.player2Name} {activeScoreP2}%
                    </span>
                  </div>
                </div>

                <div className="rounded-xl bg-violet-950/50 border border-violet-400/40 p-2.5 space-y-1">
                  <p className="text-[9px] font-mono-num text-violet-300 uppercase font-bold">
                    GAGE POUR {activeLoserName.toUpperCase()} :
                  </p>
                  <p className="text-[10px] text-slate-100 line-clamp-4 leading-snug">
                    {activePenalty}
                  </p>
                </div>

                {/* Tampon officiel JUGÉ PAR ALPHABETTE */}
                <div className="flex items-center justify-between pt-1">
                  <span className="text-[9px] text-slate-400 font-semibold">alphabette.fr</span>
                  <div className="-rotate-6 border-2 border-amber-400 bg-amber-500/15 px-2 py-0.5 rounded text-[9px] font-mono-num font-extrabold text-amber-300 tracking-tight">
                    JUGÉ PAR ALPHABETTE
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={handleGenerateAndDownloadPng}
                disabled={isGeneratingPng}
                className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>
                  {isGeneratingPng
                    ? 'Génération PNG 9:16...'
                    : 'Télécharger la Carte Story (PNG)'}
                </span>
              </button>
              {storyDataUrl && (
                <p className="text-center text-xs text-emerald-400 font-medium">
                  Carte 9:16 générée avec le tampon « JUGÉ PAR ALPHABETTE » !
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
