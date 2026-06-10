import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const current = [
  { stage: "Visitors", count: 48420, conversion: 100.0 },
  { stage: "Signups", count: 3876, conversion: 8.0 },
  { stage: "Activated", count: 2134, conversion: 55.1 },
  { stage: "Trial", count: 1243, conversion: 58.3 },
  { stage: "Paid", count: 498, conversion: 40.1 },
  { stage: "Retained", count: 381, conversion: 76.5 }
];

const previous = [
  { stage: "Visitors", count: 44200, conversion: 100.0 },
  { stage: "Signups", count: 3315, conversion: 7.5 },
  { stage: "Activated", count: 1757, conversion: 53.0 },
  { stage: "Trial", count: 966, conversion: 55.0 },
  { stage: "Paid", count: 367, conversion: 38.0 },
  { stage: "Retained", count: 264, conversion: 72.0 }
];

const data = {
  current,
  previous
};

const outputPath = path.join(__dirname, '..', 'funnel.json');
fs.writeFileSync(outputPath, JSON.stringify(data, null, 2));
console.log(`Successfully generated funnel data.`);
