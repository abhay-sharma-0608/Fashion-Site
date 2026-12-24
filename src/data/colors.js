// Swatch colours for the colour names used in the catalogue.
const SWATCHES = {
  White: '#ffffff', Black: '#1b1b1c', Navy: '#1f2b46', Stone: '#cbc2b3', Charcoal: '#3b3d40', Sage: '#9caa90', Terracotta: '#b9603f',
  'Faded Black': '#3a3939', 'Washed Blue': '#8ba6be', 'Vintage Grey': '#9b9a97', Ivory: '#f5efe0', Burgundy: '#6b1f2e', 'Forest Green': '#2d4c3a',
  Ecru: '#e6dcc6', Slate: '#5d6873', Sand: '#d9c7a6', 'Sky Blue': '#a9cbe6', Blush: '#e8c1bb', Olive: '#6c6b3d', 'Acid Black': '#4a4a4c', 'Acid Blue': '#6f93b6',
  'Light Blue': '#b9d2e6', 'Soft Pink': '#f0cdd1', 'Pale Pink': '#f5dcde', Natural: '#e9e0cf', 'Dusty Blue': '#8298ac', 'Red Check': '#a63a35',
  'Blue Check': '#3f5f8f', 'Green Check': '#49694f', 'Grey Check': '#88888a', 'Midnight Black': '#141519', Champagne: '#ead9b8', Blue: '#3e63a0',
  Lavender: '#c5b9da', Mint: '#bfdccb', 'Light Wash': '#a9bfd3', 'Dark Wash': '#2f4059', Indigo: '#2c3a63', 'Blue Stripe': '#7f9dc4', 'Pink Stripe': '#e5aab4',
  'Green Stripe': '#8fae95', Cream: '#f3ead6', 'Cobalt Blue': '#2450a4', Rust: '#a4502b', 'Raw Indigo': '#1f2944', 'Mid Wash': '#6484a5', 'Classic Blue': '#456a98',
  'Stone Wash': '#8c9fb1', 'Jet Black': '#101011', 'Dark Navy': '#161e33', Grey: '#8f8f90', 'Dark Blue': '#24385f', Bleached: '#dbe4ec', Khaki: '#b5a27c',
  Camel: '#bd8f5c', Camo: '#6a6d4b', 'Pale Blue': '#cfdfec', 'Grey Marl': '#b0b0b0', Forest: '#2f4a39', Plum: '#5d2f4c', Beige: '#dbccb1',
  'Navy Pinstripe': '#222d49', 'Charcoal Pinstripe': '#404246',
};
export const swatch = (name) => SWATCHES[name] || '#c9c3ba';
