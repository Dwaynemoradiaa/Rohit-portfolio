"use strict";
window.musicStore = (() => {
  const hosted = document.documentElement.dataset.musicHost === "hosted";
  const maxBytes = 32 * 1024 * 1024;
  const filePrefix = "stored-audio:";
  const seed = () => {
    const entries = window.portfolioPublishedTracks ?? profile.tracks;
    return entries.map((t,i) => ({...t, id:t.id || t.file.split("/").pop().replace(/\.[^.]*$/, "") || "song-"+i, artist:t.artist ?? "Portfolio instrumentals"}));
  };
  // A previous edition saved its default tracks together with browser-only
  // uploads. Carry those uploads forward when the published playlist changes.
  const publishedVersion = JSON.stringify(seed().map(t => [t.id, t.title, t.artist, t.video, t.spotify, t.start, t.end]));
  function localTracks(saved) {
    if (saved?.version === publishedVersion) return saved.tracks;
    const current = seed();
    const previous = Array.isArray(saved) ? saved : saved?.tracks || [];
    const uploads = previous.filter(t => t.file?.startsWith(filePrefix) && !current.some(song => song.id === t.id));
    return [...current, ...uploads];
  }
  let connection;
  function db() {
    if (!connection) connection = new Promise((resolve,reject) => {
      const req = indexedDB.open("rm-listening-room",1);
      req.onupgradeneeded = () => { req.result.createObjectStore("settings"); req.result.createObjectStore("audio"); };
      req.onsuccess = () => { req.result.onversionchange=()=>{req.result.close();connection=null;}; resolve(req.result); };
      req.onerror = () => reject(req.error);
    });
    return connection;
  }
  async function getLocal(store, key) {
    const database=await db();
    return new Promise((resolve,reject)=>{
      const req=database.transaction(store).objectStore(store).get(key);
      req.onsuccess=()=>resolve(req.result); req.onerror=()=>reject(req.error);
    });
  }
  async function changeLocal(edit) {
    const database=await db();
    return new Promise((resolve,reject)=>{
      const tx=database.transaction(["settings","audio"],"readwrite"), settings=tx.objectStore("settings");
      const req=settings.get("playlist"); let tracks, problem;
      req.onsuccess=()=>{
        try {
          tracks = localTracks(req.result);
          edit(tracks, tx.objectStore("audio"));
          settings.put({ version: publishedVersion, tracks }, "playlist");
        } catch(e) { problem=e; tx.abort(); }
      };
      tx.oncomplete=()=>resolve({tracks,canEdit:true});
      tx.onabort=()=>reject(problem || tx.error || new Error("The browser could not save this song. Check your available space and try again."));
    });
  }
  async function api(path, options={}) {
    let res;
    try { res=await fetch("/api/music"+path,{cache:"no-store",credentials:"same-origin",...options}); }
    catch { throw new Error("Couldn’t reach your playlist. Check your connection and try again."); }
    let data; try { data=await res.json(); } catch { throw new Error("Your session may have expired. Reload the page and sign in."); }
    if (!res.ok) throw new Error(data.error || "Your changes could not be saved.");
    return data;
  }
  async function load() {
    if (hosted) return api("");
    try { return {tracks:localTracks(await getLocal("settings","playlist")),canEdit:true}; }
    catch { return {tracks:seed(),canEdit:false}; }
  }
  const channel=typeof BroadcastChannel==="function" ? new BroadcastChannel("rm-music") : null;
  const changed=()=>window.dispatchEvent(new Event("music-updated"));
  if (channel) channel.onmessage=changed;
  window.addEventListener("storage",e=>{if(e.key==="rm.music.changed") changed();});
  function announce(result) {
    channel?.postMessage("updated");
    try { localStorage.setItem("rm.music.changed",crypto.randomUUID()); } catch {}
    return result;
  }
  async function add(id,title,artist,file) {
    if (!file || !file.size || file.size>maxBytes) throw new Error("Choose an audio file up to 32 MB.");
    const info={id,title:title.trim(),artist:artist.trim()};
    if (!info.title) throw new Error("Give the song a title.");
    let result;
    if (hosted) result=await api("/tracks/"+id,{method:"PUT",headers:{"Content-Type":"application/octet-stream","X-Track-Title":encodeURIComponent(info.title),"X-Track-Artist":encodeURIComponent(info.artist),"X-Track-Size":String(file.size)},body:file});
    else result=await changeLocal((tracks,blobs)=>{
      if (tracks.some(t=>t.id===id)) return;
      blobs.put(file,id); tracks.push({...info,file:filePrefix+id});
    });
    return announce(result);
  }
  async function update(id,edit) {
    let result;
    if (hosted) result=await api("/tracks/"+encodeURIComponent(id),{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify(edit)});
    else result=await changeLocal(tracks=>{
      const index=tracks.findIndex(t=>t.id===id);
      if (index<0) throw new Error("That song was removed. Reload the playlist.");
      if (edit.action==="rename") Object.assign(tracks[index],{title:edit.title,artist:edit.artist});
      else if (edit.beforeId!==id) {
        const [item]=tracks.splice(index,1);
        const dest=edit.beforeId===null ? tracks.length : tracks.findIndex(t=>t.id===edit.beforeId);
        if (dest<0) throw new Error("The playlist changed. Refresh and try again.");
        tracks.splice(dest,0,item);
      }
    });
    return announce(result);
  }
  async function remove(id) {
    const result=hosted ? await api("/tracks/"+encodeURIComponent(id),{method:"DELETE"}) : await changeLocal((tracks,blobs)=>{
      const index=tracks.findIndex(t=>t.id===id);
      if (index!==-1) tracks.splice(index,1); blobs.delete(id);
    });
    return announce(result);
  }
  async function source(track) {
    if (!track.file.startsWith(filePrefix)) return {url:track.file,release(){}};
    const b=await getLocal("audio",track.id);
    if (!b) throw new Error("The audio for this song is unavailable on this device.");
    const url=URL.createObjectURL(b); return {url,release:()=>URL.revokeObjectURL(url)};
  }
  function dataUrl(blob) {
    return new Promise((resolve,reject)=>{
      const reader=new FileReader();
      reader.onload=()=>resolve(reader.result); reader.onerror=()=>reject(reader.error); reader.readAsDataURL(blob);
    });
  }
  async function downloadPlaylist() {
    const {tracks}=await load(); const copy=[];
    for (const t of tracks) {
      if (t.video) { copy.push(t); continue; }
      let file=t.file;
      if (file.startsWith(filePrefix)) file=await dataUrl(await getLocal("audio",t.id));
      else if (file.startsWith("/api/music/audio/")) {
        const res=await fetch(file); if (!res.ok) throw new Error("Couldn’t export "+t.title+". Try again.");
        file=await dataUrl(await res.blob());
      }
      copy.push({...t,file});
    }
    const blob=new Blob(["window.portfolioPublishedTracks = ", JSON.stringify(copy), ";\n"],{type:"text/javascript"});
    const url=URL.createObjectURL(blob), a=document.createElement("a"); a.href=url; a.download="playlist.js"; a.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  return {hosted,maxBytes,load,add,update,remove,source,downloadPlaylist};
})();
