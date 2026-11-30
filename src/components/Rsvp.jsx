// The guest's answer form on the last slide: a name and "will you come?". The owner sees the answers in the editor.
import { useState } from 'preact/hooks';
import { submitRsvp } from '../lib/api.js';

export function RsvpForm({ invitationId, isPreview }) {
  const storageKey = invitationId ? `sparkling:rsvp:${invitationId}` : '';
  const storedAnswer = readStoredAnswer(storageKey);
  const [name, setName] = useState(storedAnswer ? storedAnswer.name : '');
  const [attending, setAttending] = useState(storedAnswer ? storedAnswer.attending : '');
  const [wish, setWish] = useState(storedAnswer ? storedAnswer.wish || '' : '');
  const [status, setStatus] = useState(storedAnswer ? 'done' : 'idle'); // idle | sending | done | error
  const [message, setMessage] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    if (!name.trim()) return showProblem('Bạn vui lòng nhập tên.');
    if (!attending) return showProblem('Bạn chọn tham dự hay không nhé.');
    if (isPreview || !invitationId) {
      setMessage('Đây là bản xem trước. Khi khách mở thiệp thật, câu trả lời sẽ gửi tới bạn.');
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
        <strong>Cảm ơn {name.trim() || 'bạn'}!</strong>
        <span>{attending === 'yes' ? 'Chủ tiệc đã nhận được xác nhận tham dự của bạn.' : 'Chủ tiệc đã nhận được phản hồi của bạn.'}</span>
        {wish.trim() && <span class="rsvp-wish">“{wish.trim()}”</span>}
        {message && <span class="rsvp-note">{message}</span>}
        <button type="button" class="btn link" onClick={() => setStatus('idle')}>Sửa câu trả lời</button>
      </div>
    );
  }
  return (
    <form class="rsvp" data-in onSubmit={handleSubmit}>
      <p class="rsvp-title">Bạn có tham dự không?</p>
      <input name="guest-name" autoComplete="name" maxLength={60} placeholder="Tên của bạn" value={name} onInput={(event) => { clearProblem(); setName(event.target.value); }} />
      <div class="rsvp-choices" role="radiogroup" aria-label="Tham dự">
        <button type="button" role="radio" class="rsvp-choice" aria-checked={attending === 'yes'} aria-pressed={attending === 'yes'} onClick={() => { clearProblem(); setAttending('yes'); }}>Tôi sẽ tham dự</button>
        <button type="button" role="radio" class="rsvp-choice" aria-checked={attending === 'no'} aria-pressed={attending === 'no'} onClick={() => { clearProblem(); setAttending('no'); }}>Rất tiếc, không đến được</button>
      </div>
      <textarea name="wish" rows={2} maxLength={240} placeholder="Lời chúc gửi đến chủ tiệc (không bắt buộc)" value={wish} onInput={(event) => setWish(event.target.value)} />
      {message && <p class="rsvp-message" role="alert">{message}</p>}
      <button type="submit" class="btn solid" disabled={status === 'sending'}>{status === 'sending' ? 'Đang gửi…' : 'Gửi xác nhận'}</button>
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
