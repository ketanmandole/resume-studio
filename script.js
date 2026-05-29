const fields = {
  name: document.querySelector('[data-field="name"]'),
  title: document.querySelector('[data-field="title"]'),
  email: document.querySelector('[data-field="email"]'),
  phone: document.querySelector('[data-field="phone"]'),
  location: document.querySelector('[data-field="location"]'),
  website: document.querySelector('[data-field="website"]'),
  summary: document.querySelector('[data-field="summary"]'),
  experience: document.querySelector('[data-field="experience"]'),
  education: document.querySelector('[data-field="education"]'),
  skills: document.querySelector('[data-field="skills"]')
};

const preview = {
  name: document.getElementById("previewName"),
  title: document.getElementById("previewTitle"),
  email: document.getElementById("previewEmail"),
  phone: document.getElementById("previewPhone"),
  location: document.getElementById("previewLocation"),
  website: document.getElementById("previewWebsite"),
  summary: document.getElementById("previewSummary"),
  experience: document.getElementById("previewExperience"),
  education: document.getElementById("previewEducation"),
  skills: document.getElementById("previewSkills")
};

function safeText(value, fallback) {
  const text = value.trim();
  return text || fallback;
}

function renderLines(container, value, emptyText) {
  const lines = value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  container.innerHTML = "";

  if (!lines.length) {
    const item = document.createElement("p");
    item.textContent = emptyText;
    container.appendChild(item);
    return;
  }

  lines.forEach((line) => {
    const item = document.createElement("div");
    const [heading, ...details] = line.split(" - ");
    item.className = "timeline-item";

    const strong = document.createElement("strong");
    strong.textContent = heading;

    const span = document.createElement("span");
    span.textContent = details.join(" - ");

    item.append(strong, span);
    container.appendChild(item);
  });
}

function renderSkills(value) {
  const skills = value
    .split(",")
    .map((skill) => skill.trim())
    .filter(Boolean);

  preview.skills.innerHTML = "";

  if (!skills.length) {
    const item = document.createElement("span");
    item.textContent = "Add your skills";
    preview.skills.appendChild(item);
    return;
  }

  skills.forEach((skill) => {
    const item = document.createElement("span");
    item.textContent = skill;
    preview.skills.appendChild(item);
  });
}

function updatePreview() {
  preview.name.textContent = safeText(fields.name.value, "Your Name");
  preview.title.textContent = safeText(fields.title.value, "Your Job Title");
  preview.email.textContent = fields.email.value.trim();
  preview.phone.textContent = fields.phone.value.trim();
  preview.location.textContent = fields.location.value.trim();
  preview.website.textContent = fields.website.value.trim();
  preview.summary.textContent = safeText(fields.summary.value, "Add a short professional summary.");

  renderLines(preview.experience, fields.experience.value, "Add your work experience.");
  renderLines(preview.education, fields.education.value, "Add your education.");
  renderSkills(fields.skills.value);
}

Object.values(fields).forEach((field) => {
  field.addEventListener("input", updatePreview);
});

function getFileName(extension) {
  const name = preview.name.textContent
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "resume";

  return `${name}-resume.${extension}`;
}

function getDocumentStyles() {
  return `
    body {
      margin: 0;
      font-family: Arial, sans-serif;
      color: #17202a;
      background: #ffffff;
    }

    .resume-page {
      width: 100%;
      background: #ffffff;
      padding: 32px;
    }

    .resume-header {
      display: table;
      width: 100%;
      padding-bottom: 22px;
      border-bottom: 4px solid #0f766e;
    }

    .resume-header > div,
    .contact-list {
      display: table-cell;
      vertical-align: top;
    }

    .resume-header h2 {
      margin: 0 0 8px;
      font-size: 34px;
      line-height: 1;
    }

    .resume-header p {
      margin: 0;
      color: #134e4a;
      font-size: 17px;
      font-weight: bold;
    }

    .contact-list {
      margin: 0;
      padding: 0;
      color: #657181;
      font-size: 13px;
      list-style: none;
      text-align: right;
    }

    .contact-list li {
      margin-bottom: 6px;
    }

    .resume-section {
      margin-top: 24px;
    }

    .resume-section h3 {
      margin: 0 0 10px;
      color: #134e4a;
      font-size: 13px;
      text-transform: uppercase;
      letter-spacing: 1px;
      border-bottom: 1px solid #d8dee6;
      padding-bottom: 6px;
    }

    .resume-section p,
    .timeline-item span {
      color: #334155;
      line-height: 1.55;
    }

    .timeline-item {
      margin-bottom: 12px;
      padding-left: 12px;
      border-left: 3px solid #d9f2ef;
    }

    .timeline-item strong {
      display: block;
      margin-bottom: 4px;
    }

    .skill-list span {
      display: inline-block;
      margin: 0 6px 7px 0;
      border: 1px solid #9bd5ce;
      border-radius: 16px;
      background: #d9f2ef;
      color: #134e4a;
      padding: 6px 10px;
      font-size: 13px;
      font-weight: bold;
    }
  `;
}

function createResumeBlob() {
  updatePreview();

  const resumeHtml = document.getElementById("resumePreview").outerHTML;
  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8">
        <title>${preview.name.textContent} Resume</title>
        <style>${getDocumentStyles()}</style>
      </head>
      <body>${resumeHtml}</body>
    </html>
  `;

  return new Blob([html], { type: "application/msword;charset=utf-8" });
}

function downloadWithLink(blob) {
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);

  link.href = url;
  link.download = getFileName("doc");
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function saveResumeDocument() {
  const button = document.getElementById("downloadBtn");
  const blob = createResumeBlob();

  button.disabled = true;
  button.textContent = "Opening save...";

  try {
    if (window.showSaveFilePicker) {
      const fileHandle = await window.showSaveFilePicker({
        suggestedName: getFileName("doc"),
        types: [
          {
            description: "Word document",
            accept: {
              "application/msword": [".doc"]
            }
          }
        ]
      });
      const writable = await fileHandle.createWritable();

      await writable.write(blob);
      await writable.close();
      button.textContent = "Saved";
    } else if (window.navigator && window.navigator.msSaveOrOpenBlob) {
      window.navigator.msSaveOrOpenBlob(blob, getFileName("doc"));
    } else {
      downloadWithLink(blob);
    }
  } catch (error) {
    if (error.name !== "AbortError") {
      downloadWithLink(blob);
    }
  } finally {
    setTimeout(() => {
      button.disabled = false;
      button.textContent = "Download Resume";
    }, 700);
  }
}

document.getElementById("downloadBtn").addEventListener("click", saveResumeDocument);
updatePreview();





