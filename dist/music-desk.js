"use strict";
(() => {
  const $=id=>document.getElementById(id), list=$("manage-list"), files=$("audio-file");
  const status=$("desk-status"), fields=$("upload-fields"), upload=$("upload-form");
  let tracks=[],owner=false,busy=false,uploadId=null,editing=null,removing=null,loaded=0;
  const say=(text,error=false)=>{status.textContent=text;status.classList.toggle("error",error);};
  function control(text,label,action,disabled=false) {
    const b=document.createElement("button");b.type="button";b.className="row-action";b.textContent=text;b.setAttribute("aria-label",label);
    b.onclick=action;b.disabled=disabled||busy||!owner;return b;
  }
  function render(result) {
    if(result){tracks=result.tracks;owner=result.canEdit;}
    fields.disabled=!owner||busy;list.replaceChildren();
    $("refresh-list").disabled=busy; $("export-songs").disabled=busy;
    $("music-backup").hidden=!owner;
    $("empty").hidden=tracks.length!==0;$("track-count").textContent=tracks.length+(tracks.length===1?" track":" tracks");
    tracks.forEach((track,index)=>{
      const item=document.createElement("li"),num=document.createElement("span"),words=document.createElement("div"),name=document.createElement("strong"),artist=document.createElement("small"),actions=document.createElement("div");
      num.className="queue-num";num.textContent=String(index+1).padStart(2,"0");words.className="song-words";name.textContent=track.title;artist.textContent=track.artist || "Artist unspecified";words.append(name,artist);
      actions.className="row-actions";item.append(num,words);
      if(owner){
        const edit=control("Edit","Edit "+track.title,()=>{editing=track.id;$("edit-title").value=track.title;$("edit-artist").value=track.artist;$("edit-song").showModal();$("edit-title").focus();});
        const up=control("↑","Move "+track.title+" up",()=>move(track.id,tracks[index-1].id),index===0);
        const down=control("↓","Move "+track.title+" down",()=>move(track.id,tracks[index+2]?.id ?? null),index===tracks.length-1);
        const remove=control("Remove","Remove "+track.title,()=>{removing=track.id;$("remove-description").textContent="Remove “"+track.title+"” from your portfolio playlist?";$("remove-song").showModal();});
        actions.append(up,down,edit,remove);item.append(actions);
      }
      list.append(item);
    });
    $("desk-description").textContent=musicStore.hosted ? (owner ? "Add a song here and it’s ready to play on your portfolio from any device." : "Listen from the portfolio. Sign in with the owner account to change the playlist.") : "This copy keeps changes in this browser. Export the playlist to publish it with your site.";
  }
  async function refresh() {
    if(busy)return;
    const n=++loaded;
    try{const result=await musicStore.load();if(n!==loaded||busy)return;render(result);say(result.canEdit?"":(musicStore.hosted?"Open this page with the site owner’s account to edit.":"Browser storage is unavailable. Open the site in a regular browser tab."));}
    catch(e){if(n===loaded){fields.disabled=true;say(e.message,true);}}
  }
  async function run(operation,pending,done,onSuccess) {
    if(busy)return; ++loaded;busy=true;render();say(pending);
    try{const result=await operation();render(result);onSuccess?.();say(done);}
    catch(e){say(e.message,true);}
    finally{busy=false;render();}
  }
  const move=(id,beforeId)=>run(()=>musicStore.update(id,{action:"before",beforeId}),"Saving order…","Playlist order saved.");
  files.onchange=()=>{
    const f=files.files[0];uploadId=null;
    $("choice-heading").textContent=f?f.name:"Choose an audio file";
    $("choice-info").textContent=f?(f.size/1024/1024).toFixed(1)+" MB · Tap to change":"MP3, M4A, AAC, WAV, Ogg or FLAC · Up to 32 MB";
    files.setCustomValidity("");if(!f) return;
    if(f.size>musicStore.maxBytes || !f.size){files.setCustomValidity("Choose an audio file up to 32 MB.");say("Choose an audio file up to 32 MB.",true);return;}
    $("song-title").value=f.name.replace(/\.[^.]+$/,"").replace(/_/g," ").trim().slice(0,120);say("");
  };
  upload.onsubmit=e=>{
    e.preventDefault();const f=files.files[0];if(!f)return;
    const title=$("song-title").value.trim(),artist=$("song-artist").value.trim();
    if(!title){$("song-title").focus();say("Enter a song title.",true);return;}
    uploadId??=crypto.randomUUID();
    run(()=>musicStore.add(uploadId,title,artist,f),"Uploading “"+title+"”…","Added “"+title+"” to your playlist.",()=>{upload.reset();files.onchange();});
  };
  document.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>b.closest("dialog").close());
  $("rename-form").onsubmit=e=>{
    e.preventDefault();const title=$("edit-title").value.trim(),artist=$("edit-artist").value.trim(),id=editing;
    if(!title){$("edit-title").focus();return;}
    $("edit-song").close();
    run(()=>musicStore.update(id,{action:"rename",title,artist}),"Saving song details…","Song details saved.");
  };
  $("confirm-remove").onclick=()=>{const id=removing;$("remove-song").close();run(()=>musicStore.remove(id),"Removing song…","Song removed.");};
  $("refresh-list").onclick=refresh;
  $("export-songs").onclick=async()=>{if(busy)return;busy=true;render();say("Preparing playlist file…");try{await musicStore.downloadPlaylist();say("Playlist exported.");}catch(e){say(e.message,true);}finally{busy=false;render();}};
  window.addEventListener("music-updated",refresh);
  document.addEventListener("visibilitychange",()=>{if(!document.hidden&&!document.querySelector("dialog[open]"))refresh();});
  refresh();
})();
