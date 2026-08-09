/**
 * Scroll position memory per URL
 * Restores scroll when navigating back
 */

const positions = new Map();

export function saveScroll(pathKey, position) {
  positions.set(pathKey, position);
}

export function getScroll(pathKey) {
  return positions.get(pathKey) || 0;
}

export function clearScroll(pathKey) {
  positions.delete(pathKey);
}

export function clearAllScroll() {
  positions.clear();
}