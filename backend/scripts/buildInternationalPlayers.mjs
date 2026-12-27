import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_PATH = path.join(__dirname, '..', 'src', 'data', 'cricket_players.json');

const ROSTER_CSV = `1,Sachin Tendulkar,India,Batter,WILDCARD LEGEND
2,Rohit Sharma,India,Batter,HOTSHOT
3,Virat Kohli,India,Batter,HOTSHOT
4,Ricky Ponting,Australia,Batter,Standard
5,Kumar Sangakkara,Sri Lanka,Batter,Standard
6,Mahela Jayawardene,Sri Lanka,Batter,Standard
7,AB de Villiers,South Africa,Batter,Standard
8,Joe Root,England,Batter,Standard
9,Steve Smith,Australia,Batter,Standard
10,Kane Williamson,New Zealand,Batter,Standard
11,David Warner,Australia,Batter,Standard
12,Hashim Amla,South Africa,Batter,Standard
13,Ross Taylor,New Zealand,Batter,Standard
14,Brian Lara,West Indies,Batter,LEGEND
15,Sourav Ganguly,India,Batter,Standard
16,Rahul Dravid,India,Batter,Standard
17,Virender Sehwag,India,Batter,Standard
18,Chris Gayle,West Indies,Batter,Standard
19,Kevin Pietersen,England,Batter,Standard
20,Shivnarine Chanderpaul,West Indies,Batter,Standard
21,Shikhar Dhawan,India,Batter,Standard
22,Babar Azam,Pakistan,Batter,Standard
23,Tilak Varma,India,Batter,Standard
24,Rinku Singh,India,Batter,Standard
25,Tillakaratne Dilshan,Sri Lanka,Batter,Standard
26,Darren Bravo,West Indies,Batter,Standard
27,Ramnaresh Sarwan,West Indies,Batter,Standard
28,Cheteshwar Pujara,India,Batter,Standard
29,Ajinkya Rahane,India,Batter,Standard
30,Shubman Gill,India,Batter,Standard
31,Faf du Plessis,South Africa,Batter,Standard
32,Aiden Markram,South Africa,Batter,Standard
33,Graeme Smith,South Africa,Batter,Standard
34,Eoin Morgan,England,Batter,Standard
35,Alastair Cook,England,Batter,Standard
36,Andrew Strauss,England,Batter,Standard
37,VVS Laxman,India,Batter,Standard
38,Harry Brook,England,Batter,Standard
39,Dawid Malan,England,Batter,Standard
40,Martin Guptill,New Zealand,Batter,Standard
41,Tom Latham,New Zealand,Batter,Standard
42,Daryl Mitchell,New Zealand,Batter,Standard
43,Marnus Labuschagne,Australia,Batter,Standard
44,Usman Khawaja,Australia,Batter,Standard
45,Travis Head,Australia,Batter,Standard
46,Michael Clarke,Australia,Batter,Standard
47,Michael Hussey,Australia,Batter,Standard
48,Gautam Gambhir,India,Batter,Standard
49,Aaron Finch,Australia,Batter,Standard
50,Shreyas Iyer,India,Batter,Standard
51,Umar Akmal,Pakistan,Batter,Standard
52,JP Duminy,South Africa,Batter,Standard
53,Evin Lewis,West Indies,Batter,Standard
54,Fawad Alam,Pakistan,Batter,Standard
55,Azhar Ali,Pakistan,Batter,Standard
56,Asad Shafiq,Pakistan,Batter,Standard
57,Dwayne Smith,West Indies,Batter,Standard
58,Herschelle Gibbs,South Africa,Batter,Standard
59,Paul Stirling,Ireland,Batter,Standard
60,Mohammad Yousuf,Pakistan,Batter,Standard
61,Devon Conway,New Zealand,Batter,Standard
62,Ruturaj Gaikwad,India,Batter,Standard
63,Suryakumar Yadav,India,Batter,Standard
64,Yashasvi Jaiswal,India,Batter,Standard
65,Brendan Taylor,Zimbabwe,Batter,Standard
66,Muttiah Muralitharan,Sri Lanka,Bowler,Standard
67,Dale Steyn,South Africa,Bowler,Standard
68,James Anderson,England,Bowler,Standard
69,Stuart Broad,England,Bowler,Standard
70,Jasprit Bumrah,India,Bowler,Standard
71,Mitchell Starc,Australia,Bowler,Standard
72,Pat Cummins,Australia,Bowler,Standard
73,Josh Hazlewood,Australia,Bowler,Standard
74,Nathan Lyon,Australia,Bowler,Standard
75,Zaheer Khan,India,Bowler,Standard
76,Ishant Sharma,India,Bowler,Standard
77,Mohammed Shami,India,Bowler,Standard
78,Bhuvneshwar Kumar,India,Bowler,Standard
79,Umesh Yadav,India,Bowler,Standard
80,Harbhajan Singh,India,Bowler,Standard
81,Kuldeep Yadav,India,Bowler,Standard
82,Yuzvendra Chahal,India,Bowler,Standard
83,Mohammed Siraj,India,Bowler,Standard
84,Lasith Malinga,Sri Lanka,Bowler,Standard
85,Rangana Herath,Sri Lanka,Bowler,Standard
86,Suranga Lakmal,Sri Lanka,Bowler,Standard
87,Nuwan Kulasekara,Sri Lanka,Bowler,Standard
88,Ajantha Mendis,Sri Lanka,Bowler,Standard
89,Dushmantha Chameera,Sri Lanka,Bowler,Standard
90,Wanindu Hasaranga,Sri Lanka,Bowler,Standard
91,Shane Bond,New Zealand,Bowler,Standard
92,Tim Southee,New Zealand,Bowler,Standard
93,Trent Boult,New Zealand,Bowler,Standard
94,Neil Wagner,New Zealand,Bowler,Standard
95,Lockie Ferguson,New Zealand,Bowler,Standard
96,Ish Sodhi,New Zealand,Bowler,Standard
97,Kyle Jamieson,New Zealand,Bowler,Standard
98,Brett Lee,Australia,Bowler,Standard
99,Mitchell Johnson,Australia,Bowler,Standard
100,Peter Siddle,Australia,Bowler,Standard
101,Ryan Harris,Australia,Bowler,Standard
102,Nathan Bracken,Australia,Bowler,Standard
103,Mitchell McClenaghan,New Zealand,Bowler,Standard
104,Graeme Swann,England,Bowler,Standard
105,Steven Finn,England,Bowler,Standard
106,Mark Wood,England,Bowler,Standard
107,Jofra Archer,England,Bowler,Standard
108,Adil Rashid,England,Bowler,Standard
109,Saqib Mahmood,England,Bowler,Standard
110,Shaun Tait,Australia,Bowler,Standard
111,Mohammad Asif,Pakistan,Bowler,Standard
112,Shoaib Akhtar,Pakistan,Bowler,Standard
113,Umar Gul,Pakistan,Bowler,Standard
114,Saeed Ajmal,Pakistan,Bowler,Standard
115,Yasir Shah,Pakistan,Bowler,Standard
116,Mohammad Amir,Pakistan,Bowler,Standard
117,Wahab Riaz,Pakistan,Bowler,Standard
118,Shaheen Shah Afridi,Pakistan,Bowler,Standard
119,Naseem Shah,Pakistan,Bowler,Standard
120,Haris Rauf,Pakistan,Bowler,Standard
121,Mohammad Abbas,Pakistan,Bowler,Standard
122,Rashid Khan,Afghanistan,Bowler,Standard
123,Mujeeb Ur Rahman,Afghanistan,Bowler,Standard
124,Mustafizur Rahman,Bangladesh,Bowler,Standard
125,Taskin Ahmed,Bangladesh,Bowler,Standard
126,Morne Morkel,South Africa,Bowler,Standard
127,Vernon Philander,South Africa,Bowler,Standard
128,Kagiso Rabada,South Africa,Bowler,Standard
129,Imran Tahir,South Africa,Bowler,Standard
130,Junaid Khan,Pakistan,Bowler,Standard
131,Jacques Kallis,South Africa,All-rounder,Standard
132,Shakib Al Hasan,Bangladesh,All-rounder,Standard
133,Ben Stokes,England,All-rounder,Standard
134,Ravindra Jadeja,India,All-rounder,Standard
135,Ravichandran Ashwin,India,All-rounder,Standard
136,Yuvraj Singh,India,All-rounder,Standard
137,Irfan Pathan,India,All-rounder,Standard
138,Yusuf Pathan,India,All-rounder,Standard
139,Suresh Raina,India,All-rounder,Standard
140,Hardik Pandya,India,All-rounder,Standard
141,Shahid Afridi,Pakistan,All-rounder,Standard
142,Mohammad Hafeez,Pakistan,All-rounder,Standard
143,Shoaib Malik,Pakistan,All-rounder,Standard
144,Imad Wasim,Pakistan,All-rounder,Standard
145,Abdul Razzaq,Pakistan,All-rounder,Standard
146,Azhar Mahmood,Pakistan,All-rounder,Standard
147,Angelo Mathews,Sri Lanka,All-rounder,Standard
148,Thisara Perera,Sri Lanka,All-rounder,Standard
149,Sanath Jayasuriya,Sri Lanka,All-rounder,Standard
150,Andrew Flintoff,England,All-rounder,Standard
151,Moeen Ali,England,All-rounder,Standard
152,Chris Woakes,England,All-rounder,Standard
153,Sam Curran,England,All-rounder,Standard
154,Liam Livingstone,England,All-rounder,Standard
155,Andrew Symonds,Australia,All-rounder,Standard
156,Shane Watson,Australia,All-rounder,Standard
157,Glenn Maxwell,Australia,All-rounder,Standard
158,Mitchell Marsh,Australia,All-rounder,Standard
159,Cameron White,Australia,All-rounder,Standard
160,Daniel Vettori,New Zealand,All-rounder,Standard
161,Jacob Oram,New Zealand,All-rounder,Standard
162,James Neesham,New Zealand,All-rounder,Standard
163,Mitchell Santner,New Zealand,All-rounder,Standard
164,Nathan McCullum,New Zealand,All-rounder,Standard
165,Dwayne Bravo,West Indies,All-rounder,Standard
166,Andre Russell,West Indies,All-rounder,Standard
167,Kieron Pollard,West Indies,All-rounder,Standard
168,Darren Sammy,West Indies,All-rounder,Standard
169,Carlos Brathwaite,West Indies,All-rounder,Standard
170,Mahmudullah,Bangladesh,All-rounder,Standard
171,Mehidy Hasan Miraz,Bangladesh,All-rounder,Standard
172,Mohammad Nabi,Afghanistan,All-rounder,Standard
173,Gulbadin Naib,Afghanistan,All-rounder,Standard
174,Sikandar Raza,Zimbabwe,All-rounder,Standard
175,Sean Williams,Zimbabwe,All-rounder,Standard
176,MS Dhoni,India,Wicketkeeper,Standard
177,Adam Gilchrist,Australia,Wicketkeeper,Standard
178,Brendon McCullum,New Zealand,Wicketkeeper,Standard
179,Jos Buttler,England,Wicketkeeper,Standard
180,Jonny Bairstow,England,Wicketkeeper,Standard
181,Quinton de Kock,South Africa,Wicketkeeper,Standard
182,Mohammad Rizwan,Pakistan,Wicketkeeper,Standard
183,Mushfiqur Rahim,Bangladesh,Wicketkeeper,Standard
184,Sarfaraz Ahmed,Pakistan,Wicketkeeper,Standard
185,Kamran Akmal,Pakistan,Wicketkeeper,Standard
186,Dinesh Karthik,India,Wicketkeeper,Standard
187,Rishabh Pant,India,Wicketkeeper,Standard
188,KL Rahul,India,Wicketkeeper,Standard
189,Ishan Kishan,India,Wicketkeeper,Standard
190,Wriddhiman Saha,India,Wicketkeeper,Standard
191,Niroshan Dickwella,Sri Lanka,Wicketkeeper,Standard
192,Kusal Perera,Sri Lanka,Wicketkeeper,Standard
193,Shai Hope,West Indies,Wicketkeeper,Standard
194,Nicholas Pooran,West Indies,Wicketkeeper,Standard
195,Denesh Ramdin,West Indies,Wicketkeeper,Standard
196,Matthew Wade,Australia,Wicketkeeper,Standard
197,Alex Carey,Australia,Wicketkeeper,Standard
198,Tim Paine,Australia,Wicketkeeper,Standard
199,Rahmanullah Gurbaz,Afghanistan,Wicketkeeper,Standard
200,Sanju Samson,India,Wicketkeeper,Standard`;

