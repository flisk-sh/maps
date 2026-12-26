// The language pill (src/lang-picker.js): Escape and a click outside close its list. The <details> element does the rest.
// A language picked here is remembered for a year in the flisk_lang cookie (the language code, nothing else), as on flisk.si.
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
    if (a) document.cookie = 'flisk_lang=' + a.getAttribute('lang') + '; Path=/; Max-Age=31536000; SameSite=Lax' + (location.protocol === 'https:' ? '; Secure' : '');
  });
})();
