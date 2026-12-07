// Session 02: change one value at a time, then save.
export const studioSettings = {
  housingColour: '#e5e0d4',
  accentColour: '#c78c4b',
  keyIntensity: 3.2,
  sampleMetalness: 1.0,
  sampleRoughness: 0.25,
};
export const lightPresets = {
  studio: { key: 3.2, fill: 1.1, environment: 0.8, colour: '#fff0d9', position: [5, 9, 6] },
  daylight: { key: 4.5, fill: 1.8, environment: 1.0, colour: '#f0f7ff', position: [-4, 10, 5] },
  dramatic: { key: 2.5, fill: 0.35, environment: 0.35, colour: '#ffd4a0', position: [-6, 5, 1] },
};
export const materialPresets = {
  steel: { colour: '#b8c5ce', metalness: 1, roughness: 0.25 },
  paint: { colour: '#c78c4b', metalness: 0, roughness: 0.65 },
  brass: { colour: '#d1a153', metalness: 1, roughness: 0.35 },
};
