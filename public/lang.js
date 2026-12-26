// The language pill (src/lang-picker.js): Escape and a click outside close its list. The <details> element does the rest.
// A language picked here is remembered for a year in the flisk_lang cookie (the language code, nothing else), one for every
// flisk.si site (flisk-sh/.github ADR 0017). The copy that older pages kept for this site alone is removed first.
(function () {
  var d = document.getElementById('lang');
  if (!d) return;
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && d.open) {
      d.open = false;
      d.querySelector('summary').focus();
    }
  });
  document.addEventListener('click', function (e) {
    if (d.open && !d.contains(e.target)) d.open = false;
    var a = e.target.closest && e.target.closest('#lang a[lang]');
    if (!a) return;
    var shared = /(^|\.)flisk\.si$/.test(location.hostname);
    if (shared) document.cookie = 'flisk_lang=; Path=/; Max-Age=0';
    document.cookie = 'flisk_lang=' + a.getAttribute('lang') + '; Path=/; Max-Age=31536000; SameSite=Lax' + (shared ? '; Domain=.flisk.si' : '') + (location.protocol === 'https:' ? '; Secure' : '');
  });
})();
