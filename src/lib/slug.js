// Turns what a person types into a safe link name: no accents, lowercase, words joined by single hyphens.
export function toSlug(text) {
  return String(text || '')
    .normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'd')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+/, '').slice(0, 40);
}

// Same rule as the server: 3 to 40 characters, no hyphen at the ends.
export function isValidSlug(slug) {
  return slug.length >= 3 && slug.length <= 40 && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug);
}
