# Design Guidelines: Dataset Curation Platform

## Design Approach

**Selected Approach:** Design System + Reference-Based Hybrid

**Primary References:** Linear (clean data interfaces), Notion (flexible content management), Vercel Dashboard (modern developer tools)

**Rationale:** This is a utility-focused productivity tool for ML engineers requiring information density, efficient workflows, and data visualization. We'll prioritize clarity, speed, and precision over decorative elements.

## Core Design Principles

1. **Data-First Clarity:** Information hierarchy optimized for quick scanning and decision-making
2. **Workflow Efficiency:** Keyboard-first navigation, minimal clicks, contextual actions
3. **Trustworthy Professionalism:** Clean, modern aesthetic that inspires confidence in data integrity
4. **Adaptive Density:** Comfortable default view with options to increase information density for power users

## Color Palette

### Dark Mode (Primary)
- **Background:** 222 10% 10% (rich dark base)
- **Surface:** 222 10% 14% (cards, panels)
- **Surface Elevated:** 222 10% 18% (modals, dropdowns)
- **Border:** 222 10% 22% (subtle separation)
- **Border Interactive:** 222 10% 30% (hover states)

### Brand & Accents
- **Primary:** 217 91% 60% (vibrant blue for CTAs, active states)
- **Primary Muted:** 217 50% 35% (backgrounds, subtle highlights)
- **Success:** 142 71% 45% (approved, complete)
- **Warning:** 38 92% 50% (review needed, duplicates)
- **Danger:** 0 72% 51% (errors, unsafe content)
- **Info:** 199 89% 48% (neutral information, enrichment status)

### Content & Text
- **Text Primary:** 0 0% 95% (main content)
- **Text Secondary:** 0 0% 65% (metadata, labels)
- **Text Tertiary:** 0 0% 45% (timestamps, counts)

## Typography

**Font Families:**
- Primary: Inter (UI, data, labels) via Google Fonts
- Monospace: JetBrains Mono (file paths, hashes, technical data)

**Scale & Usage:**
- Hero/Page Headers: text-3xl font-semibold (30px)
- Section Headers: text-xl font-semibold (20px)
- Card Titles: text-base font-medium (16px)
- Body Text: text-sm (14px)
- Metadata/Labels: text-xs (12px)
- Code/Technical: text-xs font-mono

## Layout System

**Spacing Primitives:** Tailwind units of 2, 4, 6, and 8 for consistency
- Tight spacing: gap-2, p-2 (component internals)
- Standard spacing: gap-4, p-4 (card padding, section gaps)
- Comfortable spacing: gap-6, p-6 (panel sections)
- Section spacing: gap-8, p-8 (major layout divisions)

**Grid Systems:**
- Asset Grid: grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 (adaptive density)
- Dashboard Layout: Sidebar (280px) + Main Content (flex-1) + Inspector Panel (360px, collapsible)
- Form Layouts: max-w-2xl for optimal readability

## Component Library

### Navigation
- **Top Bar:** Fixed header with logo, global search, workspace selector, user menu. Height: h-14. Dark surface with border-b
- **Sidebar:** Collapsible navigation (280px → 60px). Grouped sections: Upload, Assets, Labeling, Datasets, Exports. Icons + labels, active state with accent background
- **Breadcrumbs:** text-xs with chevrons for deep navigation paths

### Upload Zone
- **Drag-Drop Area:** Dashed border (border-dashed border-2), large centered upload icon, file type indicators
- **Upload Queue:** Compact list showing filename, size, progress bar, status icon. Success: green check, Processing: blue spinner, Error: red X
- **Chunked Upload Progress:** Thin progress bar with percentage, transfer speed indicator

### Asset Cards
- **Grid View:** Square cards with thumbnail preview, overlay metadata on hover (filename, size, format), checkbox top-left, status badge top-right
- **List View:** Compact rows with small thumbnail, metadata columns (name, type, size, status, labels, date), sortable headers
- **Preview Modal:** Full-screen overlay with large preview, metadata sidebar, labeling tools, keyboard navigation (← →)

### Labeling Interface
- **Caption Editor:** Text area with character count, AI suggestion chip ("Use AI Draft"), confidence indicator
- **Classification:** Radio buttons or tag chips, searchable dropdown for large taxonomies
- **Annotation Tools:** Canvas overlay with toolbar (bbox, polygon, point), color-coded labels, undo/redo stack
- **Video Timeline:** Scrubber with keyframe markers, shot boundaries, per-shot label panel

### Data Tables
- **Metadata Tables:** Dense rows with monospace for hashes/IDs, column resize, inline filters, bulk actions toolbar
- **Export Config:** Form with radio groups (format selection), checkboxes (options), preview panel showing sample output

### Status & Indicators
- **Status Badges:** Rounded pills with dot indicator. Colors: gray (raw), blue (processing), green (ready), yellow (review), red (error)
- **Quality Scores:** Horizontal bar charts with numeric value, color gradient from red → yellow → green
- **Duplicate Clusters:** Group cards with connecting lines, similarity percentage badge

### Panels & Modals
- **Inspector Panel:** Right sidebar with sections (Metadata, Derived Content, Labels, Safety, History). Collapsible sections with chevron icons
- **Modal Dialogs:** Centered overlay with backdrop blur, max-w-2xl, clear header/body/footer separation

### Forms
- **Input Fields:** Dark surface with lighter border, focus ring in primary color, label above with text-sm font-medium
- **File Metadata Form:** Grid layout with fields for source, license (dropdown), consent (toggle), tags (multi-select chips)
- **Split Configuration:** Radio group for strategy (hash-based, stratified), percentage sliders for train/val/test

### Visualizations
- **Embedding Space:** Scatter plot using D3.js or similar, zoomable, cluster outlines, hover tooltips
- **Duplicate Graph:** Network diagram showing connected assets, edge thickness = similarity
- **Pipeline Flow:** Horizontal node-based diagram with stage status (gray → blue → green)

## Animations

**Minimal & Purposeful:**
- Hover transitions: transition-colors duration-150
- Modal entry: opacity + slight scale (from-95 to-100)
- Loading spinners: border-t-transparent animate-spin
- Drag feedback: cursor-grabbing, opacity-50 during drag
- NO scroll animations, parallax, or decorative motion

## Images

This platform displays user-uploaded content (images, video thumbnails, document previews) rather than marketing imagery. No hero images needed.

**Asset Previews:**
- Thumbnails: Centered crop, aspect-ratio-square for grid consistency
- Full previews: Contained fit, dark background, centered
- Video: Poster frame with play overlay
- Documents: First page render at 72 DPI

## Accessibility

- ARIA labels on all interactive elements
- Keyboard shortcuts overlay (press "?")
- Focus visible with 2px primary-colored ring
- High contrast mode toggle (increases border/text contrast)
- Screen reader announcements for upload progress, enrichment status

## Responsive Behavior

- **Mobile (< 768px):** Single column, hamburger nav, full-screen preview
- **Tablet (768-1024px):** Two-column grid, collapsible sidebar, simplified inspector
- **Desktop (> 1024px):** Full three-column layout, maximum information density
- **Ultra-wide (> 1920px):** Centered max-w-screen-2xl container to prevent excessive stretching

## Key Design Differentiators

- **Monospace Typography:** Used extensively for technical data (hashes, URIs, JSON) to reinforce precision
- **Compact Density:** Information-rich without feeling cramped, using careful spacing hierarchy
- **Status-Driven Color:** Color exclusively communicates state/status, not decoration
- **Tool-Feel:** Reminiscent of professional creative software (Figma, Photoshop) with dark theme, floating panels, precise controls