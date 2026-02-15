# ActivitiesList Component

A pixel-perfect, collapsible activities list component based on the Figma design.

## Features

- **Collapsible/Expandable**: Click "View Activities" / "Hide Activities" to toggle
- **Smooth Animation**: Chevron rotation and list height animation
- **Two Activity Types**: Event (yellow badge) and Match (green badge)
- **Gradient Background**: Each item has a subtle gradient (FAF5FF → EFF6FF)
- **Pixel Perfect**: Matches Figma design exactly

## Usage

```tsx
import ActivitiesList from '../components/ActivitiesList';

// Define your activities data
const activities = [
  {
    id: '1',
    title: 'Networking Night',
    date: 'Mar 5',
    type: 'Event' as const,  // 'Event' or 'Match'
  },
  {
    id: '2',
    title: 'Al Ahli vs Al Wasl',
    date: 'Feb 28',
    type: 'Match' as const,
  },
];

// In your render:
<ActivitiesList 
  activities={activities}
  initiallyExpanded={true}  // optional, defaults to true
/>
```

## Props

| Prop | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| activities | Activity[] | Yes | - | Array of activity items |
| initiallyExpanded | boolean | No | true | Whether list starts expanded |

## Activity Type

```typescript
interface Activity {
  id: string;
  title: string;
  date: string;
  type: 'Event' | 'Match';
  icon?: string;  // optional: URL to custom icon
}
```

## Design Specifications (from Figma)

### Container
- Top border: 1px solid #D5DDE2
- Padding: 8px top, 12px horizontal, 12px bottom

### Toggle Button
- Text: "View Activities" / "Hide Activities"
- Font: InstrumentSans 600, 14px, #3F52FF
- Chevron icon rotates 180° on toggle

### Activity Item
- Height: 48px
- Border radius: 8px
- Border: 1px solid #D5DDE2
- Background: Linear gradient (90°, #FAF5FF → #EFF6FF)
- Margin between items: 8px

### Icon
- Size: 32×32px
- Border radius: 6px
- Event background: #FEF9C2
- Match background: #DBFDE7

### Title Text
- Font: InstrumentSans 700, 13px
- Color: #22292F

### Date Text
- Font: InstrumentSans 600, 12px
- Color: #668091

### Badge
- Border radius: 99999px (pill)
- Height: 20px
- Padding: 4px vertical, 8px horizontal
- Event: #F0B100 background
- Match: #10A949 background
- Text: White, InstrumentSans 400, 10px

## Animation Details

- Expand/collapse duration: 300ms
- Easing: ease
- Chevron rotation: 0° → 180°
- List height: Animates from 0 to content height
- Opacity: Fades in/out during transition

## Files Created

1. `src/components/ActivitiesList.tsx` - Main component
2. `src/components/ActivitiesListExample.tsx` - Example usage
3. Integrated into `src/screens/ProfileScreen.tsx` as demo

## Example Screenshot

The component appears in the Profile screen, showing a collapsible list of events and matches with the toggle button at the top.