// Wikipedia page title overrides for disambiguation
const WIKI_TITLE_OVERRIDES = {
  'Steve Smith': 'Steve Smith (cricketer)',
  'Michael Clarke': 'Michael Clarke (cricketer)',
  'Michael Hussey': 'Mike Hussey',
  'Ryan Harris': 'Ryan Harris (cricketer)',
  'Mohammad Abbas': 'Mohammad Abbas (cricketer)',
  'Cameron White': 'Cameron White',
  'Alex Carey': 'Alex Carey (cricketer)',
  'David Warner': 'David Warner (cricketer)',
  'Rinku Singh': 'Rinku Singh (cricketer)',
  'Tom Latham': 'Tom Latham (cricketer)',
  'Daryl Mitchell': 'Daryl Mitchell (New Zealand cricketer)',
  'Mohammad Yousuf': 'Mohammad Yousuf (cricketer)',
  'James Anderson': 'James Anderson (cricketer)',
  'Mark Wood': 'Mark Wood (cricketer)',
  'Mohammad Asif': 'Mohammad Asif (cricketer)',
  'Junaid Khan': 'Junaid Khan (cricketer)',
  'Abdul Razzaq': 'Abdul Razzaq (cricketer)',
  'Sean Williams': 'Sean Williams (cricketer)',
};

