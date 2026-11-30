// The slides of an invitation. Each root has data-slide-id; children marked data-in animate in when the slide appears.
import { useEffect, useRef } from 'preact/hooks';
import { gsap } from 'gsap';
import { EVENT_TYPES, parseEventDate } from '../lib/templates.js';
import { downloadCalendarFile } from '../lib/calendar.js';
import { Backdrop } from './Backdrop.jsx';
import { Icon } from './Icon.jsx';
import { renderCover } from './Covers.jsx';

export function CoverSlide({ config }) {
  return (
    <SlideShell id="cover" config={config}>
      {renderCover(config)}
    </SlideShell>
  );
}

export function GallerySlide({ config }) {
  return (
    <SlideShell id="gallery" config={config}>
      <div class="slide-inner">
        <p class="kicker" data-in>Khoảnh khắc</p>
        <div class="gallery-grid" data-count={config.photos.gallery.length}>
          {config.photos.gallery.map((photoUrl, index) => (
            <figure class="gallery-photo" data-in style={{ '--tilt': `${[-2.5, 2, -1.5, 2.5][index % 4]}deg` }} key={photoUrl}>
              <img src={photoUrl} alt={`Ảnh ${index + 1}`} loading="lazy" decoding="async" />
              <figcaption>{String(index + 1).padStart(2, '0')}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </SlideShell>
  );
}

export function WhenSlide({ config, active }) {
  const eventDate = parseEventDate(config.date, config.time);
  const dayNumberRef = useRef(null);
  const countdownRef = useRef(null);

  // Count the day number up from 0 each time this slide appears.
  useEffect(() => {
    if (!active || !eventDate || !dayNumberRef.current) return undefined;
    const counter = { value: 0 };
    const tween = gsap.to(counter, {
      value: eventDate.getDate(), duration: 1.3, delay: 0.5, ease: 'power2.out',
      onUpdate: () => { dayNumberRef.current.textContent = String(Math.round(counter.value)).padStart(2, '0'); },
    });
    return () => tween.kill();
  }, [active, config.date]);

  useEffect(() => {
    if (!eventDate || !countdownRef.current) return undefined;
    const render = () => { countdownRef.current.innerHTML = buildCountdownHtml(eventDate); };
    render();
    const timer = setInterval(render, 30000);
    return () => clearInterval(timer);
  }, [config.date, config.time]);

  return (
    <SlideShell id="when" config={config}>
      <div class="slide-inner when-inner">
        <p class="kicker" data-in>Thời gian</p>
        <div class="when-card" data-in>
          <div class="day-number" ref={dayNumberRef}>{eventDate ? String(eventDate.getDate()).padStart(2, '0') : '--'}</div>
          <div class="when-meta">
            <p class="month-year">{eventDate ? `Tháng ${eventDate.getMonth() + 1} · ${eventDate.getFullYear()}` : ''}</p>
            <p class="weekday">{eventDate ? eventDate.toLocaleDateString('vi-VN', { weekday: 'long' }) : ''}</p>
          </div>
        </div>
        <div class="time-chip" data-in><Icon name="clock" size={20} />{config.time || '--:--'}</div>
        <p class="countdown" data-in ref={countdownRef} />
      </div>
    </SlideShell>
  );
}

export function WhereSlide({ config, active }) {
  const routeRef = useRef(null);
  const pinRef = useRef(null);
  const mapsUrl = config.address ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(config.address) : '';

  // Draw the route line and drop the pin each time this slide appears.
  useEffect(() => {
    if (!active || !routeRef.current) return undefined;
    const timeline = gsap.timeline({ delay: 0.6 });
    timeline.fromTo(routeRef.current, { strokeDashoffset: 100 }, { strokeDashoffset: 0, duration: 1.2, ease: 'power2.inOut' });
    timeline.fromTo(pinRef.current, { autoAlpha: 0, scale: 0.4 }, { autoAlpha: 1, scale: 1, duration: 0.5, ease: 'back.out(2)' }, '-=0.2');
    return () => timeline.kill();
  }, [active]);

  return (
    <SlideShell id="where" config={config}>
      <div class="slide-inner">
        <p class="kicker" data-in>Địa điểm</p>
        <h2 class="place" data-in>{config.place}</h2>
        <p class="address" data-in>{config.address}</p>
        <svg class="route" viewBox="0 0 300 90" aria-hidden="true" data-in>
          <path ref={routeRef} class="route-line" pathLength="100" d="M8 78 C 70 78, 70 22, 140 40 S 232 80, 270 26" />
          <g class="pin-holder"><circle class="pin-dot" ref={pinRef} cx="270" cy="26" r="7" /></g>
        </svg>
        {mapsUrl && <a class="btn solid" data-in href={mapsUrl} target="_blank" rel="noopener"><Icon name="pin" size={18} />Mở bản đồ</a>}
      </div>
    </SlideShell>
  );
}

export function FinalSlide({ config, active, onShare }) {
  const eventType = EVENT_TYPES[config.type] || EVENT_TYPES.birthday;
  const noteRef = useRef(null);
  const phoneNumber = (config.contact || '').replace(/[^\d+]/g, '');
  const hasDate = Boolean(parseEventDate(config.date, config.time));

  // Light the note up word by word each time this slide appears.
  useEffect(() => {
    if (!active || !noteRef.current) return undefined;
    const words = noteRef.current.querySelectorAll('.note-word');
    const tween = gsap.fromTo(words, { opacity: 0.18 }, { opacity: 1, stagger: 0.1, duration: 0.4, delay: 0.7 });
    return () => tween.kill();
  }, [active, config.note]);

  return (
    <SlideShell id="final" config={config}>
      <div class="slide-inner">
        <p class="kicker" data-in>Lời nhắn</p>
        <p class="note" ref={noteRef} data-in>
          {(config.note || '').split(/\s+/).filter(Boolean).map((word, index) => <span class="note-word" key={index}>{word} </span>)}
        </p>
        <div class="final-mark" data-in aria-hidden="true"><span>{Array.from(config.host || 'T')[0].toUpperCase()}</span></div>
        <h2 class="closing" data-in>{eventType.closing}</h2>
        <p class="sign" data-in>{config.host}</p>
        <div class="action-row" data-in>
          {phoneNumber && <a class="btn solid" href={`tel:${phoneNumber}`}>Xác nhận tham dự<Icon name="arrow" size={18} /></a>}
          {hasDate && <button type="button" class="btn" onClick={() => downloadCalendarFile(config)}><Icon name="calendar" size={18} />Thêm vào lịch</button>}
          <button type="button" class="btn" onClick={onShare}>Chia sẻ</button>
        </div>
      </div>
    </SlideShell>
  );
}

// ---------- helpers ----------

// Every slide carries its own backdrop so transitions between slides always cover the previous one.
function SlideShell({ id, config, children }) {
  return (
    <section class="slide" data-slide-id={id}>
      <Backdrop templateId={config.template} />
      <div class="slide-content">{children}</div>
    </section>
  );
}

function buildCountdownHtml(eventDate) {
  const difference = eventDate.getTime() - Date.now();
  if (difference <= 0) return 'Sự kiện đã diễn ra';
  const days = Math.floor(difference / 86400000);
  const hours = Math.floor((difference % 86400000) / 3600000);
  const minutes = Math.floor((difference % 3600000) / 60000);
  return `Còn <b>${days}</b> ngày <b>${hours}</b> giờ <b>${minutes}</b> phút`;
}
