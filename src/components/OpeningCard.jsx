// Opening screen of the "sweet" design: a frosted card with the photo, a golden age badge and an "open" button. Pressing it fades the card away and the invitation appears underneath.
import { useEffect, useState } from 'preact/hooks';
import { buildCoverFacts, parseEventDate } from '../lib/templates.js';
import { getTexts, formatLongDate } from '../lib/i18n.js';
import { AgeBadge } from './Covers.jsx';
import { SweetFloaters } from './Backdrop.jsx';

const LEAVE_ANIMATION_MS = 1000;
const CURTAIN_MS = 3200; // safety net only: the curtains normally remove themselves when their slide ends // the pleated curtains close the screen, then draw apart to show the card

export function OpeningCard({ config, onOpen }) {
  const [stage, setStage] = useState('closed'); // closed -> leaving -> gone
  const [hasCurtain, setHasCurtain] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setHasCurtain(false), CURTAIN_MS);
    return () => clearTimeout(timer);
  }, []);
  const facts = { ...buildCoverFacts(config), coverPhotoAlt: getTexts(config.language).coverPhotoAlt };
  const texts = getTexts(config.language);
  const eventDate = parseEventDate(config.date, config.time);

  function open() {
    if (stage !== 'closed') return;
    setStage('leaving');
    onOpen();
    setTimeout(() => setStage('gone'), LEAVE_ANIMATION_MS);
  }

  if (stage === 'gone') return null;
  return (
    <div class={`gate-screen stage-${stage}`}>
      <SweetFloaters />
      {hasCurtain && <><i class="curtain curtain-left" aria-hidden="true" /><i class="curtain curtain-right" aria-hidden="true" onAnimationEnd={() => setHasCurtain(false)} /></>}
      <div class="gate-card">
        <div class={facts.photo ? 'gate-photo-wrap' : 'gate-photo-wrap is-empty'}>
          {facts.photo && <figure class="gate-photo"><img src={facts.photo} alt={facts.coverPhotoAlt} decoding="async" /></figure>}
          <AgeBadge facts={facts} />
        </div>
        <p class="gate-kicker">{facts.issueLabel}</p>
        <h1 class="gate-title">{facts.titleLines.map((words, index) => <span key={index}>{index > 0 && <br />}{words.join(' ')}</span>)}</h1>
        {facts.ageLine && <p class="gate-age">{facts.ageLine}</p>}
        {eventDate && <p class="gate-date">{formatLongDate(config.language, eventDate)}</p>}
        <div class="gate-invite"><span>{texts.event.inviteLabel}</span><strong>{config.inviteTo || texts.event.inviteTo}</strong><em>{config.inviteLine || texts.event.inviteLine}</em></div>
        <button type="button" class="gate-open" onClick={open} aria-label={texts.openInvitation}><i aria-hidden="true">{'✦︎'}</i>{texts.openInvitation}</button>
      </div>
    </div>
  );
}