function cleanWikiValue(raw) {
  if (!raw) return '';
  return raw
    .replace(/\{\{[^}]*\}\}/g, '')
    .replace(/\[\[([^\]|]+\|)?([^\]]+)\]\]/g, '$2')
    .replace(/<ref[^>]*>.*?<\/ref>/gs, '')
    .replace(/<ref[^>]*\/>/g, '')
    .replace(/<!--.*?-->/gs, '')
    .replace(/,/g, '')
    .trim();
}

function parseIntSafe(str) {
  const m = cleanWikiValue(str).match(/-?\d+/);
  return m ? Number(m[0]) : null;
}

function parseFloatSafe(str) {
  const m = cleanWikiValue(str).match(/-?\d+(\.\d+)?/);
  return m ? Number(m[0]) : null;
}

function parseBestBowling(str) {
  const cleaned = cleanWikiValue(str);
  const m = cleaned.match(/(\d+)\s*\/\s*(\d+)/);
  if (!m) return null;
  return `${Number(m[1])}/${Number(m[2])}`;
}

function compareBestBowling(a, b) {
  if (!a) return -1;
  if (!b) return 1;
  const [wA, rA] = a.split('/').map(Number);
  const [wB, rB] = b.split('/').map(Number);
  if (wA !== wB) return wA > wB ? 1 : -1;
  return rA < rB ? 1 : rA > rB ? -1 : 0;
}

