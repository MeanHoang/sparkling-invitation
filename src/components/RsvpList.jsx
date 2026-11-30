// For the invitation owner: who has answered so far. Loaded with the private edit key kept in this browser.
import { useEffect, useState } from 'preact/hooks';
import { loadRsvps } from '../lib/api.js';

export function RsvpList({ invitation }) {
  const [rsvps, setRsvps] = useState([]);
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => { refresh(); }, [invitation.id]);

  async function refresh() {
    setIsLoading(true);
    try {
      setRsvps(await loadRsvps(invitation.id, invitation.editKey));
      setErrorMessage('');
    } catch (error) {
      setErrorMessage(error.message);
    }
    setIsLoading(false);
  }

  const comingCount = rsvps.filter((rsvp) => rsvp.attending === 'yes').length;
  return (
    <div class="rsvp-list" data-testid="rsvp-list">
      <div class="rsvp-list-head">
        <p class="share-title">Khách đã trả lời ({rsvps.length})</p>
        <button type="button" class="btn small" onClick={refresh} disabled={isLoading}>{isLoading ? 'Đang tải…' : 'Làm mới'}</button>
      </div>
      {errorMessage && <p class="field-warning" role="alert">{errorMessage}</p>}
      {!errorMessage && rsvps.length === 0 && <p class="hint">Chưa có ai trả lời. Gửi link cho khách, câu trả lời sẽ hiện ở đây.</p>}
      {rsvps.length > 0 && <p class="hint">Tham dự: <strong>{comingCount}</strong> · Không đến: <strong>{rsvps.length - comingCount}</strong></p>}
      <ul>
        {rsvps.map((rsvp, index) => (
          <li key={index}>
            <div class="rsvp-row"><span>{rsvp.name}</span><b class={rsvp.attending === 'yes' ? 'yes' : 'no'}>{rsvp.attending === 'yes' ? 'Tham dự' : 'Không đến'}</b></div>
            {rsvp.wish && <p class="rsvp-wish-text">“{rsvp.wish}”</p>}
          </li>
        ))}
      </ul>
    </div>
  );
}
