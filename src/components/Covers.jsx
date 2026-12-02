// Six cover layouts, one per template. They share facts (title, date, photo) but are composed completely differently.
import { buildCoverFacts } from '../lib/templates.js';
import { getTexts } from '../lib/i18n.js';
import { BadgeIcon } from './BadgeIcon.jsx';

export function renderCover(config) {
  const facts = { ...buildCoverFacts(config), coverPhotoAlt: getTexts(config.language).coverPhotoAlt };
  if (config.template === 'sweet') return <SweetCover facts={facts} />;
  if (config.template === 'luxe') return <LuxeCover facts={facts} />;
  if (config.template === 'letter') return <LetterCover facts={facts} />;
  if (config.template === 'retro') return <RetroCover facts={facts} config={config} />;
  if (config.template === 'pop') return <PopCover facts={facts} />;
  return <EditorialCover facts={facts} />;
}

// ---------- shared pieces ----------

// The title, one clipped word at a time for the entrance animation; a <br> starts each new line the owner asked for.
function TitleWords({ lines }) {
  const wordCount = lines.reduce((total, words) => total + words.length, 0);
  return (
    <h1 class="title" style={{ '--words': Math.min(Math.max(wordCount, 1), 6), '--title-vw': wordCount <= 2 ? 13.5 : wordCount === 3 ? 11 : 9.4 }}>
      {lines.map((words, lineIndex) => (
        <span class="title-line" key={lineIndex}>
          {lineIndex > 0 && <br />}
          {words.map((word, index) => (
            <span class="word-clip" key={index + word}><span class="word">{word}</span> </span>
          ))}
        </span>
      ))}
    </h1>
  );
}

function PhotoOrMonogram({ facts, className }) {
  return facts.photo
    ? <img class={className} src={facts.photo} alt={facts.coverPhotoAlt} decoding="async" />
    : <span class={`${className} monogram`}>{facts.monogram}</span>;
}

// ---------- covers ----------

// Magazine cover: masthead, huge title, one photo, a ticker line along the bottom.
function EditorialCover({ facts }) {
  const tickerText = [facts.titleWords.join(' '), facts.dateShort, facts.place].filter(Boolean).join('   ✦   ');
  return (
    <div class="cover cover-editorial">
      <header class="masthead" data-in>
        <span>{facts.issueLabel}</span>
        <span class="issue">N° {facts.highlight || '01'}</span>
        <span>{facts.dateShort}</span>
      </header>
      <div class="cover-main">
        <TitleWords lines={facts.titleLines} />
        <figure class="cover-figure" data-in>
          <PhotoOrMonogram facts={facts} className="figure-media" />
          <span class="cover-sticker" aria-hidden="true">{facts.sealMark}</span>
          <figcaption>{facts.kicker}</figcaption>
        </figure>
      </div>
      <div class="ticker" aria-hidden="true"><div class="ticker-track">{[0, 1, 2, 3].map((copy) => <span key={copy}>{tickerText}   ✦   </span>)}</div></div>
    </div>
  );
}

// Sweet birthday card: kicker, big rounded name, framed photo with a golden age badge, the age line and the date.
function SweetCover({ facts }) {
  return (
    <div class="cover cover-sweet">
      <p class="kicker" data-in>{facts.issueLabel}</p>
      <TitleWords lines={facts.titleLines} />
      <div class="sweet-photo-wrap" data-in>
        {facts.photo && <figure class="sweet-photo"><img src={facts.photo} alt={facts.coverPhotoAlt} decoding="async" /></figure>}
        <AgeBadge facts={facts} />
      </div>
      {facts.ageLine && <p class="age-line" data-in>{facts.ageLine}</p>}
      <p class="date-line" data-in>{facts.dateSpaced}</p>
    </div>
  );
}

// Sticker on the photo: the chosen drawn icon (a cake by default) or the age number with its small label, in the badge colour.
export function AgeBadge({ facts }) {
  return (
    <span class="age-badge" aria-hidden="true" style={facts.badgeColor ? { '--badge': facts.badgeColor } : undefined}>
      {facts.badgeKind === 'age' ? <><b>{facts.age}</b><small>{facts.ageLabel}</small></> : <BadgeIcon kind={facts.badgeKind} />}
    </span>
  );
}

