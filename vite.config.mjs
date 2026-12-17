import { readdirSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const imageDirectory = new URL('./public/images/events/', import.meta.url);
const folders = ['white-gold', 'gold', 'white-style', 'other'];

function imagePaths(folder = '') {
  const directory = new URL(folder ? folder + '/' : './', imageDirectory);
  return readdirSync(directory, { withFileTypes: true })
    .filter(entry => entry.isFile() && /\.(avif|gif|jpe?g|png|webp)$/i.test(entry.name))
    .map(entry => folder ? folder + '/' + entry.name : entry.name)
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
}

export default defineConfig({
  plugins: [react(), tailwindcss()],
  define: {
    __GALLERY_IMAGES__: JSON.stringify([...folders.flatMap(imagePaths), ...imagePaths()]),
  },
});
