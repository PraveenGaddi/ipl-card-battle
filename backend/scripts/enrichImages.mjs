import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_PATH = path.join(__dirname, '..', 'src', 'data', 'ipl_players.json');

function parseCsvLine(line) {
  const result = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === ',' && !inQuotes) {
      result.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  result.push(cur.trim());
  return result;
}

async function fetchWikiThumbnail(name) {
  const title = encodeURIComponent(name.replace(/\s+/g, '_'));
  try {
    const res = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${title}`, {
      headers: { 'User-Agent': 'IPLCardBattle/1.0' },
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data?.thumbnail?.source || null;
  } catch {
    return null;
  }
}

async function main() {
  const csvRes = await fetch(
    'https://raw.githubusercontent.com/ritesh-ojha/IPL-DATASET/main/csv/2024_players_details.csv'
  );
  const csvText = await csvRes.text();
  const lines = csvText.trim().split('\n').slice(1);

  const byLongName = new Map();
  const byShortName = new Map();
  for (const line of lines) {
    const cols = parseCsvLine(line);
    if (cols.length < 6) continue;
    const shortName = cols[1]?.toLowerCase();
    const longName = cols[2]?.toLowerCase();
    const imgUrl = cols[5];
    if (imgUrl && imgUrl.startsWith('http')) {
      if (longName) byLongName.set(longName, imgUrl);
      if (shortName) byShortName.set(shortName, imgUrl);
    }
  }

  const players = JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));
  let fromCsv = 0;
  let fromWiki = 0;
  const stillMissing = [];

  for (const card of players) {
    const lower = card.name.toLowerCase();
    let img = byLongName.get(lower) || byShortName.get(lower) || null;
    if (img) {
      fromCsv += 1;
      card.image = img;
      continue;
    }

    img = await fetchWikiThumbnail(card.name);
    if (img) {
      fromWiki += 1;
      card.image = img;
    } else {
      stillMissing.push(card.name);
    }
  }

  fs.writeFileSync(DATA_PATH, JSON.stringify(players, null, 2), 'utf8');
  console.log(`Images populated: ${fromCsv} from 2024_players_details.csv, ${fromWiki} from Wikipedia, ${stillMissing.length} fallback.`);
  if (stillMissing.length) {
    console.log('Missing images:', stillMissing);
  }
}

main();
