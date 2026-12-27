// "New design" switch (on by default, owner's choice 27-Dec-2026). Off = the app exactly as before.
// On = the Chronicle frame, with the old pages inside a .legacy-zone box (their CSS copied into @scope there).
const KEY = 'uiDesign';
let active = false;

// the new design needs CSS @scope (Chrome 118+, Safari 17.4+, Firefox 128+); older browsers keep the old design
export const canNewDesign = () => typeof window !== 'undefined' && 'CSSScopeRule' in window;
export function wantsNewDesign() {
  try { return canNewDesign() && localStorage.getItem(KEY) !== 'old'; } catch { return false; }
}
export const isNewDesign = () => active;
export function markNewDesign() { active = true; }
export function setNewDesign(on) {
  try { localStorage.setItem(KEY, on ? 'new' : 'old'); } catch { /* storage blocked */ }
  window.location.reload();
}
