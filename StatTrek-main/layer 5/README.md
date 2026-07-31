# StatTrek | Layer 5: UI & Premium Styling Documentation

The UI Layer is the visual representation of StatTrek, housing the dark glassmorphic cards, search selectors, active forms, and the topographic design tokens.

---

## 📂 Core Files
- [App.jsx](file:///c:/Users/Moazam%20Hakeem/Downloads/trekking%20trekkkk/layer%205/App.jsx) - Main layout structure, forms, and client controllers.
- [index.css](file:///c:/Users/Moazam%20Hakeem/Downloads/trekking%20trekkkk/layer%205/index.css) - Global stylesheets and contour backgrounds.

---

## 🎨 Layout Specifications
- **Contour background**: Structured SVG paths embedded in a repeating CSS pattern.
- **Dual-Theme Support**:
  - **Dark Alpine Theme** (Default): Glassmorphic cards (`rgba(17, 24, 39, 0.7)`), backdrop filters (`blur(12px)`), and fine borders (`rgba(255, 255, 255, 0.08)`) with cyan hover glows.
  - **Sunlight High-Contrast Theme** (`.theme-sunlight`): Switchable via the sun/moon button in the top navbar. Swaps gradients and transparency for solid high-contrast light borders and readable typography, optimizing readability under direct mountain sunlight.
- **Search Grid & Filters**: Live search input with difficulty level selectors ("Easy", "Moderate", "Strenuous") and crowd density sorting ("Escape the Crowds" option).
- **Hiker Check-In Forms**: Slide-in inputs verifying party counts and weather conditions, immediately updating the logic calculations.
- **Visual Log Feeds**: Hiker reviews featuring recent conditions, custom messages, and safety hazard tags (Low, Medium, High badges).
