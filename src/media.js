// Every clip on the page. `src` empty = still to be recorded (a still stands in and the clip is marked).
// ASSET is rewritten by the Cargo build to the freight.cargo.site folder.
export let ASSET = new URL('../assets/', import.meta.url).href;
export const setAsset = (a) => { ASSET = a; };
// MAP: files the Cargo build embeds or uploads (path -> full URL); anything else loads from ASSET.
export const MAP = {};
// embedded videos (data:video/...) become blob URLs on first use, so they stream and seek like files
const BLOB = {};
function blobOf(d) {
  const i = d.indexOf(','), bin = atob(d.slice(i + 1)), u8 = new Uint8Array(bin.length);
  for (let k = 0; k < bin.length; k++) u8[k] = bin.charCodeAt(k);
  return URL.createObjectURL(new Blob([u8], { type: d.slice(5, d.indexOf(';')) }));
}
export const url = (p) => {
  const m = MAP[p]; if (!m) return ASSET + p;
  return m.startsWith('data:video/') ? (BLOB[p] || (BLOB[p] = blobOf(m))) : m;
};

// src = recorded clip (clips/*.mp4, recorded in Unity for this page); still = its poster frame
export const CLIPS = {
  cover: { label: 'Background loop', src: 'clips/cover.mp4', still: 'clips/cover.jpg' },
  trailer: { label: 'Gameplay trailer', src: 'video/trailer.mp4', still: 'video/trailer.jpg' },
  // design challenges → approach
  sol1: { label: 'Same flip, four results', src: 'clips/sol1.mp4', still: 'clips/sol1.jpg' },
  sol2: { label: 'Work zone vs. nature zone', src: 'clips/sol2.mp4', still: 'clips/sol2.jpg' },
  sol3: { label: 'Four hidden spaces', src: 'clips/sol3.mp4', still: 'clips/sol3.jpg' },
  // gravity-flip tree
  m_float: { label: 'Floats up, clears a passage', note: 'Clear the way', src: 'clips/m_float.mp4', still: 'clips/m_float.jpg' },
  m_smash: { label: 'Drops, breaks the floor', note: 'Clear the way', src: 'clips/m_smash.mp4', still: 'clips/m_smash.jpg' },
  m_pave: { label: 'Falls flat, becomes a road', note: 'Pave the way', src: 'clips/m_pave.mp4', still: 'clips/m_pave.jpg' },
  m_lift: { label: 'Rises, lifts the player', note: 'Pave the way', src: 'clips/m_lift.mp4', still: 'clips/m_lift.jpg' },
  m_self: { label: 'Falls up, the world inverts', note: 'Flip yourself', src: 'clips/m_self.mp4', still: 'clips/m_self.jpg' },

  t_push: { label: 'Push / Pull', note: 'E', src: 'clips/t_push.mp4', still: 'clips/t_push.jpg' },
  t_flip: { label: 'Gravity Flip', note: 'F', src: 'clips/t_flip.mp4', still: 'clips/t_flip.jpg' },
  t_break: { label: 'Breakable', note: 'Thin floors', src: 'clips/m_smash.mp4', still: 'clips/m_smash.jpg' },
  t_move: { label: 'Moving Terrain', note: 'Production line', src: 'clips/t_move.mp4', still: 'clips/t_move.jpg' },
  t_water: { label: 'Water Teleport', note: 'Between floors', src: 'clips/t_water.mp4', still: 'clips/t_water.jpg' },
  t_lift: { label: 'Lift', note: 'Flip the floor, ride it up', src: 'clips/m_lift.mp4', still: 'clips/m_lift.jpg' },
  t_key: { label: 'Key Item', note: 'Unlocks the next space', src: 'clips/t_key.mp4', still: 'clips/t_key.jpg' },
};

// Trailer chapters: t = start time (s); fx = side effect around the page
export const CHAPTERS = {
  total: 129.46,
  list: [
    { t: 0.0, name: 'Wake', fx: 'fog' },
    { t: 14.3, name: 'Wander', fx: 'tubes' },
    { t: 33.6, name: 'Discover', fx: 'gears' },
    { t: 52.9, name: 'Flip', fx: 'cubes' },
    { t: 66.2, name: 'Repair', fx: 'belts' },
    { t: 101.5, name: 'Collapse', fx: 'collapse' },
  ],
};

// Full playthrough. youtube = the video link (or its 11-character id); empty shows "coming soon".
// at = start of areas A–E in seconds, measured on 最终实机.mp4; change them if the uploaded video is cut differently.
export const PLAYTHROUGH = { youtube: 'xNEt17YOfWE', total: 930, at: [8, 97, 158, 213, 729] };
