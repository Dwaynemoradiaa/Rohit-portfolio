"use strict";
const $ = id => document.getElementById(id);
const fresh = () => JSON.parse(JSON.stringify({version:1, profile, projects, notes}));
function withDefaults(saved) {
  if (!saved) return fresh();
  saved.profile = {...fresh().profile, ...saved.profile};
  return includeNewWork(saved);
}
let draft = withDefaults(readDraft()), type = "profile", index = 0;
const status = $("edit-status");
function save(){
  try{
    localStorage.setItem(draftStorageKey, JSON.stringify(draft));
    status.textContent = "Draft saved on this device.";
    return true;
  }
  catch{
    status.textContent = "Browser storage is unavailable. Download your changes to keep them.";
    return false;
  }
}
const fields = $("fields");
const list = () => draft[type];
function addField(label, value, set, {multiline = false, rows = 3, help = ""} = {}){
  const name = "field-" + fields.children.length, wrap = document.createElement("div"), l = document.createElement("label");
  l.htmlFor = name;
  l.textContent = label;
  const input = document.createElement(multiline?"textarea":"input");
  input.id = name;
  input.value = value || "";
  if (multiline)input.rows = rows;
  input.oninput = () => {
    set(input.value);
    save();
  };
  wrap.append(l, input);
  if (help){
    const p = document.createElement("small");
    p.textContent = help;
    wrap.append(p);
  }
  fields.append(wrap);
}
function linkFields(key, title){
  const entries = draft.profile[key];
  for (const [i, item] of entries.entries()){
    addField(title + " " + (i + 1) + " label", item.name, v => item.name = v);
    addField(title + " " + (i + 1) + " URL", item.url, v => item.url = v);
  }
  const add = document.createElement("button");
  add.type = "button";
  add.className = "secondary";
  add.textContent = "Add " + title.toLowerCase();
  add.onclick = () => {
    entries.push({name:"", url:""});
    save();
    render();
  };
  fields.append(add);
}
function render(){
  fields.replaceChildren();
  $("record-row").hidden = type === "profile";
  $("new-entry").hidden = type === "profile";
  if (type === "profile"){
    const profile = draft.profile;
    const personalFields = [
      ["intro","Homepage introduction",true], ["story","Personal story",true],
      ["hometown","Hometown"], ["study","Study location"], ["education","Degree"],
      ["university","University"], ["graduation","Graduation year"],
      ["campus","Campus experience",true], ["focus","Opportunities I’m looking for",true],
      ["languages","Languages"], ["interests","Outside the editor",true]
    ];
    for (const [key, label, multiline] of personalFields) addField(label, profile[key], value => profile[key]=value, {multiline});
    addField("Current focus", profile.current, v => profile.current = v, {multiline:true});
    addField("Contact email", profile.email, v => profile.email = v);
    addField("Booking link", profile.bookingUrl, v => profile.bookingUrl = v, {help:"Optional. An empty field uses the email call-request form."});
    linkFields("socials", "Profile link");
    linkFields("credentials", "Credential");
    return;
  }
  const chooser = $("edit-record");
  chooser.replaceChildren();
  list().forEach((entry, i) => chooser.add(new Option(entry.title || "Untitled entry", String(i), false, i === index)));
  const entry = list()[index];
  if (!entry)return;
  addField("Title", entry.title, v => {
    entry.title = v;
    chooser.options[index].text = v || "Untitled entry";
  });
  if (type === "projects"){
    for (const [key, label, area] of [
      ["category", "Category", false],
      ["description", "Short description", true],
      ["overview", "Case study overview", true],
      ["demo", "Live demo URL", false],
      ["source", "GitHub URL", false],
      ["challenge", "Challenge", true],
      ["solution", "Implementation", true],
      ["learning", "What I learned", true],
      ["next", "Next experiment", true]
    ]){
      addField(label, entry[key], v => entry[key] = v, {multiline:area});
    }
    addField("Technology stack", entry.stack.join(", "), v => entry.stack = v.split(",").map(s => s.trim()).filter(Boolean), {help:"Separate technologies with commas."});
    addField("Features", entry.features.join("\n"), v => entry.features = v.split("\n").filter(Boolean), {multiline:true, help:"One feature per line."});
    addField("Architecture", entry.structure.map(([a, b]) => a + " | " + b).join("\n"), v => {
      entry.structure = v.split("\n").filter(Boolean).map(line => {
        const [a, ...b] = line.split("|");
        return [a.trim(), b.join("|").trim()]
      })
    }, {multiline:true, help:"Use one step per line, with a vertical bar between its name and explanation."});
  } else{
    addField("Topic", entry.topic, v => entry.topic = v);
    addField("Opening paragraph", entry.intro, v => entry.intro = v, {multiline:true});
    const rel = document.createElement("select"), l = document.createElement("label");
    l.textContent = "Related project";
    l.htmlFor = "related";
    rel.id = "related";
    draft.projects.forEach(p => rel.add(new Option(p.title, p.id, false, p.id === entry.project)));
    rel.onchange = () => {
      entry.project = rel.value;
      save();
    };
    fields.append(l, rel);
    for (const [i, section] of entry.sections.entries()){
      addField("Section " + (i + 1) + " heading", section[0], v => section[0] = v);
      addField("Section " + (i + 1) + " text", section[1], v => section[1] = v, {multiline:true, rows:4});
    }
    const add = document.createElement("button");
    add.type = "button";
    add.className = "secondary";
    add.textContent = "Add section";
    add.onclick = () => {
      entry.sections.push(["", ""]);
      save();
      render();
    };
    fields.append(add);
  }
}
$("edit-type").onchange = e => {
  type = e.target.value;
  index = 0;
  render();
};
$("edit-record").onchange = e => {
  index = Number(e.target.value);
  render();
};
$("new-entry").onclick = () => {
  const id = (type === "projects"?"project-":"note-") + Date.now().toString(36);
  const entry = type === "projects"?{
    id,
    title:"New project",
    kind:"Project",
    category:"Engineering",
    art:"field",
    description:"",
    overview:"",
    stack:[],
    features:[],
    structure:[],
    challenge:"",
    solution:"",
    learning:"",
    next:""
  }:{id, title:"New note", topic:"Engineering", intro:"", project:draft.projects[0].id, sections:[["", ""]]};
  list().push(entry);
  index = list().length-1;
  save();
  render();
  fields.querySelector("input")?.focus();
};
function download(name, text, mime){
  const url = URL.createObjectURL(new Blob([text], {type:mime})), a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
function deliverable(){
  const data = JSON.parse(JSON.stringify(draft));
  for (const key of ["socials", "credentials"])data.profile[key] = data.profile[key].filter(item => item.name.trim() && /^https?:\/\//i.test(item.url));
  return data;
}
$("export-content").onclick = () => {
  const data = deliverable();
  const js = [["profile", data.profile], ["projects", data.projects], ["notes", data.notes], ["activitySnapshot", activitySnapshot]].map(([name, value]) => "const " + name + " = " + JSON.stringify(value, null, 2) + ";").join("\n\n");
  download("content.js", js + "\n", "text/javascript");
  status.textContent = "Content exported. Replace dist/content.js to publish it.";
};
$("backup").onclick = () => download("Rohit-Portfolio-Draft.json", JSON.stringify(draft, null, 2), "application/json");
function validBackup(d){
  const strings = (list) => Array.isArray(list) && list.every(s => typeof s === "string");
  const pairs = list => Array.isArray(list) && list.every(p => Array.isArray(p) && p.length === 2 && strings(p));
  const urls = list => Array.isArray(list) && list.every(s => typeof s?.name === "string" && typeof s?.url === "string");
  const ids = list => new Set(list.map(v => v.id)).size === list.length && list.every(v => typeof v.id === "string" && /^[a-z0-9-]+$/.test(v.id));
  return d?.version === 1 && typeof d.profile?.github === "string" && typeof d.profile?.email === "string" && urls(d.profile.socials) && urls(d.profile.credentials)
    && Array.isArray(d.profile.tracks) && d.profile.tracks.every(t => typeof t?.title === "string" && typeof t.file === "string")
    && Array.isArray(d.projects) && d.projects.length > 0 && ids(d.projects) && d.projects.every(p => typeof p.title === "string" && strings(p.stack) && strings(p.features) && pairs(p.structure))
    && Array.isArray(d.notes) && ids(d.notes) && d.notes.every(n => typeof n.title === "string" && pairs(n.sections) && d.projects.some(p => p.id === n.project));
}
$("restore").onchange = async e => {
  try{
    const file = e.target.files[0];
    if (!file)return;
    if (file.size > 2e6)throw new Error();
    const data = JSON.parse(await file.text());
    if (!validBackup(data))throw new Error();
    draft = withDefaults(data);
    index = 0;
    save();
    render();
  }
  catch{
    status.textContent = "That file is not a valid portfolio draft backup.";
  }
  e.target.value = "";
};
$("preview-draft").onclick = e => {
  if (!save())e.preventDefault();
};
render();
