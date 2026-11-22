export type PlayerKey = 'player1' | 'player2';

export interface DebateInput {
  topic: string;
  player1Name: string;
  player1Plea: string;
  player2Name: string;
  player2Plea: string;
  evidence: string;
  evidenceOwner: 'player1' | 'player2' | 'neutral';
}

export interface JudgeOpinion {
  id: 'severe' | 'cynique' | 'chaos';
  name: string;
  roleLabel: string;
  favoredPlayer: PlayerKey;
  scorePlayer1: number;
  headline: string;
  verdictText: string;
  legalReference: string;
}

export interface AppealDecision {
  appellant: PlayerKey;
  appellantName: string;
  appealArgument: string;
  supremeJudgeName: string;
  outcome: 'upheld' | 'overturned' | 'aggravated';
  outcomeLabel: string;
  verdictText: string;
  newScorePlayer1: number;
  newScorePlayer2: number;
  newWinner: PlayerKey;
  newPenalty: string;
}

export interface TribunalVerdict {
  id: string;
  caseNumber: string;
  createdAt: string;
  input: DebateInput;
  judges: [JudgeOpinion, JudgeOpinion, JudgeOpinion];
  scorePlayer1: number;
  scorePlayer2: number;
  winner: PlayerKey;
  loser: PlayerKey;
  winnerName: string;
  loserName: string;
  officialSummary: string;
  officialPenalty: string;
  appeal?: AppealDecision;
  mode: 'demo' | 'ai';
}

export interface DemoPreset {
  id: string;
  shortLabel: string;
  badge: string;
  input: DebateInput;
  verdict: Omit<TribunalVerdict, 'id' | 'createdAt' | 'input'>;
}

export const MAX_APPEAL_LENGTH = 100;

