// The title may hold line breaks: a real new line (Enter in the editor), or the marks "\n" / "/n" typed by hand. Shared by the browser and the server.

export function normalizeTitleBreaks(text) {
  return String(text || '')
    .replace(/\r\n?/g, '\n')
    .replace(/\\n/g, '\n')
    .replace(/\/n(?!\p{L})/gu, '\n'); // "/n" only when no letter follows, so a name like "Lan/nga" is left alone
}

// [['Sinh', 'nhật'], ['Phương', 'Mai']]: one array of words per line.
export function splitTitleLines(text) {
  return normalizeTitleBreaks(text)
    .split('\n')
    .map((line) => line.trim().split(/\s+/).filter(Boolean))
    .filter((words) => words.length);
}
