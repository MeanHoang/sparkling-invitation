// Fonts are loaded per template, so a guest only downloads the two families their invitation uses.
// Every family below was checked to include the Vietnamese subset.

const FONT_QUERIES = {
  editorial: ['Newsreader:ital,wght@0,400;0,600;1,400;1,600', 'Inter:wght@400;500;600'],
  sweet: ['Baloo+2:wght@500;700;800', 'Quicksand:wght@500;600;700', 'Dancing+Script:wght@600;700'],
  luxe: ['Cormorant:ital,wght@0,300;0,400;1,300;1,400', 'Be+Vietnam+Pro:wght@300;400;500'],
  letter: ['Cormorant+Garamond:ital,wght@0,500;0,600;1,500;1,600', 'Be+Vietnam+Pro:wght@400;500;600', 'Great+Vibes'],
  retro: ['Lora:ital,wght@0,500;0,700;1,500;1,700', 'Space+Mono:wght@400;700'],
  pop: ['Bricolage+Grotesque:wght@500;800', 'Be+Vietnam+Pro:wght@400;500;600'],
};
// Korean and Chinese letters are not in the template fonts, so these are added (the browser downloads only the pieces it needs).
const LANGUAGE_FONT_QUERIES = {
  ko: ['Noto+Serif+KR:wght@400;600', 'Noto+Sans+KR:wght@400;500;700'],
  zh: ['Noto+Serif+SC:wght@400;600', 'Noto+Sans+SC:wght@400;500;700'],
};
const EDITOR_FONT_QUERIES = ['Be+Vietnam+Pro:wght@400;500;600;700'];
const loadedQueries = new Set();

export function loadTemplateFonts(templateId) {
  (FONT_QUERIES[templateId] || []).forEach(appendFontLink);
}

export function loadLanguageFonts(languageId) {
  (LANGUAGE_FONT_QUERIES[languageId] || []).forEach(appendFontLink);
}

export function loadEditorFonts() {
  EDITOR_FONT_QUERIES.forEach(appendFontLink);
  Object.keys(FONT_QUERIES).forEach(loadTemplateFonts);
}

function appendFontLink(query) {
  if (loadedQueries.has(query)) return;
  loadedQueries.add(query);
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = `https://fonts.googleapis.com/css2?family=${query}&display=swap`;
  document.head.appendChild(link);
}
