import fs from 'fs';
import path from 'path';

const sourceDir = 'C:\\Users\\Bashir AL-Azaki\\.gemini\\antigravity-ide\\brain\\73d5f496-c559-447a-840c-25d207739b95';
const destDir = 'public/images/services/plumbing';

const files = fs.readdirSync(sourceDir).filter(f => f.endsWith('.png')).sort();

if (files.length > 0) {
    const promises = files.map((file) => {
        // file format: category_number_timestamp.png
        const match = file.match(/^([a-z-]+)_(\d)_/);
        if (!match) return Promise.resolve();
        
        let category = match[1];
        // Handle special mapping if needed (e.g. network -> networking)
        if (category === 'network') category = 'networking';
        
        const i = parseInt(match[2]) - 1; // 0-indexed
        
        const destCatDir = path.join('public', 'images', 'services', category);
        fs.mkdirSync(destCatDir, { recursive: true });

        const sourcePath = path.join(sourceDir, file);
        const destPath = path.join(destCatDir, `0${i + 1}.webp`);
        console.log(`Copying ${sourcePath} -> ${destPath}`);
        
        fs.copyFileSync(sourcePath, destPath);
        return Promise.resolve();
    });

    Promise.all(promises).then(() => {
        console.log('Successfully copied images to webp format.');
    }).catch(err => {
        console.error('Error copying images:', err);
    });
} else {
    console.log('No images found to copy.');
}
