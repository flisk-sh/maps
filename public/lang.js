// The language pill (src/lang-picker.js): Escape and a click outside close its list. The <details> element does the rest.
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
  });
})();
