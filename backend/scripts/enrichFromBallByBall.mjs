import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_PATH = path.join(__dirname, '..', 'src', 'data', 'ipl_players.json');
const SCRATCH_DIR = 'C:/Users/pravn/.gemini/antigravity/brain/e616b155-2657-4670-b298-b14898142740/scratch';

// Explicit name overrides where Cricsheet uses initials/shortened/distinct spellings
const NAME_OVERRIDES = {
  'Virat Kohli': 'V Kohli',
  'Rohit Sharma': 'RG Sharma',
  'MS Dhoni': 'MS Dhoni',
  'Chris Gayle': 'CH Gayle',
  'AB de Villiers': 'AB de Villiers',
  'David Warner': 'DA Warner',
  'Suresh Raina': 'SK Raina',
  'Shikhar Dhawan': 'S Dhawan',
  'KL Rahul': 'KL Rahul',
  'Yuzvendra Chahal': 'YS Chahal',
  'Bhuvneshwar Kumar': 'B Kumar',
  'Sunil Narine': 'SP Narine',
  'Jasprit Bumrah': 'JJ Bumrah',
  'Ravindra Jadeja': 'RA Jadeja',
  'Lasith Malinga': 'SL Malinga',
  'Rashid Khan': 'Rashid Khan',
  'Andre Russell': 'AD Russell',
  'Kieron Pollard': 'KA Pollard',
  'Dwayne Bravo': 'DJ Bravo',
  'Ravichandran Ashwin': 'R Ashwin',
  'Shubman Gill': 'Shubman Gill',
  'Suryakumar Yadav': 'SA Yadav',
  'Rishabh Pant': 'RR Pant',
  'Sanju Samson': 'SV Samson',
  'Jos Buttler': 'JC Buttler',
  'Hardik Pandya': 'HH Pandya',
  'Ajinkya Rahane': 'AM Rahane',
  'Dinesh Karthik': 'KD Karthik',
  'Robin Uthappa': 'RV Uthappa',
  'Faf du Plessis': 'F du Plessis',
  'Shreyas Iyer': 'SS Iyer',
  'Ruturaj Gaikwad': 'RD Gaikwad',
  'Yashasvi Jaiswal': 'YBK Jaiswal',
  'Ishan Kishan': 'Ishan Kishan',
  'Nicholas Pooran': 'N Pooran',
  'Shane Watson': 'SR Watson',
  'Gautam Gambhir': 'G Gambhir',
  'Ambati Rayudu': 'AT Rayudu',
  'Manish Pandey': 'MK Pandey',
  'Yusuf Pathan': 'YK Pathan',
  'Wriddhiman Saha': 'WP Saha',
  'Piyush Chawla': 'PP Chawla',
  'Amit Mishra': 'A Mishra',
  'Harbhajan Singh': 'Harbhajan Singh',
  'Sandeep Sharma': 'Sandeep Sharma',
  'Harshal Patel': 'HV Patel',
  'Kagiso Rabada': 'K Rabada',
  'Trent Boult': 'TA Boult',
  'Mohammed Shami': 'Mohammed Shami',
  'Umesh Yadav': 'UT Yadav',
  'Axar Patel': 'AR Patel',
  'Parthiv Patel': 'PA Patel',
  'Praveen Kumar': 'P Kumar',
  'Irfan Pathan': 'IK Pathan',
  'Dhawal Kulkarni': 'DS Kulkarni',
  'Heinrich Klaasen': 'H Klaasen',
  'Sai Sudharsan': 'B Sai Sudharsan',
  'Vaibhav Sooryavanshi': 'V Suryavanshi',
  'Glenn Maxwell': 'GJ Maxwell',
  'Quinton de Kock': 'Q de Kock',
  'T Natarajan': 'T Natarajan',
  'RP Singh': 'RP Singh',
  'R Sai Kishore': 'R Sai Kishore',
  'Phil Salt': 'PD Salt',
  'Tim David': 'TH David',
  'Sam Curran': 'SM Curran',
  'Mitchell Marsh': 'MR Marsh',
  'Mitchell Starc': 'MA Starc',
  'Pat Cummins': 'PJ Cummins',
  'Mohammed Siraj': 'Mohammed Siraj',
  'Arshdeep Singh': 'Arshdeep Singh',
  'Kuldeep Yadav': 'Kuldeep Yadav',
  'Varun Chakaravarthy': 'CV Varun',
  'Nitish Kumar Reddy': 'K Nitish Kumar Reddy',
  'Jake Fraser-McGurk': 'J Fraser-McGurk',
  'Naveen-ul-Haq': 'Naveen-ul-Haq',
  'Mujeeb Ur Rahman': 'Mujeeb Ur Rahman',
  'Mustafizur Rahman': 'Mustafizur Rahman',
  'Fazalhaq Farooqi': 'Fazalhaq Farooqi',
  'Rahmanullah Gurbaz': 'Rahmanullah Gurbaz',
  'Wanindu Hasaranga': 'PWH de Silva',
  'Rinku Singh': 'RK Singh',
  'Jitesh Sharma': 'JM Sharma',
  'Prasidh Krishna': 'M Prasidh Krishna',
  'Cameron Green': 'C Green',
  'Matheesha Pathirana': 'M Pathirana',
  'Mahela Jayawardene': 'DPMD Jayawardene',
  'Kumar Sangakkara': 'KC Sangakkara',
  'Brendon McCullum': 'BB McCullum',
  'Jacques Kallis': 'JH Kallis',
  'Zaheer Khan': 'Z Khan',
  'Ashish Nehra': 'A Nehra',
  'Pragyan Ojha': 'PP Ojha',
  'Munaf Patel': 'MM Patel',
  'Murali Vijay': 'M Vijay',
  'Shaun Marsh': 'SE Marsh',
  'Michael Hussey': 'MEK Hussey',
  'Matthew Hayden': 'ML Hayden',
  'Adam Gilchrist': 'AC Gilchrist',
  'Albie Morkel': 'JA Morkel',
  'Morne Morkel': 'M Morkel',
  'Dale Steyn': 'DW Steyn',
  'Imran Tahir': 'Imran Tahir',
  'Mitchell Johnson': 'MG Johnson',
  'James Faulkner': 'JP Faulkner',
  'Brad Hogg': 'GB Hogg',
  'Dirk Nannes': 'DP Nannes',
  'Doug Bollinger': 'DE Bollinger',
  'Stuart Binny': 'STR Binny',
  'Rajat Bhatia': 'R Bhatia',
  'Ashok Dinda': 'AB Dinda',
  'Vinay Kumar': 'R Vinay Kumar',
  'Varun Aaron': 'VR Aaron',
  'Jaydev Unadkat': 'JD Unadkat',
  'Basil Thampi': 'Basil Thampi',
  'Siddarth Kaul': 'S Kaul',
  'Shahbaz Nadeem': 'S Nadeem',
  'Rahul Tewatia': 'R Tewatia',
  'Vijay Shankar': 'V Shankar',
  'Washington Sundar': 'Washington Sundar',
  'Deepak Chahar': 'DL Chahar',
  'Shardul Thakur': 'SN Thakur',
  'Rahul Chahar': 'RD Chahar',
  'Krunal Pandya': 'KH Pandya',
  'Deepak Hooda': 'DJ Hooda',
  'Nitish Rana': 'N Rana',
  'Venkatesh Iyer': 'VR Iyer',
  'Rahul Tripathi': 'RA Tripathi',
  'Mayank Agarwal': 'MA Agarwal',
  'Prithvi Shaw': 'PP Shaw',
  'Devdutt Padikkal': 'D Padikkal',
  'Rajat Patidar': 'RM Patidar',
  'Abdul Samad': 'Abdul Samad',
  'Shahrukh Khan': 'M Shahrukh Khan',
  'Ashutosh Sharma': 'Ashutosh Sharma',
  'Shashank Singh': 'Shashank Singh',
  'Prabhsimran Singh': 'P Simran Singh',
  'Harpreet Brar': 'Harpreet Brar',
  'Mohsin Khan': 'Mohsin Khan',
  'Yash Dayal': 'Yash Dayal',
  'Akash Deep': 'Akash Deep',
  'Tushar Deshpande': 'TU Deshpande',
  'Simarjeet Singh': 'Simarjeet Singh',
  'Vaibhav Arora': 'VG Arora',
  'Suyash Sharma': 'Suyash Sharma',
  'Anuj Rawat': 'Anuj Rawat',
  'Mahipal Lomror': 'MK Lomror',
  'Nehal Wadhera': 'N Wadhera',
  'Ramandeep Singh': 'Ramandeep Singh',
  'Ayush Badoni': 'A Badoni',
  'Darshan Nalkande': 'DG Nalkande',
  'Kartik Tyagi': 'Kartik Tyagi',
  'Chetan Sakariya': 'C Sakariya',
  'Kamlesh Nagarkoti': 'KL Nagarkoti',
  'Shivam Mavi': 'Shivam Mavi',
  'Umran Malik': 'Umran Malik',
  'Kuldeep Sen': 'KR Sen',
  'Yash Thakur': 'Yash Thakur',
  'Gerald Coetzee': 'G Coetzee',
  'Lockie Ferguson': 'LH Ferguson',
  'Josh Hazlewood': 'JR Hazlewood',
  'Adam Zampa': 'A Zampa',
  'Marco Jansen': 'M Jansen',
  'Aiden Markram': 'AK Markram',
  'David Miller': 'DA Miller',
  'Tristan Stubbs': 'T Stubbs',
  'Dewald Brevis': 'D Brevis',
  'Will Jacks': 'WG Jacks',
  'Reece Topley': 'RJW Topley',
  'Romario Shepherd': 'R Shepherd',
  'Jason Holder': 'JO Holder',
  'Jofra Archer': 'JC Archer',
  'Anrich Nortje': 'A Nortje',
  'Anshul Kamboj': 'AK Kamboj',
  'Priyansh Arya': 'Priyansh Arya',
  'Angkrish Raghuvanshi': 'A Raghuvanshi',
  'Naman Dhir': 'Naman Dhir',
};

