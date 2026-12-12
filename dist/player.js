"use strict";
(() => {
  const $ = byId;
  const panel = $("sound-panel"), slot = $("video-slot"), audio = $("audio");
  const spotifySlot = $("spotify-slot");
  let spotify, preferSpotify = false;
  const seek = $("seek"), volume = $("volume"), queue = $("playlist-queue");
  const openers = [$("audio-open"), $("open-queue"), $("room-open")];
  let songs = [], song, source, player, apiPromise, videoReady, loadedId;
  let attempt = 0, refresh = 0, waiting, watchdog, returnTo;
  let playing = false, pending = false, auto = false, armed = false;
  let muted = safeStore.get("rm.muted") === "yes";
  const remembered = Number(safeStore.get("rm.volume") ?? 28);
  volume.value = Number.isFinite(remembered) ? remembered : 28;

  const clock = seconds => Math.floor(seconds / 60) + ":" + String(Math.floor(seconds % 60)).padStart(2,"0");
  const isVideo = () => !!song?.video;
  const isCurrent = () => !!song && loadedId === song.id;
  const position = () => !isCurrent() ? 0 : isVideo() ? player.getCurrentTime() || 0 : audio.currentTime;
  function duration() {
    if (!song) return 0;
    const full = !isCurrent() ? 0 : isVideo() ? player.getDuration() : audio.duration;
    const length = (song.end || full) - (song.start || 0);
    return Number.isFinite(length) && length > 0 ? length : 0;
  }
  function progress() {
    const length = duration();
    const time = Math.max(0, position() - (song?.start || 0));
    $("elapsed").textContent = clock(time);
    $("total").textContent = length ? clock(length) : "–:––";
    seek.disabled = !length || !isCurrent();
    seek.value = length ? time * 1000 / length : 0;
    seek.setAttribute("aria-valuetext", clock(time) + " of " + $("total").textContent);
  }
  function setPanel(open, expanded) {
    panel.hidden = !open;
    panel.classList.toggle("compact", !expanded);
    $("panel-title").textContent = expanded ? "My playlist" : song?.title || "Music";
    $("queue-details").hidden = !expanded;
    $("expand-queue").setAttribute("aria-expanded", expanded);
    openers.forEach(button => button.setAttribute("aria-expanded", open));
    if (open) panel.scrollTop = 0;
  }
  function icon(button, name, label) {
    button.firstElementChild.dataset.icon = name;
    window.renderIcons(button);
    button.setAttribute("aria-label", label);
    button.title = label;
  }
  function state(active, loading = false, message = "") {
    playing = active;
    pending = loading;
    if (!loading) clearTimeout(watchdog);
    document.body.classList.toggle("music-playing", active);
    const showWait = loading && !auto;
    $("play").setAttribute("aria-busy",loading);
    icon($("play"), active || showWait ? "pause" : "play", active ? "Pause music" : showWait ? "Cancel playback" : "Play music");
    $("toggle-song").textContent = active ? "Pause" : showWait ? "Cancel" : "Play";
    $("audio-state").textContent = message;
    $("shelf-label").textContent = active ? "Now playing" : loading ? "Connecting" : "On the turntable";
    $("shelf-title").textContent = song?.title || "No tracks";
    $("audio-open").title = active ? "Now playing · " + song.title : "Open playlist";
  }
  function setVolume() {
    audio.volume = +volume.value / 100;
    audio.muted = muted;
    if (player?.setVolume) {
      player.setVolume(+volume.value);
      if (muted) player.mute();
      else player.unMute();
    }
    icon($("mute"), muted || !+volume.value ? "muted" : "volume", muted || !+volume.value ? "Unmute audio" : "Mute audio");
    safeStore.set("rm.volume", volume.value);
    safeStore.set("rm.muted", muted ? "yes" : "no");
  }
  function metadata() {
    for (const id of ["active-title", "track-title"]) $(id).textContent = song?.title || "Playlist empty";
    for (const id of ["active-artist", "track-artist"]) $(id).textContent = song?.artist || "";
    $("open-queue").title = song ? song.title + " · " + song.artist + " — Open playlist" : "Open playlist";
    $("shelf-title").textContent = song?.title || "No tracks";
    if (panel.classList.contains("compact")) $("panel-title").textContent = song?.title || "Music";
    $("watch").hidden = !isVideo();
    $("spotify-link").hidden = !song?.spotify;
    if (song?.spotify) $("spotify-link").href = "https://open.spotify.com/track/" + encodeURIComponent(song.spotify);
    if (isVideo()) $("watch").href = "https://www.youtube.com/watch?v=" + encodeURIComponent(song.video) + (song.start ? "&t=" + song.start + "s" : "");
    else $("watch").removeAttribute("href");
    for (const id of ["play","toggle-song","next","prev","forward-song","back-song"]) $(id).disabled = !song;
    for (const [index, item] of [...queue.children].entries()) {
      item.firstChild.setAttribute("aria-pressed", songs[index] === song);
    }
    progress();
  }
  function drawQueue() {
    queue.replaceChildren();
    songs.forEach((track, i) => {
      const li = document.createElement("li"), button = document.createElement("button");
      const number = document.createElement("span"), copy = document.createElement("span");
      const name = document.createElement("strong"), artist = document.createElement("small");
      number.className = "queue-icon";
      number.textContent = String(i+1).padStart(2,"0");
      name.textContent = track.title;
      artist.textContent = [track.artist, track.end ? clock(track.end - (track.start || 0)) + " excerpt" : ""].filter(Boolean).join(" · ");
      copy.append(name,artist);
      button.append(number,copy);
      button.onclick = () => track === song ? toggle() : select(track);
      li.append(button);
      queue.append(li);
    });
    metadata();
  }
  function pause() {
    ++attempt;
    armed = auto = false;
    state(false);
    spotify?.pause();
    audio.pause();
    if (isVideo() && isCurrent()) player.pauseVideo();
  }
  function unload() {
    pause();
    loadedId = null;
    slot.hidden = true;
    spotify?.destroy();
    spotify = null;
    spotifySlot.hidden = true;
    panel.classList.remove("using-spotify");
    if (player?.stopVideo) player.stopVideo();
    audio.removeAttribute("src");
    audio.load();
    source?.release();
    source = null;
  }
  function select(track) {
    unload();
    song = track;
    metadata();
    start(false);
  }
  function step(direction) {
    if (!song) return;
    select(songs[(songs.indexOf(song) + direction + songs.length) % songs.length]);
  }
  function close() {
    if (isVideo() || pending) pause();
    setPanel(false,false);
    if (returnTo?.isConnected && !returnTo.hidden) returnTo.focus({preventScroll:true});
    returnTo = null;
  }
  function blocked() {
    const retry = auto;
    pause();
    armed = retry;
    if (panel.classList.contains("compact")) setPanel(false,false);
    state(false, false, "Press Play to start the music.");
  }
  function spotifyPlayback() {
    state(false,true,"Connecting to Spotify…");
    slot.hidden = true;
    spotifySlot.hidden = false;
    panel.classList.add("using-spotify");
    if (panel.hidden) setPanel(true,false);
    clearTimeout(watchdog);
    watchdog = setTimeout(unavailable, 35000);
    if (spotify) { spotify.play(); return; }
    spotify = portfolioSpotify.connect(spotifySlot, song, {
      ready() {
        if (!pending) return;
        clearTimeout(watchdog);
        // Some browsers refuse a cross-origin play request without an event.
        watchdog = setTimeout(() => {
          if (auto) blocked();
          else state(false,false,"Tap Play inside the Spotify player, or use one of the links below.");
        }, 8000);
      },
      started(seconds) {
        if (panel.hidden) { spotify.pause(); return; }
        armed = auto = false;
        state(true,false,seconds < 75 ? "Spotify preview · " + clock(seconds) : "Playing on Spotify");
      },
      paused() { if (playing) state(false); },
      ended() { if (playing) step(1); },
      failed: unavailable
    });
  }
  function tryOtherPlayer() {
    if (!isVideo() || !song.spotify || spotify || (!pending && !playing)) { unavailable(); return; }
    const automatic = auto;
    unload();
    preferSpotify = true;
    if (automatic && (muted || !+volume.value)) {
      state(false,false,"Press Play to hear this recording in Spotify.");
      if (panel.classList.contains("compact")) setPanel(false,false);
      return;
    }
    auto = automatic;
    spotifyPlayback();
  }
  function unavailable() {
    const hide = panel.classList.contains("compact");
    unload();
    if (hide) setPanel(false,false);
    state(false, false, isVideo() ? "This stream couldn’t start. Try Play again or listen using the links above." : "This recording couldn’t play. Try another track.");
  }

  function loadAPI() {
    if (window.YT?.Player) return Promise.resolve();
    if (!apiPromise) {
      apiPromise = new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = "https://www.youtube.com/iframe_api";
        const timeout = setTimeout(failed, 20000);
        function failed() {
          clearTimeout(timeout);
          script.remove();
          apiPromise = null;
          reject(new Error("Music service unavailable"));
        }
        window.onYouTubeIframeAPIReady = () => { clearTimeout(timeout); resolve(); };
        script.onerror = failed;
        document.head.append(script);
      });
    }
    return apiPromise;
  }
  function setupVideo() {
    if (videoReady) return videoReady;
    videoReady = loadAPI().then(() => new Promise((resolve,reject) => {
      const vars = {playsinline:1, rel:0, autoplay:0};
      if (/^https?:$/.test(location.protocol)) vars.origin = location.origin;
      const frame = new YT.Player("stream-player", {
        host:"https://www.youtube-nocookie.com", videoId:song?.video,
        width:320, height:200, playerVars:vars,
        events:{
          onReady(event) {
            clearTimeout(waiting);
            player = event.target;
            player.getIframe().title = "YouTube music player";
            resolve();
          },
          onStateChange(event) {
            if (!isVideo() || !isCurrent() || event.target !== player) return;
            const actual = player.getVideoData?.()?.video_id;
            if (actual && actual !== song.video) return;
            if (event.data === 1) {
              if (panel.hidden || slot.hidden) { player.pauseVideo(); return; }
              armed = auto = false;
              state(true);
            }
            if (event.data === 2 && playing) state(false);
            if (event.data === 0 && playing) step(1);
          },
          onError(event) {
            if (event.target === player && isVideo() && isCurrent() && (pending || playing)) tryOtherPlayer();
          },
          onAutoplayBlocked() {
            if (pending && isVideo() && isCurrent()) blocked();
          }
        }
      });
      waiting = setTimeout(() => {
        frame.destroy();
        slot.replaceChildren(Object.assign(document.createElement("div"),{id:"stream-player"}));
        reject(new Error("Player unavailable"));
      },24000);
    })).catch(error => { videoReady = null; throw error; });
    return videoReady;
  }
  function playVideo() {
    slot.hidden = false;
    if (panel.hidden) setPanel(true, false);
    panel.scrollTop = 0;
    setVolume();
    if (isCurrent()) {
      player.playVideo();
    } else {
      const clip = {videoId:song.video, startSeconds:song.start || 0};
      if (song.end) clip.endSeconds = song.end;
      loadedId = song.id;
      player.loadVideoById(clip);
    }
  }
  async function start(automatic) {
    if (!song) return;
    document.removeEventListener("visibilitychange",startWhenVisible);
    const token = ++attempt;
    auto = automatic;
    armed = false;
    if (!automatic && isVideo() && !player && !spotify && panel.hidden) setPanel(true,true);
    state(false,true,isVideo() ? "Connecting to YouTube…" : "Loading…");
    clearTimeout(watchdog);
    watchdog = setTimeout(() => {
      if (token !== attempt || !pending) return;
      if (automatic && isCurrent()) blocked();
      else if (isVideo()) tryOtherPlayer();
      else unavailable();
    },34000);
    try {
      if (isVideo()) {
        if (spotify || (preferSpotify && song.spotify && !song.start)) {
          if (automatic && (muted || !+volume.value)) { pause(); return; }
          spotifyPlayback();
          return;
        }
        if (!player) await setupVideo();
        if (token !== attempt) return;
        if (automatic && document.hidden) { blocked(); return; }
        playVideo();
      } else {
        if (!isCurrent()) {
          const handle = await musicStore.source(song);
          if (token !== attempt) { handle.release(); return; }
          source = handle;
          loadedId = song.id;
          audio.src = handle.url;
        }
        await audio.play();
        if (token === attempt) { auto = armed = false; state(true); }
      }
    } catch (error) {
      if (token !== attempt) return;
      if (error.name === "NotAllowedError") blocked();
      else if (isVideo() && !spotify) tryOtherPlayer();
      else unavailable();
    }
  }
  function toggle() {
    if (playing || (pending && !auto)) pause();
    else start(false);
  }
  function startWhenVisible() {
    if (!document.hidden && song) {
      document.removeEventListener("visibilitychange",startWhenVisible);
      if (navigator.getAutoplayPolicy?.("mediaelement") === "disallowed") {
        armed = true;
        if (isVideo()) setupVideo().catch(() => {});
      } else start(true);
    }
  }
  // Use a genuine gesture after a browser denial. Never undo a manual pause.
  function onGesture(event) {
    if (!event.isTrusted || !armed || event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.target.closest?.(".mini-player,#sound-panel,#room-open,#audio-open,dialog,input,textarea,select")) return;
    if (event.type === "keydown" && !["Enter"," "].includes(event.key)) return;
    start(false);
  }
  async function reload(first = false) {
    const revision = ++refresh;
    try {
      const data = await musicStore.load();
      if (revision !== refresh) return;
      songs = data.tracks;
      const current = songs.find(track => track.id === song?.id);
      if (!current && song) unload();
      song = current || songs[0];
      drawQueue();
      if (!song) state(false,false,"The playlist is empty.");
      if (first && song) {
        if (document.hidden) document.addEventListener("visibilitychange",startWhenVisible);
        else startWhenVisible();
      }
    } catch { state(false,false,"Couldn’t read the playlist. Reload the page to retry."); }
  }
  for (const button of openers) button.onclick = () => {
    returnTo = button;
    setPanel(true,true);
    $("expand-queue").focus({preventScroll:true});
  };
  $("expand-queue").onclick = () => {
    if (slot.hidden && spotifySlot.hidden) { close(); return; }
    setPanel(true, panel.classList.contains("compact"));
  };
  $("dismiss").onclick = close;
  $("play").onclick = $("toggle-song").onclick = toggle;
  $("prev").onclick = $("back-song").onclick = () => step(-1);
  $("next").onclick = $("forward-song").onclick = () => step(1);
  $("mute").onclick = () => {
    if (!+volume.value) { volume.value = 28; muted = false; }
    else muted = !muted;
    setVolume();
  };
  volume.oninput = () => { muted = false; setVolume(); };
  seek.oninput = () => {
    if (!isCurrent()) return;
    const seconds = (song.start || 0) + +seek.value / 1000 * duration();
    if (isVideo()) player.seekTo(seconds,true);
    else audio.currentTime = seconds;
  };
  audio.onended = () => { if (!isVideo() && playing) step(1); };
  audio.onerror = () => { if (!isVideo() && isCurrent() && audio.hasAttribute("src")) unavailable(); };
  audio.ontimeupdate = () => { if (!isVideo()) progress(); };
  window.setInterval(() => {
    if (!isVideo() || !isCurrent() || !playing) return;
    // A manual seek cancels YouTube's endSeconds. Keep the excerpt bounded.
    if (song.end && position() >= song.end) { step(1); return; }
    if (song.start && position() > 0 && position() < song.start - .5) player.seekTo(song.start,true);
    if (!panel.hidden && !$("queue-details").hidden) progress();
  },250);
  document.addEventListener("click",onGesture,true);
  document.addEventListener("keydown",onGesture,true);
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && !panel.hidden && !document.querySelector("dialog[open]")) close();
  });
  window.addEventListener("music-updated", () => reload());
  window.addEventListener("pagehide", () => { if (playing || pending) pause(); });
  setVolume();
  reload(true);
})();
