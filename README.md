# NOVA SIGNAL — Cinematic Scroll Website

A contest-ready static one-page demo built around six local cinematic MP4 loops and six matching poster images.

## Open in Sublime Text

1. Extract the ZIP.
2. Open the folder in Sublime Text.
3. Open `index.html` in your browser.

The local `file://` preview uses a native scroll-animation fallback so it works without a server. Videos are local MP4 files and should play directly. Open `VIDEO-CHECK.html` to test all six videos with controls.

When the site is hosted over HTTP/HTTPS, `script.js` loads the required production stack:

- Vanilla JavaScript
- GSAP
- ScrollTrigger
- Lenis

If the CDN is unavailable, the native fallback keeps the page usable.

## Requirements implemented

- Hero video/image background
- Interactive mouse/touch particle canvas
- Headline, supporting copy and two CTAs
- Five full-screen cinematic video sections
- Muted, looping, plays-inline video playback
- Lazy loading for all non-hero videos
- Line-by-line staggered reveals
- Desktop section pinning with ScrollTrigger
- Scroll-responsive media scaling
- Four animated counters
- Fixed glass-blur navigation and telephone CTA
- Final CTA and footer
- Mobile responsive layout with center-cropped videos
- Touch-compatible interactions
- `prefers-reduced-motion` image fallback
- Semantic HTML, title, description, Open Graph and Twitter metadata
- Hero poster preloading and lightweight initial payload

## Replace client assets

Keep the filenames below, or update the paths in `index.html`.

### Videos

- `assets/videos/hero.mp4`
- `assets/videos/platform.mp4`
- `assets/videos/intelligence.mp4`
- `assets/videos/creative.mp4`
- `assets/videos/results.mp4`
- `assets/videos/integration.mp4`

### Poster/master images

- `assets/posters/hero.jpg`
- `assets/posters/platform.jpg`
- `assets/posters/intelligence.jpg`
- `assets/posters/creative.jpg`
- `assets/posters/results.jpg`
- `assets/posters/integration.jpg`

For separate mobile videos, add the files and change each `data-mobile-src` value in `index.html`. Otherwise, the current CSS center-crops the 16:9 desktop videos on mobile.

## Replace copy and brand details

Edit text directly in `index.html`. Change the main color palette in the `:root` block at the top of `styles.css`.

Replace these demo details before client delivery:

- NOVA SIGNAL name and logo
- Phone number and email
- Section copy
- Four illustrative statistics
- Open Graph image

## Performance notes

The demo hero MP4 is under 1 MB. Remaining videos load only shortly before their sections approach the viewport. Final client videos should be exported as H.264 MP4, `yuv420p`, without audio, with a web-optimized bitrate and matching poster JPGs. Actual 4G performance must be re-tested after the client supplies the final assets.

## Deployment

Upload the extracted folder to any static host, including Netlify, Cloudflare Pages, GitHub Pages or ordinary cPanel hosting. No build command is required.