// Handwritten letter: dark heart stamp, script greeting, taped snapshot, serif title, copper divider.
function LetterCover({ facts }) {
  return (
    <div class="cover cover-letter">
      <div class="crest" data-in><span>{facts.sealMark}</span></div>
      <p class="kicker" data-in>{facts.kicker}</p>
      {facts.photo && <figure class="snapshot" data-in><i class="tape" /><img src={facts.photo} alt={facts.coverPhotoAlt} decoding="async" /></figure>}
      <TitleWords lines={facts.titleLines} />
      <svg class="divider" viewBox="0 0 240 12" fill="none" stroke="currentColor" stroke-width="1" data-in aria-hidden="true">
        <path d="M0 6h104M136 6h104" opacity=".55" /><path d="M120 1l5 5-5 5-5-5z" fill="currentColor" />
      </svg>
      <p class="date-line" data-in>{facts.dateSpaced}</p>
    </div>
  );
}

// Printed photo on a desk: polaroid stack with tape, typewriter caption, date stamp.
function RetroCover({ facts, config }) {
  const backPhotos = config.photos.gallery.slice(0, 2);
  return (
    <div class="cover cover-retro">
      <div class="polaroid-stack" data-in>
        {[0, 1].map((index) => (
          <figure class={`polaroid back back-${index}`} key={index}>
            <div class="polaroid-photo">{backPhotos[index] ? <img src={backPhotos[index]} alt="" loading="lazy" /> : null}</div>
          </figure>
        ))}
        <figure class="polaroid front">
          <i class="tape" />
          <div class="polaroid-photo"><PhotoOrMonogram facts={facts} className="polaroid-media" /></div>
          <figcaption>{facts.place || facts.dateShort}</figcaption>
        </figure>
      </div>
      <div class="retro-text">
        <p class="kicker" data-in>{facts.kicker}</p>
        <TitleWords lines={facts.titleLines} />
        <div class="stamp" data-in><span>{facts.dateShort}</span></div>
      </div>
    </div>
  );
}

// Flat graphic poster: chunky outlined title, sticker badge with the number, bold photo shape.
function PopCover({ facts }) {
  return (
    <div class="cover cover-pop">
      <div class="sticker" data-in><b>{facts.highlight || '★'}</b></div>
      <p class="kicker" data-in>{facts.kicker}</p>
      <TitleWords lines={facts.titleLines} />
      <figure class="pop-photo" data-in><PhotoOrMonogram facts={facts} className="pop-media" /></figure>
    </div>
  );
}

// Boutique / cosmetics look: a quiet portrait photo with a thin offset frame, a round lettered seal, light serif type, lots of air.
function LuxeCover({ facts }) {
  const sealText = `${facts.dateShort} · ${facts.highlight || facts.issueLabel} · `;
  return (
    <div class="cover cover-luxe">
      <p class="luxe-brand" data-in>{facts.issueLabel}</p>
      <div class="luxe-main">
        <figure class="luxe-photo" data-in>
          <PhotoOrMonogram facts={facts} className="luxe-media" />
          <svg class="luxe-seal" viewBox="0 0 120 120" aria-hidden="true">
            <defs><path id="luxe-seal-path" d="M60 60 m-44 0 a44 44 0 1 1 88 0 a44 44 0 1 1 -88 0" /></defs>
            <text><textPath href="#luxe-seal-path" textLength="270" lengthAdjust="spacing">{sealText.toUpperCase()}</textPath></text>
            <text class="seal-mark" x="60" y="69" text-anchor="middle">{facts.sealMark}</text>
          </svg>
        </figure>
        <div class="luxe-text">
          <p class="kicker" data-in>{facts.kicker}</p>
          <TitleWords lines={facts.titleLines} />
          <i class="luxe-rule" data-in />
          <p class="luxe-date" data-in>{facts.dateSpaced}</p>
        </div>
      </div>
    </div>
  );
}
