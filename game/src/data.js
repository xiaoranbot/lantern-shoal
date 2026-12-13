// Lantern Shoal data: species, fishing spots, shop gear and day goals.
// Every name, colour and price here is original to this game.

export const SPECIES = [
{ id: 'minnow', name: 'Ember Minnow', body: '#f2a65a', belly: '#ffe3b3', fin: '#c96f2e', pattern: 'stripe', size: 0.55, kg: [0.1, 0.4], value: 6, rarity: 0, spots: [0, 1], depth: 0.25, fight: 0.25, blurb: 'A thumb of sunset that darts at crumbs.' },
{ id: 'perch', name: 'Reed Perch', body: '#7fb069', belly: '#e9f5c9', fin: '#4c7a45', pattern: 'bars', size: 0.8, kg: [0.4, 1.2], value: 14, rarity: 0, spots: [0], depth: 0.4, fight: 0.4, blurb: 'Striped like the reeds it hides in.' },
{ id: 'dace', name: 'Silver Dace', body: '#b8c9d9', belly: '#f4f9ff', fin: '#7d97ad', pattern: 'plain', size: 0.7, kg: [0.3, 0.9], value: 12, rarity: 0, spots: [0, 1, 2], depth: 0.35, fight: 0.35, blurb: 'Quick, bright, gone if you blink.' },
{ id: 'carp', name: 'Honey Carp', body: '#d9a441', belly: '#ffe9b8', fin: '#a8742a', pattern: 'scales', size: 1.15, kg: [1.2, 3.4], value: 30, rarity: 1, spots: [0, 1], depth: 0.65, fight: 0.6, blurb: 'Slow gold with whiskers and opinions.' },
{ id: 'trout', name: 'Lantern Trout', body: '#e07a5f', belly: '#ffd9c0', fin: '#9c4a2f', pattern: 'spots', size: 1.0, kg: [0.8, 2.2], value: 38, rarity: 1, spots: [1], depth: 0.5, fight: 0.7, blurb: 'It rises to lamplight as if to a stage.' },
{ id: 'catfish', name: 'Mudwhisker', body: '#6d6875', belly: '#b8b2c4', fin: '#4a4554', pattern: 'plain', size: 1.35, kg: [2.0, 5.5], value: 46, rarity: 1, spots: [0, 2], depth: 0.85, fight: 0.75, blurb: 'A patient shadow with a long memory.' },
{ id: 'koi', name: 'Paper Koi', body: '#f4f1de', belly: '#ffffff', fin: '#e07a5f', pattern: 'patch', size: 1.1, kg: [1.0, 2.8], value: 72, rarity: 2, spots: [1], depth: 0.45, fight: 0.65, blurb: 'White as a letter, patched with vermilion.' },
{ id: 'eel', name: 'Glass Eel', body: '#81b29a', belly: '#dff3e4', fin: '#4f7a63', pattern: 'ribbon', size: 1.25, kg: [0.6, 1.8], value: 66, rarity: 2, spots: [2], depth: 0.7, fight: 0.8, blurb: 'You see the water bend before you see it.' },
{ id: 'bass', name: 'Dusk Bass', body: '#3d405b', belly: '#a8b8d8', fin: '#23263d', pattern: 'bars', size: 1.2, kg: [1.5, 4.2], value: 84, rarity: 2, spots: [1, 2], depth: 0.6, fight: 0.9, blurb: 'Hits like a dropped anchor, then runs.' },
{ id: 'sturgeon', name: 'Old Shoal Sturgeon', body: '#8d99ae', belly: '#edf2f4', fin: '#5c677d', pattern: 'scales', size: 1.7, kg: [5.0, 11.0], value: 150, rarity: 3, spots: [2], depth: 0.9, fight: 1.15, blurb: 'Older than the pier. It knows your name.' },
{ id: 'moonfish', name: 'Moonmoth Fish', body: '#cdb4db', belly: '#ffc8dd', fin: '#8e6bb5', pattern: 'spots', size: 0.95, kg: [0.7, 1.9], value: 190, rarity: 3, spots: [2], depth: 0.3, fight: 0.85, blurb: 'Only surfaces when the moon does.' },
{ id: 'whale', name: 'Lantern Whale, Small', body: '#457b9d', belly: '#f1faee', fin: '#1d3557', pattern: 'patch', size: 2.1, kg: [9.0, 18.0], value: 320, rarity: 4, spots: [1, 2], depth: 0.55, fight: 1.35, blurb: 'It carries its own light. Release is polite.' },
];

export const RARITY = [
{ label: 'Common', color: '#b8c9d9' },
{ label: 'Fine', color: '#7fb069' },
{ label: 'Rare', color: '#5aa9e6' },
{ label: 'Epic', color: '#c77dff' },
{ label: 'Legendary', color: '#ffb703' },
];

export const SPOTS = [
{
name: 'Reed Shallows',
tag: 'warm shallows, honest perch',
sky: ['#ffe8c2', '#ffb98a', '#7fb5b5'],
hill: '#5b8e7d', hillFar: '#8fc1a9',
water: ['#57b8a2', '#1d6f77', '#0b3d4a'],
deck: '#8a5a3b', accent: '#ffb703',
},
{
name: 'Lantern Pier',
tag: 'lamplight draws the bold ones',
sky: ['#ffd6a5', '#f4845f', '#5b4b8a'],
hill: '#4a4e69', hillFar: '#7a6a9b',
water: ['#3a7ca5', '#1d4e6b', '#0a2a44'],
deck: '#6f4518', accent: '#ffcf56',
},
{
name: 'Moondeep',
tag: 'deep water, older fish',
sky: ['#2b2d5c', '#1b1f4b', '#0b1030'],
hill: '#232946', hillFar: '#3a4066',
water: ['#1d4e6b', '#123a5c', '#061a33'],
deck: '#4a3220', accent: '#cdb4db',
},
];

export const BAITS = [
{ id: 'crumb', name: 'Toast Crumbs', price: 0, rare: 0, bite: 1.0, note: 'free, cheerful, ordinary' },
{ id: 'shrimp', name: 'Pink Shrimp', price: 18, rare: 0.55, bite: 1.25, note: 'rare fish notice sooner' },
{ id: 'glow', name: 'Glow Moth', price: 45, rare: 1.15, bite: 1.1, note: 'deep and night fish rise' },
];

export const SHOP = [
{ id: 'rod', name: 'Bamboo Rod +', price: 90, max: 3, note: 'wider hook window, faster reel' },
{ id: 'line', name: 'Silk Line +', price: 70, max: 3, note: 'tension cap rises, fewer snaps' },
{ id: 'lantern', name: 'Brighter Lantern', price: 60, max: 2, note: 'rare fish drift closer' },
{ id: 'charm', name: 'Shoal Charm', price: 120, max: 2, note: 'every catch worth +25%' },
];

export const DAY_CASTS = 20;
export const DAY_GOAL_VALUE = 650;
export const CLOCK = ['06:10 dawn', '08:40 morning', '11:20 late morning', '14:05 afternoon', '16:50 golden hour', '18:35 dusk', '20:15 lantern time', '22:00 moonrise'];

export function speciesById(id) {
return SPECIES.find((s) => s.id === id) || SPECIES[0];
}
