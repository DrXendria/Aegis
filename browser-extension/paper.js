(() => {
  const dict = globalThis.aegisLocales;
  const browserLanguage = chrome.i18n.getUILanguage().toLowerCase().split(/[-_]/)[0];
  const fallback = ({ nb: 'no', nn: 'no', tl: 'fil', iw: 'he', in: 'id' })[browserLanguage] || browserLanguage;
  const prefs = { appearance: 'system', language: 'system' };
  function apply() {
    const requested = prefs.language === 'system' ? fallback : prefs.language;
    const lang = Object.hasOwn(dict, requested) ? requested : 'en';
    const dark = prefs.appearance === 'dark' || (prefs.appearance === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
    Object.assign(globalThis.aegisPaper, {lang, dir: ['ar','he','fa'].includes(lang) ? 'rtl' : 'ltr', theme: dark ? 'dark' : 'light'});
  }
  globalThis.aegisPaper = {
    prefs,
    t: key => dict[globalThis.aegisPaper.lang][key],
    ready: chrome.storage.local.get(['appearance','language']).then(values => {
      Object.assign(prefs, values);
      apply();
    })
  };
  apply();
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local') return;
    for (const key of ['appearance','language']) if (changes[key]) prefs[key] = changes[key].newValue || 'system';
    apply();
  });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', apply);
})();