export const DEMO_PRESETS: DemoPreset[] = [
  {
    id: 'grec',
    shortLabel: 'Qui doit payer le grec ?',
    badge: 'Dette de Kebab',
    input: {
      topic: 'Qui doit payer le grec ce soir ?',
      player1Name: 'Karim',
      player1Plea:
        "Je l'ai dépanné la semaine dernière pour son Uber à 14€ à 2h du mat et il a juré sur la tête de son chat : « prochain grec c'est pour moi chef ».",
      player2Name: 'Lucas',
      player2Plea:
        "Oui mais hier je lui ai prêté mes identifiants Canal+ pour toute la soirée Ligue des Champions, ça compense largement un menu maxi kebab supplément cheddar !",
      evidence:
        "Message WhatsApp de Lucas (samedi 02h14) : « Frérot paie le Uber stp, mardi prochain je te régale un grec royal sauce blanche harissa sans discuter »",
      evidenceOwner: 'player1',
    },
    verdict: {
      caseNumber: 'AFF-2026-404',
      scorePlayer1: 68,
      scorePlayer2: 32,
      winner: 'player1',
      loser: 'player2',
      winnerName: 'Karim',
      loserName: 'Lucas',
      officialSummary:
        "La Cour reconnaît la valeur contractuelle irrévocable d'une promesse de kebab formulée à 02h14 du matin sous serment félin.",
      officialPenalty:
        "Lucas doit régler l'intégralité du menu Grec de Karim (supplément cheddar inclus) ET publier une story avec la phrase : « Ma parole vaut moins qu'une barquette de frites, pardon Karim. »",
      mode: 'demo',
      judges: [
        {
          id: 'severe',
          name: 'Maître Hautecour',
          roleLabel: 'Juge Sévère',
          favoredPlayer: 'player1',
          scorePlayer1: 78,
          headline: 'Violation caractérisée du Code de la Broche',
          verdictText:
            "Attendu que la jurisprudence est constante : un prêt d'identifiant streaming consenti à titre gracieux ne saurait éteindre une dette liquide et exigible libellée en viande grillée. La pièce à conviction WhatsApp de 02h14 constitue un acte authentique sous seing privé.",
          legalReference: 'Art. 1103 du Code Civil & Art. 12 du Code de la Sauce Blanche',
        },
        {
          id: 'cynique',
          name: 'Juge Vénère',
          roleLabel: 'Juge Cynique',
          favoredPlayer: 'player1',
          scorePlayer1: 64,
          headline: 'Deux radins, un seul menteur sous preuve écrite',
          verdictText:
            "D'un côté Karim qui tient une comptabilité d'huissier pour 14 balles, de l'autre Lucas qui tente de facturer un mot de passe Canal+ qu'il squattait sûrement déjà chez ses parents. Lucas perd parce qu'il a laissé des preuves écrites comme un débutant.",
          legalReference: 'Jurisprudence de la Pince Monseigneur (Chambre Criminelle)',
        },
        {
          id: 'chaos',
          name: 'Baron Dada',
          roleLabel: 'Juge Chaos',
          favoredPlayer: 'player1',
          scorePlayer1: 62,
          headline: "On ne jure pas sur un chat innocent en vain",
          verdictText:
            "Lucas a impliqué un félin domestique dans une transaction de restauration rapide nocturne, puis a osé invoquer le supplément cheddar. Les astres de la rôtissoire tournent dans le sens anti-horaire : Lucas passe à la caisse.",
          legalReference: 'Prophétie du Chef Salade-Tomate-Oignon, Verset 7',
        },
      ],
    },
  },
  {
    id: 'goku-saitama',
    shortLabel: 'Goku bat-il Saitama ?',
    badge: 'Clash Manga',
    input: {
      topic: 'Goku Ultra Instinct bat-il Saitama en 1v1 ?',
      player1Name: 'Mehdi',
      player1Plea:
        "Goku maîtrise l'Ultra Instinct divin, se téléporte instantanément et a fait trembler une dimension entière contre Jiren. Ses feats martiaux sont mille fois plus travaillés !",
      player2Name: 'Yanis',
      player2Plea:
        "Saitama est littéralement un personnage gag conçu pour gagner en un coup de poing sérieux. Il a détruit Jupiter juste en éternuant dans l'espace sans respirer !",
      evidence:
        "Principe narratif de ONE : « Saitama est l'aboutissement de fin de manga placé dès l'épisode 1 ; sa puissance n'a aucun plafond mathématique. »",
      evidenceOwner: 'player2',
    },
    verdict: {
      caseNumber: 'AFF-2026-999',
      scorePlayer1: 37,
      scorePlayer2: 63,
      winner: 'player2',
      loser: 'player1',
      winnerName: 'Yanis',
      loserName: 'Mehdi',
      officialSummary:
        "Le Tribunal déclare que la loi du Gag Manga écrase l'échelle de puissance traditionnelle, surtout face à un Goku qui laisserait Saitama frapper à pleine puissance par fair-play.",
      officialPenalty:
        "Mehdi doit faire 15 pompes en criant « PROMO AU SUPERMARCHÉ ! » ou envoyer un vocal de 15 secondes sur le groupe des potes en admettant que le chauve à cape jaune plie Goku avant le générique.",
      mode: 'demo',
      judges: [
        {
          id: 'severe',
          name: 'Maître Hautecour',
          roleLabel: 'Juge Sévère',
          favoredPlayer: 'player2',
          scorePlayer1: 34,
          headline: "Incompatibilité juridictionnelle entre Shōnen et Parodie",
          verdictText:
            "Considérant que le sieur Son Goku présente une négligence fautive récurrente consistant à laisser son adversaire atteindre sa puissance maximale ; considérant que l'éternuement jovien de Saitama viole les lois de la thermodynamique, la défense de Yanis l'emporte.",
          legalReference: 'Arrêt Cour de Cassation Shōnen n°9001-Z',
        },
        {
          id: 'cynique',
          name: 'Juge Vénère',
          roleLabel: 'Juge Cynique',
          favoredPlayer: 'player2',
          scorePlayer1: 30,
          headline: '25 ans que vous refaites ce débat à 3h du matin',
          verdictText:
            "Mehdi récite le wiki Dragon Ball comme s'il passait le Grand Oral, mais Goku a besoin de 4 transformations et 3 teintures capillaires là où Saitama veut juste ne pas rater les promos sur le chou chinois. Victoire du chauve par K.O. administratif.",
          legalReference: 'Code de la Fatigue Otaku, Alinéa 42',
        },
        {
          id: 'chaos',
          name: 'Baron Dada',
          roleLabel: 'Juge Chaos',
          favoredPlayer: 'player1',
          scorePlayer1: 47,
          headline: 'La coiffure argentée donne +12 en charisme mystique',
          verdictText:
            "J'accorde une dissidence partielle à Mehdi uniquement parce que les cheveux argentés brillent dans le noir, mais un éternuement sur Jupiter reste un argument juridique recevable devant le Conseil Intergalactique des Chauves.",
          legalReference: 'Traité Capillaire de la Planète Namek',
        },
      ],
    },
  },
  {
    id: 'retard-cine',
    shortLabel: 'Le retard de 45 min « J’arrive »',
    badge: 'Retard Chronique',
    input: {
      topic: "Dire « j'arrive dans 5 min » alors qu'on est encore sous la douche",
      player1Name: 'Chloé',
      player1Plea:
        "Elle m'a envoyé « je suis en bas » à 19h55 alors que j'attendais sous la pluie devant le ciné. Elle est arrivée à 20h40 après toutes les bandes-annonces !",
      player2Name: 'Sofia',
      player2Plea:
        "Dans le dictionnaire officiel entre potes, « j'arrive » signifie « j'ai commencé à me préparer mentalement ». Et c'est moi qui avais pris les places au milieu de la rangée !",
      evidence:
        "Capture Snap Map à 20h12 : le Bitmoji de Sofia était encore immobile dans son salon en peignoir avec un masque sur le visage.",
      evidenceOwner: 'player1',
    },
    verdict: {
      caseNumber: 'AFF-2026-712',
      scorePlayer1: 76,
      scorePlayer2: 24,
      winner: 'player1',
      loser: 'player2',
      winnerName: 'Chloé',
      loserName: 'Sofia',
      officialSummary:
        "La géolocalisation par Bitmoji en peignoir constitue un flagrant délit de parjure temporel aggravé par exposition d'autrui aux intempéries.",
      officialPenalty:
        "Sofia est condamnée à offrir le prochain combo Pop-Corn XXL + Boisson au cinéma ET à arriver 15 minutes en avance avec selfie horodaté devant l'affiche du film.",
      mode: 'demo',
      judges: [
        {
          id: 'severe',
          name: 'Maître Hautecour',
          roleLabel: 'Juge Sévère',
          favoredPlayer: 'player1',
          scorePlayer1: 84,
          headline: 'Faux et usage de faux par SMS (« Je suis en bas »)',
          verdictText:
            "Attendu que l'expression « je suis en bas » implique une présence physique dans un rayon inférieur à 150 mètres de l'immeuble ; que la preuve par Snap Map établit formellement l'état stationnaire en peignoir à 20h12, la prévenue Sofia est reconnue coupable de dol temporel.",
          legalReference: 'Art. 223-6 du Code Pénal de la Ponctualité',
        },
        {
          id: 'cynique',
          name: 'Juge Vénère',
          roleLabel: 'Juge Cynique',
          favoredPlayer: 'player1',
          scorePlayer1: 75,
          headline: 'Se faire trahir par son propre Bitmoji, quel amateurisme',
          verdictText:
            "Mentir à ses potes sur son heure d'arrivée est un sport national, mais oublier de couper la Snap Map pendant qu'on pose en peignoir relève de la faute professionnelle. Chloé gagne haut la main (et devrait changer de parapluie).",
          legalReference: 'Décret n°2026-08 sur la Géolocalisation de la Honte',
        },
        {
          id: 'chaos',
          name: 'Baron Dada',
          roleLabel: 'Juge Chaos',
          favoredPlayer: 'player1',
          scorePlayer1: 69,
          headline: 'On ne sacrifie JAMAIS les bandes-annonces du cinéma',
          verdictText:
            "Rater le début du film passe encore, mais priver une amie des bandes-annonces et de la pub locale pour le concessionnaire auto du coin est un crime contre le 7e Art. Condamnation ferme au pop-corn salé ET sucré mélangés.",
          legalReference: 'Charte Sacrée du Fauteuil Rangée G',
        },
      ],
    },
  },
];

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

