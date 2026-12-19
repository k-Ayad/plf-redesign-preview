(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // mobile menu
  var btn = document.getElementById('menuBtn'), nav = document.getElementById('nav');
  if (btn && nav) btn.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    btn.setAttribute('aria-expanded', open);
  });

  // reveal on scroll
  var els = document.querySelectorAll('.rv');
  if (reduce || !('IntersectionObserver' in window)) {
    els.forEach(function (e) { e.classList.add('on'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('on'); io.unobserve(en.target); countUp(en.target); }
      });
    }, { threshold: 0.15 });
    els.forEach(function (e) { io.observe(e); });
  }

  // count-up for impact numbers
  function countUp(el) {
    var b = el.querySelector('[data-count]');
    if (!b || reduce) return;
    var end = +b.dataset.count, t0 = null;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / 1200, 1);
      b.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))).toLocaleString('en-US');
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  // video opens on click only
  var vid = document.getElementById('vid');
  if (vid) vid.addEventListener('click', function () {
    vid.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/oTwOz2vhC4U?autoplay=1" title="PLF clinic video" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>';
  }, { once: true });

  // donate form
  var form = document.getElementById('giveForm');
  if (!form) return;
  var q = new URLSearchParams(location.search);
  var state = { monthly: q.get('once') !== '1', cur: 'USD', amt: q.has('amt') ? +q.get('amt') : 1, method: 0, other: '' };
  var sym = { USD: '$', EUR: '€', CAD: 'C$', GHS: 'GH₵' };
  var base = { USD: [25, 50, 100, 500], EUR: [25, 50, 100, 500], CAD: [35, 70, 140, 700], GHS: [250, 500, 1000, 5000] };
  var impacts = ['[medicine for N pupils]', '[meals for a class]', '[one ICT course]', '[part of a convoy]'];

  function $(s) { return form.querySelector(s); }
  function render() {
    form.querySelectorAll('[data-freq]').forEach(function (b) { b.setAttribute('aria-pressed', (b.dataset.freq === 'm') === state.monthly); });
    form.querySelectorAll('[data-cur]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.cur === state.cur); });
    form.querySelectorAll('[data-amt]').forEach(function (b, i) {
      b.setAttribute('aria-pressed', !state.other && i === state.amt);
      b.querySelector('.v').textContent = sym[state.cur] + base[state.cur][i].toLocaleString('en-US') + (state.monthly && i < 3 ? '/mo' : '');
      b.querySelector('.s').textContent = impacts[i];
    });
    form.querySelectorAll('[data-method]').forEach(function (b, i) { b.setAttribute('aria-pressed', i === state.method); });
    $('#other').placeholder = sym[state.cur] + ' any amount';
    var val = state.other ? sym[state.cur] + state.other : sym[state.cur] + base[state.cur][state.amt].toLocaleString('en-US');
    var per = state.monthly ? ' / month' : '';
    $('#summary').textContent = 'You are giving ' + val + per + (state.monthly ? ' — enough to plan a whole year of clinic medicine.' : ' — thank you for standing with rural Ghana.');
    $('#go').textContent = 'Donate ' + val + per;
    $('#bank').classList.toggle('show', state.method === 3);
  }
  form.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.freq) state.monthly = b.dataset.freq === 'm';
    else if (b.dataset.cur) state.cur = b.dataset.cur;
    else if (b.hasAttribute('data-amt')) { state.amt = +b.dataset.amt; state.other = ''; $('#other').value = ''; }
    else if (b.hasAttribute('data-method')) state.method = +b.dataset.method;
    else if (b.id === 'go') { e.preventDefault(); $('#demo').classList.add('show'); return; }
    render();
  });
  $('#other').addEventListener('input', function (e) { state.other = e.target.value.replace(/[^0-9.]/g, ''); render(); });
  render();
})();
