"use strict";
// Keep Spotify playback inside its own visible player. Spotify decides whether
// the visitor receives a preview or the complete track.
window.portfolioSpotify = (() => {
  let api;
  function load() {
    if (!api) api = new Promise((resolve,reject) => {
      const script = document.createElement("script");
      const timeout = setTimeout(fail, 24000);
      function fail() {
        clearTimeout(timeout);
        api = null;
        script.remove();
        reject(new Error("Spotify is unavailable"));
      }
      window.onSpotifyIframeApiReady = controller => { clearTimeout(timeout); resolve(controller); };
      script.src = "https://open.spotify.com/embed/iframe-api/v1";
      script.onerror = fail;
      document.head.append(script);
    });
    return api;
  }
  function connect(slot, track, events) {
    const uri = "spotify:track:" + track.spotify;
    let controller, disposed = false, ready = false, wants = true;
    let started = false, last = 0, positioned = false, previousLength = 0;
    const mount = document.createElement("div");
    slot.replaceChildren(mount);
    load().then(api => {
      if (disposed) return;
      api.createController(mount, {uri, width:"100%", height:80, theme:"dark"}, c => {
        if (disposed) { c.destroy(); return; }
        controller = c;
        c.addListener("ready", () => {
          if (disposed) return;
          ready = true;
          if (wants) c.play();
          events.ready();
        });
        c.addListener("playback_update", ({data}) => {
          if (disposed || data.playingURI !== uri || data.isBuffering) return;
          const t = data.position / 1000, length = data.duration / 1000 || previousLength;
          previousLength = length;
          const clip = track.end && length >= track.end;
          if (!data.isPaused && length > 0) {
            if (clip && !positioned && t < track.start) {
              positioned = true;
              c.seek(track.start);
              return;
            }
            if (clip && t >= track.end) { events.ended(); return; }
            if (!started) events.started(length);
            started = true;
            last = t;
          } else if (started && data.isPaused) {
            started = false;
            if (wants && length && (t >= length - .3 || (!t && last >= length - 1.7))) events.ended();
            else events.paused();
          }
        });
      });
    }).catch(() => { if (!disposed) events.failed(); });
    return {
      play() { wants = true; if (ready) { controller.play(); events.ready(); } },
      pause() { wants = false; if (ready) controller.pause(); },
      destroy() {
        disposed = true;
        controller?.destroy();
        slot.replaceChildren();
      }
    };
  }
  return {connect};
})();
