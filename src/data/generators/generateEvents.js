import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const weeks = [
  "2024-W40", "2024-W41", "2024-W42", "2024-W43", "2024-W44", "2024-W45",
  "2024-W46", "2024-W47", "2024-W48", "2024-W49", "2024-W50", "2024-W51"
];

const featureTemplates = [
  { name: "Task Management", icon: "check-square", baseWAU: 300, adoption: 74 },
  { name: "Team Chat", icon: "message-square", baseWAU: 200, adoption: 52 },
  { name: "File Storage", icon: "folder", baseWAU: 240, adoption: 61 },
  { name: "Time Tracking", icon: "clock", baseWAU: 110, adoption: 28 },
  { name: "Reporting", icon: "bar-chart-2", baseWAU: 150, adoption: 39 },
  { name: "Integrations", icon: "puzzle", baseWAU: 130, adoption: 34 },
  { name: "API Access", icon: "code", baseWAU: 65, adoption: 17 },
  { name: "Automations", icon: "zap", baseWAU: 90, adoption: 22 }
];

const features = featureTemplates.map(feat => {
  const weekly_active_users = [];
  let currentWAU = feat.baseWAU;
  
  for (let i = 0; i < 12; i++) {
    const change = Math.floor(currentWAU * (0.015 - Math.random() * 0.03));
    currentWAU = Math.max(10, currentWAU + change + Math.floor(Math.random() * 4));
    weekly_active_users.push(currentWAU);
  }

  return {
    name: feat.name,
    icon: feat.icon,
    weekly_active_users,
    adoption_rate: feat.adoption
  };
});

const data = {
  weeks,
  features
};

const outputPath = path.join(__dirname, '..', 'events.json');
fs.writeFileSync(outputPath, JSON.stringify(data, null, 2));
console.log(`Successfully generated events.`);
