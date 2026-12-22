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
    PAGE_TAGS: {
      /* main Buy buttons, confirmed by Dave in Amazon Attribution campaign 593102696236031830 on Dec 20, 2026 */
      'google-review-stands-black|buy|B0HSFWLGN3': 'maas_adg_ACCC97040A251ECCD88BC0C4AF1AA69B_afap_abs', // Black 1 stand
      'google-review-stands-black|buy|B0HSFR5ZHR': 'maas_adg_EFB8CB8D0170DDC13EC14759DBB5001E_afap_abs', // Black 3 stands
      'google-review-stands-white|buy|B0HSF6NRH2': 'maas_adg_EB37596708F3857AFE76EF0EC7C97D90_afap_abs', // White 1 stand
      'google-review-stands-white|buy|B0HSFK9ZMK': 'maas_adg_1CFCAD6C4D39E39DABB3AB7CE501D486_afap_abs', // White 3 stands
      'menu-cards-black|buy|B0HS8QJDP1': 'maas_adg_02CFAAE2866D56865F6874806808BE1A_afap_abs', // Black 1 card
      'menu-cards-black|buy|B0HS8V3KSC': 'maas_adg_68CF5B385B5F76A613F85E24E184543E_afap_abs', // Black 3 cards
      'menu-cards-white|buy|B0HS8Z92MB': 'maas_adg_C717D2CA4D8463E1B66634D35910E868_afap_abs', // White 1 card
      'menu-cards-white|buy|B0HS936TGW': 'maas_adg_5C2DFD354E2E1D3742CA4C34F16A0F54_afap_abs', // White 3 cards
      'google-review-cards-black|buy|B0HSTBN3FM': 'maas_adg_DBF34E4F5017768C28FB211CAF55E3FC_afap_abs', // Black and gold 2 cards
      'google-review-cards-white|buy|B0HSSV88GJ': 'maas_adg_5CA3D14D44C896CDDF39F1759EC49DBB_afap_abs', // White 2 cards
      'social-media-cards|buy|B0HT2QV2NT': 'maas_adg_3586CF22992984E51B9C1FC8B7DF96D1_afap_abs', // 4 cards
      'social-media-cards|buy|B0HT32VP9Q': 'maas_adg_C2FC0A27E1B82BE87769C5E6C15B3810_afap_abs' // 6 cards incl. 2 Google
    },
    /* Amazon Attribution tags by placement, from campaign "NGTAPZ | ngtapz.com Homepage + Dashboard | US"
       (576595069493311952), created Dec 22, 2026. One tag per placement; Amazon reports sales per product.
       home = home page Buy on Amazon buttons and Shop on Amazon (ad group "NGTAPZ Homepage - Product Buy buttons")
       dash = dashboard upsell buttons (ad group "NGTAPZ Dashboard - Upsell buttons") */
    PLACEMENT_TAGS: {
      home: 'maas_adg_4A0659B73D502DC00D4FF37592697071_afap_abs',
      dash: 'maas_adg_78DBC6215C1BB4BFC014230137EDB13C_afap_abs'
    },
    placed: function (asin, where) {
      var t = asin && this.PLACEMENT_TAGS[where];
      if (!t || !/^maas_adg_[0-9A-F]{32}_afap_abs$/.test(t)) return this.url(asin);
      return 'https://www.amazon.com/dp/' + asin + '?maas=' + t + '&ref_=aa_maas&tag=maas';
    },
    tagged: function (asin, page, slot) {
      var t = asin && page && this.PAGE_TAGS[page + '|' + slot + '|' + asin];
      if (!t || !/^maas_adg_[0-9A-F]{32}_afap_abs$/.test(t)) return this.url(asin);
      return 'https://www.amazon.com/dp/' + asin + '?maas=' + t + '&ref_=aa_maas&tag=maas';
    }
  };
})();
