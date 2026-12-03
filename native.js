// Native glue: runs before the app script. Gives the web player a real Android media session
// (foreground service, lock-screen controls, headset buttons) and saves progress natively.
import { Capacitor } from '@capacitor/core';
import { MediaSession } from '@jofr/capacitor-media-session';
import { Preferences } from '@capacitor/preferences';
import { App } from '@capacitor/app';

const native = Capacitor.isNativePlatform();
window.NativeApp = { native, Preferences, App };

if (native) {
  // Android WebView has no usable Media Session, so provide one backed by the plugin.
  class MediaMetadataShim {
    constructor(o = {}) { this.title = o.title || ''; this.artist = o.artist || ''; this.album = o.album || ''; this.artwork = o.artwork || []; }
  }
  window.MediaMetadata = MediaMetadataShim;

  const toDataUrl = src => new Promise(resolve => {
    const img = new Image();
    img.onload = () => {
      try {
        const max = 512, k = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(img.width * k)); c.height = Math.max(1, Math.round(img.height * k));
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL('image/jpeg', 0.85));
      } catch (e) { resolve(null); }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });

  let md = null, state = 'none';
  const shim = {
    get metadata() { return md; },
    set metadata(m) {
      md = m;
      if (!m) return;
      const base = { title: m.title, artist: m.artist, album: m.album };
      MediaSession.setMetadata({ ...base, artwork: [] }).catch(() => {});
      const src = m.artwork && m.artwork[0] && m.artwork[0].src;
      if (src) toDataUrl(src).then(d => { if (d && md === m) MediaSession.setMetadata({ ...base, artwork: [{ src: d }] }).catch(() => {}); });
    },
    get playbackState() { return state; },
    set playbackState(s) { state = s; MediaSession.setPlaybackState({ playbackState: s }).catch(() => {}); },
    setActionHandler(action, handler) { MediaSession.setActionHandler({ action }, handler).catch(() => {}); },
    setPositionState(s) { if (s && s.duration > 0) MediaSession.setPositionState(s).catch(() => {}); },
  };
  Object.defineProperty(navigator, 'mediaSession', { value: shim, configurable: true });
}