function parseInfoboxStats(wikitext) {
  const idx = wikitext.indexOf('{{Infobox cricketer');
  if (idx === -1) return null;
  const snippet = wikitext.slice(idx, idx + 8000);

  const fields = {};
  for (const line of snippet.split('\n')) {
    const m = line.match(/^\s*\|\s*([a-zA-Z0-9_]+)\s*=\s*(.*)$/);
    if (m) {
      fields[m[1].trim()] = m[2].trim();
    }
  }

  let matches = 0;
  let runs = 0;
  let highestScore = 0;
  let centuries = 0;
  let halfCenturies = 0;
  let wickets = 0;
  let fiveWickets = 0;
  let catches = 0;
  let stumpings = 0;
  let bestBowling = null;
  let totalBalls = 0;
  let totalRunsConceded = 0;
  let estimatedOuts = 0;
  let hasIntlFormat = false;

  for (let col = 1; col <= 4; col += 1) {
    const colLabel = cleanWikiValue(fields[`column${col}`] || '').toLowerCase();
    // Only include international formats (Test, ODI, T20I) — skip FC / List A / T20
    const isIntl =
      colLabel.includes('test') ||
      colLabel === 'odi' ||
      colLabel.includes('one day international') ||
      colLabel.includes('t20i');
    if (!isIntl) continue;
    hasIntlFormat = true;

    const m = parseIntSafe(fields[`matches${col}`]);
    const r = parseIntSafe(fields[`runs${col}`]);
    const hs = parseIntSafe(fields[`top_score${col}`]);
    const batAvg = parseFloatSafe(fields[`bat_avg${col}`]);
    const w = parseIntSafe(fields[`wickets${col}`]);
    const five = parseIntSafe(fields[`fivefor${col}`]);
    const deliv = parseIntSafe(fields[`deliveries${col}`]);
    const bowlAvg = parseFloatSafe(fields[`bowl_avg${col}`]);
    const bb = parseBestBowling(fields[`best_bowling${col}`]);

    if (m !== null) matches += m;
    if (r !== null) {
      runs += r;
      if (batAvg && batAvg > 0) {
        estimatedOuts += r / batAvg;
      }
    }
    if (hs !== null && hs > highestScore) highestScore = hs;

    const hundredsStr = cleanWikiValue(fields[`100s_50s${col}`] || '');
    const hm = hundredsStr.match(/(\d+)\s*\/\s*(\d+)/);
    if (hm) {
      centuries += Number(hm[1]);
      halfCenturies += Number(hm[2]);
    }

    if (w !== null) {
      wickets += w;
      if (bowlAvg && bowlAvg > 0 && deliv && deliv > 0) {
        totalBalls += deliv;
        totalRunsConceded += w * bowlAvg;
      }
    }
    if (five !== null) fiveWickets += five;
    if (bb && compareBestBowling(bb, bestBowling) > 0) {
      bestBowling = bb;
    }

    const csStr = cleanWikiValue(fields[`catches_stumpings${col}`] || '');
    const csm = csStr.match(/(\d+)\s*\/\s*(\d+|–|-)/);
    if (csm) {
      catches += Number(csm[1]);
      if (csm[2] !== '–' && csm[2] !== '-') {
        stumpings += Number(csm[2]);
      }
    }
  }

  if (!hasIntlFormat) return null;

  const batAvg = estimatedOuts > 0 ? Number((runs / estimatedOuts).toFixed(2)) : 0;
  const economy =
    totalBalls > 0 && totalRunsConceded > 0
      ? Number((totalRunsConceded / (totalBalls / 6)).toFixed(2))
      : null;

  return {
    matches,
    runs,
    highestScore,
    batAvg,
    centuries,
    halfCenturies,
    wickets,
    bestBowling,
    economy,
    fiveWickets,
    catches,
    stumpings,
  };
}

