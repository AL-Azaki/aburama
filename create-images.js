import fs from 'fs';
import path from 'path';

const services = ['electrical', 'networking', 'security', 'plumbing', 'smart-home', 'finishing'];
const webpBase64 = 'UklGRjoAAABXRUJQVlA4IC4AAACyAgCdASoBAAEALmk0mk0iIiIiIgBoSygABc6WWgAA/veff/0PP8bA//LwYAAA';
const webpBuffer = Buffer.from(webpBase64, 'base64');

services.forEach(service => {
  for (let i = 1; i <= 6; i++) {
    const filename = `0${i}.webp`;
    const filePath = path.join('public', 'images', 'services', service, filename);
    fs.writeFileSync(filePath, webpBuffer);
    console.log(`Created ${filePath}`);
  }
});
console.log('Successfully created 36 service images.');
