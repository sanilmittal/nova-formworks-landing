// Shared mutable store for scroll progress (0–1).
// Written by DOM scroll handler, read by useFrame inside Canvas.
// Using a plain object avoids React re-renders on every scroll event.
export const scrollStore = {
  progress: 0,   // 0 = top of scroll zone, 1 = bottom
  phase: 0,      // 0 | 1 | 2
}