export function validateDebateInput(input: DebateInput): ValidationResult {
  if (!input.topic || input.topic.trim().length < 4) {
    return { valid: false, error: 'Veuillez saisir un sujet de litige (au moins 4 caractères).' };
  }
  if (!input.player1Plea || input.player1Plea.trim().length < 8) {
    return {
      valid: false,
      error: `Le plaidoyer de ${input.player1Name?.trim() || 'Joueur 1'} est trop court (min. 8 caractères).`,
    };
  }
  if (!input.player2Plea || input.player2Plea.trim().length < 8) {
    return {
      valid: false,
      error: `Le plaidoyer de ${input.player2Name?.trim() || 'Joueur 2'} est trop court (min. 8 caractères).`,
    };
  }
  return { valid: true };
}

export function validateAppealArgument(argument: string): ValidationResult {
  const trimmed = argument.trim();
  if (trimmed.length < 4) {
    return {
      valid: false,
      error: 'Votre ultime argument en cassation doit contenir au moins 4 caractères.',
    };
  }
  if (trimmed.length > MAX_APPEAL_LENGTH) {
    return {
      valid: false,
      error: `L'argument de cassation est limité à ${MAX_APPEAL_LENGTH} caractères maximum (actuellement ${trimmed.length}).`,
    };
  }
  return { valid: true };
}

