import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function getGenAIClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY non configurée sur le serveur.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '1mb' }));

  app.post('/api/judge', async (req, res) => {
    try {
      const { topic, player1Name, player1Plea, player2Name, player2Plea, evidence, evidenceOwner } =
        req.body || {};

      if (!topic || !player1Plea || !player2Plea) {
        res.status(400).json({ error: 'Sujet et plaidoyers des deux joueurs requis.' });
        return;
      }

      const ai = getGenAIClient();
      const p1 = player1Name?.trim() || 'Joueur 1';
      const p2 = player2Name?.trim() || 'Joueur 2';

      const prompt = `Tu es "Le Tribunal des Potes" de l'écosystème Alphabette. Deux amis soumettent un litige :
Sujet du litige : "${topic}"
Plaidoyer de ${p1} (player1) : "${player1Plea}"
Plaidoyer de ${p2} (player2) : "${player2Plea}"
Pièce à conviction / Citation choc : "${evidence || 'Aucune pièce fournie'}" (fournie en faveur de : ${evidenceOwner || 'neutral'}).

Réunis le Jury des 3 IA aux personnalités tranchées :
1. Juge Sévère (id: "severe", name: "Maître Hautecour", roleLabel: "Juge Sévère") : magistrat ultra-solennel qui utilise du vrai jargon juridique français ("Attendu que...", "Considérant...", articles fictifs hilarants) pour juger ce débat absurde.
2. Juge Cynique (id: "cynique", name: "Juge Vénère", roleLabel: "Juge Cynique") : sarcastique, piquant, taille gentiment la mauvaise foi des deux joueurs avant de trancher.
3. Juge Chaos (id: "chaos", name: "Baron Dada", roleLabel: "Juge Chaos") : totalement imprévisible, se base sur des détails cosmiques ou absurdes du texte.

Règles impératives :
- scorePlayer1 doit être un entier entre 15 et 85, JAMAIS égal à 50 (il faut un gagnant clair).
- Inflige un "officialPenalty" (Gage Officiel) drôle, précis et 100% inoffensif au perdant.`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              scorePlayer1: {
                type: Type.INTEGER,
                description: 'Pourcentage de raison attribué au Joueur 1 (entre 15 et 85, jamais 50).',
              },
              officialSummary: {
                type: Type.STRING,
                description: 'Synthèse officielle percutante du jugement en 1 ou 2 phrases.',
              },
              officialPenalty: {
                type: Type.STRING,
                description: 'Le Gage Officiel humoristique et inoffensif infligé au perdant.',
              },
              judges: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    name: { type: Type.STRING },
                    roleLabel: { type: Type.STRING },
                    favoredPlayer: {
                      type: Type.STRING,
                      description: '"player1" ou "player2"',
                    },
                    scorePlayer1: { type: Type.INTEGER },
                    headline: { type: Type.STRING },
                    verdictText: { type: Type.STRING },
                    legalReference: { type: Type.STRING },
                  },
                  required: [
                    'id',
                    'name',
                    'roleLabel',
                    'favoredPlayer',
                    'scorePlayer1',
                    'headline',
                    'verdictText',
                    'legalReference',
                  ],
                },
              },
            },
            required: ['scorePlayer1', 'officialSummary', 'officialPenalty', 'judges'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json(parsed);
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Erreur lors de la délibération IA.';
      res.status(500).json({ error: msg });
    }
  });

  app.post('/api/appeal', async (req, res) => {
    try {
      const { verdict, appealArgument } = req.body || {};
      if (!verdict || !appealArgument) {
        res.status(400).json({ error: 'Verdict initial et argument de cassation requis.' });
        return;
      }

      const ai = getGenAIClient();
      const prompt = `Tu es la Présidente Athéna de la Cour Suprême de Cassation (4e Juge Suprême) du Tribunal des Potes.
Litige initial : "${verdict.input?.topic}"
Gagnant initial : ${verdict.winnerName} (${verdict.winner === 'player1' ? verdict.scorePlayer1 : verdict.scorePlayer2}%)
Perdant initial qui fait appel : ${verdict.loserName}
Gage initial : "${verdict.officialPenalty}"
Ultime argument de cassation (max 100 caractères) soumis par ${verdict.loserName} : "${appealArgument}"

Statue définitivement :
- outcome: "upheld" (verdict confirmé), "overturned" (coup de théâtre : verdict renversé en faveur de l'appelant !), ou "aggravated" (appel abusif rejeté et gage légèrement alourdi avec humour).
- newScorePlayer1: entier entre 15 et 85, jamais 50.`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              outcome: {
                type: Type.STRING,
                description: '"upheld", "overturned", ou "aggravated"',
              },
              outcomeLabel: {
                type: Type.STRING,
              },
              verdictText: {
                type: Type.STRING,
              },
              newScorePlayer1: {
                type: Type.INTEGER,
              },
              newPenalty: {
                type: Type.STRING,
              },
            },
            required: ['outcome', 'outcomeLabel', 'verdictText', 'newScorePlayer1', 'newPenalty'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json(parsed);
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Erreur lors du pourvoi en cassation.';
      res.status(500).json({ error: msg });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Le Tribunal des Potes server listening on http://localhost:${PORT}`);
  });
}

startServer();
