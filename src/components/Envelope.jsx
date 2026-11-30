// Opening screen: a sealed envelope. Tapping it opens the flap, slides the letter out, then reveals the invitation.
import { useState } from 'preact/hooks';
import { buildCoverFacts } from '../lib/templates.js';
import { getTexts } from '../lib/i18n.js';

const OPEN_ANIMATION_MS = 1100;
const LEAVE_ANIMATION_MS = 1100;

export function Envelope({ config, onOpen }) {
  const [stage, setStage] = useState('closed'); // closed -> opening -> leaving -> gone
  const { sealMark } = buildCoverFacts(config);
  const texts = getTexts(config.language);

  function startOpening() {
    if (stage !== 'closed') return;
    setStage('opening');
    setTimeout(() => {
      setStage('leaving');
      onOpen();
      setTimeout(() => setStage('gone'), LEAVE_ANIMATION_MS);
    }, OPEN_ANIMATION_MS);
  }

  if (stage === 'gone') return null;
  return (
    <div class={`envelope-screen stage-${stage}`} role="button" tabIndex={0} aria-label={texts.openInvitation} onClick={startOpening} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') startOpening(); }}>
      <div class="envelope">
        <div class="letter"><span>{sealMark}</span></div>
        <div class="env-back" />
        <div class="env-front" />
        <div class="env-flap" />
        <div class="seal"><span>{sealMark}</span></div>
      </div>
      <p class="env-title">{texts.envelopeTitle}</p>
      <p class="env-sub">{texts.envelopeSub}</p>
    </div>
  );
}