/**
 * Normalizes a Player 1 percentage score so that:
 * - It is clamped between 12 and 88
 * - It is NEVER 50 (so there is always an unambiguous winner and loser)
 */
export function normalizeVerdictSplit(rawScorePlayer1: number): {
  scorePlayer1: number;
  scorePlayer2: number;
  winner: PlayerKey;
  loser: PlayerKey;
} {
  let s1 = Math.round(Number.isFinite(rawScorePlayer1) ? rawScorePlayer1 : 62);
  s1 = Math.max(12, Math.min(88, s1));
  if (s1 === 50) {
    s1 = 54;
  }
  const s2 = 100 - s1;
  const winner: PlayerKey = s1 > s2 ? 'player1' : 'player2';
  const loser: PlayerKey = winner === 'player1' ? 'player2' : 'player1';
  return { scorePlayer1: s1, scorePlayer2: s2, winner, loser };
}

function deterministicHash(text: string): number {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash >>> 0);
}

const PENALTY_TEMPLATES = [
  (loser: string, winner: string) =>
    `${loser} doit publier une story officielle avec le filtre le plus ridicule possible en déclarant : « Le Tribunal des Potes a tranché, ${winner} avait 100% raison et je m'incline. »`,
  (loser: string, winner: string) =>
    `${loser} est condamné(e) à offrir la prochaine tournée de snacks ou boissons à ${winner} dans un délai strict de 7 jours ouvrés sous peine d'intérêts en tacos.`,
  (loser: string, winner: string) =>
    `${loser} doit envoyer un message vocal solennel de 20 secondes sur le groupe des potes en appelant ${winner} « Votre Excellence Suprême » au moins trois fois.`,
  (loser: string, winner: string) =>
    `${loser} perd le droit de choisir la musique en voiture ou en soirée pendant toute la prochaine sortie avec ${winner}.`,
];

/**
 * Generates a complete, deterministic verdict locally for Demo mode or fallback
 */
