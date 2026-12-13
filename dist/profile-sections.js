"use strict";
const escapeText = value => String(value).replace(/[&<>"']/g, char => ({
  "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
})[char]);

// Render and the local draft preview use the same HTML for each section.
function profileSections(data) {
  function listItems(items) {
    return items.filter(item => item.trim()).map(item => "<li>" + escapeText(item) + "</li>").join(" ");
  }
  const sections = {};
  if (Array.isArray(data.experience)) {
    sections["experience-list"] = data.experience.filter(role => role.title.trim()).map(role => {
      const metadata = [role.location, role.detail].filter(Boolean).map(escapeText).join(" · ");
      return `<article class="experience-entry">
        <div><p class="role-org">${escapeText(role.organization)}</p><h3>${escapeText(role.title)}</h3>
          <p class="role-meta">${metadata}</p></div>
        <ul class="role-highlights">${listItems(role.highlights)}</ul>
      </article>`;
    }).join("");
  }
  if (Array.isArray(data.skills)) {
    sections["skill-groups"] = data.skills.filter(group => group.title.trim()).map(group =>
      `<div class="skill-group"><h3>${escapeText(group.title)}</h3><ul role="list">${listItems(group.items)}</ul></div>`
    ).join("");
  }
  return sections;
}
