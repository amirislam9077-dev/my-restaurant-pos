// "New design" switch (on by default, owner's choice 27-Dec-2026). Off = the app exactly as before.
// On = the Kasirku frame, with the old pages inside a .legacy-zone box (their CSS copied into @scope there).
const KEY = 'uiDesign';
const FAILED = 'uiDesignFailed'; // set for this tab only when the new design could not load
let active = false;

// the new design needs CSS @scope (Chrome 118+, Safari 17.4+, Firefox 128+); older browsers keep the old design
export const canNewDesign = () => typeof window !== 'undefined' && 'CSSScopeRule' in window;
export function wantsNewDesign() {
  try { return canNewDesign() && localStorage.getItem(KEY) !== 'old' && !sessionStorage.getItem(FAILED); } catch { return false; }
}
export const isNewDesign = () => active;
export function markNewDesign() { active = true; }
export function setNewDesign(on) {
  try { localStorage.setItem(KEY, on ? 'new' : 'old'); sessionStorage.removeItem(FAILED); } catch { /* storage blocked */ }
  window.location.reload();
}
// the new design failed to load: old design for this tab only (a short network or server hiccup must not switch it off for good)
export function newDesignFailed() {
  try { sessionStorage.setItem(FAILED, '1'); } catch { /* storage blocked */ }
  window.location.reload();
}
