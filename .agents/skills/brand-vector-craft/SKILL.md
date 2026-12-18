---
name: brand-vector-craft
description: Mathematical SVG vector engineering, company logo fidelity, optical multi-logo normalization, SVGO-clean code output, SVG XSS hardening, and Figma/Canva brand workflow integration.
---

# Skill: Brand Vector Craft & Company Logo Engineering

Governs precision SVG engineering, client/company logo systems, custom vector icons/illustrations, and clean handoff between design tools (Figma, Canva) and production codebases.

## 1. Mathematical SVG Craft & Clean XML Standards
- **Integer Grid & Normalized `viewBox`:** Always declare explicit integer `viewBox` coordinates (e.g., `0 0 24 24` for UI icons, `0 0 120 32` for wordmarks). Never rely on fixed pixel `width`/`height` without a valid `viewBox`.
- **Precision Bézier Paths:** Author clean `path` commands (`M`, `L`, `C`, `Q`, `A`, `Z`) rounded to at most 2 decimal places. Merge redundant transforms and eliminate editor metadata (`<metadata>`, `inkscape:*`, `sketch:*`, unused `<defs>`).
- **Theme-Adaptive Color Inheritance:** Use `currentColor` for monochrome logos/icons so surfaces adapt effortlessly across light and dark themes. Use semantic CSS custom properties or crisp gradient `<defs>` only for full-color primary brand marks.
- **No Fake Vectors:** Strictly forbid embedding base64 raster images (`<image href="data:image/png;base64,...">`) inside `.svg` files. If a client provides only a low-res PNG/JPG logo, vectorize cleanly first (e.g., via Figma/VTracer + manual path cleanup) instead of wrapping raster bytes in `.svg`.

## 2. Company Logo Fidelity & Optical Scaling
- **Zero Unauthorized Distortion:** Never invent, trace sloppily, stretch, or modify proportions of a third-party/client official logo. Preserve aspect ratio, clearspace (`padding >= 0.25x` mark height), and approved brand palette.
- **Standard Brand Deliverable Matrix:** Whenever building or organizing a company's logo system, provide:
  1. `full-color` (primary mark + wordmark)
  2. `monochrome` (`currentColor`, high contrast on light/dark backgrounds)
  3. `icon-mark` (square `1:1` isotipo for avatars, app icons, and `favicon.svg` / `apple-icon`)
  4. Typed React wrapper component (`<BrandLogo variant="full|mark|mono" className="..." />`)
- **Optical Area Compensation (Logo Clouds & Partner Strips):** A `4:1` wide wordmark and a `1:1` square emblem with the same CSS `height` look unbalanced. Scale height proportionally so perceived visual area stays equal (`height ~ baseArea / sqrt(aspectRatio)`), aligned via `flex items-center justify-center`.

## 3. Tooling Bridge: Figma & Canva Integration
- **Figma MCP (Primary Vector & Token Workspace):** When designing complex logos, brand systems, or multi-variant icon sets, build/inspect vector layers in Figma (`figma-use`, `figma-generate-design`, `figma-design-to-code`) before exporting optimized SVG/TSX into code.
- **Canva MCP (Commercial Collateral & Client Kits):** Use Canva tools (`create-design-from-brand-template`, `brand-check`, `export-design`) for client marketing decks, social assets, and brand-compliance reviews; extract finalized brand colors/typography cleanly into project tokens.

## 4. SVG Security & Accessibility Hygiene
- **Zero XSS in SVG:** Strictly forbid `<script>`, `javascript:` URIs, `<foreignObject>` untrusted HTML, or inline event handlers (`onload=`, `onerror=`, `onclick=`) in any `.svg` asset.
- **Accessible Semantics:** Interactive or meaningful logos use `role="img"` + `<title>Company Name</title>` (or `aria-label`). Decorative icons use `aria-hidden="true"`.
