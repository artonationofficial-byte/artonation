# Portfolio Images Guide

This folder is where you should place all your portfolio images.

## Setup Instructions

### 1. Add Your Images
Copy your artwork images into this folder: `public/images/portfolio/`

**Recommended image names:**
- `character1.jpg`, `character2.jpg` (for Furry art)
- `anime1.jpg`, `anime2.jpg` (for Anime art)
- `animation1.jpg`, `animation2.jpg` (for Animation)
- `suit1.jpg`, `suit2.jpg` (for Fur suit)
- `comic1.jpg`, `comic2.jpg` (for Comic Art)
- `twitch-emote1.jpg`, `twitch-emote2.jpg` (for Twitch A&M)

### 2. Update portfolioData.ts
In `data/portfolioData.ts`, change the image paths like this:

**Before:**
```typescript
img: "https://picsum.photos/seed/art0/600/600"
```

**After:**
```typescript
img: "/images/portfolio/character1.jpg"
```

### 3. Image Requirements
- **Format**: JPG, PNG, WebP, or GIF
- **Minimum Size**: 600x600 pixels
- **Recommended**: Squared or portrait aspect ratio
- **File Names**: Use lowercase, hyphens only (no spaces)

### 4. Examples

**For Furry Art:**
```typescript
{
  id: 1,
  title: "My OC Commission",
  category: "Furry art",
  img: "/images/portfolio/oc-commission.jpg",
  description: "Full body character commission"
}
```

**For Animation:**
```typescript
{
  id: 3,
  title: "Walking Cycle",
  category: "Animation",
  img: "/images/portfolio/walking-cycle.gif",
  description: "Smooth animation loop"
}
```

### 5. Mix Local & Remote Images
You can use local images and URLs together:
```typescript
const portfolioItems = [
  {
    id: 1,
    img: "/images/portfolio/local-art.jpg"  // Local image
  },
  {
    id: 2,
    img: "https://example.com/art.jpg"      // Remote URL
  }
];
```

That's it! Save your changes and refresh the page to see your portfolio. 🎨
