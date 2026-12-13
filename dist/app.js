"use strict";
const byId = id => document.getElementById(id);
const iconPaths = {
  menu:'<path d="M3 8h18M3 16h18"/>',
  upRight:'<path d="M5 19 19 5M5 5h14v14"/>',
  down:'<path d="M12 3v18m-7-7 7 7 7-7"/>',
  chevron:'<path d="m6 9 6 6 6-6"/>',
  pin:'<path d="M19 10c0 5-7 11-7 11s-7-6-7-11a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  moon:'<path d="M20.4 14.4A8.5 8.5 0 0 1 9.6 3.6a8.5 8.5 0 1 0 10.8 10.8Z"/>',
  audio:'<path d="M4 10v4m4-8v12m4-16v20m4-16v12m4-8v4"/>',
  pause:'<path d="M9 5v14m6-14v14" stroke-width="2.7"/>',
  play:'<path d="m8 5 11 7-11 7Z"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',
  rotate:'<path d="M5 8a8 8 0 1 1-1 7M5 3v5h5"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  github:'<path d="M8 20c-4 .8-4-2.4-5.5-2.7M16 22v-3.5c0-1 .2-1.8-.6-2.5 3.8-.4 6-2.2 6-5.8 0-1.4-.5-2.7-1.4-3.6.2-.8.2-2.3-.2-3.4-1.5 0-2.8 1-3.5 1.3a13 13 0 0 0-7 0C8.2 3.8 7.1 3.2 5.8 3.2c-.5 1.2-.5 2.6-.2 3.4-1 .9-1.5 2.2-1.5 3.6 0 3.6 2.2 5.4 5.9 5.8-.7.6-.8 1.3-.8 2.5V22"/>',
  book:'<path d="M4 4h13a2 2 0 0 1 2 2v14H6a2 2 0 0 1-2-2V4Zm0 12h15M8 8h7"/>',
  pulse:'<path d="M2 12h5l3-8 4 16 3-8h5"/>',
  layers:'<path d="m3 8 9-5 9 5-9 5Zm0 4 9 5 9-5M3 16l9 5 9-5"/>',
  quote:'<path d="M4 8h7v7l-4 4m-3-4h7m3-7h7v7l-4 4m-3-4h7"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  previous:'<path d="M5 5v14m13-14L8 12l10 7Z"/>',
  next:'<path d="M19 5v14M6 5l10 7-10 7Z"/>',
  volume:'<path d="M3 9h4l5-4v14l-5-4H3Zm13 0c2 2 2 4 0 6m3-9c4 4 4 8 0 12"/>',
  muted:'<path d="M3 9h4l5-4v14l-5-4H3Zm13 0 5 6m0-6-5 6"/>'
};
window.renderIcons = (root = document) => {
  for (const el of root.querySelectorAll("[data-icon]")){
    const p = iconPaths[el.dataset.icon];
    if (p)el.innerHTML = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">' + p + '</svg>';
  }
};
const safeHref = value => /^(https?:\/\/|mailto:|#|assets\/)/i.test(value || "") ? escapeText(value) : "#";
const link = (label, url, cls = "more") => '<a class="' + cls + '" href="' + safeHref(url) + '">' + escapeText(label) + '</a>';
const safeStore = {
  get(key){
    try{
      return localStorage.getItem(key)
    } catch{
      return null
    }
  },
  set(key, value){
    try{
      localStorage.setItem(key, value)
    } catch{}
  }
};
const contactEmail = byId("contact-email");
contactEmail.href = "mailto:" + profile.email;
for (const el of document.querySelectorAll('a[download][href$=".pdf"]'))el.href = profile.resume;
byId("socials").innerHTML = profile.socials.filter(s => s.name && s.url).map(s => link(s.name, s.url, "")).join("") + link(profile.email, "mailto:" + profile.email, "");
byId("credentials").innerHTML = profile.credentials.filter(c => c.name && c.url).map(c => link(c.name, c.url)).join(" ");
byId("current-work").textContent = profile.current;
for (const el of document.querySelectorAll("[data-profile]")) {
  const value = profile[el.dataset.profile];
  if (typeof value === "string") el.textContent = value;
}
for (const [id, html] of Object.entries(profileSections(profile))) {
  const container = byId(id);
  if (container) container.innerHTML = html;
}
const clockFormat = new Intl.DateTimeFormat("en-GB", {timeZone:"Asia/Kolkata", hour:"2-digit", minute:"2-digit", hourCycle:"h23"});
function clock(){
  const now = new Date();
  byId("clock").textContent = clockFormat.format(now) + " IST";
  byId("clock").dateTime = now.toISOString();
}
clock();
setInterval(clock, 15000);
function updateTheme(){
  const light = document.documentElement.dataset.theme === "light", button = byId("theme");
  button.firstElementChild.dataset.icon = light?"moon":"sun";
  button.setAttribute("aria-label", light?"Switch to dark theme":"Switch to light theme");
  button.title = button.getAttribute("aria-label");
  window.renderIcons(button);
  document.querySelector('meta[name="theme-color"]').content = light?"#f8f7fc":"#0a090d";
  document.dispatchEvent(new Event("palettechange"));
}
byId("theme").addEventListener("click", () => {
  const next = document.documentElement.dataset.theme === "dark"?"light":"dark";
  document.documentElement.dataset.theme = next;
  safeStore.set("rm.theme", next);
  updateTheme();
});
updateTheme();
const menu = byId("menu");
const navigation = byId("navigation");
function setMenu(open) {
  menu.setAttribute("aria-expanded", String(open));
  menu.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  menu.firstElementChild.dataset.icon = open ? "close" : "menu";
  navigation.classList.toggle("is-open", open);
  window.renderIcons(menu);
}
menu.onclick = () => setMenu(!navigation.classList.contains("is-open"));
document.addEventListener("click", event => {
  if (navigation.classList.contains("is-open") && !event.composedPath().includes(menu)) setMenu(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && navigation.classList.contains("is-open")) {
    setMenu(false);
    menu.focus();
  }
});
const glyphs = {field:"F.", career:"C.", latency:"P95", queue:"Q."};
function visual(p){
  const inside = p.image?'<img src="' + safeHref(p.image) + '" alt="' + escapeText(p.imageAlt) + '" decoding="async">':'<span class="glyph" aria-hidden="true">' + escapeText(glyphs[p.art] || p.title[0]) + '</span>';
  return '<div class="project-visual visual-' + escapeText(p.art) + '">' + inside + '</div>';
}
function toolAnchor(p){
  return p.id === "latency-lens"?"#latency-tool":"#queue-tool"
}
function projectCard(p){
  const detail = "#project/" + p.id;
  const isLab = p.kind === "Lab";
  const destination = isLab ? toolAnchor(p) : p.demo;
  const launch = destination
    ? '<a class="launch" href="' + safeHref(destination) + (isLab ? '"' : '" target="_blank" rel="noopener"') +
      ' aria-label="' + (isLab ? "Try " : "Open live demo of ") + escapeText(p.title) +
      '"><i data-icon="upRight"></i></a>' : "";
  const tags = p.stack.slice(0, 3).map(item => '<span class="chip">' + escapeText(item) + '</span>').join("");
  return '<article class="project-card">' +
    '<a class="visual-link" tabindex="-1" aria-hidden="true" href="' + detail + '">' + visual(p) + '</a>' +
    '<div class="project-info"><div class="project-name"><h3>' + link(p.title, detail, "") +
    '</h3>' + launch + '</div><p>' + escapeText(p.description) + '</p><div class="chips">' + tags +
    '</div><div class="links">' + link("Case study", detail, "source-link") +
    (destination && !isLab ? '<a class="source-link" href="' + safeHref(destination) + '" target="_blank" rel="noopener">Live demo ↗</a>' : "") +
    (p.source ? link("GitHub", p.source, "source-link") : "") + '</div></div></article>';
}
function minutes(n){
  const words = [n.intro, ...n.sections.flat()].join(" ").split(/\s+/).length;
  return Math.max(1, Math.ceil(words/180)) + " min read";
}
function noteRow(n){
  return '<a class="note-row" href="#note/' + n.id + '"><small>' + escapeText(n.topic) + '</small><strong>' + escapeText(n.title) + '</strong><small class="note-time">' + minutes(n) + '</small></a>';
}
byId("projects").innerHTML = projects.filter(p => p.featured).map(projectCard).join("");
byId("home-notes").innerHTML = notes.map(noteRow).join("");
const heading = (category, title, description = "") => '<p class="eyebrow"><b></b>' + escapeText(category) + '</p><h1 class="page-title">' + escapeText(title) + '<span>.</span></h1>' + (description?'<p class="dek">' + escapeText(description) + '</p>':"");
const back = (text, url) => link(text, url, "back");
function displayArchive(page){
  page.innerHTML = back("Portfolio home", "#top") + heading("Work", "Project archive", "Explore the software, university work, and small experiments behind this portfolio.") +
    '<div class="archive-tools" role="group" aria-label="Filter projects by type"><button class="filter" data-filter="All" aria-pressed="true">All</button><button class="filter" data-filter="Project" aria-pressed="false">Projects</button><button class="filter" data-filter="Lab" aria-pressed="false">Lab</button><label class="sr-only" for="archive-search">Search projects by name, topic or technology</label><input type="search" id="archive-search" class="archive-search" placeholder="Search projects or technologies"></div><p id="archive-total" class="sr-only" aria-live="polite"></p><div id="archive-results" class="archive-grid"></div>';
  let type = "All";
  const filters = [...page.querySelectorAll(".filter")], query = byId("archive-search");
  function filter(){
    const q = query.value.trim().toLowerCase();
    const filtered = projects.filter(p => (type === "All" || p.kind === type) && [p.title, p.category, p.description, ...p.stack].join(" ").toLowerCase().includes(q));
    byId("archive-results").innerHTML = filtered.length?filtered.map(projectCard).join(""):'<p class="muted">No matching projects. Try another search or filter.</p>';
    window.renderIcons(byId("archive-results"));
    byId("archive-total").textContent = filtered.length + " results";
    filters.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.filter === type)));
  }
  for (const b of filters)b.onclick = () => {
    type = b.dataset.filter;
    filter()
  };
  query.oninput = filter;
  filter();
}
function displayProject(page, p){
  const next = projects[(projects.indexOf(p) + 1)%projects.length];
  const action = p.kind === "Lab"?link("Try experiment", toolAnchor(p), "primary"):p.demo?'<a class="primary" href="' + safeHref(p.demo) + '" target="_blank" rel="noopener">Open live demo <i data-icon="upRight"></i></a>':"";
  const block = (t, body) => '<h2>' + t + '</h2><p>' + escapeText(body) + '</p>';
  page.innerHTML = back("All projects", "#archive") + '<div class="case-lead"><div>' + heading(p.category, p.title, p.description) + '<div class="actions">' + action + (p.source?link("GitHub source", p.source, action?"secondary":"primary"):"") + '</div></div>' + visual(p) + '</div><div class="case-grid"><div>' + block("Overview", p.overview) + '<h2>What you can do</h2><ul>' + p.features.map(f => '<li>' + escapeText(f) + '</li>').join("") + '</ul>' + block("The challenge", p.challenge) + block("Implementation", p.solution) + '</div><aside><h2>Technology</h2><div class="chips">' + p.stack.map(s => '<span class="chip">' + escapeText(s) + '</span>').join("") + '</div><details class="flow"><summary>How the pieces fit together</summary><div><ol>' + p.structure.map(([t, v]) => '<li><strong>' + escapeText(t) + '.</strong> ' + escapeText(v) + '</li>').join("") + '</ol></div></details>' + block("What I learned", p.learning) + block("Next experiment", p.next) + '</aside></div><div class="case-nav">' + (p.note?link("Read the build note", "#note/" + p.note):"") + link("Next project · " + next.title, "#project/" + next.id) + link("Back to the archive", "#archive") + '</div>';
}
function displayNote(page, n){
  const project = projects.find(p => p.id === n.project);
  page.innerHTML = back("All journal notes", "#journal") + '<article class="reading"><p class="eyebrow"><b></b>' + escapeText(n.topic) + ' · ' + minutes(n) + '</p><h1 class="page-title">' + escapeText(n.title) + '</h1><p class="dek">' + escapeText(n.intro) + '</p>' + n.sections.map(([t, b]) => '<h2>' + escapeText(t) + '</h2><p>' + escapeText(b) + '</p>').join("") + '<div class="case-nav">' + link("Explore " + project.title, "#project/" + project.id) + link("All writing", "#journal") + '</div></article>';
}
function siteInfo(page){
  page.innerHTML = back("Portfolio home", "#top") + '<div class="site-body">' + heading("Colophon", "About this site") + '<p>I’m Rohit Moradiya. The featured project images come from the applications themselves. The listening room plays a shared film soundtrack playlist through YouTube or Spotify. The music desk lets me add audio and publish playlist changes.</p><h2>Data and type</h2><p>The contribution calendar uses the public GitHub profile, with a dated snapshot when live data is unavailable. Inter and Instrument Serif are distributed under the SIL Open Font License.</p><div class="links">' + link("Inter license", "assets/Inter-LICENSE.txt") + link("Instrument Serif license", "assets/InstrumentSerif-LICENSE.txt") + link("GitHub profile", profile.github) + '</div><h2>Editable source</h2><p>Use the editing desk to change project copy, journal notes and contact information. Preview a draft on your device or export the updated content for GitHub. The source ZIP includes the website and Render setup.</p><div class="case-nav"><a class="primary" href="editor.html">Open editing desk</a><a class="more" href="assets/Rohit-Portfolio.zip" download>Download editable site</a>' + link("Contact Rohit", "#contact") + '</div></div>';
  if (location.protocol === "file:")page.querySelector('a[download]')?.remove();
}
const sections = ["top", "work", "experience", "skills", "lab", "about", "listening", "contact", "latency-tool", "queue-tool"];
let initial = true;
function showRoute(){
  const hash = location.hash.slice(1) || "top", parts = hash.split("/"), view = parts[0], page = byId("subpage");
  const home = sections.includes(hash), project = view === "project" && projects.find(p => p.id === parts[1]), note = view === "note" && notes.find(n => n.id === parts[1]);
  byId("home").hidden = !home;
  page.hidden = home;
  let title = "Engineering portfolio";
  if (!home){
    if (view === "archive"){
      displayArchive(page);
      title = "Project archive"
    }
    else if (view === "journal"){
      page.innerHTML = back("Portfolio home", "#top") + heading("Writing", "Field journal", "Short engineering notes from my projects.") + notes.map(noteRow).join("");
      title = "Field journal"
    }
    else if (project){
      displayProject(page, project);
      title = project.title
    }
    else if (note){
      displayNote(page, note);
      title = note.title
    }
    else if (view === "site"){
      siteInfo(page);
      title = "Site information"
    }
    else{
      page.innerHTML = heading("Navigation", "Page unavailable") + link("Return home", "#top", "primary");
    }
    window.scrollTo({top:0, behavior:"instant"});
    if (!initial)page.focus({preventScroll:true});
  } else if (location.hash){
    requestAnimationFrame(() => {
      const el = byId(hash);
      el?.scrollIntoView({block:"start", behavior:"auto"});
    });
  }
  const navTarget = project || view === "archive"?"#work":note || view === "journal"?"#journal":"#" + view;
  for (const a of document.querySelectorAll(".mast nav a")){
    if (a.hash === navTarget)a.setAttribute("aria-current", "location");else a.removeAttribute("aria-current");
  }
  document.title = title + " · Rohit Moradiya";
  if (!home) window.renderIcons(page);
  initial = false;
}
window.addEventListener("hashchange", showRoute);
showRoute();
function stats(){
  const tokens = byId("samples").value.split(",").map(v => v.trim());
  const nums = tokens.map(Number).sort((a, b) => a-b);
  const bars = byId("sample-bars");
  bars.replaceChildren();
  if (tokens.some(v => !v) || nums.some(v => !Number.isFinite(v) || v < 0)){
    byId("stats").textContent = "Enter nonnegative numbers separated by commas.";
    return;
  }
  const n = nums.length, mid = Math.floor(n/2);
  const median = n%2?nums[mid]:nums[mid-1]/2 + nums[mid]/2;
  const p95 = nums[Math.ceil(n * .95)-1], max = nums[n-1] || 1;
  const count = Math.min(48, n);
  for (let i = 0;i < count;i++){
    const x = nums[Math.round(i * (n-1)/Math.max(1, count-1))], b = document.createElement("span");
    b.style.height = Math.max(6, Math.round(x/max * 100)) + "%";
    bars.append(b);
  }
  byId("stats").textContent = "Median " + median.toLocaleString("en", {maximumFractionDigits:6}) + " ms · P95 " + p95.toLocaleString("en", {maximumFractionDigits:6}) + " ms";
}
function queue(){
  const n = Number(byId("workers").value), waves = Math.ceil(120/n);
  byId("worker-count").textContent = n;
  byId("queue").textContent = waves * 2 + " seconds · " + waves + " waves";
  byId("worker-viz").innerHTML = Array.from({length:12}, (_, i) => i < n?'<span class="on"></span>':'<span></span>').join("");
}
byId("samples").addEventListener("input", stats);
byId("workers").addEventListener("input", queue);
stats();
queue();
const questions = [
  ["How can a meeting assistant tell who needs the answer?", "cuepoint"],
  ["How can a checkout succeed when its SMS fails?", "causachain"],
  ["What could a race engineer know three laps before a stop?", "pitwindow"],
  ["What changes when two electricity markets share the same baseline?", "gridpulse"]
];
function question(index){
  const [text, id] = questions[index];
  byId("question-text").textContent = text;
  const a = byId("question-link");
  a.href = "#project/" + id;
  a.textContent = "Explore " + projects.find(p => p.id === id).title;
  [...byId("question-dots").children].forEach((b, i) => b.setAttribute("aria-pressed", String(i === index)));
}
questions.forEach(([text], i) => {
  const b = document.createElement("button");
  b.title = text;
  b.setAttribute("aria-label", "Show question " + (i + 1));
  b.onclick = () => question(i);
  byId("question-dots").append(b);
});
question(0);
window.renderIcons();
for (const d of document.querySelectorAll("dialog")){
  d.querySelector(".closer").onclick = () => d.close();
  d.addEventListener("click", e => {
    if (e.target !== d)return;
    const b = d.getBoundingClientRect();
    if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom)d.close()
  });
}
function localInput(date){
  return new Date(date.getTime()-date.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}
function prepareCall(){
  const dialog = byId("call-dialog"), form = byId("call-form"), when = byId("when"), result = byId("call-result");
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || "local time";
  byId("timezone").textContent = "(" + timezone + ")";
  byId("call-open").onclick = () => {
    if (/^https:\/\//.test(profile.bookingUrl)){
      location.assign(profile.bookingUrl);
      return;
    }
    when.min = localInput(new Date(Date.now() + 60000));
    when.setCustomValidity("");
    result.hidden = true;
    dialog.showModal();
  };
  form.addEventListener("input", () => {
    when.setCustomValidity("");
    result.hidden = true;
  });
  form.onsubmit = e => {
    e.preventDefault();
    const time = new Date(when.value), duration = Number(byId("duration").value), topic = byId("purpose").value;
    if (!Number.isFinite(time.getTime()) || time <= new Date()){
      when.setCustomValidity("Choose a future date and time.");
      when.reportValidity();
      return;
    }
    const local = time.toLocaleString(undefined, {dateStyle:"long", timeStyle:"short"});
    const india = time.toLocaleString("en-IN", {timeZone:"Asia/Kolkata", dateStyle:"long", timeStyle:"short"});
    const body = "Hi Rohit,\n\nI’d like to discuss " + topic.toLowerCase() + ". Would " + local + " (" + timezone + "), " + india + " (India time), work for a " + duration + "-minute call?\n\nPlease confirm a time that works for you.";
    const url = "mailto:" + profile.email + "?subject=" + encodeURIComponent(topic + " · call request") + "&body=" + encodeURIComponent(body);
    result.replaceChildren();
    const p = document.createElement("p");
    p.textContent = "Proposed time in India: " + india + ". Send the draft to request confirmation.";
    const send = document.createElement("a");
    send.className = "primary";
    send.href = url;
    send.textContent = "Open email draft";
    result.append(p, send);
    result.hidden = false;
    send.focus();
  };
}
prepareCall();
const DAY = 86400000;
const toDay = s => new Date(s + "T00:00:00Z");
const dayKey = d => d.toISOString().slice(0, 10);
const prettyDay = new Intl.DateTimeFormat("en-GB", {timeZone:"UTC", day:"numeric", month:"short", year:"numeric"});
const monthName = new Intl.DateTimeFormat("en-GB", {timeZone:"UTC", month:"short"});
function paintCalendar(data, origin){
  const heat = byId("heatmap"), months = byId("heat-months");
  heat.replaceChildren();
  months.replaceChildren();
  const start = toDay(data.start), end = toDay(data.end), offset = start.getUTCDay(), days = [];
  for (let i = 0;i < offset;i++)heat.append(document.createElement("span"));
  let total = 0, previousMonth = -1, lastMonthWeek = -8;
  for (let ms = start.getTime();ms <= end.getTime();ms += DAY){
    const date = new Date(ms), key = dayKey(date), n = data.counts[key] || 0, week = Math.floor((days.length + offset)/7);
    if (date.getUTCMonth() !== previousMonth){
      const awayFromEdge = (end.getTime()-ms)/DAY >= 13;
      if (week-lastMonthWeek >= 3 && awayFromEdge){
        const label = document.createElement("span");
        label.style.gridColumn = String(week + 1);
        label.textContent = monthName.format(date);
        months.append(label);
        lastMonthWeek = week;
      }
      previousMonth = date.getUTCMonth();
    }
    const b = document.createElement("button"), label = prettyDay.format(date) + " · " + n + " contribution" + (n === 1?"":"s");
    b.className = "day";
    b.dataset.level = n === 0?0:n === 1?2:n === 2?3:4;
    b.tabIndex = -1;
    b.title = label;
    b.setAttribute("aria-label", label);
    function read(){
      byId("day-readout").textContent = label;
    }
    b.addEventListener("pointerenter", read);
    b.addEventListener("click", read);
    b.addEventListener("focus", () => {
      for (const old of heat.querySelectorAll('[tabindex="0"]'))old.tabIndex = -1;
      b.tabIndex = 0;
      read()
    });
    const index = days.length;
    b.onkeydown = e => {
      const delta = {ArrowLeft:-7, ArrowRight:7, ArrowUp:-1, ArrowDown:1};
      let target = index;
      if (e.key in delta)target += delta[e.key];else if (e.key === "Home")target = 0;else if (e.key === "End")target = days.length-1;else return;
      e.preventDefault();
      days[Math.max(0, Math.min(days.length-1, target))].focus();
    };
    days.push(b);
    heat.append(b);
    total += n;
  }
  if (!days.length)return;
  const last = days[days.length-1];
  last.tabIndex = 0;
  byId("day-readout").textContent = last.title;
  byId("activity-summary").textContent = total + " contributions in the displayed period.";
  byId("activity-source").textContent = origin + " · through " + prettyDay.format(end);
  const scroller = heat.parentElement;
  scroller.scrollLeft = scroller.scrollWidth;
}
function validateContributionSet(payload){
  if (!Array.isArray(payload?.contributions))return null;
  const rows = payload.contributions.slice().sort((a, b) => String(a.date).localeCompare(String(b.date)));
  if (rows.length < 360 || rows.length > 375)return null;
  const counts = {};
  for (let i = 0;i < rows.length;i++){
    const d = rows[i];
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d.date) || !Number.isInteger(d.count) || d.count < 0 || !Number.isFinite(toDay(d.date).getTime()) || dayKey(toDay(d.date)) !== d.date)return null;
    if (i && toDay(d.date)-toDay(rows[i-1].date) !== DAY)return null;
    if (d.count)counts[d.date] = d.count;
  }
  const end = rows[rows.length-1].date;
  if (end < activitySnapshot.end || toDay(end).getTime() > Date.now() + DAY)return null;
  return {start:rows[0].date, end, counts};
}
async function refreshCalendar(){
  paintCalendar(activitySnapshot, "Saved GitHub snapshot");
  const cacheKey = "rm.calendar.v2." + profile.github.split("/").pop();
  let cached = null;
  try{
    cached = JSON.parse(safeStore.get(cacheKey))
  } catch{}
  if (cached){
    const data = validateContributionSet(cached.payload);
    if (data){
      paintCalendar(data, "Cached GitHub calendar");
      if (Date.now()-cached.at < 3600000)return;
    }
  }
  if (location.protocol === "file:")return;
  const controller = new AbortController(), timer = setTimeout(() => controller.abort(), 8000);
  try{
    const user = encodeURIComponent(profile.github.split("/").filter(Boolean).pop());
    const response = await fetch("https://github-contributions-api.jogruber.de/v4/" + user + "?y=last", {signal:controller.signal, credentials:"omit", referrerPolicy:"no-referrer"});
    if (!response.ok)return;
    const payload = await response.json(), data = validateContributionSet(payload);
    if (data){
      paintCalendar(data, "GitHub calendar");
      safeStore.set(cacheKey, JSON.stringify({at:Date.now(), payload}));
    }
  } catch{} finally{
    clearTimeout(timer)
  }
}
refreshCalendar();
