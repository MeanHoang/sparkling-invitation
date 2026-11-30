// The five slides of an invitation. Each root element has data-slide-id; children marked data-in animate in when the slide appears.
import { useEffect, useRef } from 'preact/hooks';
import { gsap } from 'gsap';
import { EVENT_TYPES, buildInvitationTitle, parseEventDate, findTemplate } from '../lib/templates.js';
import { HeroArt } from './HeroArt.jsx';
import { downloadCalendarFile } from '../lib/calendar.js';

export function CoverSlide({ config, candlesBlown, onBlowCandles }) {
  const eventType = EVENT_TYPES[config.type] || EVENT_TYPES.birthday;
  const template = findTemplate(config.template);
  const titleWords = buildInvitationTitle(config).split(/\s+/).filter(Boolean);
  const isBirthday = config.type === 'birthday';
  return (
    <section class="slide slide-cover" data-slide-id="cover">
      <div class="cover-layout">
        <div class="cover-art" data-in>
          {config.photos.cover ? (
            <div class="photo-frame" data-frame={template.photoFrame}><img src={config.photos.cover} alt="Ảnh bìa thiệp" decoding="async" /></div>
          ) : (
            <button type="button" class="art-button" onClick={onBlowCandles} aria-label={isBirthday ? 'Thổi nến' : 'Hình minh hoạ'} disabled={!isBirthday}>
              <HeroArt type={config.type} candlesBlown={candlesBlown} />
            </button>
          )}
        </div>
        <div class="cover-text">
          <p class="kicker" data-in>{eventType.kicker}</p>
          <h1 class="title">
            {titleWords.map((word, index) => (
              <span class="word-clip" key={index + word}><span class="word">{word}</span> </span>
            ))}
          </h1>
          {isBirthday && (
            <button type="button" class="btn ghost" data-in onClick={onBlowCandles} disabled={candlesBlown}>
              {candlesBlown ? '🎉 Chúc mừng sinh nhật!' : '🎂 Thổi nến'}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

export function GallerySlide({ config }) {
  const template = findTemplate(config.template);
  return (
    <section class="slide slide-gallery" data-slide-id="gallery">
      <div class="slide-inner">
        <p class="kicker" data-in>Khoảnh khắc</p>
        <div class="gallery-grid" data-count={config.photos.gallery.length}>
          {config.photos.gallery.map((photoUrl, index) => (
            <div class="photo-frame" data-frame={template.photoFrame} data-in style={{ '--tilt': `${[-3, 2.5, -2, 3][index % 4]}deg` }} key={photoUrl}>
              <img src={photoUrl} alt={`Ảnh ${index + 1}`} loading="lazy" decoding="async" />
            </div>
          ))}
        </div>
      </div>
    </section>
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
      onUpdate: () => { dayNumberRef.current.textContent = Math.round(counter.value); },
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
    <section class="slide slide-when" data-slide-id="when">
      <div class="slide-inner">
        <p class="kicker" data-in>Thời gian</p>
        <div class="day-number" data-in ref={dayNumberRef}>{eventDate ? eventDate.getDate() : '--'}</div>
        <p class="month-year" data-in>{eventDate ? `Tháng ${eventDate.getMonth() + 1}, ${eventDate.getFullYear()}` : ''}</p>
        <p class="weekday" data-in>{eventDate ? eventDate.toLocaleDateString('vi-VN', { weekday: 'long' }) : ''}</p>
        <div class="time-chip" data-in>🕕 {config.time || '--:--'}</div>
        <p class="countdown" data-in ref={countdownRef} />
      </div>
    </section>
  );
}

export function WhereSlide({ config, active }) {
  const routeRef = useRef(null);
  const pinRef = useRef(null);
  const mapsUrl = config.address ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(config.address) : '';

  // Draw the dotted route and drop the pin each time this slide appears.
  useEffect(() => {
    if (!active || !routeRef.current) return undefined;
    const timeline = gsap.timeline({ delay: 0.6 });
    timeline.fromTo(routeRef.current, { strokeDashoffset: 100 }, { strokeDashoffset: 0, duration: 1.2, ease: 'power2.inOut' });
    timeline.fromTo(pinRef.current, { autoAlpha: 0, y: -24 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'bounce.out' }, '-=0.2');
    return () => timeline.kill();
  }, [active]);

  return (
    <section class="slide slide-where" data-slide-id="where">
      <div class="slide-inner">
        <p class="kicker" data-in>Địa điểm</p>
        <h2 class="place" data-in>{config.place}</h2>
        <p class="address" data-in>{config.address}</p>
        <svg class="route" viewBox="0 0 300 120" aria-hidden="true" data-in>
          <path ref={routeRef} class="route-line" pathLength="100" d="M10 104 C 70 104, 70 28, 140 50 S 235 104, 276 40" />
          <g transform="translate(276 40)"><g ref={pinRef}><text font-size="30" text-anchor="middle" y="-4">📍</text></g></g>
        </svg>
        {mapsUrl && <a class="btn solid" data-in href={mapsUrl} target="_blank" rel="noopener">Mở bản đồ</a>}
      </div>
    </section>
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
    const tween = gsap.fromTo(words, { opacity: 0.2 }, { opacity: 1, stagger: 0.12, duration: 0.4, delay: 0.7 });
    return () => tween.kill();
  }, [active, config.note]);

  return (
    <section class="slide slide-final" data-slide-id="final">
      <div class="slide-inner">
        <p class="kicker" data-in>Lời nhắn</p>
        <p class="note" ref={noteRef} data-in>
          {(config.note || '').split(/\s+/).filter(Boolean).map((word, index) => <span class="note-word" key={index}>{word} </span>)}
        </p>
        <h2 class="closing" data-in>{eventType.closing}</h2>
        <div class="action-row" data-in>
          {phoneNumber && <a class="btn solid" href={`tel:${phoneNumber}`}>Xác nhận tham dự</a>}
          {hasDate && <button type="button" class="btn" onClick={() => downloadCalendarFile(config)}>Thêm vào lịch</button>}
          <button type="button" class="btn" onClick={onShare}>Chia sẻ</button>
        </div>
      </div>
    </section>
  );
}

function buildCountdownHtml(eventDate) {
  const difference = eventDate.getTime() - Date.now();
  if (difference <= 0) return 'Sự kiện đã diễn ra 🎉';
  const days = Math.floor(difference / 86400000);
  const hours = Math.floor((difference % 86400000) / 3600000);
  const minutes = Math.floor((difference % 3600000) / 60000);
  return `Còn <b>${days}</b> ngày <b>${hours}</b> giờ <b>${minutes}</b> phút`;
}
