/* "Send a wave" ripple: purely decorative, respects reduced motion. */
(function () {
  var btns = document.querySelectorAll('[data-wave]');
  Array.prototype.forEach.call(btns, function (b) {
    b.addEventListener('click', function () {
      var target = document.querySelector(b.getAttribute('data-wave'));
      if (target) { target.classList.remove('waving'); void target.offsetWidth; target.classList.add('waving'); }
    });
  });
})();
