// "Danh sách thiệp" tab: every invitation in one table, with add, edit, open and stats actions.
import { useEffect, useState } from 'preact/hooks';
import { loadInvitationList, loadStats, deleteInvitation } from '../lib/api.js';
import { findTemplate } from '../lib/templates.js';
import { SecurityLog } from './SecurityLog.jsx';

export function InvitationList({ onCreate, onOpen }) {
  const [invitations, setInvitations] = useState(null);
  const [statsById, setStatsById] = useState({});
  const [errorMessage, setErrorMessage] = useState('');
  const [idToDelete, setIdToDelete] = useState(''); // the row asking "are you sure?"
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => { refresh(); }, []);

  async function refresh() {
    try {
      const list = await loadInvitationList();
      setInvitations(list);
      setErrorMessage('');
      list.forEach(loadRowStats);
    } catch (error) {
      setErrorMessage(error.message);
    }
  }

  async function confirmDelete(invitation) {
    setIsDeleting(true);
    try {
      await deleteInvitation(invitation.id, invitation.editKey);
      setInvitations((current) => current.filter((item) => item.id !== invitation.id));
      setIdToDelete('');
      setErrorMessage('');
    } catch (error) {
      setErrorMessage(error.message);
    }
    setIsDeleting(false);
  }

  // Numbers per row are loaded one by one so the table shows up first.
  async function loadRowStats(invitation) {
    try {
      const stats = await loadStats(invitation.id, invitation.editKey);
      setStatsById((current) => ({ ...current, [invitation.id]: stats }));
    } catch (error) {
      setStatsById((current) => ({ ...current, [invitation.id]: null }));
    }
  }

  return (
    <div class="list-page" data-testid="invitation-list">
      <div class="stats-head">
        <h2>{invitations ? `${invitations.length} thiệp` : 'Danh sách thiệp'}</h2>
        <div class="list-actions">
          <button type="button" class="btn small" onClick={refresh}>Làm mới</button>
          <button type="button" class="btn small solid" onClick={onCreate}>+ Thêm thiệp mới</button>
        </div>
      </div>
      {errorMessage && <p class="field-warning" role="alert">{errorMessage}</p>}
      {!errorMessage && !invitations && <p class="stats-empty">Đang tải…</p>}
      {invitations && invitations.length === 0 && <p class="stats-empty">Chưa có thiệp nào. Bấm "Thêm thiệp mới" để tạo thiệp đầu tiên.</p>}
      {invitations && invitations.length > 0 && (
        <div class="table-wrap">
          <table class="invitation-table">
            <thead>
              <tr><th>Thiệp</th><th>Ngày tổ chức</th><th>Địa điểm</th><th>Lượt mở</th><th>Trả lời</th><th>Cập nhật</th><th></th></tr>
            </thead>
            <tbody>
              {invitations.map((invitation) => {
                const stats = statsById[invitation.id];
                return (
                  <tr key={invitation.id} class="is-clickable" onClick={() => onOpen(invitation, 'edit')}>
                    <td><button type="button" class="row-title" onClick={(event) => { event.stopPropagation(); onOpen(invitation, 'edit'); }}>{buildRowTitle(invitation)}</button><small>{describeKind(invitation)}</small></td>
                    <td data-label="Ngày tổ chức">{formatDate(invitation.date)}</td>
                    <td data-label="Địa điểm">{invitation.place || '—'}</td>
                    <td data-label="Lượt mở">{stats ? stats.views : '…'}</td>
                    <td data-label="Trả lời">{stats ? `${stats.rsvpYes + stats.rsvpNo}` : '…'}</td>
                    <td data-label="Cập nhật">{formatDateTime(invitation.updatedAt)}</td>
                    <td onClick={(event) => event.stopPropagation()}>
                      {idToDelete === invitation.id ? (
                        <div class="row-actions delete-confirm" role="alert">
                          <span>Xoá thiệp này? Link sẽ không mở được nữa.</span>
                          <button type="button" class="btn small" disabled={isDeleting} onClick={() => setIdToDelete('')}>Huỷ</button>
                          <button type="button" class="btn small danger" disabled={isDeleting} onClick={() => confirmDelete(invitation)}>{isDeleting ? 'Đang xoá…' : 'Xoá luôn'}</button>
                        </div>
                      ) : (
                      <div class="row-actions">
                      <button type="button" class="btn small" onClick={() => onOpen(invitation, 'stats')}>Thống kê</button>
                      <a class="btn small" href={`/i/${invitation.id}`} target="_blank" rel="noopener">Mở link</a>
                      <button type="button" class="btn small danger-outline" onClick={() => setIdToDelete(invitation.id)}>Xoá</button>
                      </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <SecurityLog />
    </div>
  );
}

function buildRowTitle(invitation) {
  return invitation.title || 'Thiệp chưa đặt tên';
}

function describeKind(invitation) {
  return findTemplate(invitation.template).name;
}

function formatDate(isoDate) {
  if (!isoDate) return '—';
  const [year, month, day] = isoDate.split('-');
  return `${day}/${month}/${year}`;
}

function formatDateTime(isoDateTime) {
  if (!isoDateTime) return '—';
  const date = new Date(isoDateTime);
  return `${String(date.getDate()).padStart(2, '0')}/${String(date.getMonth() + 1).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}
