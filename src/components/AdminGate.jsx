// Asks for the shared management code once (only when the server requires one), then shows the app.
import { useEffect, useState } from 'preact/hooks';
import { getAppConfig, checkAdminCode, saveAdminCode } from '../lib/api.js';

export function AdminGate({ children }) {
  const [state, setState] = useState('checking'); // checking | locked | open
  const [code, setCode] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    verifyStoredCode();
    const showAgain = () => { setCode(''); setMessage('Mã đã hết hiệu lực, hãy nhập lại.'); setState('locked'); };
    window.addEventListener('sparkling:admin-code-needed', showAgain);
    return () => window.removeEventListener('sparkling:admin-code-needed', showAgain);
  }, []);

  async function verifyStoredCode() {
    const config = await getAppConfig();
    if (!config.adminCodeRequired) return setState('open');
    setState((await checkAdminCode()) ? 'open' : 'locked');
    return null;
  }

  async function submitCode(event) {
    event.preventDefault();
    if (!code.trim()) return;
    saveAdminCode(code.trim());
    if (await checkAdminCode()) {
      setMessage('');
      setState('open');
    } else {
      localStorage.removeItem('sparkling:adminCode');
      setMessage('Mã chưa đúng, hãy thử lại.');
    }
  }

  if (state === 'open') return children;
  if (state === 'checking') return <div class="guest-message"><p>Đang tải…</p></div>;
  return (
    <div class="admin-gate">
      <form onSubmit={submitCode}>
        <h1>Quản lý thiệp</h1>
        <p>Nhập mã quản lý để tiếp tục.</p>
        <input type="password" autoComplete="current-password" value={code} onInput={(event) => setCode(event.target.value)} placeholder="Mã quản lý" aria-label="Mã quản lý" autoFocus />
        {message && <p class="field-warning" role="alert">{message}</p>}
        <button type="submit" class="btn primary">Vào quản lý</button>
      </form>
    </div>
  );
}
