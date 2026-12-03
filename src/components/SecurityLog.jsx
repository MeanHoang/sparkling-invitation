// Collapsed panel at the bottom of the invitation list: every address that has typed the wrong admin code lately.
// This app does not block anyone itself — it only shows the address so the owner can go block it on another
// service of his (Cloudflare, his router, etc.).
import { useState } from 'preact/hooks';
import { loadSecurityEvents, clearSecurityEvents } from '../lib/api.js';

export function SecurityLog() {
  const [isOpen, setIsOpen] = useState(false);
  const [attempts, setAttempts] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [copiedAddress, setCopiedAddress] = useState('');

  async function open() {
    setIsOpen(true);
    try {
      setAttempts(await loadSecurityEvents());
      setErrorMessage('');
    } catch (error) {
      setErrorMessage(error.message);
    }
  }

  async function clear() {
    try {
      await clearSecurityEvents();
      setAttempts([]);
    } catch (error) {
      setErrorMessage(error.message);
    }
  }

  async function copyAddress(address) {
    try {
      await navigator.clipboard.writeText(address);
      setCopiedAddress(address);
      setTimeout(() => setCopiedAddress(''), 1500);
    } catch (error) {
      // clipboard not available: the address is still visible to copy by hand
    }
  }

  if (!isOpen) {
    return (
      <div class="security-log-toggle">
        <button type="button" class="btn small" onClick={open}>Xem nhật ký nhập sai mã</button>
      </div>
    );
  }

  return (
    <div class="security-log">
      <div class="stats-head">
        <h3>Nhật ký nhập sai mã quản lý</h3>
        <div class="list-actions">
          <button type="button" class="btn small" onClick={open}>Làm mới</button>
          {attempts && attempts.length > 0 && <button type="button" class="btn small danger-outline" onClick={clear}>Xoá nhật ký</button>}
          <button type="button" class="btn small" onClick={() => setIsOpen(false)}>Đóng</button>
        </div>
      </div>
      <p class="hint">Mỗi dòng là một địa chỉ mạng (IP) đã gõ sai mã quản lý trong 7 ngày qua. Trang này không tự chặn ai — anh chép địa chỉ rồi tự chặn ở Cloudflare, router hoặc dịch vụ khác của anh.</p>
      {errorMessage && <p class="field-warning" role="alert">{errorMessage}</p>}
      {!errorMessage && !attempts && <p class="stats-empty">Đang tải…</p>}
      {attempts && attempts.length === 0 && <p class="stats-empty">Chưa ai nhập sai mã.</p>}
      {attempts && attempts.length > 0 && (
        <div class="table-wrap">
          <table class="invitation-table">
            <thead><tr><th>Địa chỉ mạng (IP)</th><th>Số lần sai</th><th>Lần đầu</th><th>Lần gần nhất</th><th>Trình duyệt</th><th></th></tr></thead>
            <tbody>
              {attempts.map((attempt) => (
                <tr key={attempt.address}>
                  <td><code>{attempt.address}</code></td>
                  <td data-label="Số lần sai">{attempt.count}</td>
                  <td data-label="Lần đầu">{formatDateTime(attempt.firstFailAt)}</td>
                  <td data-label="Lần gần nhất">{formatDateTime(attempt.lastFailAt)}</td>
                  <td data-label="Trình duyệt"><small>{attempt.userAgent || '—'}</small></td>
                  <td><button type="button" class="btn small" onClick={() => copyAddress(attempt.address)}>{copiedAddress === attempt.address ? 'Đã chép ✓' : 'Chép IP'}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function formatDateTime(isoDateTime) {
  if (!isoDateTime) return '—';
  const date = new Date(isoDateTime);
  return `${String(date.getDate()).padStart(2, '0')}/${String(date.getMonth() + 1).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}
