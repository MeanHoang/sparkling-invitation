// Card themes, event types and default values. Plain script (no modules) so index.html works from file://.

const THEMES = {
  confetti: { name: 'Confetti', balloons: ['#ffd43b', '#ffffff', '#ff4d6d', '#74c0fc', '#b197fc'] },
  pastel: { name: 'Pastel', balloons: ['#ffc9de', '#c5f6fa', '#e5dbff', '#fff3bf'] },
  neon: { name: 'Neon Party', balloons: ['#5ef2ff', '#ff4dd2', '#b26bff', '#ffe066'] },
  gold: { name: 'Sang trọng', balloons: ['#d9b45a', '#f3e7c4', '#a8832c'] },
  kids: { name: 'Bé vui', balloons: ['#ff6b6b', '#ffd43b', '#51cf66', '#339af0', '#f783ac'] },
  minimal: { name: 'Tối giản', balloons: [] },
};

const TYPES = {
  birthday: { name: 'Sinh nhật', emoji: '🎂', kicker: 'Bạn được mời dự sinh nhật', titleTemplate: 'Sinh nhật {host}', closing: 'Hẹn gặp bạn nhé!' },
  party: { name: 'Tiệc / Gặp mặt', emoji: '🥂', kicker: 'Bạn được mời dự tiệc', titleTemplate: 'Tiệc của {host}', closing: 'Rất mong gặp bạn!' },
  announcement: { name: 'Thông báo', emoji: '📣', kicker: 'Thông báo', titleTemplate: 'Thông báo từ {host}', closing: 'Hẹn gặp bạn!' },
  wedding: { name: 'Đám cưới', emoji: '💍', kicker: 'Trân trọng kính mời', titleTemplate: 'Lễ cưới {host}', closing: 'Sự hiện diện của bạn là niềm vui của chúng tôi' },
};

const DEFAULTS = {
  type: 'birthday',
  theme: 'confetti',
  host: 'Minh',
  title: '',
  date: '',
  time: '18:00',
  place: 'Nhà hàng ABC',
  address: '123 Nguyễn Huệ, Quận 1, TP.HCM',
  note: 'Mang theo nụ cười nhé! Không cần quà, chỉ cần có mặt.',
  contact: '',
};
