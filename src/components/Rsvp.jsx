// The guest's answer form on the last slide: a name and "will you come?". The owner sees the answers in the editor.
import { useState } from 'preact/hooks';
import { submitRsvp } from '../lib/api.js';

export function RsvpForm({ invitationId, isPreview, texts }) {
  const storageKey = invitationId ? `sparkling:rsvp:${invitationId}` : '';
  const storedAnswer = readStoredAnswer(storageKey);
  const [name, setName] = useState(storedAnswer ? storedAnswer.name : '');
  const [attending, setAttending] = useState(storedAnswer ? storedAnswer.attending : '');
  const [wish, setWish] = useState(storedAnswer ? storedAnswer.wish || '' : '');
  const [status, setStatus] = useState(storedAnswer ? 'done' : 'idle'); // idle | sending | done | error
  const [message, setMessage] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    if (!name.trim()) return showProblem(texts.needName);
    if (!attending) return showProblem(texts.needChoice);
    if (isPreview || !invitationId) {
      setMessage(texts.previewNote);
      setStatus('done');
      return null;
    }
    setStatus('sending');
    try {
      await submitRsvp(invitationId, { name: name.trim(), attending, wish: wish.trim() });
      localStorage.setItem(storageKey, JSON.stringify({ name: name.trim(), attending, wish: wish.trim() }));
      setMessage('');
      setStatus('done');
    } catch (error) {
      showProblem(error.message);
    }
    return null;
  }

  // Typing or choosing clears an old complaint, so the form never shows a stale error.
  function clearProblem() {
    if (status === 'error') {
      setMessage('');
      setStatus('idle');
    }
  }

  function showProblem(text) {
    setMessage(text);
    setStatus('error');
    return null;
  }

  if (status === 'done') {
    return (
      <div class="rsvp rsvp-done" data-in>
        <strong>{texts.thanks(name.trim())}</strong>
        <span>{attending === 'yes' ? texts.thanksYes : texts.thanksNo}</span>
        {wish.trim() && <span class="rsvp-wish">“{wish.trim()}”</span>}
        {message && <span class="rsvp-note">{message}</span>}
        <button type="button" class="btn link" onClick={() => setStatus('idle')}>{texts.edit}</button>
      </div>
    );
  }
  return (
    <form class="rsvp" data-in onSubmit={handleSubmit}>
      <p class="rsvp-title">{texts.title}</p>
      <input name="guest-name" autoComplete="name" maxLength={60} placeholder={texts.namePlaceholder} value={name} onInput={(event) => { clearProblem(); setName(event.target.value); }} />
      <div class="rsvp-choices" role="radiogroup" aria-label={texts.groupLabel}>
        <button type="button" role="radio" class="rsvp-choice" aria-checked={attending === 'yes'} aria-pressed={attending === 'yes'} onClick={() => { clearProblem(); setAttending('yes'); }}>{texts.yes}</button>
        <button type="button" role="radio" class="rsvp-choice" aria-checked={attending === 'no'} aria-pressed={attending === 'no'} onClick={() => { clearProblem(); setAttending('no'); }}>{texts.no}</button>
      </div>
      <textarea name="wish" rows={2} maxLength={240} placeholder={texts.wishPlaceholder} value={wish} onInput={(event) => setWish(event.target.value)} />
      {message && <p class="rsvp-message" role="alert">{message}</p>}
      <button type="submit" class="btn solid" disabled={status === 'sending'}>{status === 'sending' ? texts.sending : texts.send}</button>
    </form>
  );
}

function readStoredAnswer(storageKey) {
  if (!storageKey) return null;
  try {
    return JSON.parse(localStorage.getItem(storageKey));
  } catch (error) {
    return null;
  }
}
