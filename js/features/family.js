// "More from The Tract": the other free apps, for the About page and the dashboard footer.
// Fever Compass is offline and must not be linked here until the editor says testing is done.
const U = '?utm_source=med100&utm_medium=app&utm_campaign=family';
export const APPS = [
  { name: 'Najm ICUCalc', what: 'ICU and emergency calculators', url: 'https://icucalc.thetract.org/', icon: 'https://icucalc.thetract.org/icons/icon-192.png' },
  { name: 'Montage', what: 'Learn EEG, montage by montage', url: 'https://learneeg.thetract.org/', icon: 'https://learneeg.thetract.org/icon-192.png' },
  { name: 'Seizure Compass', what: 'Seizure types and localisation', url: 'https://compass.thetract.org/', icon: 'https://compass.thetract.org/icons/Icon-192.png' },
  { name: 'NeuroMaze', what: 'Neuroanatomy as a game', url: 'https://neuromaze.thetract.org/', icon: 'https://neuromaze.thetract.org/logo-192.png' },
  { name: 'THERMIND', what: 'Fever after brain injury', url: 'https://thermind.thetract.org/', icon: 'https://thermind.thetract.org/icon-192.png' },
  { name: 'The Tract', what: 'Free neurology books and notes', url: 'https://thetract.org/', icon: 'icons/tract-192.png' },
];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export function familyHtml({ title = 'More from The Tract', compact = false } = {}) {
  return `<section class="family${compact ? ' compact' : ''}" aria-label="${esc(title)}">
    <h3>${esc(title)}</h3>
    <div class="family-grid">${APPS.map((a) => `<a href="${a.url}${U}" target="_blank" rel="noopener" data-app="${esc(a.name)}">
      <img src="${a.icon}" width="48" height="48" alt="" loading="lazy" onerror="this.style.visibility='hidden'"><b>${esc(a.name)}</b>${compact ? '' : `<small>${esc(a.what)}</small>`}</a>`).join('')}</div>
    <p class="family-note">All free, no ads. Made by the same editor.</p>
  </section>`;
}
