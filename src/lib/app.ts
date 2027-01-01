/** Whether the page runs in the Android app or from a phone's Home screen, rather than in a browser tab. */
export const inApp = () => window.matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches;
