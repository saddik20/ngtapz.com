/* NGTAPZ product catalog: Amazon ASINs and images, shared by the home page and the product pages.
   Replace a null entry with a real ASIN to point that option at its own listing. */
(function () {
  var P = '/assets/';
  window.NG_CATALOG = {
    STORE: 'https://www.amazon.com/s?k=NGOODIEZ+NFC',
    AMAZON: {
      google: {
        black: { 2: 'B0HSTBN3FM', 3: 'B0HSSTXC36', 10: 'B0HSSKK8YY' },
        white: { 2: 'B0HSSV88GJ', 3: 'B0HSSQWL9L', 10: 'B0HST5DZHZ' }
      },
      social: { 4: 'B0HT2QV2NT', 6: 'B0HT32VP9Q' },
      menu: {
        white: { 1: 'B0HS8Z92MB', 3: 'B0HS936TGW', 10: 'B0HS8XLGDM' },
        black: { 1: 'B0HS8QJDP1', 3: 'B0HS8V3KSC', 10: 'B0HS8MBD28' }
      },
      stands: {
        white: { 1: 'B0HSF6NRH2', 3: 'B0HSFK9ZMK' },
        black: { 1: 'B0HSFWLGN3', 3: 'B0HSFR5ZHR' }
      }
    },
    IMAGES: {
      google: { black: P + 'google-black-pack.webp', white: P + 'google-white-pack.webp' },
      social: { 4: P + 'social-set.webp', 6: P + 'social-set.webp' },
      menu:   { white: P + 'menu-white.webp', black: P + 'menu-black.webp' },
      stands: { black: P + 'stand-black.webp', white: P + 'stand-white.webp' }
    },
    /* what each option set is called, and the Amazon link for it */
    pick: function (kind, s) {
      var A = this.AMAZON, I = this.IMAGES, F = { black: 'Black', white: 'White' };
      if (kind === 'google') return { asin: A.google[s.finish][s.pack], src: I.google[s.finish], p: (s.finish === 'black' ? 'Black and gold' : 'White') + ', ' + s.pack + ' cards' };
      if (kind === 'social') return { asin: A.social[s.set], src: I.social[s.set], p: s.set === '6' ? '6 cards, incl. 2 Google' : '4 cards' };
      if (kind === 'menu')   return { asin: A.menu[s.finish][s.pack], src: I.menu[s.finish], p: F[s.finish] + ', ' + s.pack + (s.pack === '1' ? ' card' : ' cards') };
      return { asin: A.stands[s.finish][s.pack], src: I.stands[s.finish], p: F[s.finish] + ', ' + s.pack + (s.pack === '1' ? ' stand' : ' stands') };
    },
    /* each color has its own product page; pack or set size rides along in the address */
    SLUGS: {
      google: { black: 'google-review-cards-black', white: 'google-review-cards-white' },
      social: 'social-media-cards',
      menu:   { white: 'menu-cards-white', black: 'menu-cards-black' },
      stands: { black: 'google-review-stands-black', white: 'google-review-stands-white' }
    },
    page: function (kind, s) {
      var slug = this.SLUGS[kind];
      if (typeof slug !== 'string') slug = slug[s.finish];
      var q = kind === 'social' ? (s.set ? '?set=' + s.set : '') : (s.pack ? '?pack=' + s.pack : '');
      return '/products/' + slug + '/' + q;
    },
    url: function (asin) { return asin ? 'https://www.amazon.com/dp/' + asin : this.STORE; }
  };
})();
