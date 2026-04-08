# Design Brief — Video Vault

**Purpose & Tone:** Personal video library with premium, immersive, cinematic dark interface. Dark indigo background reduces eye strain during browsing; bright indigo accents emphasize CTAs and media presence.

**Aesthetic:** Refined dark tech. Responsive grid of video cards with smooth interactions. Play button icon reinforces media identity.

| Token               | OKLCH (Dark)          | Hex       | Usage                                       |
|---------------------|-----------------------|-----------|---------------------------------------------|
| Background          | 0.0588 0.001 264.4    | #0F0F23   | Page background, immersive                  |
| Card                | 0.109 0.003 264       | #1A1A2E   | Video card surfaces, modals                 |
| Border              | 0.18 0.003 264        | #2D2D44   | Card borders, subtle structure              |
| Primary             | 0.56 0.22 264         | #6366F1   | CTAs, buttons, play icon                    |
| Secondary           | 0.58 0.22 292         | #8B5CF6   | Hover states, purple accent                 |
| Foreground          | 0.92 0.014 264.2      | #E2E8F0   | Primary text, titles                        |
| Muted               | 0.4 0.01 264          | #64748B   | Supporting text, timestamps, captions      |
| Error               | 0.59 0.184 25.5       | #EF4444   | Destructive actions, alerts                 |
| Success             | 0.5 0.149 142         | #10B981   | Confirmations, success states               |

**Typography:**
- Display (H1): Inter 28px, weight 800, #E2E8F0
- Heading (H2): Inter 20px, weight 600, #E2E8F0
- Body: Inter 16px, weight 400, #E2E8F0
- Labels: Inter 14px, weight 500, #E2E8F0
- Caption: Inter 12px, weight 400, #64748B

**Shape & Spacing:**
- Buttons: 44px height, 8px radius, padding 12px 24px, weight 600
- Cards: 12px radius, min 300px width, padding 16px
- Modals: 16px radius, desktop 500x600px, mobile fullscreen
- Spacing scale: 8px, 16px, 24px, 32px, 40px, 48px

**Structural Zones:**
- Header: Fixed, bg-card, border-b border-border. Logo (28px bold indigo), upload button (primary)
- Content Grid: bg-background, responsive 1–3 columns, video cards with 320x180 thumbnails
- Modal/Overlay: bg-popover backdrop rgba(15,15,35,0.9), centered elevation
- Footer: Centered, 12px muted text, powered by ICP

**Component Patterns:**
- Video Card: Thumbnail (320x180 cover), title (truncate 1 line), date (caption muted), hover lift 4px
- Upload Form: Input fields (48px height), real-time validation (green/red border), disabled submit
- Skeleton Loader: bg-muted shimmer animation, 300ms page load
- Toast: Bottom-right, auto-dismiss 3–5s, colored bg (success/error), accessible announce
- Focus Ring: 2px oklch(var(--ring)), all interactive elements

**Motion & Animation:**
- Page Load: fade-in 300ms
- Modal Enter: slide-up 400ms (mobile), scale-in 400ms (desktop)
- Video Card Hover: scale(1.02) transition-smooth
- Button Active: scale(0.98) transition-smooth
- New Card: scale(0.95→1) 400ms on upload success
- Canvas-Confetti: 30 particles, colors #6366F1/#8B5CF6/#10B981, spread 45°, duration 2s

**Accessibility:**
- Keyboard: Full Tab navigation, Enter activates, ESC closes modals
- ARIA: aria-label on cards, aria-modal on modals, live regions for announcements
- Focus: 2px ring on all interactive, high contrast text (>7:1)
- Mobile: 44px min tap targets, swipe-down closes modals, fullscreen video player

**Offline & Network:**
- Connection lost: Top bar "Connection lost. Retrying..." bg-error
- Offline mode: Show cached grid + "Offline mode" banner
- Network error: Spinner + "Loading videos..." → after 3s "Failed to load. Retry?"
- Service worker: Cache-first index.html, network-first API calls, retry queue

**Differentiation:**
- Bold indigo + purple palette drives premium identity
- Dark immersive canvas shows video thumbnails as hero content
- Precise 44px button sizing + 12px card radius + 16px modal radius communicate refined craft
- Skeleton shimmer + fade-in animations telegraph loading state elegantly
