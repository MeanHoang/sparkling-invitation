// Opening screen: a closed envelope. Tapping it opens the flap, slides the letter out, then reveals the invitation.
import { useState } from 'preact/hooks';
import { EVENT_TYPES } from '../lib/templates.js';

const OPEN_ANIMATION_MS = 1100;
const LEAVE_ANIMATION_MS = 1100;

export function Envelope({ config, onOpen }) {
  const [stage, setStage] = useState('closed'); // closed -> opening -> leaving -> gone
  const eventType = EVENT_TYPES[config.type] || EVENT_TYPES.birthday;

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
    <div class={`envelope-screen stage-${stage}`} role="button" tabIndex={0} aria-label="Mở thiệp" onClick={startOpening} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') startOpening(); }}>
      <div class="envelope">
        <div class="letter"><span>{eventType.emoji}</span></div>
        <div class="env-back" />
        <div class="env-front" />
        <div class="env-flap" />
        <div class="seal">{eventType.emoji}</div>
      </div>
      <p class="env-title">Bạn có một lời mời</p>
      <p class="env-sub">Chạm để mở thiệp</p>
    </div>
  );
}
