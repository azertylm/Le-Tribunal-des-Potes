import React from 'react';
import { X, Volume2, VolumeX, Cpu, Sparkles, ShieldCheck } from 'lucide-react';

interface SettingsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  engineMode: 'demo' | 'ai';
  onChangeEngineMode: (mode: 'demo' | 'ai') => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onClearHistory: () => void;
  historyCount: number;
}

export const SettingsDrawer: React.FC<SettingsDrawerProps> = ({
  isOpen,
  onClose,
  engineMode,
  onChangeEngineMode,
  soundEnabled,
  onToggleSound,
  onClearHistory,
  historyCount,
}) => {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-drawer-title"
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm"
    >
      <div className="w-full max-w-md bg-white dark:bg-slate-900 h-full border-l border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between overflow-y-auto shadow-2xl">
        <div className="space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
            <h2
              id="settings-drawer-title"
              className="text-xl font-bold text-slate-900 dark:text-white"
            >
              Paramètres du Tribunal
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fermer le tiroir Paramètres"
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Choix du Moteur de Jugement */}
          <div className="space-y-3">
            <p className="text-sm font-bold text-slate-900 dark:text-white">
              Moteur de Délibération du Jury
            </p>

            <button
              type="button"
              onClick={() => onChangeEngineMode('demo')}
              className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                engineMode === 'demo'
                  ? 'border-amber-500 bg-amber-500/10'
                  : 'border-slate-200 dark:border-slate-800 hover:border-slate-400'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span>Mode Démo Instantané (Recommandé)</span>
                </span>
                {engineMode === 'demo' && (
                  <span className="text-xs font-bold text-amber-600 dark:text-amber-400">
                    Actif
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                100 % autonome et instantané : inclut les 3 débats cultes pré-remplis et un moteur
                juridique déterministe local pour juger n’importe quel litige en moins de 5
                secondes.
              </p>
            </button>

            <button
              type="button"
              onClick={() => onChangeEngineMode('ai')}
              className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                engineMode === 'ai'
                  ? 'border-violet-500 bg-violet-500/10'
                  : 'border-slate-200 dark:border-slate-800 hover:border-slate-400'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-violet-400" />
                  <span>Mode IA Direct (Serveur Gemini)</span>
                </span>
                {engineMode === 'ai' && (
                  <span className="text-xs font-bold text-violet-500 dark:text-violet-300">
                    Actif
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Interroge les 3 magistrats IA en direct via la route serveur sécurisée{' '}
                <code>/api/judge</code> (avec bascule automatique sur le moteur local si hors-ligne).
              </p>
            </button>
          </div>

          {/* Son du marteau Web Audio API */}
          <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  Effets sonores (Marteau du Juge)
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Son synthétisé léger via Web Audio API lors du verdict
                </p>
              </div>
              <button
                type="button"
                onClick={onToggleSound}
                aria-pressed={soundEnabled}
                aria-label="Activer ou désactiver le son du marteau"
                className={`min-h-[44px] px-4 py-2 rounded-xl font-bold text-xs flex items-center gap-2 border transition-colors cursor-pointer ${
                  soundEnabled
                    ? 'bg-amber-500 text-slate-950 border-amber-500'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-700'
                }`}
              >
                {soundEnabled ? (
                  <>
                    <Volume2 className="w-4 h-4" />
                    <span>Activé</span>
                  </>
                ) : (
                  <>
                    <VolumeX className="w-4 h-4" />
                    <span>Muet</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Confidentialité & Zéro Compte */}
          <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400">
              <ShieldCheck className="w-4 h-4" />
              <span>Charte Alphabette : Zéro Compte & Zéro Pistage</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Aucun compte requis, aucun cookie publicitaire. Vos archives d’audiences restent
              stockées uniquement dans la mémoire locale de votre appareil.
            </p>
            {historyCount > 0 && (
              <button
                type="button"
                onClick={onClearHistory}
                className="mt-2 text-xs font-semibold text-rose-500 hover:underline cursor-pointer"
              >
                Effacer l’historique local ({historyCount} affaire{historyCount > 1 ? 's' : ''})
              </button>
            )}
          </div>
        </div>

        <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[46px] rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 font-bold text-sm cursor-pointer"
          >
            Fermer les paramètres
          </button>
        </div>
      </div>
    </div>
  );
};