function parseMatchPlayers(matchLines) {
  const matchesPlayed = new Map();
  for (const line of matchLines) {
    const m = line.match(/"([^"]*)","([^"]*)"\s*$/);
    if (!m) continue;
    const seenInMatch = new Set();
    for (const raw of [...m[1].split(','), ...m[2].split(',')]) {
      const name = raw.trim();
      if (name && !seenInMatch.has(name)) {
        seenInMatch.add(name);
        matchesPlayed.set(name, (matchesPlayed.get(name) || 0) + 1);
      }
    }
  }
  return matchesPlayed;
}

function buildCareerStatsFromCsv() {
  const matchLines = fs.readFileSync(path.join(SCRATCH_DIR, 'Match_Info.csv'), 'utf8').trim().split('\n').slice(1);
  const matchesPlayed = parseMatchPlayers(matchLines);

  const ballContent = fs.readFileSync(path.join(SCRATCH_DIR, 'Ball_By_Ball_Match_Data.csv'), 'utf8');
  const ballLines = ballContent.split('\n');

  const stats = new Map();
  const ensure = (name) => {
    if (!stats.has(name)) {
      stats.set(name, {
        runs: 0,
        sixes: 0,
        fours: 0,
        centuries: 0,
        halfCenturies: 0,
        highestScore: 0,
        wickets: 0,
        maidens: 0,
        catches: 0,
        runOuts: 0,
        matches: matchesPlayed.get(name) || 0,
      });
    }
    return stats.get(name);
  };

  for (const name of matchesPlayed.keys()) {
    ensure(name);
  }

  // Track innings scores: `${matchId}|${innings}|${batter}` -> runs
  const inningsScores = new Map();
  // Track overs for maidens: `${matchId}|${innings}|${over}|${bowler}` -> { legalBalls, bowlerRuns }
  const overTracker = new Map();

  const BOWLER_WICKET_KINDS = new Set([
    'caught',
    'bowled',
    'lbw',
    'stumped',
    'caught and bowled',
    'hit wicket',
  ]);

  for (let i = 1; i < ballLines.length; i += 1) {
    const line = ballLines[i];
    if (!line) continue;
    const cols = line.split(',');
    if (cols.length < 16) continue;

    const matchId = cols[0];
    const innings = cols[1];
    const over = cols[2];
    const batter = cols[4]?.trim();
    const bowler = cols[5]?.trim();
    const extraType = cols[7]?.trim();
    const batsmanRun = Number(cols[8]) || 0;
    const extrasRun = Number(cols[9]) || 0;
    const totalRun = Number(cols[10]) || 0;
    const isWicket = cols[11] === '1';
    const kind = cols[13]?.trim();
    const fielders = cols[14]?.trim();

    if (batter) {
      const bStat = ensure(batter);
      bStat.runs += batsmanRun;
      if (batsmanRun === 4) bStat.fours += 1;
      if (batsmanRun === 6) bStat.sixes += 1;

      const innKey = `${matchId}|${innings}|${batter}`;
      inningsScores.set(innKey, (inningsScores.get(innKey) || 0) + batsmanRun);
    }

    if (bowler) {
      const bowlStat = ensure(bowler);
      if (isWicket && BOWLER_WICKET_KINDS.has(kind)) {
        bowlStat.wickets += 1;
      }

      const overKey = `${matchId}|${innings}|${over}|${bowler}`;
      let ov = overTracker.get(overKey);
      if (!ov) {
        ov = { legalBalls: 0, bowlerRuns: 0 };
        overTracker.set(overKey, ov);
      }
      const isWideOrNoBall = extraType === 'wides' || extraType === 'noballs';
      if (!isWideOrNoBall) ov.legalBalls += 1;
      const isByeOrLegBye = extraType === 'byes' || extraType === 'legbyes';
      ov.bowlerRuns += isByeOrLegBye ? 0 : totalRun;
      // Note: if wide+bye not split, totalRun is accurate enough; standard Cricsheet separates byes/legbyes
      if (extraType === 'wides' || extraType === 'noballs') {
        ov.bowlerRuns = ov.bowlerRuns; // already included in totalRun
      }
      void extrasRun;
    }

    if (isWicket) {
      if (kind === 'caught and bowled' && bowler) {
        ensure(bowler).catches += 1;
      } else if (kind === 'caught' && fielders && fielders !== 'NA') {
        for (const f of fielders.split(';')) {
          const fname = f.replace(/\(sub\)/gi, '').trim();
          if (fname && fname !== 'NA') ensure(fname).catches += 1;
        }
      } else if (kind === 'run out' && fielders && fielders !== 'NA') {
        for (const f of fielders.split(';')) {
          const fname = f.replace(/\(sub\)/gi, '').trim();
          if (fname && fname !== 'NA') ensure(fname).runOuts += 1;
        }
      }
    }
  }

  for (const [innKey, score] of inningsScores.entries()) {
    const batter = innKey.split('|')[2];
    const s = ensure(batter);
    if (score > s.highestScore) s.highestScore = score;
    if (score >= 100) s.centuries += 1;
    else if (score >= 50) s.halfCenturies += 1;
  }

  for (const [overKey, ov] of overTracker.entries()) {
    if (ov.legalBalls >= 6 && ov.bowlerRuns === 0) {
      const bowler = overKey.split('|')[3];
      ensure(bowler).maidens += 1;
    }
  }

  return stats;
}

