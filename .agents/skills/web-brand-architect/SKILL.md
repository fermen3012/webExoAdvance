---
name: web-brand-architect
description: Commercial web design, editorial brand websites, landing pages, fluid typography, logo trust strips, Core Web Vitals (LCP), and Mobbin-Figma-Code workflow — cleanly separated from SaaS App-Shell constraints.
---

# Skill: Commercial Web Architect & Editorial Brand Design

Governs corporate websites, agency showcases, product marketing landings, and brand storytelling experiences where narrative scroll, visual identity, conversion clarity, and Core Web Vitals matter most.

## 1. Clear Boundary vs. SaaS App-Shell (`ui-design-craft`)
- Use `web-brand-architect` for **public websites, landing pages, corporate portals, and editorial showcases** (fluid vertical scroll, full-bleed sections, typographic rhythm, trust proof).
- Preserve `ui-design-craft` (`h-dvh overflow-hidden` app-shells, `Cmd+K` drawers) strictly for **authenticated SaaS workspaces, admin panels, and interactive tools**.

## 2. Editorial Art Direction & Anti-Slop Standards
- **No Generic AI Landings:** Strictly avoid repetitive 3-column pastel icon cards, purple-pink AI gradients, stock cliché copy, or overloaded hero forms.
- **Fluid Typographic Hierarchy:** Use deliberate display-to-body contrast (`clamp()` fluid scale), tight tracking on headings (`tracking-tight`), and generous vertical breathing room (minimum 35% clean negative space per viewport).
- **Focused Color Architecture:** Ground the page in intentional light/dark editorial surfaces with 1 primary brand accent and high WCAG 2.1 AA contrast (`>= 4.5:1` body, `>= 3:1` large text/UI).

## 3. Company Logo Clouds & Client Showcases
- **Curated Monochrome Trust Strips:** Display partner/client company logos in muted neutral opacity (`opacity-65 hover:opacity-100 transition-opacity duration-200`) with optical sizing compensation (coordinate with `brand-vector-craft`) so multi-company grids look cohesive and uncrowded.
- **Responsive Grids & Bento Composition:** Keep feature/case-study layouts structured on clean 12-column or asymmetrical Bento grids that collapse predictably to single-column mobile (`44x44px` minimum tap targets).

## 4. Motion Physics & Core Web Vitals (LCP)
- **GPU-Only Reveals & Hover Polish:** Animate solely `transform` and `opacity` using Emil Kowalski deceleration curves (`cubic-bezier(0.16, 1, 0.3, 1)`), respecting `@media (prefers-reduced-motion: reduce)` and `@media (hover: hover)`. Never animate layout properties (`width`, `height`, `top`, `left`) or use `transition: all`.
- **Fast Hero LCP:** Inline critical brand vectors cleanly (`< 5 KB`), preload primary hero imagery (`priority` in `next/image`), and declare explicit dimensions to guarantee near-zero Cumulative Layout Shift (`CLS = 0`).

## 5. Design Intelligence Workflow (Impeccable -> Mobbin -> Figma -> Code)
- **Impeccable Global Engine (`~/.gemini/config/skills/impeccable`):** Before building or redesigning a website or UI, invoke the global `impeccable` skill (`impeccable.cmd context`, `craft-floor.md`, and verbs like `shape`, `critique`, `audit`, `polish`, `detect`, `shot`) to prevent generic AI slop, verify contrast/hierarchy/spacing, and capture rendered browser screenshots. Preserve Exo Advance GPU-only motion (`transform`/`opacity`) and English-first i18n parity rules.
- **Emil Kowalski Motion & Polish Skills (`~/.gemini/config/plugins/emilkowalski-skills`):** Load `emil-design-eng`, `animate`, `choreograph`, `animation-performance`, `mobile-native`, `fix-layout-shift`, or `break-ui` when authoring or auditing landing animations, mobile responsiveness, and CLS/worst-case UI resilience.
- **Pattern Benchmarking (Mobbin MCP):** Inspect proven real-world landing/hero/pricing patterns (`search_sections`, `search_screens`, `redesign-screen`) when exploring layout alternatives within the client's brand tokens.
- **Design Prototyping & Handoff (Figma / Canva MCP):** Validate high-stakes hero compositions or custom vector marks in Figma before translating to Next.js + Tailwind components.
