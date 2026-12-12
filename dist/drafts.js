"use strict";
// Ordinary visits read committed content. Only an explicit draft preview reads this device's changes.
const draftStorageKey = "rm.portfolio.editor.v1";
function includeNewWork(draft) {
  // Opening an older saved draft should keep the newly published project and note.
  for (const [kind, entries, id] of [["projects", projects, "cuepoint"], ["notes", notes, "meeting-captions"]]) {
    const item = entries.find(entry => entry.id === id);
    if (item && !draft[kind].some(entry => entry.id === id)) draft[kind].unshift(item);
  }
  return draft;
}
function readDraft(){
  try{
    const draft = JSON.parse(localStorage.getItem(draftStorageKey));
    if (draft?.version === 1 && draft.profile && Array.isArray(draft.projects) && Array.isArray(draft.notes)) {
      return includeNewWork(draft);
    }
  } catch{}
  return null;
}
if (new URLSearchParams(location.search).get("draft") === "1"){
  const draft = readDraft();
  if (draft){
    Object.assign(profile, draft.profile);
    projects.splice(0, projects.length, ...draft.projects);
    notes.splice(0, notes.length, ...draft.notes);
  }
}
