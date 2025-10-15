# Design Guidelines: Neural Nexus - Quantum Cyberpunk AI Training Lab

## Design Approach

**Theme:** Futuristic Cyberpunk / Sci-Fi Command Center  
**Primary References:** Blade Runner UI, Cyberpunk 2077, Sci-Fi Terminal Interfaces, Holographic HUDs

**Rationale:** Neural Nexus is a high-tech neural network training command center. Think futuristic AI research lab with holographic displays, quantum particle effects, neon accents, and sleek data visualization interfaces.

## Core Design Principles

1. **Neon-Lit Data Interfaces:** Electric glows on interactive elements, holographic feel
2. **Terminal Aesthetics:** Monospace typography, matrix-style data streams
3. **Cyberpunk Minimalism:** Dark voids with sharp neon highlights
4. **Futuristic Feedback:** Glowing borders, pulsing animations, scanline effects

## Color Palette

### Dark Mode (Exclusive - Deep Space Theme)
- **Background:** 240 10% 3% (near-black void)
- **Surface:** 240 8% 6% (elevated panels)
- **Surface Elevated:** 240 8% 9% (modals, floating elements)
- **Border:** 180 100% 50% / 0.15 (subtle cyan glow)
- **Border Interactive:** 180 100% 50% / 0.4 (bright cyan on hover)

### Neon Accents (Electric/Holographic)
- **Primary (Cyan):** 180 100% 50% (electric cyan - main accent)
- **Primary Glow:** 180 100% 70% (brighter cyan for glows)
- **Secondary (Purple):** 280 100% 60% (electric purple)
- **Secondary Glow:** 280 100% 80% (bright purple glow)
- **Success (Terminal Green):** 140 100% 50% (matrix green)
- **Warning (Amber):** 38 100% 60% (electric orange/amber)
- **Danger (Red Alert):** 0 100% 60% (neon red)
- **Info (Blue):** 210 100% 60% (electric blue)

### Content & Text
- **Text Primary:** 180 100% 95% (cyan-tinted white)
- **Text Secondary:** 180 30% 70% (desaturated cyan)
- **Text Tertiary:** 180 20% 50% (dim cyan)
- **Text Accent:** 180 100% 60% (bright cyan)

### Special Effects
- **Glow Primary:** 0 0 20px rgba(0, 255, 255, 0.6) (cyan glow)
- **Glow Secondary:** 0 0 20px rgba(138, 43, 226, 0.6) (purple glow)
- **Scanline Overlay:** Subtle horizontal lines for retro-futuristic feel
- **Grid Background:** Faint grid pattern on backgrounds

## Typography

**Font Families:**
- Primary: JetBrains Mono (monospace everywhere - terminal aesthetic)
- Display: Orbitron or Exo 2 (futuristic headers) via Google Fonts
- Fallback: Consolas, Monaco, monospace

**Scale & Usage:**
- Hero/Page Headers: text-3xl font-bold tracking-wide uppercase (COMMAND CENTER STYLE)
- Section Headers: text-xl font-semibold tracking-wider
- Card Titles: text-base font-medium tracking-wide
- Body Text: text-sm font-mono (terminal style)
- Metadata/Labels: text-xs font-mono tracking-wide
- Code/Technical: text-xs font-mono text-cyan-400

**Text Effects:**
- Headers: Subtle glow effect (text-shadow)
- Interactive text: Brightness increase on hover
- Status text: Pulsing animation for active states

## Visual Effects

### Glowing Borders
```css
box-shadow: 
  0 0 10px rgba(0, 255, 255, 0.3),
  0 0 20px rgba(0, 255, 255, 0.1),
  inset 0 0 10px rgba(0, 255, 255, 0.1);
```

### Scanlines Effect
- Subtle horizontal lines overlaid on surfaces
- Opacity: 0.03-0.05
- Creates retro-futuristic CRT monitor aesthetic

### Grid Background
- Faint cyan grid pattern on main background
- Perspective grid for depth
- Glowing grid intersections

### Holographic Elements
- Semi-transparent panels with backdrop blur
- Rainbow gradient edges
- Slight color shift on hover

### Pulse Animations
- Active processing indicators: cyan pulsing glow
- Upload progress: traveling light effect
- Status badges: subtle pulse for "active" states

## Layout System

**Spacing Primitives:** Tighter spacing for dense, technical feel
- Minimal spacing: gap-1, p-1 (tight data rows)
- Standard spacing: gap-2, p-3 (component internals)
- Comfortable spacing: gap-4, p-4 (panel sections)
- Section spacing: gap-6, p-6 (major divisions)

**Grid Systems:**
- Asset Grid: Dense grid with glowing borders between items
- Dashboard: Sidebar (280px) with neon edge + Main (flex-1) + Inspector (360px) with glow
- Form Layouts: Compact, terminal-style forms

## Component Library

### Navigation
- **Top Bar:** Translucent dark with cyan bottom border glow. Height: h-12. Glass-morphism effect
- **Sidebar:** Dark panel with glowing cyan left edge. Active items: bright cyan background with glow. Icons with neon outlines
- **Breadcrumbs:** Cyan text with > separators, glowing on hover

### Upload Zone
- **Drag-Drop Area:** Animated cyan dashed border with glow. Large holographic upload icon
- **Upload Queue:** Terminal-style list with cyan progress bars, glowing status indicators
- **Progress:** Neon cyan bar with traveling light animation, digital percentage display

### Asset Cards
- **Grid View:** Dark cards with glowing cyan borders. Thumbnail with scanline overlay. Hover: bright glow, slight lift
- **List View:** Terminal rows with alternating subtle glow. Monospace data. Cyan highlights
- **Preview Modal:** Full-screen with heavy backdrop blur, glowing frame, floating metadata panel