export function buildSimulatedVerdict(rawInput: DebateInput): TribunalVerdict {
  const p1Name = rawInput.player1Name.trim() || 'Joueur 1';
  const p2Name = rawInput.player2Name.trim() || 'Joueur 2';
  const normalizedInput: DebateInput = {
    ...rawInput,
    topic: rawInput.topic.trim(),
    player1Name: p1Name,
    player2Name: p2Name,
    player1Plea: rawInput.player1Plea.trim(),
    player2Plea: rawInput.player2Plea.trim(),
    evidence: rawInput.evidence.trim(),
  };

  // Check if this matches one of the 3 preset demos
  const matchingPreset = DEMO_PRESETS.find(
    (preset) =>
      preset.input.topic.toLowerCase() === normalizedInput.topic.toLowerCase() &&
      preset.input.player1Plea.slice(0, 25).toLowerCase() ===
        normalizedInput.player1Plea.slice(0, 25).toLowerCase()
  );

  if (matchingPreset) {
    return {
      ...matchingPreset.verdict,
      id: `case-${matchingPreset.id}-${Date.now()}`,
      createdAt: new Date().toISOString(),
      input: normalizedInput,
      winnerName:
        matchingPreset.verdict.winner === 'player1' ? p1Name : p2Name,
      loserName:
        matchingPreset.verdict.loser === 'player1' ? p1Name : p2Name,
    };
  }

  // Deterministic evaluation for custom user debates in Demo mode
  const seed = deterministicHash(
    `${normalizedInput.topic}|${normalizedInput.player1Plea}|${normalizedInput.player2Plea}|${normalizedInput.evidence}`
  );

  // Compute persuasive weight based on plea detail + evidence ownership + deterministic hash
  let p1Points = 50 + ((seed % 29) - 14);
  if (normalizedInput.player1Plea.length > normalizedInput.player2Plea.length + 25) {
    p1Points += 7;
  } else if (normalizedInput.player2Plea.length > normalizedInput.player1Plea.length + 25) {
    p1Points -= 7;
  }

  if (normalizedInput.evidence) {
    if (normalizedInput.evidenceOwner === 'player1') {
      p1Points += 11;
    } else if (normalizedInput.evidenceOwner === 'player2') {
      p1Points -= 11;
    }
  }

  const { scorePlayer1, scorePlayer2, winner, loser } = normalizeVerdictSplit(p1Points);
  const winnerName = winner === 'player1' ? p1Name : p2Name;
  const loserName = loser === 'player1' ? p1Name : p2Name;

  const severeS1 = Math.max(15, Math.min(88, scorePlayer1 + ((seed % 11) - 5)));
  const cyniqueS1 = Math.max(15, Math.min(88, scorePlayer1 + (((seed >> 3) % 13) - 6)));
  const chaosS1 = Math.max(15, Math.min(88, 300 - scorePlayer1 * 3 - severeS1 - cyniqueS1));

  const evidenceClause = normalizedInput.evidence
    ? ` La pièce à conviction versée au dossier (« ${normalizedInput.evidence.slice(0, 70)}${normalizedInput.evidence.length > 70 ? '…' : ''} ») scelle définitivement la culpabilité.`
    : " L'absence de pièce matérielle contradictoire profite à la plaidoirie la plus structurée.";

  const judges: [JudgeOpinion, JudgeOpinion, JudgeOpinion] = [
    {
      id: 'severe',
      name: 'Maître Hautecour',
      roleLabel: 'Juge Sévère',
      favoredPlayer: severeS1 >= 50 ? 'player1' : 'player2',
      scorePlayer1: severeS1,
      headline: `Qualification juridique du litige : « ${normalizedInput.topic.slice(0, 42)} »`,
      verdictText: `Attendu que ${winnerName} démontre une cohérence factuelle supérieure face aux allégations approximatives de ${loserName} ; qu'en droit coutumier de l'amitié, la mauvaise foi manifeste entraîne déchéance immédiate du bénéfice du doute.${evidenceClause}`,
      legalReference: `Art. ${(seed % 800) + 101} du Code Suprême des Potes`,
    },
    {
      id: 'cynique',
      name: 'Juge Vénère',
      roleLabel: 'Juge Cynique',
      favoredPlayer: cyniqueS1 >= 50 ? 'player1' : 'player2',
      scorePlayer1: cyniqueS1,
      headline: `Mauvaise foi record détectée chez ${loserName}`,
      verdictText: `Soyons honnêtes deux secondes : vous avez tous les deux du temps à perdre pour débattre de « ${normalizedInput.topic} », mais l'excuse tentée par ${loserName} dépasse les bornes du culot homologué. ${winnerName} l'emporte par K.O. technique.`,
      legalReference: 'Jurisprudence du Culot Monstre, Chambre 3',
    },
    {
      id: 'chaos',
      name: 'Baron Dada',
      roleLabel: 'Juge Chaos',
      favoredPlayer: chaosS1 >= 50 ? 'player1' : 'player2',
      scorePlayer1: chaosS1,
      headline: 'Le nombre de voyelles dans le plaidoyer a parlé',
      verdictText: `J'ai compté la ponctuation, aligné le chakra du wifi et consulté un pigeon sur le rebord de la fenêtre : l'argumentaire de ${winnerName} vibre à la fréquence exacte de la vérité cosmique, tandis que ${loserName} transpire le bluff.`,
      legalReference: `Décret Lunaire n°${(seed % 90) + 10}-Bis`,
    },
  ];

  const penaltyFn = PENALTY_TEMPLATES[seed % PENALTY_TEMPLATES.length];

  return {
    id: `case-${seed}-${Date.now()}`,
    caseNumber: `AFF-2026-${(seed % 900) + 100}`,
    createdAt: new Date().toISOString(),
    input: normalizedInput,
    judges,
    scorePlayer1,
    scorePlayer2,
    winner,
    loser,
    winnerName,
    loserName,
    officialSummary: `Après délibération collégiale sur « ${normalizedInput.topic} », le Tribunal donne raison à ${winnerName} (${winner === 'player1' ? scorePlayer1 : scorePlayer2}%) contre ${loserName} (${loser === 'player1' ? scorePlayer1 : scorePlayer2}%).`,
    officialPenalty: penaltyFn(loserName, winnerName),
    mode: 'demo',
  };
}

