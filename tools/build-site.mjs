import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();

const navPrimary = [
  { label: "projects", href: "projects/projects.html", key: "projects" },
  { label: "objects / prints", href: "objects/objectsprints.html", key: "objects" },
  { label: "public projects", href: "public/public.html", key: "public" },
];

const navSecondary = [
  { label: "biography", href: "biography.html", key: "biography" },
  { label: "contact", href: "contact.html", key: "contact" },
  { label: "publications", href: "publications.html", key: "publications" },
  { label: "selected press", href: "selectedpress.html", key: "press" },
];

const categories = [
  {
    key: "projects",
    label: "projects",
    dir: "projects",
    indexFile: "projects.html",
    itemLabel: "project",
    navClass: "",
    count: 42,
    startYear: 2026,
  },
  {
    key: "objects",
    label: "objects / prints",
    dir: "objects",
    indexFile: "objectsprints.html",
    itemLabel: "object / print",
    navClass: "objects",
    count: 24,
    startYear: 2026,
  },
  {
    key: "public",
    label: "public projects",
    dir: "public",
    indexFile: "public.html",
    itemLabel: "public project",
    navClass: "public",
    count: 20,
    startYear: 2026,
  },
];

const flatPages = [
  {
    key: "biography",
    title: "biography",
    file: "biography.html",
  },
  {
    key: "contact",
    title: "contact",
    file: "contact.html",
  },
  {
    key: "publications",
    title: "publications",
    file: "publications.html",
  },
  {
    key: "press",
    title: "selected press",
    file: "selectedpress.html",
  },
];

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function prefixForDepth(depth) {
  return depth === 0 ? "" : "../";
}

function makeItems(category) {
  return Array.from({ length: category.count }, (_, index) => {
    const number = String(index + 1).padStart(2, "0");
    const slugBase = category.itemLabel.replaceAll(" / ", "_").replaceAll(" ", "_");
    const year = category.startYear - Math.floor(index / 2);

    return {
      title: `${category.itemLabel} ${number}`,
      slug: `${slugBase}_${number}`,
      year,
      seed: category.startYear * 100 + index + category.count,
    };
  });
}

for (const category of categories) {
  category.items = makeItems(category);
}

function renderLeftNav(depth, activeKey) {
  const prefix = prefixForDepth(depth);
  const list = (items, extraClass = "") => `
    <ul class="LeftMainColumn ${extraClass}">
      ${items
        .map((item) => {
          const active = activeKey === item.key ? ' class="active"' : "";
          return `<li${active}><a href="${prefix}${item.href}" target="_top">${item.label}</a><br /></li>`;
        })
        .join("\n")}
    </ul>`;

  return `
    ${list(navPrimary, "IndexMain")}
    ${list(navSecondary)}`;
}

function renderRightNav(category, activeSlug = "") {
  if (!category) return "";
  return `
    <ul class="RightMainColumn items ${category.navClass}">
      ${category.items
        .map((item) => {
          const active = activeSlug === item.slug ? ' class="active"' : "";
          return `<li${active}><span class="dates">&nbsp;</span> <a href="./${item.slug}.html" target="_top">${escapeHtml(item.title)}</a></li>`;
        })
        .join("\n")}
    </ul>`;
}

function renderSubnav({ title, venue = "", dates = "", location = "", anchors = "" }) {
  return `
    <div class="subnav">
      <span class="project-title">${title}</span>
      <span class="venue">${venue}</span>
      <span class="project-dates">${dates}</span>
      <span class="location">${location}</span>
      <span class="LeftMainColumn anchor-links">${anchors}</span>
    </div>`;
}

function renderShell({ depth = 0, activeKey = "", category = null, activeSlug = "", title, content, bodyClass = "" }) {
  const prefix = prefixForDepth(depth);
  const pageTitle = title ? `${title} | Yan Yi Ge Studio` : "Yan Yi Ge Studio";

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(pageTitle)}</title>
  <meta name="description" content="Official website of Yan Yi Ge Studio." />
  <link href="${prefix}stylesUpdate.css" rel="stylesheet" />
</head>
<body class="${bodyClass}">
  <a id="top"></a>
  <div class="container">
    <nav class="site-nav">
      <header>
        <h1><a href="${prefix}index.html">YAN YI GE <span>studio</span></a></h1>
      </header>
      ${renderLeftNav(depth, activeKey)}
      ${renderRightNav(category, activeSlug)}
    </nav>

    <main class="content">
      ${content}
    </main>
  </div>
  <script src="${prefix}js/main.js"></script>
</body>
</html>
`;
}

function blankBlock(className = "") {
  return `<article class="blank-block ${className}" aria-hidden="true"></article>`;
}

function renderHome() {
  const content = `
    ${renderSubnav({ title: "current" })}
    ${blankBlock("home-blank")}`;

  return renderShell({
    depth: 0,
    activeKey: "",
    title: "current",
    content,
    bodyClass: "home",
  });
}

function renderFlatPage(page) {
  const content = `
    ${renderSubnav({ title: page.title })}
    ${blankBlock("page-blank")}`;

  return renderShell({
    depth: 0,
    activeKey: page.key,
    title: page.title,
    content,
    bodyClass: page.key,
  });
}

function renderCategoryIndex(category) {
  const content = `
    ${renderSubnav({ title: category.label })}
    <article class="index ${category.key}">
      ${category.items
        .map(
          (item) => `
        <a class="work-thumb" href="./${item.slug}.html" aria-label="${escapeHtml(item.title)}"></a>`
        )
        .join("\n")}
    </article>`;

  return renderShell({
    depth: 1,
    activeKey: category.key,
    category,
    title: category.label,
    content,
    bodyClass: category.key,
  });
}

function renderDetailPage(category, item) {
  const content = `
    ${renderSubnav({
      title: escapeHtml(item.title),
    })}
    ${blankBlock("detail-blank")}`;

  return renderShell({
    depth: 1,
    activeKey: category.key,
    category,
    activeSlug: item.slug,
    title: item.title,
    content,
    bodyClass: `${category.key} detail`,
  });
}

async function writeHtml(relativePath, html) {
  const destination = path.join(root, relativePath);
  await mkdir(path.dirname(destination), { recursive: true });
  await writeFile(destination, html, "utf8");
}

async function main() {
  await writeHtml("index.html", renderHome());

  for (const page of flatPages) {
    await writeHtml(page.file, renderFlatPage(page));
  }

  for (const category of categories) {
    await writeHtml(path.join(category.dir, category.indexFile), renderCategoryIndex(category));

    for (const item of category.items) {
      await writeHtml(path.join(category.dir, `${item.slug}.html`), renderDetailPage(category, item));
    }
  }
}

await main();
