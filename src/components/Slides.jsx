// The slides of an invitation. Each root has data-slide-id; children marked data-in animate in when the slide appears.
import { useEffect, useRef } from 'preact/hooks';
import { gsap } from 'gsap';
import { buildInvitationTitle, parseEventDate } from '../lib/templates.js';
import { getTexts, formatMonthYear, formatWeekday, formatLongDate } from '../lib/i18n.js';
import { buildMapsLink } from '../lib/mapsLink.js';
import { RsvpForm } from './Rsvp.jsx';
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
  const texts = getTexts(config.language);
  return (
    <SlideShell id="gallery" config={config}>
      <div class="slide-inner">
        <p class="kicker" data-in>{texts.moments}</p>
        <div class="gallery-grid" data-count={config.photos.gallery.length}>
          {config.photos.gallery.map((photoUrl, index) => (
            <figure class="gallery-photo" data-in style={{ '--tilt': `${[-2.5, 2, -1.5, 2.5][index % 4]}deg` }} key={photoUrl}>
              <img src={photoUrl} alt={`${texts.moments} ${index + 1}`} loading="lazy" decoding="async" />
              <figcaption>{String(index + 1).padStart(2, '0')}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </SlideShell>
  );
}

export function WhenSlide({ config, active }) {
  const texts = getTexts(config.language);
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
    const render = () => { countdownRef.current.innerHTML = buildCountdownHtml(eventDate, texts); };
    render();
    const timer = setInterval(render, 1000);
    return () => clearInterval(timer);
  }, [config.date, config.time]);

  return (
    <SlideShell id="when" config={config}>
      <div class="slide-inner when-inner">
        <p class="kicker" data-in>{texts.whenTitle}</p>
        <div class="when-card" data-in>
          <div class="day-number" ref={dayNumberRef}>{eventDate ? String(eventDate.getDate()).padStart(2, '0') : '--'}</div>
          <div class="when-meta">
            <p class="month-year">{eventDate ? formatMonthYear(config.language, eventDate) : ''}</p>
            <p class="weekday">{eventDate ? formatWeekday(config.language, eventDate) : ''}</p>
          </div>
        </div>
        <div class="time-chip" data-in><Icon name="clock" size={20} />{config.time || '--:--'}</div>
        <p class="countdown" data-in ref={countdownRef} />
      </div>
    </SlideShell>
  );
}

export function WhereSlide({ config, active }) {
  const texts = getTexts(config.language);
  const routeRef = useRef(null);
  const pinRef = useRef(null);
  const mapsUrl = buildMapsLink(config);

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
        <p class="kicker" data-in>{texts.whereTitle}</p>
        <h2 class="place" data-in>{config.place}</h2>
        {config.address && <p class="address" data-in>{config.address}</p>}
        <svg class="route" viewBox="0 0 300 90" aria-hidden="true" data-in>
          <path ref={routeRef} class="route-line" pathLength="100" d="M8 78 C 70 78, 70 22, 140 40 S 232 80, 270 26" />
          <g class="pin-holder"><circle class="pin-dot" ref={pinRef} cx="270" cy="26" r="7" /></g>
        </svg>
        {mapsUrl && <a class="btn solid" data-in href={mapsUrl} target="_blank" rel="noopener"><Icon name="pin" size={18} />{texts.openMap}</a>}
      </div>
    </SlideShell>
  );
}

export function FinalSlide({ config, invitationId, isPreview }) {
  const texts = getTexts(config.language);
  const eventDate = parseEventDate(config.date, config.time);
  const mapsLink = buildMapsLink(config);
  const phoneNumber = (config.contact || '').replace(/[^\d+]/g, '');
  const dateText = eventDate
    ? `${formatLongDate(config.language, eventDate)}${config.time ? ` · ${config.time}` : ''}`
    : '';

  return (
    <SlideShell id="final" config={config}>
      <div class="slide-inner final-inner">
        <p class="kicker" data-in>{texts.summaryTitle}</p>
        <div class="summary" data-in>
          <h2 class="summary-title">{buildInvitationTitle(config)}</h2>
          <ul class="summary-list">
            {dateText && <li><Icon name="calendar" size={20} /><span>{dateText}</span></li>}
            <li>
              <Icon name="pin" size={20} />
              <span>
                {config.place}
                {config.address && <small>{config.address}</small>}
                {mapsLink && <a class="summary-link" href={mapsLink} target="_blank" rel="noopener">{texts.openMap}</a>}
              </span>
            </li>
            {phoneNumber && <li><Icon name="phone" size={20} /><span>{texts.contact}: <a class="summary-link" href={`tel:${phoneNumber}`}>{config.contact}</a></span></li>}
          </ul>
          {config.note && <p class="summary-note">“{config.note}”</p>}
        </div>
        <RsvpForm invitationId={invitationId} isPreview={isPreview} texts={texts.rsvp} />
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

function buildCountdownHtml(eventDate, texts) {
  const difference = eventDate.getTime() - Date.now();
  if (difference <= 0) return texts.countdownEnded;
  const days = Math.floor(difference / 86400000);
  const hours = Math.floor((difference % 86400000) / 3600000);
  const minutes = Math.floor((difference % 3600000) / 60000);
  const seconds = Math.floor((difference % 60000) / 1000);
  return texts.countdown(days, hours, minutes, seconds);
}