async function fetchWikiBatch(titles) {
  const url =
    'https://en.wikipedia.org/w/api.php?action=query&redirects=1&prop=revisions|pageimages&piprop=thumbnail&pithumbsize=400&rvprop=content&rvslots=main&format=json&titles=' +
    encodeURIComponent(titles.join('|'));

  const res = await fetch(url, { headers: { 'User-Agent': 'CricketCardBattle/1.0 (https://github.com/PraveenGaddi/ipl-card-battle)' } });
  const text = await res.text();
  if (!res.ok || !text.trim().startsWith('{')) {
    throw new Error(`Wikipedia API error (${res.status}): ${text.slice(0, 120)}`);
  }
  const data = JSON.parse(text);
  const normMap = new Map();
  for (const n of data.query?.normalized || []) normMap.set(n.from, n.to);
  for (const r of data.query?.redirects || []) normMap.set(r.from, r.to);

  const pagesByTitle = new Map();
  for (const p of Object.values(data.query?.pages || {})) {
    pagesByTitle.set(p.title, p);
  }

  const resolvePage = (title) => {
    let cur = title;
    for (let i = 0; i < 4; i += 1) {
      if (pagesByTitle.has(cur)) return pagesByTitle.get(cur);
      if (normMap.has(cur)) cur = normMap.get(cur);
      else break;
    }
    return pagesByTitle.get(cur) || null;
  };

  return resolvePage;
}

