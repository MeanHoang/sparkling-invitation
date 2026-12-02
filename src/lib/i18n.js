// Every fixed text a guest sees on the invitation, in the 4 supported languages.
// What the owner types (name, place, note, title) is shown as typed and is not translated.

export const LANGUAGES = [
  { id: 'vi', name: 'Tiếng Việt', locale: 'vi-VN' },
  { id: 'en', name: 'English', locale: 'en-US' },
  { id: 'ko', name: '한국어', locale: 'ko-KR' },
  { id: 'zh', name: '中文', locale: 'zh-CN' },
];

const TEXTS = {
  vi: {
    envelopeTitle: 'Bạn có một lời mời', envelopeSub: 'Chạm để mở thiệp', openInvitation: 'Mở thiệp',
    swipeHint: 'Vuốt để xem tiếp', progressLabel: 'Các trang của thiệp', nextPage: 'Trang tiếp theo', musicOn: 'Bật nhạc', musicOff: 'Tắt nhạc',
    moments: 'Khoảnh khắc', whenTitle: 'Thời gian', whereTitle: 'Địa điểm', summaryTitle: 'Tóm tắt thiệp mời',
    openMap: 'Mở bản đồ', contact: 'Liên hệ', coverPhotoAlt: 'Ảnh bìa thiệp',
    countdownEnded: 'Sự kiện đã diễn ra',
    countdown: (d, h, m, s) => `Còn <b>${d}</b> ngày <b>${h}</b> giờ <b>${m}</b> phút <b>${s}</b> giây`,
    sample: { title: 'Tiêu đề thiệp', place: 'Tên địa điểm', address: 'Địa chỉ buổi tiệc' },
    event: { kicker: 'Trân trọng kính mời', issueLabel: 'Thiệp mời sinh nhật', ageLabel: 'TUỔI', ageLine: (age) => `Sinh nhật tuổi ${age}`, inviteLabel: 'Thân mời', inviteTo: 'Mọi người', inviteLine: 'Đến chung vui cùng nhé!' },
    rsvp: {
      title: 'Bạn có tham dự không?', namePlaceholder: 'Tên của bạn', yes: 'Tôi sẽ tham dự', no: 'Rất tiếc, không đến được',
      wishPlaceholder: 'Lời chúc gửi đến chủ tiệc (không bắt buộc)', send: 'Gửi xác nhận', sending: 'Đang gửi…', groupLabel: 'Tham dự',
      needName: 'Bạn vui lòng nhập tên.', needChoice: 'Bạn chọn tham dự hay không nhé.',
      previewNote: 'Đây là bản xem trước. Khi khách mở thiệp thật, câu trả lời sẽ gửi tới bạn.',
      thanks: (name) => `Cảm ơn ${name || 'bạn'}!`, thanksYes: 'Chủ tiệc đã nhận được xác nhận tham dự của bạn.', thanksNo: 'Chủ tiệc đã nhận được phản hồi của bạn.', edit: 'Sửa câu trả lời',
    },
  },
  en: {
    envelopeTitle: 'You have an invitation', envelopeSub: 'Tap to open', openInvitation: 'Open the invitation',
    swipeHint: 'Swipe to continue', progressLabel: 'Pages of the invitation', nextPage: 'Next page', musicOn: 'Turn music on', musicOff: 'Turn music off',
    moments: 'Moments', whenTitle: 'When', whereTitle: 'Where', summaryTitle: 'Invitation summary',
    openMap: 'Open map', contact: 'Contact', coverPhotoAlt: 'Invitation cover photo',
    countdownEnded: 'The event has taken place',
    countdown: (d, h, m, s) => `<b>${d}</b> days <b>${h}</b> hours <b>${m}</b> min <b>${s}</b> sec to go`,
    sample: { title: 'Invitation title', place: 'Venue name', address: 'Event address' },
    event: { kicker: 'You are warmly invited', issueLabel: 'Birthday Invitation', ageLabel: 'YEARS', ageLine: (age) => `Turning ${age}`, inviteLabel: 'Dear', inviteTo: 'Everyone', inviteLine: 'Come celebrate with us!' },
    rsvp: {
      title: 'Will you attend?', namePlaceholder: 'Your name', yes: 'I will attend', no: "Sorry, I can't make it",
      wishPlaceholder: 'A wish for the host (optional)', send: 'Send reply', sending: 'Sending…', groupLabel: 'Attendance',
      needName: 'Please enter your name.', needChoice: 'Please choose whether you will attend.',
      previewNote: 'This is a preview. Replies from real guests will be sent to you.',
      thanks: (name) => `Thank you${name ? `, ${name}` : ''}!`, thanksYes: 'The host has received your reply.', thanksNo: 'The host has received your response.', edit: 'Edit reply',
    },
  },
  ko: {
    envelopeTitle: '초대장이 도착했어요', envelopeSub: '눌러서 열기', openInvitation: '초대장 열기',
    swipeHint: '넘겨서 계속 보기', progressLabel: '초대장 페이지', nextPage: '다음 페이지', musicOn: '음악 켜기', musicOff: '음악 끄기',
    moments: '순간들', whenTitle: '일시', whereTitle: '장소', summaryTitle: '초대장 요약',
    openMap: '지도 열기', contact: '연락처', coverPhotoAlt: '초대장 표지 사진',
    countdownEnded: '행사가 종료되었습니다',
    countdown: (d, h, m, s) => `<b>${d}</b>일 <b>${h}</b>시간 <b>${m}</b>분 <b>${s}</b>초 남음`,
    sample: { title: '초대장 제목', place: '장소 이름', address: '행사 주소' },
    event: { kicker: '정중히 초대합니다', issueLabel: '생일 초대장', ageLabel: '살', ageLine: (age) => `${age}번째 생일`, inviteLabel: '초대합니다', inviteTo: '모두', inviteLine: '함께 즐거운 시간 보내요!' },
    rsvp: {
      title: '참석하시나요?', namePlaceholder: '이름', yes: '참석합니다', no: '아쉽지만 참석이 어렵습니다',
      wishPlaceholder: '주최자에게 전하는 한마디 (선택)', send: '답장 보내기', sending: '보내는 중…', groupLabel: '참석 여부',
      needName: '이름을 입력해 주세요.', needChoice: '참석 여부를 선택해 주세요.',
      previewNote: '미리보기입니다. 실제 손님의 답장은 주최자에게 전달됩니다.',
      thanks: (name) => `감사합니다${name ? `, ${name}님` : ''}!`, thanksYes: '주최자가 참석 답장을 받았습니다.', thanksNo: '주최자가 답장을 받았습니다.', edit: '답장 수정',
    },
  },
  zh: {
    envelopeTitle: '您收到一封邀请', envelopeSub: '点击打开', openInvitation: '打开请柬',
    swipeHint: '滑动继续', progressLabel: '请柬页面', nextPage: '下一页', musicOn: '开启音乐', musicOff: '关闭音乐',
    moments: '美好瞬间', whenTitle: '时间', whereTitle: '地点', summaryTitle: '请柬摘要',
    openMap: '打开地图', contact: '联系方式', coverPhotoAlt: '请柬封面照片',
    countdownEnded: '活动已结束',
    countdown: (d, h, m, s) => `还有 <b>${d}</b> 天 <b>${h}</b> 小时 <b>${m}</b> 分 <b>${s}</b> 秒`,
    sample: { title: '请柬标题', place: '场地名称', address: '活动地址' },
    event: { kicker: '诚挚邀请您', issueLabel: '生日请柬', ageLabel: '岁', ageLine: (age) => `${age}岁生日`, inviteLabel: '诚邀', inviteTo: '各位亲友', inviteLine: '欢迎一起来庆祝！' },
    rsvp: {
      title: '您是否出席？', namePlaceholder: '您的姓名', yes: '我会出席', no: '很遗憾，无法出席',
      wishPlaceholder: '给主人的祝福（选填）', send: '发送回复', sending: '发送中…', groupLabel: '是否出席',
      needName: '请输入您的姓名。', needChoice: '请选择是否出席。',
      previewNote: '这是预览。真实宾客的回复会发送给主人。',
      thanks: (name) => `谢谢${name ? `，${name}` : ''}！`, thanksYes: '主人已收到您的出席回复。', thanksNo: '主人已收到您的回复。', edit: '修改回复',
    },
  },
};

