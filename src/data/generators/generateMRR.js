import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const months = [
  "2023-01", "2023-02", "2023-03", "2023-04", "2023-05", "2023-06",
  "2023-07", "2023-08", "2023-09", "2023-10", "2023-11", "2023-12",
  "2024-01", "2024-02", "2024-03", "2024-04", "2024-05", "2024-06",
  "2024-07", "2024-08", "2024-09", "2024-10", "2024-11", "2024-12"
];

let mrr = 38000;
let customers = 250;
const data = [];

months.forEach((month, idx) => {
  const progress = idx / (months.length - 1);
  let baseGrowth = 0.10 - progress * 0.065; // goes from 10% to 3.5%

  let seasonality = 1.0;
  const monthNum = parseInt(month.split('-')[1]);
  if (monthNum === 12) seasonality = 0.5;
  if (monthNum === 1) seasonality = 0.7;
  if (monthNum === 3) seasonality = 1.3;
  if (monthNum === 9) seasonality = 1.25;

  const isNegativeMonth = (idx === 6 || idx === 11 || idx === 18);

  let new_mrr, expansion_mrr, contraction_mrr, churn_mrr, net_new_mrr;

  if (isNegativeMonth) {
    new_mrr = Math.round(mrr * 0.02);
    expansion_mrr = Math.round(mrr * 0.005);
    contraction_mrr = -Math.round(mrr * 0.015);
    churn_mrr = -Math.round(mrr * 0.04);
  } else {
    const growthFactor = baseGrowth * seasonality;
    new_mrr = Math.round(mrr * growthFactor);
    expansion_mrr = Math.round(mrr * (0.015 + Math.random() * 0.01));
    contraction_mrr = -Math.round(mrr * (0.005 + Math.random() * 0.005));
    const churnRate = 0.02 + Math.random() * 0.015;
    churn_mrr = -Math.round(mrr * churnRate);
  }

  net_new_mrr = new_mrr + expansion_mrr + contraction_mrr + churn_mrr;
  
  const startMRR = mrr;
  mrr += net_new_mrr;
  const arr = mrr * 12;

  const netCustChange = isNegativeMonth 
    ? -Math.round(customers * 0.02)
    : Math.round(customers * (baseGrowth * seasonality * 0.7));
  customers += netCustChange;

  data.push({
    month,
    mrr: startMRR + net_new_mrr,
    new_mrr,
    expansion_mrr,
    contraction_mrr,
    churn_mrr,
    net_new_mrr,
    arr,
    customers
  });
});

const outputPath = path.join(__dirname, '..', 'mrr.json');
fs.writeFileSync(outputPath, JSON.stringify(data, null, 2));
console.log(`Successfully generated MRR data. Final MRR: $${mrr}`);