async function loadHsciPortraits() {
  const map = new Map();
  try {
    const res = await fetch(
      'https://raw.githubusercontent.com/ritesh-ojha/IPL-DATASET/main/csv/2024_players_details.csv'
    );
    const txt = await res.text();
    for (const line of txt.trim().split('\n').slice(1)) {
      const m = line.match(/^[^,]+,[^,]+,([^,]+),[^,]+,[^,]+,"?(https:\/\/[^",]+)"?/);
      if (m && !m[2].includes('lsciNone')) {
        map.set(m[1].trim().toLowerCase(), m[2].trim());
      }
    }
  } catch {
    // Ignore
  }
  return map;
}

function assignRarity(cardNumber, specialCard) {
  if (specialCard !== 'Standard') return 'Legendary';
  if (cardNumber <= 16) return 'Legendary';
  if (cardNumber <= 60) return 'Epic';
  if (cardNumber <= 120) return 'Rare';
  return 'Common';
}

async function main() {
  const hsciMap = await loadHsciPortraits();
  const rows = ROSTER_CSV.trim().split('\n').map((line) => {
    const [cardNumber, name, country, role, specialCard] = line.split(',');
    return {
      cardNumber: Number(cardNumber),
      name: name.trim(),
      country: country.trim(),
      role: role.trim(),
      specialCard: specialCard.trim(),
    };
  });

  const wikiDataByCard = new Map();
  for (let i = 0; i < rows.length; i += 40) {
    if (i > 0) await new Promise((r) => setTimeout(r, 1500));
    const chunk = rows.slice(i, i + 40);
    const titles = chunk.map((r) => WIKI_TITLE_OVERRIDES[r.name] || r.name);
    const resolvePage = await fetchWikiBatch(titles);
    for (const r of chunk) {
      const title = WIKI_TITLE_OVERRIDES[r.name] || r.name;
      const page = resolvePage(title);
      const wikitext = page?.revisions?.[0]?.slots?.main?.['*'] || '';
      const stats = parseInfoboxStats(wikitext);
      const thumb = page?.thumbnail?.source || null;
      wikiDataByCard.set(r.cardNumber, { stats, thumb });
    }
  }

  let statsFound = 0;
  let imgFound = 0;
  const missingStats = [];

  const cards = rows.map((r) => {
    const info = wikiDataByCard.get(r.cardNumber);
    const stats = info?.stats || {
      matches: null,
      runs: null,
      highestScore: null,
      batAvg: null,
      centuries: null,
      halfCenturies: null,
      wickets: null,
      bestBowling: null,
      economy: null,
      fiveWickets: null,
      catches: null,
      stumpings: null,
    };
    if (info?.stats) statsFound += 1;
    else missingStats.push(r.name);

    const image = hsciMap.get(r.name.toLowerCase()) || info?.thumb || null;
    if (image) imgFound += 1;

    return {
      id: `CRK${String(r.cardNumber).padStart(3, '0')}`,
      cardNumber: r.cardNumber,
      name: r.name,
      country: r.country,
      role: r.role,
      specialCard: r.specialCard,
      rarity: assignRarity(r.cardNumber, r.specialCard),
      image,
      statsCutoff: 'International (Test/ODI/T20I) 2026',
      stats,
    };
  });

  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
  fs.writeFileSync(OUT_PATH, JSON.stringify(cards, null, 2), 'utf8');
  console.log(`Built ${cards.length} international cards. Stats found: ${statsFound}/200, Images: ${imgFound}/200.`);
  if (missingStats.length) console.log('Missing stats:', missingStats);
}

main();
