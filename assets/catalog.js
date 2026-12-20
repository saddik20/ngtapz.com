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
    /* homepage tile photo for each option: trimmed product shots, one per pack */
    tile: function (kind, s) {
      var key = kind === 'social' ? 'social-' + s.set
        : (kind === 'stands' ? 'stand' : kind) + '-' + s.finish + '-' + s.pack;
      return P + 't/' + key + '-800.webp';
    },
    /* what each option set is called, and the Amazon link for it */
    pick: function (kind, s) {
      var A = this.AMAZON, T = this.tile(kind, s), F = { black: 'Black', white: 'White' };
      if (kind === 'google') return { asin: A.google[s.finish][s.pack], src: T, p: (s.finish === 'black' ? 'Black and gold' : 'White') + ', ' + s.pack + ' cards' };
      if (kind === 'social') return { asin: A.social[s.set], src: T, p: s.set === '6' ? '6 cards, incl. 2 Google' : '4 cards' };
      if (kind === 'menu')   return { asin: A.menu[s.finish][s.pack], src: T, p: F[s.finish] + ', ' + s.pack + (s.pack === '1' ? ' card' : ' cards') };
      return { asin: A.stands[s.finish][s.pack], src: T, p: F[s.finish] + ', ' + s.pack + (s.pack === '1' ? ' stand' : ' stands') };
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
    url: function (asin) { return asin ? 'https://www.amazon.com/dp/' + asin : this.STORE; },
    /* Amazon Attribution tags for the Buy links on the product pages, created by the team in
       Amazon Attribution (never ad tags, never made up). Key: page slug + '|buy|' or '|up|' + ASIN
       ('buy' = the page's own Buy buttons, 'up' = the "Complete your setup" cards).
       Value: only the maas token from the tag URL, for example 'maas_adg_<32 hex>_afap_abs'.
       Until a tag is added, that link stays a plain Amazon product link. */
    PAGE_TAGS: {},
    tagged: function (asin, page, slot) {
      var t = asin && page && this.PAGE_TAGS[page + '|' + slot + '|' + asin];
      if (!t || !/^maas_adg_[0-9A-F]{32}_afap_abs$/.test(t)) return this.url(asin);
      return 'https://www.amazon.com/dp/' + asin + '?maas=' + t + '&ref_=aa_maas&tag=maas';
    }
  };
})();