/**
 * Generates a 4th Supreme Judge Cassation decision locally
 */
export function buildSimulatedAppeal(
  verdict: TribunalVerdict,
  appealArgument: string
): AppealDecision {
  const cleanArg = appealArgument.trim().slice(0, MAX_APPEAL_LENGTH);
  const appellant = verdict.loser;
  const appellantName = verdict.loserName;
  const respondentName = verdict.winnerName;

  const hash = deterministicHash(`${verdict.caseNumber}|${cleanArg}`);
  const hasStrongKeyword = /preuve|promis|juré|photo|message|payé|faux|mensonge|contrat|ticket/i.test(
    cleanArg
  );

  // If argument is strong and detailed (> 25 chars) or matches hash threshold, allow dramatic reversal or reduction
  const isOverturned = hasStrongKeyword && cleanArg.length >= 25 && hash % 3 !== 0;
  const isAggravated = !isOverturned && hash % 2 === 1;

  if (isOverturned) {
    const newScoreP1 = verdict.winner === 'player1' ? 42 : 58;
    const split = normalizeVerdictSplit(newScoreP1);
    return {
      appellant,
      appellantName,
      appealArgument: cleanArg,
      supremeJudgeName: 'Présidente Athéna — Cour Suprême de Cassation (4e Juge)',
      outcome: 'overturned',
      outcomeLabel: 'CASSATION & RENVERSEMENT DU VERDICT !',
      verdictText: `Coup de tonnerre ! L'ultime moyen soulevé par ${appellantName} (« ${cleanArg} ») révèle un vice de fond ignoré en première instance. La Cour Suprême casse l'arrêt précédent et transfère la condamnation à ${respondentName} !`,
      newScorePlayer1: split.scorePlayer1,
      newScorePlayer2: split.scorePlayer2,
      newWinner: split.winner,
      newPenalty: `Renversement de peine : c'est désormais ${respondentName} qui doit exécuter le gage initial ET présenter ses excuses publiques à ${appellantName} en story !`,
    };
  }

  if (isAggravated) {
    const delta = verdict.winner === 'player1' ? 6 : -6;
    const split = normalizeVerdictSplit(verdict.scorePlayer1 + delta);
    return {
      appellant,
      appellantName,
      appealArgument: cleanArg,
      supremeJudgeName: 'Présidente Athéna — Cour Suprême de Cassation (4e Juge)',
      outcome: 'aggravated',
      outcomeLabel: 'POURVOI REJETÉ PÉNALITÉ ALOURDIE !',
      verdictText: `La Cour Suprême juge l'ultime argument de ${appellantName} (« ${cleanArg} ») d'une audace téméraire frisant l'outrage à magistrat. Non seulement le verdict initial en faveur de ${respondentName} est confirmé, mais le gage est majoré pour recours abusif !`,
      newScorePlayer1: split.scorePlayer1,
      newScorePlayer2: split.scorePlayer2,
      newWinner: split.winner,
      newPenalty: `${verdict.officialPenalty} SUPPLÉMENT CASSATION : ${appellantName} doit en prime servir un verre d'eau à ${respondentName} en l'appelant « Maître ».`,
    };
  }

  return {
    appellant,
    appellantName,
    appealArgument: cleanArg,
    supremeJudgeName: 'Présidente Athéna — Cour Suprême de Cassation (4e Juge)',
    outcome: 'upheld',
    outcomeLabel: 'POURVOI REJETÉ — VERDICT CONFIRMÉ',
    verdictText: `Après examen minutieux du mémoire en cassation (« ${cleanArg} »), le 4e Juge Suprême estime que les trois premiers magistrats ont souverainement apprécié les faits. Le verdict en faveur de ${respondentName} est désormais définitif et irrévocable.`,
    newScorePlayer1: verdict.scorePlayer1,
    newScorePlayer2: verdict.scorePlayer2,
    newWinner: verdict.winner,
    newPenalty: verdict.officialPenalty,
  };
}
