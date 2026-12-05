const fs = require('fs');
const path = require('path');

const projectRoot = path.resolve(__dirname, '..');
const publicDirectory = path.join(projectRoot, 'public');
const photosDirectory = path.join(publicDirectory, 'gallery', 'photos');
const manifestPath = path.join(publicDirectory, 'gallery', 'gallery.json');
const supportedExtensions = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif', '.avif']);
const acronyms = new Set(['dse', 'gis', 'ngo', 'gps']);

if (!fs.existsSync(photosDirectory)) {
  throw new Error('Gallery photos folder not found: ' + photosDirectory);
}

const photos = fs.readdirSync(photosDirectory, { withFileTypes: true })
  .filter(entry => entry.isFile() && supportedExtensions.has(path.extname(entry.name).toLowerCase()))
  .map(entry => {
    const words = path.basename(entry.name, path.extname(entry.name))
      .replace(/[-_]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .split(' ')
      .filter(Boolean);
    const title = words.map(word => acronyms.has(word.toLowerCase())
      ? word.toUpperCase()
      : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(' ');

    return {
      src: 'gallery/photos/' + encodeURIComponent(entry.name),
      title: title || 'Dhaka School of Environment activity',
      alt: title ? 'Photo: ' + title : 'Dhaka School of Environment activity'
    };
  })
  .sort((a, b) => {
    const aFeatured = a.src.endsWith('/environmental-learning.jpg');
    const bFeatured = b.src.endsWith('/environmental-learning.jpg');
    if (aFeatured !== bFeatured) return aFeatured ? -1 : 1;
    return a.title.localeCompare(b.title);
  });

fs.writeFileSync(manifestPath, JSON.stringify(photos, null, 2) + '\n', 'utf8');
console.log('Gallery manifest updated with ' + photos.length + ' photo(s).');