const csvStats = buildCareerStatsFromCsv();
const allCsvNames = Array.from(csvStats.keys());
const players = JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));

let matchedCount = 0;
const missing = [];

for (const card of players) {
  let csvName = NAME_OVERRIDES[card.name];
  if (!csvName || !csvStats.has(csvName)) {
    // Try exact match
    csvName = allCsvNames.find((n) => n.toLowerCase() === card.name.toLowerCase());
  }
  if (!csvName) {
    // Try initial + last name
    const parts = card.name.split(' ');
    const last = parts[parts.length - 1];
    const firstInit = parts[0][0];
    const candidates = allCsvNames.filter((n) => n.endsWith(` ${last}`) && n[0] === firstInit);
    if (candidates.length === 1) csvName = candidates[0];
  }

  if (csvName && csvStats.has(csvName)) {
    matchedCount += 1;
    card.stats = { ...csvStats.get(csvName) };
    card.statsCutoff = 'IPL 2026 (2026-05-31)';
  } else {
    missing.push(card.name);
  }
}

fs.writeFileSync(DATA_PATH, JSON.stringify(players, null, 2), 'utf8');
console.log(`Matched ${matchedCount}/${players.length} players from IPL ball-by-ball CSV.`);
if (missing.length) {
  console.log('Missing:', missing);
}
