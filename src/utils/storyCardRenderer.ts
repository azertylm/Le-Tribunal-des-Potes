import { TribunalVerdict } from './tribunalLogic';

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
      if (lines.length >= maxLines - 1) {
        break;
      }
    } else {
      current = test;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/**
 * Renders a 1080x1920 (9:16 Story format) PNG data URL for Snapchat, Instagram, or Discord
 */
export function renderVerdictStoryCardPng(verdict: TribunalVerdict): string {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const activeScoreP1 = verdict.appeal ? verdict.appeal.newScorePlayer1 : verdict.scorePlayer1;
  const activeScoreP2 = verdict.appeal ? verdict.appeal.newScorePlayer2 : verdict.scorePlayer2;
  const activeWinnerKey = verdict.appeal ? verdict.appeal.newWinner : verdict.winner;
  const activeWinnerName =
    activeWinnerKey === 'player1' ? verdict.input.player1Name : verdict.input.player2Name;
  const activeLoserName =
    activeWinnerKey === 'player1' ? verdict.input.player2Name : verdict.input.player1Name;
  const activePenalty = verdict.appeal ? verdict.appeal.newPenalty : verdict.officialPenalty;

  // 1. Background Deep Courtroom Slate-950 with subtle gold/violet ambient spotlight
  const bgGrad = ctx.createLinearGradient(0, 0, 1080, 1920);
  bgGrad.addColorStop(0, '#020617');
  bgGrad.addColorStop(0.5, '#0f172a');
  bgGrad.addColorStop(1, '#020617');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 1080, 1920);

  // Subtle decorative courtroom border
  ctx.strokeStyle = 'rgba(245, 158, 11, 0.35)';
  ctx.lineWidth = 4;
  drawRoundedRect(ctx, 44, 44, 992, 1832, 36);
  ctx.stroke();

  // 2. Top Header Badge
  ctx.fillStyle = '#f59e0b';
  ctx.font = '700 26px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`DOSSIER OFFICIEL • ${verdict.caseNumber}`, 540, 125);

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 66px "Bricolage Grotesque", sans-serif';
  ctx.fillText('LE TRIBUNAL DES POTES', 540, 205);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 26px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('COUR SUPRÊME DES LITIGES ENTRE AMIS', 540, 250);

  // 3. Litige / Topic Box
  ctx.fillStyle = 'rgba(30, 41, 59, 0.85)';
  drawRoundedRect(ctx, 84, 295, 912, 175, 24);
  ctx.fill();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#fbbf24';
  ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('OBJET DU LITIGE', 540, 340);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 36px "Bricolage Grotesque", sans-serif';
  const topicLines = wrapTextLines(ctx, `« ${verdict.input.topic} »`, 840, 2);
  topicLines.forEach((line, i) => {
    ctx.fillText(line, 540, 392 + i * 44);
  });

  // 4. Winner Banner & Percentage Bar
  ctx.fillStyle = 'rgba(245, 158, 11, 0.14)';
  drawRoundedRect(ctx, 84, 505, 912, 275, 28);
  ctx.fill();
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#fbbf24';
  ctx.font = '700 24px "JetBrains Mono", monospace';
  ctx.fillText(
    verdict.appeal ? 'ARRÊT DÉFINITIF DE CASSATION' : 'VERDICT OFFICIEL À LA MAJORITÉ',
    540,
    555
  );

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 58px "Bricolage Grotesque", sans-serif';
  ctx.fillText(`VICTOIRE DE ${activeWinnerName.toUpperCase()}`, 540, 628);

  // Dual score bar
  const barX = 134;
  const barY = 670;
  const barW = 812;
  const barH = 44;
  const p1W = Math.round((barW * activeScoreP1) / 100);

  ctx.save();
  drawRoundedRect(ctx, barX, barY, barW, barH, 22);
  ctx.clip();

  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(barX, barY, p1W, barH);

  ctx.fillStyle = '#7c3aed';
  ctx.fillRect(barX + p1W, barY, barW - p1W, barH);
  ctx.restore();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#fef3c7';
  ctx.font = '700 26px "JetBrains Mono", monospace';
  ctx.fillText(`${verdict.input.player1Name} : ${activeScoreP1}%`, barX, barY + 80);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#ddd6fe';
  ctx.fillText(`${verdict.input.player2Name} : ${activeScoreP2}%`, barX + barW, barY + 80);

  // 5. The 3 AI Judges Summary Cards
  let judgeY = 815;
  verdict.judges.forEach((judge) => {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
    drawRoundedRect(ctx, 84, judgeY, 912, 185, 22);
    ctx.fill();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#fbbf24';
    ctx.font = '700 25px "Bricolage Grotesque", sans-serif';
    ctx.fillText(`${judge.roleLabel.toUpperCase()} — ${judge.name}`, 120, judgeY + 46);

    const favoredName =
      judge.favoredPlayer === 'player1' ? verdict.input.player1Name : verdict.input.player2Name;
    ctx.textAlign = 'right';
    ctx.fillStyle = '#a78bfa';
    ctx.font = '700 22px "JetBrains Mono", monospace';
    ctx.fillText(`VOTE : ${favoredName.toUpperCase()}`, 960, judgeY + 46);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '500 24px "Plus Jakarta Sans", sans-serif';
    const vLines = wrapTextLines(ctx, judge.verdictText, 840, 3);
    vLines.forEach((line, idx) => {
      ctx.fillText(line, 120, judgeY + 88 + idx * 32);
    });

    judgeY += 205;
  });

  // 6. Gage Officiel Box
  ctx.fillStyle = 'rgba(124, 58, 237, 0.18)';
  drawRoundedRect(ctx, 84, 1445, 912, 235, 26);
  ctx.fill();
  ctx.strokeStyle = '#a78bfa';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#c4b5fd';
  ctx.font = '700 25px "JetBrains Mono", monospace';
  ctx.fillText(`GAGE OFFICIEL INFLIGÉ À ${activeLoserName.toUpperCase()}`, 540, 1495);

  ctx.fillStyle = '#ffffff';
  ctx.font = '600 28px "Plus Jakarta Sans", sans-serif';
  const penaltyLines = wrapTextLines(ctx, activePenalty, 830, 4);
  penaltyLines.forEach((line, idx) => {
    ctx.fillText(line, 540, 1545 + idx * 36);
  });

  // 7. Official Rotated Stamp "JUGÉ PAR ALPHABETTE"
  ctx.save();
  ctx.translate(790, 1765);
  ctx.rotate(-0.12);
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 5;
  drawRoundedRect(ctx, -185, -48, 370, 96, 14);
  ctx.stroke();

  ctx.fillStyle = 'rgba(245, 158, 11, 0.14)';
  ctx.fill();

  ctx.fillStyle = '#fbbf24';
  ctx.textAlign = 'center';
  ctx.font = '800 26px "JetBrains Mono", monospace';
  ctx.fillText('JUGÉ PAR ALPHABETTE', 0, -6);
  ctx.font = '700 18px "JetBrains Mono", monospace';
  ctx.fillText('SENTENCE EXÉCUTOIRE • .FR', 0, 24);
  ctx.restore();

  // 8. Footer Branding
  ctx.textAlign = 'left';
  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('alphabette.fr • Le Tribunal des Potes', 88, 1775);

  return canvas.toDataURL('image/png');
}