export function pickLanguage(languageId) {
  return LANGUAGES.some((language) => language.id === languageId) ? languageId : 'vi';
}

export function getTexts(languageId) {
  return TEXTS[pickLanguage(languageId)];
}

function getLocale(languageId) {
  return LANGUAGES.find((language) => language.id === pickLanguage(languageId)).locale;
}

// "December · 2026" (Vietnamese keeps its own "Tháng 12 · 2026").
export function formatMonthYear(languageId, date) {
  if (pickLanguage(languageId) === 'vi') return `Tháng ${date.getMonth() + 1} · ${date.getFullYear()}`;
  return `${date.toLocaleDateString(getLocale(languageId), { month: 'long' })} · ${date.getFullYear()}`;
}

export function formatWeekday(languageId, date) {
  return date.toLocaleDateString(getLocale(languageId), { weekday: 'long' });
}

// "Chủ Nhật, 20 tháng 12, 2026" / "Sunday, December 20, 2026" / "2026년 12월 20일 일요일" / "2026年12月20日星期日".
export function formatLongDate(languageId, date) {
  if (pickLanguage(languageId) === 'vi') return `${formatWeekday('vi', date)}, ${date.getDate()} tháng ${date.getMonth() + 1}, ${date.getFullYear()}`;
  return date.toLocaleDateString(getLocale(languageId), { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
}
