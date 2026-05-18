# Yan Yi Ge Studio

Static website scaffold for **Yan Yi Ge Studio**.

The site is intentionally empty of project content. It keeps the visual structure, navigation, blank project indexes, and blank detail pages ready for future images and text.

## Live URLs

- Main Vercel site: <https://yan-yi-ge-studio.vercel.app/>
- Shanghai / mainland-friendly EdgeOne preview: <https://mcp.edgeone.site/share/b0k2cI65kqz7sssyPvhS->
- GitHub Pages: <https://jerry-812.github.io/yanyigestudio/>

## Structure

- `index.html` - current page
- `projects/` - project index and blank project detail pages
- `objects/` - objects / prints index and blank detail pages
- `public/` - public projects index and blank detail pages
- `biography.html`, `contact.html`, `publications.html`, `selectedpress.html` - blank info pages
- `stylesUpdate.css` - site styling
- `tools/build-site.mjs` - static page generator

## Regenerate Pages

```bash
node tools/build-site.mjs
```

GitHub Pages serves the static files from the repository root.
