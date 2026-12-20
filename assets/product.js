/* NGTAPZ product pages: options, Amazon link, gallery, sticky buy bar. */
(function () {
  var CAT = window.NG_CATALOG;
  var root = document.querySelector('[data-product]');
  var kind = root.dataset.product;
  var page = (location.pathname.match(/^\/products\/([a-z0-9-]+)\/?$/) || [])[1];
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* header */
  var head = document.querySelector('.site-head');
  var setHeadH = function () { document.documentElement.style.setProperty('--head-h', head.offsetHeight + 'px'); };
  setHeadH(); addEventListener('resize', setHeadH);
  var onScroll = function () { head.classList.toggle('scrolled', scrollY > 8); };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  try { if (localStorage.getItem('nfc_token')) document.getElementById('authLink').textContent = 'Dashboard'; } catch (e) {}
  document.getElementById('yr').textContent = new Date().getFullYear();

  /* gallery */
  var slides = document.querySelector('.slides');
  var slideEls = [].slice.call(slides.children);
  var thumbs = [].slice.call(document.querySelectorAll('.thumbs button'));
  var dots = [].slice.call(document.querySelectorAll('.dots i'));
  var current = 0;
  function mark(i) {
    current = i;
    thumbs.forEach(function (t, k) { t.setAttribute('aria-current', k === i); });
    dots.forEach(function (d, k) { d.classList.toggle('on', k === i); });
  }
  function goTo(i, smooth) {
    slides.scrollTo({ left: slideEls[i].offsetLeft, behavior: smooth && !reduce ? 'smooth' : 'auto' });
    mark(i);
  }
  thumbs.forEach(function (t, i) { t.addEventListener('click', function () { goTo(i, true); }); });
  var st;
  slides.addEventListener('scroll', function () {
    clearTimeout(st);
    st = setTimeout(function () { mark(Math.round(slides.scrollLeft / slides.clientWidth)); }, 60);
  }, { passive: true });
  mark(0);

  /* options */
  var params = new URLSearchParams(location.search);
  var chosen = false; // a pack or set other than the default came in the link
  var state = {};
  if (root.dataset.finish) state.finish = root.dataset.finish;
  var segs = [].slice.call(document.querySelectorAll('.seg[data-opt]'));
  var colors = [].slice.call(document.querySelectorAll('[data-color]'));
  var ups = [].slice.call(document.querySelectorAll('[data-up]'));
  var label = document.querySelector('[data-pick]');
  var barPick = document.querySelector('[data-bar-pick]');
  var buys = [].slice.call(document.querySelectorAll('[data-buy]'));
  // picking a pack or set shows its picture
  function pickIndex() {
    var want = state.pack || state.set;
    return slideEls.findIndex(function (s) { return s.dataset.shows === want; });
  }
  function render(fromUser) {
    var r = CAT.pick(kind, state);
    buys.forEach(function (b) { b.href = CAT.tagged(r.asin, page, 'buy'); });
    if (label) label.textContent = r.p;
    if (barPick) barPick.textContent = root.dataset.name + ' · ' + (state.finish ? r.p.replace(/^[^,]+, /, '') : r.p);
    // the other color keeps the pack they picked
    colors.forEach(function (a) { a.href = a.dataset.color + (state.pack ? '?pack=' + state.pack : ''); });
    segs.forEach(function (seg) {
      var out = document.querySelector('[data-val-of="' + seg.dataset.opt + '"]');
      var on = seg.querySelector('[aria-pressed="true"]');
      if (out && on) out.textContent = on.getAttribute('title') || on.textContent;
    });
    if (fromUser) {
      var i = pickIndex();
      if (i > -1 && i !== current) goTo(i, true);
    }
  }
  segs.forEach(function (seg) {
    var want = params.get(seg.dataset.opt);
    var btns = [].slice.call(seg.querySelectorAll('button'));
    var pre = btns.find(function (b) { return b.dataset.val === want; });
    if (pre && pre.getAttribute('aria-pressed') !== 'true') chosen = true;
    if (pre) btns.forEach(function (b) { b.setAttribute('aria-pressed', b === pre); });
    state[seg.dataset.opt] = seg.querySelector('[aria-pressed="true"]').dataset.val;
    seg.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      btns.forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      state[seg.dataset.opt] = b.dataset.val;
      render(true);
    });
  });
  render(false);
  ups.forEach(function (a) {
    var d = a.dataset, s = {};
    if (d.finish) s.finish = d.finish;
    if (d.pack) s.pack = d.pack;
    if (d.set) s.set = d.set;
    a.href = CAT.tagged(CAT.pick(d.kind, s).asin, page, 'up');
  });
  // the main picture comes first, unless the link picked another pack or set
  var fi = chosen ? pickIndex() : -1;
  if (fi > 0) requestAnimationFrame(function () { goTo(fi, false); });

  /* sticky buy bar: shows once the main Buy button scrolls away */
  var bar = document.querySelector('.buybar');
  var mainBuy = document.querySelector('.buy-btn');
  if (bar && mainBuy && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      var e = es[0];
      bar.classList.toggle('show', !e.isIntersecting && e.boundingClientRect.top < 0);
    }).observe(mainBuy);
  }

  /* FAQ: one open at a time */
  var faqs = [].slice.call(document.querySelectorAll('.faq details'));
  faqs.forEach(function (d) { d.addEventListener('toggle', function () { if (d.open) faqs.forEach(function (o) { if (o !== d) o.open = false; }); }); });

  /* reveal sections as they come into view */
  var rv = [].slice.call(document.querySelectorAll('.rv'));
  if (reduce || !('IntersectionObserver' in window)) { rv.forEach(function (el) { el.classList.add('in'); }); return; }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px' });
  rv.forEach(function (el, i) { el.style.transitionDelay = (el.dataset.d || 0) + 'ms'; io.observe(el); });
})();
