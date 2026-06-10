import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const firstNames = ["Sarah", "Alex", "David", "Emma", "Michael", "Sofia", "John", "Emily", "James", "Olivia", "Robert", "Jessica", "William", "Sophia", "Daniel", "Isabella", "Thomas", "Mia", "Charles", "Charlotte", "Matthew", "Amelia", "Joseph", "Harper", "Andrew", "Evelyn", "Richard", "Abigail", "Christopher", "Emily", "Mark", "Elizabeth", "Kevin", "Sofia", "Paul", "Avery", "Edward", "Ella", "Brian", "Scarlett", "George", "Grace", "Kenneth", "Chloe", "Steven", "Victoria", "Edward", "Madison", "Ronald", "Lily"];
const lastNames = ["Chen", "Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis", "Rodriguez", "Martinez", "Hernandez", "Lopez", "Gonzalez", "Wilson", "Anderson", "Thomas", "Taylor", "Moore", "Jackson", "Martin", "Lee", "Perez", "Thompson", "White", "Harris", "Sanchez", "Clark", "Ramirez", "Lewis", "Robinson", "Walker", "Young", "Allen", "King", "Wright", "Scott", "Torres", "Nguyen", "Hill", "Flores", "Green", "Adams", "Nelson", "Baker", "Hall", "Rivera", "Campbell", "Mitchell", "Carter"];
const companies = ["Acme Corp", "Globex", "Initech", "Umbrella Corp", "Stark Industries", "Wayne Enterprises", "Hooli", "Soylent Corp", "Cyberdyne", "Virtucon", "Veer Corp", "Octan", "Tyrell Corp", "Dunder Mifflin", "Sterling Cooper", "Sledge Hammer", "Gekko & Co", "MomCorp", "Oscorp", "Massive Dynamic", "Nakamomi", "Devildoll", "Spacer", "Gridiron", "Nexus", "Zenith", "Apex", "Nova", "Flux", "Core"];

const countries = [
  { code: "US", weight: 0.40 },
  { code: "UK", weight: 0.15 },
  { code: "DE", weight: 0.10 },
  { code: "IN", weight: 0.12 },
  { code: "CA", weight: 0.08 },
  { code: "FR", weight: 0.05 },
  { code: "AU", weight: 0.05 },
  { code: "JP", weight: 0.05 }
];

const channels = [
  { code: "organic", weight: 0.35 },
  { code: "paid_search", weight: 0.25 },
  { code: "referral", weight: 0.20 },
  { code: "product_hunt", weight: 0.10 },
  { code: "direct", weight: 0.10 }
];

function selectWeighted(items) {
  const r = Math.random();
  let cumulative = 0;
  for (const item of items) {
    cumulative += item.weight;
    if (r <= cumulative) return item.code;
  }
  return items[items.length - 1].code;
}

function randomDate(start, end) {
  const startTime = start.getTime();
  const endTime = end.getTime();
  return new Date(startTime + Math.random() * (endTime - startTime));
}

function formatDate(date) {
  return date.toISOString().split('T')[0];
}

const users = [];
const startRange = new Date('2023-01-01');
const endRange = new Date('2024-12-31');

for (let i = 1; i <= 500; i++) {
  const id = `usr_${String(i).padStart(3, '0')}`;
  const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
  const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
  const name = `${firstName} ${lastName}`;
  const company = companies[Math.floor(Math.random() * companies.length)] + " " + ["Inc", "LLC", "Group", "Solutions", "Co"][Math.floor(Math.random() * 5)];
  const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}@${company.split(' ')[0].toLowerCase()}.com`.replace(/[^a-zA-Z0-9.@]/g, "");

  let plan = "Free";
  let status = "active";

  const planRoll = Math.random();
  if (planRoll < 0.30) {
    plan = "Free";
  } else if (planRoll < 0.75) {
    plan = "Pro";
  } else if (planRoll < 0.95) {
    plan = "Enterprise";
  } else {
    plan = "Trial";
  }

  if (plan === "Trial") {
    status = Math.random() < 0.5 ? "trial" : "churned";
  } else {
    const statusRoll = Math.random();
    if (statusRoll < 0.75) {
      status = "active";
    } else if (statusRoll < 0.93) {
      status = "churned";
    } else {
      status = "paused";
    }
  }

  let seats = 1;
  let mrr = 0;

  if (plan === "Enterprise") {
    seats = Math.floor(10 + Math.random() * 41);
    mrr = Math.floor(500 + Math.random() * 1501);
  } else if (plan === "Pro") {
    seats = Math.floor(1 + Math.random() * 10);
    mrr = 49 + (seats - 1) * 25;
  } else {
    seats = Math.floor(1 + Math.random() * 5);
    mrr = 0;
  }

  const country = selectWeighted(countries);
  const channel = selectWeighted(channels);

  const signup_date = randomDate(startRange, endRange);
  let last_active;

  if (status === "churned") {
    const minChurnDate = new Date(signup_date.getTime() + 5 * 24 * 60 * 60 * 1000);
    const maxChurnDate = new Date('2024-10-31');
    if (minChurnDate < maxChurnDate) {
      last_active = randomDate(minChurnDate, maxChurnDate);
    } else {
      last_active = minChurnDate;
    }
  } else {
    const activeStart = new Date('2024-12-15');
    const activeEnd = new Date('2024-12-31');
    if (signup_date > activeStart) {
      last_active = randomDate(signup_date, activeEnd);
    } else {
      last_active = randomDate(activeStart, activeEnd);
    }
  }

  let nps_score = 8;
  if (status === "churned") {
    nps_score = Math.floor(1 + Math.random() * 5);
  } else if (plan === "Enterprise") {
    nps_score = Math.floor(7 + Math.random() * 4);
  } else if (plan === "Pro") {
    nps_score = Math.floor(6 + Math.random() * 5);
  } else {
    nps_score = Math.floor(4 + Math.random() * 7);
  }
  if (nps_score > 10) nps_score = 10;

  users.push({
    id,
    name,
    email,
    company,
    plan,
    status,
    country,
    channel,
    mrr,
    signup_date: formatDate(signup_date),
    last_active: formatDate(last_active),
    seats,
    nps_score
  });
}

users.sort((a, b) => new Date(a.signup_date) - new Date(b.signup_date));

users.forEach((u, idx) => {
  u.id = `usr_${String(idx + 1).padStart(3, '0')}`;
});

const outputPath = path.join(__dirname, '..', 'users.json');
fs.writeFileSync(outputPath, JSON.stringify(users, null, 2));
console.log(`Successfully generated 500 users.`);
