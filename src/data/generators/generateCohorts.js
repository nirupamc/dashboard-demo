import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const cohortsList = [
  { cohort: "2024-01", label: "Jan 2024", size: 48 },
  { cohort: "2024-02", label: "Feb 2024", size: 52 },
  { cohort: "2024-03", label: "Mar 2024", size: 68 },
  { cohort: "2024-04", label: "Apr 2024", size: 61 },
  { cohort: "2024-05", label: "May 2024", size: 75 },
  { cohort: "2024-06", label: "Jun 2024", size: 70 },
  { cohort: "2024-07", label: "Jul 2024", size: 65 },
  { cohort: "2024-08", label: "Aug 2024", size: 82 },
  { cohort: "2024-09", label: "Sep 2024", size: 94 },
  { cohort: "2024-10", label: "Oct 2024", size: 88 },
  { cohort: "2024-11", label: "Nov 2024", size: 104 },
  { cohort: "2024-12", label: "Dec 2024", size: 112 }
];

const data = {
  cohorts: []
};

cohortsList.forEach((c, idx) => {
  const retention = [100];
  const productImprovement = idx * 0.01;

  const week1Retention = Math.round(78 + productImprovement * 100 - (Math.random() * 5));
  retention.push(Math.min(week1Retention, 95));

  let currentVal = retention[1];
  for (let w = 2; w < 12; w++) {
    const drop = 3 + Math.random() * 4 - productImprovement * 15;
    const nextVal = Math.round(currentVal - Math.max(1, drop));
    retention.push(Math.max(15, nextVal));
    currentVal = retention[retention.length - 1];
  }

  if (c.cohort === "2024-11") {
    for (let w = 9; w < 12; w++) retention[w] = null;
  } else if (c.cohort === "2024-12") {
    for (let w = 5; w < 12; w++) retention[w] = null;
  }

  data.cohorts.push({
    cohort: c.cohort,
    label: c.label,
    size: c.size,
    retention
  });
});

const outputPath = path.join(__dirname, '..', 'cohorts.json');
fs.writeFileSync(outputPath, JSON.stringify(data, null, 2));
console.log(`Successfully generated cohorts.`);
