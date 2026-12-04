"use strict";
(() => {
  const $=id=>document.getElementById(id), audio=$("audio"), dialog=$("sound-dialog");
  const queue=$("playlist-queue"), elapsed=$("elapsed"), total=$("total"), seek=$("seek");
  let tracks=[], active=null, handle=null, selection=0, refreshId=0, lastError="", ready=false;
  const time=s=>Number.isFinite(s)?Math.floor(s/60)+":"+String(Math.floor(s%60)).padStart(2,"0"):"–:––";
  const stored=safeStore.get("rm.volume");
  audio.volume=stored!==null && Number.isFinite(Number(stored))?Math.min(1,Math.max(0,Number(stored))):0.35;
  audio.muted=safeStore.get("rm.muted")==="true"; $("volume").value=Math.round(audio.volume*100);
  function draw() {
    const playing=Boolean(active && !audio.paused && !audio.ended);
    $("track-title").textContent=active?.title || (ready?"The playlist is empty":"Loading playlist…");
    $("track-artist").textContent=active?.artist || "";
    $("shelf-title").textContent=active?.title || (ready?"No songs in the playlist":"Loading playlist…");
    $("shelf-label").textContent=playing?"Now playing":"On the turntable";
    $("play").textContent=playing?"Pause":"Play";
    for(const id of ["play","prev","next"]) $(id).disabled=!active;
    $("audio-open").classList.toggle("active",playing);
    document.body.classList.toggle("music-playing",playing);
    $("mute").setAttribute("aria-label",audio.muted?"Unmute audio":"Mute audio");
    $("mute").firstElementChild.dataset.icon=audio.muted?"muted":"volume"; window.renderIcons($("mute"));
    $("audio-state").textContent=lastError || (active ? (playing?"Playing":"Paused") : "Add a song in the music desk.");
    for (const button of queue.querySelectorAll("button")) {
      const chosen=button.dataset.id===active?.id;
      button.setAttribute("aria-pressed",String(chosen)); button.querySelector(".queue-icon").textContent=chosen&&playing?"Ⅱ":"▷";
    }
  }
  function progress() {
    const duration=audio.duration;
    seek.disabled=!Number.isFinite(duration)||duration<=0;
    seek.value=seek.disabled?0:Math.round(audio.currentTime/duration*1000);
    elapsed.textContent=time(audio.currentTime); total.textContent=time(duration);
    seek.setAttribute("aria-valuetext",elapsed.textContent+" of "+total.textContent);
  }
  async function start() {
    if(!active) return;
    const current=selection; lastError="";
    try { await audio.play(); } catch(e) { if (current===selection && e.name!=="AbortError") lastError="Couldn’t play this file. Try another song."; }
    if (current===selection) draw();
  }
  async function select(track, play=false) {
    const current=++selection; lastError=""; active=track || null;
    audio.pause(); audio.removeAttribute("src"); audio.load(); handle?.release(); handle=null;
    progress(); draw();
    if(!active) return;
    try {
      const loaded=await musicStore.source(track);
      if (current!==selection) { loaded.release(); return; }
      handle=loaded; audio.src=loaded.url;
      if(play) await start();
    } catch(e) { if(current===selection){lastError=e.message;draw();} }
  }
  function next(step,play) {
    if(!tracks.length)return;
    const index=tracks.findIndex(t=>t.id===active?.id);
    select(tracks[(Math.max(0,index)+step+tracks.length)%tracks.length],play);
  }
  function makeQueue() {
    queue.replaceChildren();
    for(const t of tracks){
      const li=document.createElement("li"), b=document.createElement("button"), icon=document.createElement("span");
      const words=document.createElement("span"), title=document.createElement("strong"),artist=document.createElement("small");
      b.type="button";b.dataset.id=t.id; icon.className="queue-icon";icon.setAttribute("aria-hidden","true");
      title.textContent=t.title;artist.textContent=t.artist;words.append(title,artist);b.append(icon,words);
      b.onclick=()=>{if(active?.id===t.id){if(audio.paused)start();else audio.pause();}else select(t,true);};
      li.append(b);queue.append(li);
    }
  }
  async function refresh() {
    const version=++refreshId;
    try{
      const result=await musicStore.load(); if(version!==refreshId)return;
      ready=true;tracks=result.tracks; makeQueue();
      const same=active && tracks.find(t=>t.id===active.id && t.file===active.file);
      if(same){active=same;draw();}else await select(tracks[0] || null);
    } catch(e){if(version===refreshId){ready=true;lastError=e.message;draw();if(!active)$("shelf-title").textContent="Playlist unavailable";}}
  }
  $("audio-open").onclick=$("room-open").onclick=()=>{dialog.showModal();refresh();};
  $("play").onclick=()=>audio.paused?start():audio.pause();
  $("prev").onclick=()=>next(-1,!audio.paused); $("next").onclick=()=>next(1,!audio.paused);
  $("mute").onclick=()=>{audio.muted=!audio.muted;safeStore.set("rm.muted",audio.muted);draw();};
  $("volume").oninput=e=>{audio.volume=Number(e.target.value)/100;safeStore.set("rm.volume",audio.volume);};
  seek.oninput=()=>{if(Number.isFinite(audio.duration))audio.currentTime=Number(seek.value)*audio.duration/1000;};
  audio.onended=()=>next(1,true);audio.onplaying=audio.onpause=draw;
  audio.ontimeupdate=audio.ondurationchange=audio.onloadedmetadata=progress;
  audio.onerror=()=>{if(active && audio.getAttribute("src")){lastError="This audio could not be played. Try another track.";draw();}};
  window.addEventListener("music-updated",refresh);
  document.addEventListener("visibilitychange",()=>{if(!document.hidden)refresh();});
  window.addEventListener("pageshow",e=>{if(e.persisted)refresh();});
  refresh();
})();
