// Opening screen: a sealed envelope. Pull the seal up (or just tap): the flap follows the finger, the letter slides out, then a circle opens from the letter and shows the invitation.
import { useRef, useState } from 'preact/hooks';
import { buildCoverFacts } from '../lib/templates.js';
import { getTexts } from '../lib/i18n.js';

const OPEN_ANIMATION_MS = 1100;
const LEAVE_ANIMATION_MS = 1150;
const PULL_DISTANCE_PX = 120; // finger travel that opens the flap completely
const PULL_TO_OPEN = 0.55; // let go past this share of the pull and the envelope opens by itself
const TAP_MOVE_LIMIT_PX = 8;

export function Envelope({ config, onOpen }) {
  const [stage, setStage] = useState('closed'); // closed -> opening -> leaving -> gone
  const [pull, setPull] = useState(0); // 0..1 while a finger drags the seal
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef({ isActive: false, startY: 0, maxTravel: 0, pull: 0 }); // a ref, not state: a very quick tap must still be seen by pointer-up
  const { sealMark } = buildCoverFacts(config);
  const texts = getTexts(config.language);

  function startOpening() {
    if (stage !== 'closed') return;
    setPull(0);
    setIsDragging(false);
    setStage('opening');
    setTimeout(() => {
      setStage('leaving');
      onOpen();
      setTimeout(() => setStage('gone'), LEAVE_ANIMATION_MS);
    }, OPEN_ANIMATION_MS);
  }

  function onPointerDown(event) {
    if (stage !== 'closed') return;
    dragRef.current = { isActive: true, startY: event.clientY, maxTravel: 0, pull: 0 };
    setIsDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function onPointerMove(event) {
    if (!dragRef.current.isActive) return;
    const travelUp = dragRef.current.startY - event.clientY;
    dragRef.current.maxTravel = Math.max(dragRef.current.maxTravel, Math.abs(travelUp));
    dragRef.current.pull = Math.max(0, Math.min(1, travelUp / PULL_DISTANCE_PX));
    setPull(dragRef.current.pull);
  }

  function onPointerUp() {
    if (!dragRef.current.isActive) return;
    dragRef.current.isActive = false;
    const wasTap = dragRef.current.maxTravel < TAP_MOVE_LIMIT_PX;
    if (wasTap || dragRef.current.pull >= PULL_TO_OPEN) startOpening();
    else {
      setIsDragging(false);
      setPull(0);
    }
  }

  if (stage === 'gone') return null;
  const className = `envelope-screen stage-${stage}${isDragging ? ' is-dragging' : ''}`;
  return (
    <div class={className} style={{ '--pull': pull }} role="button" tabIndex={0} aria-label={texts.openInvitation} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') startOpening(); }}>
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
