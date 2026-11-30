// "Thống kê" tab: how many people opened the invitation, how far they got, who replied.
import { useEffect, useState } from 'preact/hooks';
import { loadStats } from '../lib/api.js';
import { RsvpList } from './RsvpList.jsx';

export function StatsPage({ invitation }) {
  const [stats, setStats] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => { if (invitation) refresh(); }, [invitation && invitation.id]);

  async function refresh() {
    try {
      setStats(await loadStats(invitation.id, invitation.editKey));
      setErrorMessage('');
    } catch (error) {
      setErrorMessage(error.message);
    }
  }

  if (!invitation) {
    return <div class="stats-page"><p class="stats-empty">Bạn cần lưu thiệp trước. Sau khi có link và gửi cho khách, số liệu sẽ hiện ở đây.</p></div>;
  }
  if (errorMessage) return <div class="stats-page"><p class="field-warning" role="alert">{errorMessage}</p></div>;
  if (!stats) return <div class="stats-page"><p class="stats-empty">Đang tải…</p></div>;

  const replies = stats.rsvpYes + stats.rsvpNo;
  const days = buildLastDays(stats.viewsByDay, 14);
  const maxViews = Math.max(1, ...days.map((day) => day.count));
  return (
    <div class="stats-page" data-testid="stats-page">
      <div class="stats-head"><h2>Thống kê thiệp</h2><button type="button" class="btn small" onClick={refresh}>Làm mới</button></div>
      <div class="stat-cards">
        <StatCard label="Lượt mở link" value={stats.views} />
        <StatCard label="Đã mở phong bì" value={stats.opens} note={percentOf(stats.opens, stats.views)} />
        <StatCard label="Xem tới trang cuối" value={stats.finishes} note={percentOf(stats.finishes, stats.views)} />
        <StatCard label="Đã trả lời" value={replies} note={`${stats.rsvpYes} tham dự · ${stats.rsvpNo} không đến`} />
      </div>
      <p class="hint">Mỗi người mở thiệp trong một lần dùng trình duyệt chỉ tính 1 lượt. Phần trăm so với số lượt mở link.</p>
      <h3>Lượt mở 14 ngày gần nhất</h3>
      <div class="day-chart" role="img" aria-label="Biểu đồ lượt mở theo ngày">
        {days.map((day) => (
          <div class="day-col" key={day.date} title={`${day.date}: ${day.count} lượt`}>
            <span class="day-count">{day.count || ''}</span>
            <i style={{ height: `${Math.max(2, (day.count / maxViews) * 100)}%` }} />
            <small>{day.date.slice(8)}</small>
          </div>
        ))}
      </div>
      <RsvpList invitation={invitation} />
    </div>
  );
}

function StatCard({ label, value, note }) {
  return <div class="stat-card"><b>{value}</b><span>{label}</span>{note && <small>{note}</small>}</div>;
}

function percentOf(part, whole) {
  return whole ? `${Math.round((part / whole) * 100)}% số lượt mở link` : '';
}

function buildLastDays(viewsByDay, count) {
  const days = [];
  for (let offset = count - 1; offset >= 0; offset -= 1) {
    const date = new Date(Date.now() - offset * 86400000).toISOString().slice(0, 10);
    days.push({ date, count: viewsByDay[date] || 0 });
  }
  return days;
}
