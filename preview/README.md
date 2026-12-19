# NGTAPZ motion homepage

Branch-only mockup at `/preview/`. From the repository root run
`python3 -m http.server 4173` and visit http://localhost:4173/preview/.
No build, live dashboard, account, or tracking integration is required.

## Sections

1. A phone taps a tilted NFC Menu Card and opens an illustrative menu.
2. A pinned white card highlights NFC, then the QR code.
3. Three setup steps appear along a progress line.
4. The phone switches from lunch to dinner.
5. Product tiles link to Amazon and show available color photos.
6. The Example panel counts up sample taps and scans.
7. The closing Amazon button points to the menu card.

## Editing

Edit copy, product links and initial image sources in `index.html`.
The menu uses food details from `../assets/screen-menu.webp` via
`style.css`. Olive & Oak, its dishes and dashboard data are illustrative.
The color buttons in `motion.js` use `data-photo` to select matching
black and white images in `../assets/` or `../assets/t/`.

GSAP and ScrollTrigger 3.13.0 are served locally (license links in each
library header). Edit animation timings in `motion.js`, and typography,
colors, layouts and breakpoints in `style.css`. Reduced motion skips
animation and pinning and displays both menus together.

## Placeholders

Replace every occurrence of these href values in `index.html`.

- `#AMAZON_MENU_CARD` — header, hero, product tile and final button
- `#AMAZON_GOOGLE_REVIEW_CARD` — review card
- `#AMAZON_GOOGLE_REVIEW_STAND` — review stand
- `#AMAZON_SOCIAL_MEDIA_CARD` — social media card

The social tile uses the existing platform set photo. Black and white
Social Media Card photos are missing. Once available, set the initial
image to the black photo, remove the pending label, add
`data-photo="social"` and provide `social-black.webp` and
`social-white.webp` in the corresponding image path.

[Download the desktop and mobile screenshots](screenshots.zip) — 18 PNGs covering all seven sections, including both input modes and both product colors.