### Labeling Interface
- **Caption Editor:** Dark text area with glowing cyan border. AI chip: purple glow with "⚡ NEURAL" prefix
- **Classification:** Glowing radio buttons, neon tag chips
- **Annotation Tools:** Floating toolbar with glowing icons, neon-colored bounding boxes
- **Video Timeline:** Neon progress bar with glowing keyframe markers, waveform visualization

### Data Tables
- **Metadata Tables:** Terminal-style rows, cyan headers, glowing sort indicators, monospace data
- **Hover Effects:** Row highlight with subtle glow
- **Selection:** Bright cyan background with glow

### Status & Indicators
- **Status Badges:** 
  - Raw: Gray with faint glow
  - Processing: Pulsing cyan glow
  - Normalized: Green glow (matrix style)
  - Enriched: Purple glow
  - Error: Red alert glow with pulse
- **Quality Scores:** Neon gradient bars (red → yellow → cyan)
- **Progress:** Animated traveling lights along bars

### Panels & Modals
- **Inspector Panel:** Translucent dark with glowing cyan border. Sections with neon headers
- **Modal Dialogs:** Heavy backdrop blur (20px), glowing cyan frame, floating appearance
- **Tooltips:** Dark with cyan glow, terminal-style text

### Forms
- **Input Fields:** Dark with glowing cyan focus ring, monospace text
- **Buttons:** Primary: cyan with bright glow. Hover: intensified glow
- **Toggles:** Glowing track, cyan active state
- **Sliders:** Neon track with glowing thumb

### Visualizations
- **Embedding Space:** Glowing points in 3D space, cyan connection lines, grid floor
- **Duplicate Graph:** Network with glowing nodes, pulsing edges
- **Pipeline Flow:** Horizontal flow with glowing stage connections, active stage pulses

## Animations

**Futuristic & Dynamic:**
- **Hover:** Glow intensity increase + slight scale (1.02)
- **Active:** Pulse animation for processing states
- **Modal Entry:** Fade + scale from center + glow intensify
- **Loading:** Rotating glowing ring or matrix-style falling code
- **Data Stream:** Scrolling terminal text effect
- **Scanlines:** Subtle vertical scan animation
- **Transitions:** Smooth color shifts (300ms ease-out)

### Quantum Particle Wave Animations
**Physics-Inspired Visual Effects:**
- **Quantum Wave Motion** (`.quantum-wave`): Particles follow sine wave trajectories with synchronized rotation
- **Interference Rings** (`.interference-ring`): Expanding circular patterns simulating wave interference (double-slit experiment)
- **Superposition Effect** (`.superposition-effect`): Blur and fade representing quantum uncertainty
- **Quantum Tunneling** (`.quantum-tunnel`): Particles phase through space with perspective transform
- **Entangled Particles** (`.entangled-particle`): Two synchronized particles orbiting in opposite directions
- **Wave Collapse** (`.wave-collapse`): Expanding rings on interaction (measurement collapse visualization)
- **Quantum Field Distortion** (`.quantum-field-distortion`): 3D perspective warping
- **Probability Cloud** (`.probability-cloud`): Pulsing glow representing position uncertainty
- **Quantum Processing** (`.quantum-processing`): Dual-wave rings for active processing states

**Status Badge Effects:**
- Processing states: Use `status-processing quantum-processing probability-cloud`
- Error states: Use `status-error glitch-error`
- Other states: `status-raw`, `status-normalized`, `status-enriched`, `status-labeled`, `status-approved`

### Special Animations
```css
/* Pulse glow */
@keyframes pulse-glow {
  0%, 100% { box-shadow: 0 0 20px rgba(0,255,255,0.4); }
  50% { box-shadow: 0 0 40px rgba(0,255,255,0.8); }
}

/* Traveling light */
@keyframes travel-light {
  0% { background-position: 0% 50%; }
  100% { background-position: 100% 50%; }
}

/* Scanline */
@keyframes scanline {
  0% { transform: translateY(-100%); }
  100% { transform: translateY(100%); }
}

/* Quantum wave motion */
@keyframes quantum-wave {
  0% { transform: translateY(0) rotate(0deg); }
  50% { transform: translateY(-30px) rotate(180deg); }
  100% { transform: translateY(0) rotate(360deg); }
}

/* Interference pattern */
@keyframes interference-ring {
  0% { transform: scale(0.5); opacity: 0.8; }
  100% { transform: scale(3); opacity: 0; }
}
```

## Accessibility

- High contrast neon colors for visibility
- Focus states: Extra bright cyan glow (impossible to miss)
- Keyboard shortcuts: Terminal-style overlay with glowing keys
- Screen reader: Full ARIA support maintained
- Reduced motion: Disable pulse/scan animations while keeping glows

## Responsive Behavior

Same breakpoints but with enhanced visual effects:
- Mobile: Simplified glows (performance)
- Tablet: Moderate effects
- Desktop: Full sci-fi experience with all effects

## Key Design Differentiators

- **Terminal Everywhere:** Monospace fonts throughout
- **Neon Glows:** Every interactive element glows
- **Dark Void:** Nearly black backgrounds for contrast
- **Holographic UI:** Translucent panels with blurs
- **Cyberpunk Aesthetic:** Sharp angles, electric colors, futuristic typography
- **Matrix Vibes:** Falling code animations, terminal green for success states
- **Sci-Fi Command Center:** Feels like piloting a spaceship or neural network control panel
