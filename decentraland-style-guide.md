# Decentraland Create Page Background Style Guide

## Actual Asset Information

**Video File:**
- **URL:** `https://cms-videos.decentraland.org/ea2ybdmmn1kv/35QAhVRDvfhcDjRbCquYKT/459f381b4445fb5b44b140b2fc4ff80a/hero_mobile.mp4`
- **Local Path:** `/frontend/public/hero-background.mp4`
- **Size:** ~7.9MB
- **Format:** MP4
- **Attributes:** `autoplay`, `loop`, `playsinline`, `muted`

**Poster Image:**
- **URL:** `https://cms-images.decentraland.org/ea2ybdmmn1kv/1nUkaxckVENfmyQduvC9Rm/9304ddbd82bba15c44ea698be0fadfa8/hero-mobile.webp?q=80&fm=webp`
- **Local Path:** `/frontend/public/hero-background-poster.webp`
- **Format:** WebP
- **Usage:** Fallback image while video loads

## Visual Style Analysis

Based on the Decentraland create page (https://decentraland.org/create/), here are the key style characteristics:

### Background Effect
- **Type**: 3D tunnel/grid perspective effect
- **Structure**: Multiple rectangular frames arranged in a grid pattern
- **Perspective**: Creates depth illusion with frames appearing to recede into the distance
- **Border Color**: Golden-yellow (#FFD700 or similar warm gold)
- **Border Style**: Solid borders around each frame
- **Background**: Dark (black or very dark gray #000000 or #0a0a0a)

### Frame Characteristics
- **Shape**: Rectangular frames
- **Content**: Each frame contains different images/scenes (screenshots from the platform)
- **Arrangement**: Grid pattern creating a tunnel/perspective effect
- **Size Variation**: Frames appear to get smaller toward the center/vanishing point
- **Spacing**: Consistent gaps between frames

### Overlay Elements
- **Text Color**: White (#FFFFFF)
- **Text Size**: Large, bold headings
- **Accent Color**: Orange-to-red gradient for key words
- **Button Style**: Large rectangular buttons with rounded corners
- **Button Color**: Red (#FF0000 or similar)
- **Contrast**: High contrast between dark background and bright text/buttons

### Animation/Interaction
- **Movement**: Subtle parallax or perspective shift effect
- **Depth**: Creates immersive 3D feeling
- **Visual Interest**: Dynamic, engaging background that doesn't distract from content

## Implementation Notes

### CSS Approach
- Use CSS 3D transforms (`perspective`, `transform-style: preserve-3d`)
- Create grid of frames with golden borders
- Apply perspective transform to create tunnel effect
- Use product images or craft images in frames

### Color Palette
- Background: `#000000` or `#0a0a0a`
- Border: `#FFD700` (gold) or `#FFA500` (orange-gold)
- Text: `#FFFFFF`
- Accent: `#FF6B35` (orange-red gradient)

### Technical Implementation
- CSS Grid or Flexbox for frame layout
- Transform: `perspective()` and `rotateX()` for 3D effect
- Border: `2px solid #FFD700`
- Images: Product/craft images from your marketplace

## Usage for "Welcome to the Market"

Apply this style to create an immersive hero section that:
1. Showcases your products/crafts in the frame grid
2. Creates visual depth and interest
3. Maintains focus on the main CTA and messaging
4. Reflects the modern, digital marketplace aesthetic

