import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_PATH = path.join(__dirname, '..', 'src', 'data', 'cricket_players.json');
const CRICSHEET_DIR =
  'C:/Users/pravn/.gemini/antigravity/brain/e616b155-2657-4670-b298-b14898142740/scratch/odis_csv2';

// 200 Popular International ODI Players (with MS Dhoni & Jasprit Bumrah as Legendary!)
const ODI_ROSTER = [
  // Special & Legendary Icons (20 Legendary)
  [1, 'Sachin Tendulkar', 'India', 'Batter', 'WILDCARD LEGEND', 'Legendary'],
  [2, 'Rohit Sharma', 'India', 'Batter', 'HOTSHOT', 'Legendary'],
  [3, 'Virat Kohli', 'India', 'Batter', 'HOTSHOT', 'Legendary'],
  [4, 'MS Dhoni', 'India', 'Wicketkeeper', 'Standard', 'Legendary'],
  [5, 'Jasprit Bumrah', 'India', 'Bowler', 'Standard', 'Legendary'],
  [6, 'Brian Lara', 'West Indies', 'Batter', 'LEGEND', 'Legendary'],
  [7, 'Ricky Ponting', 'Australia', 'Batter', 'Standard', 'Legendary'],
  [8, 'Kumar Sangakkara', 'Sri Lanka', 'Wicketkeeper', 'Standard', 'Legendary'],
  [9, 'Mahela Jayawardene', 'Sri Lanka', 'Batter', 'Standard', 'Legendary'],
  [10, 'AB de Villiers', 'South Africa', 'Batter', 'Standard', 'Legendary'],
  [11, 'Muttiah Muralitharan', 'Sri Lanka', 'Bowler', 'Standard', 'Legendary'],
  [12, 'Wasim Akram', 'Pakistan', 'Bowler', 'Standard', 'Legendary'],
  [13, 'Glenn McGrath', 'Australia', 'Bowler', 'Standard', 'Legendary'],
  [14, 'Sanath Jayasuriya', 'Sri Lanka', 'All-rounder', 'Standard', 'Legendary'],
  [15, 'Jacques Kallis', 'South Africa', 'All-rounder', 'Standard', 'Legendary'],
  [16, 'Adam Gilchrist', 'Australia', 'Wicketkeeper', 'Standard', 'Legendary'],
  [17, 'Sourav Ganguly', 'India', 'Batter', 'Standard', 'Legendary'],
  [18, 'Chris Gayle', 'West Indies', 'Batter', 'Standard', 'Legendary'],
  [19, 'Viv Richards', 'West Indies', 'Batter', 'Standard', 'Legendary'],
  [20, 'Shane Warne', 'Australia', 'Bowler', 'Standard', 'Legendary'],

  // Epic (40)
  [21, 'Rahul Dravid', 'India', 'Batter', 'Standard', 'Epic'],
  [22, 'Virender Sehwag', 'India', 'Batter', 'Standard', 'Epic'],
  [23, 'Yuvraj Singh', 'India', 'All-rounder', 'Standard', 'Epic'],
  [24, 'Shikhar Dhawan', 'India', 'Batter', 'Standard', 'Epic'],
  [25, 'Shubman Gill', 'India', 'Batter', 'Standard', 'Epic'],
  [26, 'KL Rahul', 'India', 'Wicketkeeper', 'Standard', 'Epic'],
  [27, 'Ravindra Jadeja', 'India', 'All-rounder', 'Standard', 'Epic'],
  [28, 'Mohammed Shami', 'India', 'Bowler', 'Standard', 'Epic'],
  [29, 'Zaheer Khan', 'India', 'Bowler', 'Standard', 'Epic'],
  [30, 'Anil Kumble', 'India', 'Bowler', 'Standard', 'Epic'],
  [31, 'David Warner', 'Australia', 'Batter', 'Standard', 'Epic'],
  [32, 'Steve Smith', 'Australia', 'Batter', 'Standard', 'Epic'],
  [33, 'Mitchell Starc', 'Australia', 'Bowler', 'Standard', 'Epic'],
  [34, 'Brett Lee', 'Australia', 'Bowler', 'Standard', 'Epic'],
  [35, 'Pat Cummins', 'Australia', 'Bowler', 'Standard', 'Epic'],
  [36, 'Glenn Maxwell', 'Australia', 'All-rounder', 'Standard', 'Epic'],
  [37, 'Michael Clarke', 'Australia', 'Batter', 'Standard', 'Epic'],
  [38, 'Matthew Hayden', 'Australia', 'Batter', 'Standard', 'Epic'],
  [39, 'Joe Root', 'England', 'Batter', 'Standard', 'Epic'],
  [40, 'Jos Buttler', 'England', 'Wicketkeeper', 'Standard', 'Epic'],
  [41, 'Eoin Morgan', 'England', 'Batter', 'Standard', 'Epic'],
  [42, 'Ben Stokes', 'England', 'All-rounder', 'Standard', 'Epic'],
  [43, 'Hashim Amla', 'South Africa', 'Batter', 'Standard', 'Epic'],
  [44, 'Quinton de Kock', 'South Africa', 'Wicketkeeper', 'Standard', 'Epic'],
  [45, 'Dale Steyn', 'South Africa', 'Bowler', 'Standard', 'Epic'],
  [46, 'Shaun Pollock', 'South Africa', 'All-rounder', 'Standard', 'Epic'],
  [47, 'Kane Williamson', 'New Zealand', 'Batter', 'Standard', 'Epic'],
  [48, 'Ross Taylor', 'New Zealand', 'Batter', 'Standard', 'Epic'],
  [49, 'Trent Boult', 'New Zealand', 'Bowler', 'Standard', 'Epic'],
  [50, 'Martin Guptill', 'New Zealand', 'Batter', 'Standard', 'Epic'],
  [51, 'Tillakaratne Dilshan', 'Sri Lanka', 'Batter', 'Standard', 'Epic'],
  [52, 'Lasith Malinga', 'Sri Lanka', 'Bowler', 'Standard', 'Epic'],
  [53, 'Chaminda Vaas', 'Sri Lanka', 'Bowler', 'Standard', 'Epic'],
  [54, 'Babar Azam', 'Pakistan', 'Batter', 'Standard', 'Epic'],
  [55, 'Inzamam-ul-Haq', 'Pakistan', 'Batter', 'Standard', 'Epic'],
  [56, 'Saeed Anwar', 'Pakistan', 'Batter', 'Standard', 'Epic'],
  [57, 'Shahid Afridi', 'Pakistan', 'All-rounder', 'Standard', 'Epic'],
  [58, 'Waqar Younis', 'Pakistan', 'Bowler', 'Standard', 'Epic'],
  [59, 'Shakib Al Hasan', 'Bangladesh', 'All-rounder', 'Standard', 'Epic'],
  [60, 'Rashid Khan', 'Afghanistan', 'Bowler', 'Standard', 'Epic'],

  // Rare (60)
  [61, 'Gautam Gambhir', 'India', 'Batter', 'Standard', 'Rare'],
  [62, 'Suresh Raina', 'India', 'All-rounder', 'Standard', 'Rare'],
  [63, 'Hardik Pandya', 'India', 'All-rounder', 'Standard', 'Rare'],
  [64, 'Shreyas Iyer', 'India', 'Batter', 'Standard', 'Rare'],
  [65, 'Kuldeep Yadav', 'India', 'Bowler', 'Standard', 'Rare'],
  [66, 'Yuzvendra Chahal', 'India', 'Bowler', 'Standard', 'Rare'],
  [67, 'Bhuvneshwar Kumar', 'India', 'Bowler', 'Standard', 'Rare'],
  [68, 'Harbhajan Singh', 'India', 'Bowler', 'Standard', 'Rare'],
  [69, 'Javagal Srinath', 'India', 'Bowler', 'Standard', 'Rare'],
  [70, 'Ajit Agarkar', 'India', 'Bowler', 'Standard', 'Rare'],
  [71, 'Ravichandran Ashwin', 'India', 'All-rounder', 'Standard', 'Rare'],
  [72, 'Irfan Pathan', 'India', 'All-rounder', 'Standard', 'Rare'],
  [73, 'Mohammed Siraj', 'India', 'Bowler', 'Standard', 'Rare'],
  [74, 'Mohammad Azharuddin', 'India', 'Batter', 'Standard', 'Rare'],
  [75, 'Aaron Finch', 'Australia', 'Batter', 'Standard', 'Rare'],
  [76, 'Travis Head', 'Australia', 'Batter', 'Standard', 'Rare'],
  [77, 'Michael Hussey', 'Australia', 'Batter', 'Standard', 'Rare'],
  [78, 'Shane Watson', 'Australia', 'All-rounder', 'Standard', 'Rare'],
  [79, 'Andrew Symonds', 'Australia', 'All-rounder', 'Standard', 'Rare'],
  [80, 'Mitchell Johnson', 'Australia', 'Bowler', 'Standard', 'Rare'],
  [81, 'Josh Hazlewood', 'Australia', 'Bowler', 'Standard', 'Rare'],
  [82, 'Adam Zampa', 'Australia', 'Bowler', 'Standard', 'Rare'],
  [83, 'Mark Waugh', 'Australia', 'Batter', 'Standard', 'Rare'],
  [84, 'Steve Waugh', 'Australia', 'Batter', 'Standard', 'Rare'],
  [85, 'Jonny Bairstow', 'England', 'Wicketkeeper', 'Standard', 'Rare'],
  [86, 'Kevin Pietersen', 'England', 'Batter', 'Standard', 'Rare'],
  [87, 'Jason Roy', 'England', 'Batter', 'Standard', 'Rare'],
  [88, 'Adil Rashid', 'England', 'Bowler', 'Standard', 'Rare'],
  [89, 'Chris Woakes', 'England', 'All-rounder', 'Standard', 'Rare'],
  [90, 'Andrew Flintoff', 'England', 'All-rounder', 'Standard', 'Rare'],
  [91, 'James Anderson', 'England', 'Bowler', 'Standard', 'Rare'],
  [92, 'Graeme Swann', 'England', 'Bowler', 'Standard', 'Rare'],
  [93, 'Faf du Plessis', 'South Africa', 'Batter', 'Standard', 'Rare'],
  [94, 'Graeme Smith', 'South Africa', 'Batter', 'Standard', 'Rare'],
  [95, 'Herschelle Gibbs', 'South Africa', 'Batter', 'Standard', 'Rare'],
  [96, 'David Miller', 'South Africa', 'Batter', 'Standard', 'Rare'],
  [97, 'Kagiso Rabada', 'South Africa', 'Bowler', 'Standard', 'Rare'],
  [98, 'Imran Tahir', 'South Africa', 'Bowler', 'Standard', 'Rare'],
  [99, 'Allan Donald', 'South Africa', 'Bowler', 'Standard', 'Rare'],
  [100, 'Lance Klusener', 'South Africa', 'All-rounder', 'Standard', 'Rare'],
  [101, 'Brendon McCullum', 'New Zealand', 'Wicketkeeper', 'Standard', 'Rare'],
  [102, 'Daniel Vettori', 'New Zealand', 'All-rounder', 'Standard', 'Rare'],
  [103, 'Tim Southee', 'New Zealand', 'Bowler', 'Standard', 'Rare'],
  [104, 'Shane Bond', 'New Zealand', 'Bowler', 'Standard', 'Rare'],
  [105, 'Stephen Fleming', 'New Zealand', 'Batter', 'Standard', 'Rare'],
  [106, 'Tom Latham', 'New Zealand', 'Wicketkeeper', 'Standard', 'Rare'],
  [107, 'Aravinda de Silva', 'Sri Lanka', 'Batter', 'Standard', 'Rare'],
  [108, 'Angelo Mathews', 'Sri Lanka', 'All-rounder', 'Standard', 'Rare'],
  [109, 'Shoaib Akhtar', 'Pakistan', 'Bowler', 'Standard', 'Rare'],
  [110, 'Mohammad Yousuf', 'Pakistan', 'Batter', 'Standard', 'Rare'],
  [111, 'Shoaib Malik', 'Pakistan', 'All-rounder', 'Standard', 'Rare'],
  [112, 'Mohammad Hafeez', 'Pakistan', 'All-rounder', 'Standard', 'Rare'],
  [113, 'Shaheen Shah Afridi', 'Pakistan', 'Bowler', 'Standard', 'Rare'],
  [114, 'Saqlain Mushtaq', 'Pakistan', 'Bowler', 'Standard', 'Rare'],
  [115, 'Shivnarine Chanderpaul', 'West Indies', 'Batter', 'Standard', 'Rare'],
  [116, 'Shai Hope', 'West Indies', 'Wicketkeeper', 'Standard', 'Rare'],
  [117, 'Kieron Pollard', 'West Indies', 'All-rounder', 'Standard', 'Rare'],
  [118, 'Dwayne Bravo', 'West Indies', 'All-rounder', 'Standard', 'Rare'],
  [119, 'Tamim Iqbal', 'Bangladesh', 'Batter', 'Standard', 'Rare'],
  [120, 'Mushfiqur Rahim', 'Bangladesh', 'Wicketkeeper', 'Standard', 'Rare'],

  // Common (80)
  [121, 'Ajinkya Rahane', 'India', 'Batter', 'Standard', 'Common'],
  [122, 'Dinesh Karthik', 'India', 'Wicketkeeper', 'Standard', 'Common'],
  [123, 'Rishabh Pant', 'India', 'Wicketkeeper', 'Standard', 'Common'],
  [124, 'Ishan Kishan', 'India', 'Wicketkeeper', 'Standard', 'Common'],
  [125, 'Sanju Samson', 'India', 'Wicketkeeper', 'Standard', 'Common'],
  [126, 'Suryakumar Yadav', 'India', 'Batter', 'Standard', 'Common'],
  [127, 'Axar Patel', 'India', 'All-rounder', 'Standard', 'Common'],
  [128, 'Umesh Yadav', 'India', 'Bowler', 'Standard', 'Common'],
  [129, 'Ishant Sharma', 'India', 'Bowler', 'Standard', 'Common'],
  [130, 'Yusuf Pathan', 'India', 'All-rounder', 'Standard', 'Common'],
  [131, 'Ajay Jadeja', 'India', 'All-rounder', 'Standard', 'Common'],
  [132, 'Navjot Singh Sidhu', 'India', 'Batter', 'Standard', 'Common'],
  [133, 'Damien Martyn', 'Australia', 'Batter', 'Standard', 'Common'],
  [134, 'Mitchell Marsh', 'Australia', 'All-rounder', 'Standard', 'Common'],
  [135, 'Marcus Stoinis', 'Australia', 'All-rounder', 'Standard', 'Common'],
  [136, 'Brad Hogg', 'Australia', 'Bowler', 'Standard', 'Common'],
  [137, 'Nathan Bracken', 'Australia', 'Bowler', 'Standard', 'Common'],
  [138, 'Alex Carey', 'Australia', 'Wicketkeeper', 'Standard', 'Common'],
  [139, 'Matthew Wade', 'Australia', 'Wicketkeeper', 'Standard', 'Common'],
  [140, 'Shaun Tait', 'Australia', 'Bowler', 'Standard', 'Common'],
  [141, 'Moeen Ali', 'England', 'All-rounder', 'Standard', 'Common'],
  [142, 'Mark Wood', 'England', 'Bowler', 'Standard', 'Common'],
  [143, 'Jofra Archer', 'England', 'Bowler', 'Standard', 'Common'],
  [144, 'Sam Curran', 'England', 'All-rounder', 'Standard', 'Common'],
  [145, 'Liam Livingstone', 'England', 'All-rounder', 'Standard', 'Common'],
  [146, 'Stuart Broad', 'England', 'Bowler', 'Standard', 'Common'],
  [147, 'Paul Collingwood', 'England', 'All-rounder', 'Standard', 'Common'],
  [148, 'Dawid Malan', 'England', 'Batter', 'Standard', 'Common'],
  [149, 'Harry Brook', 'England', 'Batter', 'Standard', 'Common'],
  [150, 'Phil Salt', 'England', 'Wicketkeeper', 'Standard', 'Common'],
  [151, 'Aiden Markram', 'South Africa', 'Batter', 'Standard', 'Common'],
  [152, 'JP Duminy', 'South Africa', 'Batter', 'Standard', 'Common'],
  [153, 'Morne Morkel', 'South Africa', 'Bowler', 'Standard', 'Common'],
  [154, 'Makhaya Ntini', 'South Africa', 'Bowler', 'Standard', 'Common'],
  [155, 'Gary Kirsten', 'South Africa', 'Batter', 'Standard', 'Common'],
  [156, 'Lungi Ngidi', 'South Africa', 'Bowler', 'Standard', 'Common'],
  [157, 'Daryl Mitchell', 'New Zealand', 'Batter', 'Standard', 'Common'],
  [158, 'Devon Conway', 'New Zealand', 'Batter', 'Standard', 'Common'],
  [159, 'Mitchell Santner', 'New Zealand', 'All-rounder', 'Standard', 'Common'],
  [160, 'Lockie Ferguson', 'New Zealand', 'Bowler', 'Standard', 'Common'],
  [161, 'Matt Henry', 'New Zealand', 'Bowler', 'Standard', 'Common'],
  [162, 'Nathan Astle', 'New Zealand', 'Batter', 'Standard', 'Common'],
  [163, 'James Neesham', 'New Zealand', 'All-rounder', 'Standard', 'Common'],
  [164, 'Ish Sodhi', 'New Zealand', 'Bowler', 'Standard', 'Common'],
  [165, 'Marvan Atapattu', 'Sri Lanka', 'Batter', 'Standard', 'Common'],
  [166, 'Upul Tharanga', 'Sri Lanka', 'Batter', 'Standard', 'Common'],
  [167, 'Nuwan Kulasekara', 'Sri Lanka', 'Bowler', 'Standard', 'Common'],
  [168, 'Ajantha Mendis', 'Sri Lanka', 'Bowler', 'Standard', 'Common'],
  [169, 'Thisara Perera', 'Sri Lanka', 'All-rounder', 'Standard', 'Common'],
  [170, 'Wanindu Hasaranga', 'Sri Lanka', 'All-rounder', 'Standard', 'Common'],
  [171, 'Kusal Perera', 'Sri Lanka', 'Wicketkeeper', 'Standard', 'Common'],
  [172, 'Mohammad Rizwan', 'Pakistan', 'Wicketkeeper', 'Standard', 'Common'],
  [173, 'Shadab Khan', 'Pakistan', 'All-rounder', 'Standard', 'Common'],
  [174, 'Imam-ul-Haq', 'Pakistan', 'Batter', 'Standard', 'Common'],
  [175, 'Mohammad Amir', 'Pakistan', 'Bowler', 'Standard', 'Common'],
  [176, 'Wahab Riaz', 'Pakistan', 'Bowler', 'Standard', 'Common'],
  [177, 'Umar Gul', 'Pakistan', 'Bowler', 'Standard', 'Common'],
  [178, 'Saeed Ajmal', 'Pakistan', 'Bowler', 'Standard', 'Common'],
  [179, 'Abdul Razzaq', 'Pakistan', 'All-rounder', 'Standard', 'Common'],
  [180, 'Haris Rauf', 'Pakistan', 'Bowler', 'Standard', 'Common'],
  [181, 'Sarfaraz Ahmed', 'Pakistan', 'Wicketkeeper', 'Standard', 'Common'],
  [182, 'Desmond Haynes', 'West Indies', 'Batter', 'Standard', 'Common'],
  [183, 'Courtney Walsh', 'West Indies', 'Bowler', 'Standard', 'Common'],
  [184, 'Curtly Ambrose', 'West Indies', 'Bowler', 'Standard', 'Common'],
  [185, 'Sunil Narine', 'West Indies', 'Bowler', 'Standard', 'Common'],
  [186, 'Jason Holder', 'West Indies', 'All-rounder', 'Standard', 'Common'],
  [187, 'Nicholas Pooran', 'West Indies', 'Wicketkeeper', 'Standard', 'Common'],
  [188, 'Evin Lewis', 'West Indies', 'Batter', 'Standard', 'Common'],
  [189, 'Andre Russell', 'West Indies', 'All-rounder', 'Standard', 'Common'],
  [190, 'Mustafizur Rahman', 'Bangladesh', 'Bowler', 'Standard', 'Common'],
  [191, 'Litton Das', 'Bangladesh', 'Wicketkeeper', 'Standard', 'Common'],
  [192, 'Mahmudullah', 'Bangladesh', 'All-rounder', 'Standard', 'Common'],
  [193, 'Mehidy Hasan Miraz', 'Bangladesh', 'All-rounder', 'Standard', 'Common'],
  [194, 'Taskin Ahmed', 'Bangladesh', 'Bowler', 'Standard', 'Common'],
  [195, 'Mohammad Nabi', 'Afghanistan', 'All-rounder', 'Standard', 'Common'],
  [196, 'Mujeeb Ur Rahman', 'Afghanistan', 'Bowler', 'Standard', 'Common'],
  [197, 'Rahmanullah Gurbaz', 'Afghanistan', 'Wicketkeeper', 'Standard', 'Common'],
  [198, 'Ibrahim Zadran', 'Afghanistan', 'Batter', 'Standard', 'Common'],
  [199, 'Paul Stirling', 'Ireland', 'Batter', 'Standard', 'Common'],
  [200, 'Sikandar Raza', 'Zimbabwe', 'All-rounder', 'Standard', 'Common'],
];

const WIKI_TITLE_OVERRIDES = {
  'Steve Smith': 'Steve Smith (cricketer)',
  'Michael Clarke': 'Michael Clarke (cricketer)',
  'Michael Hussey': 'Mike Hussey',
  'Alex Carey': 'Alex Carey (cricketer)',
  'David Warner': 'David Warner (cricketer)',
  'Tom Latham': 'Tom Latham (cricketer)',
  'Daryl Mitchell': 'Daryl Mitchell (New Zealand cricketer)',
  'Mohammad Yousuf': 'Mohammad Yousuf (cricketer)',
  'James Anderson': 'James Anderson (cricketer)',
  'Mark Wood': 'Mark Wood (cricketer)',
  'Abdul Razzaq': 'Abdul Razzaq (cricketer)',
  'Mark Waugh': 'Mark Waugh',
  'Steve Waugh': 'Steve Waugh',
  'Matt Henry': 'Matt Henry (cricketer)',
  'Shadab Khan': 'Shadab Khan',
  'Ajay Jadeja': 'Ajay Jadeja',
  'David Miller': 'David Miller (South African cricketer)',
  'Fakhar Zaman': 'Fakhar Zaman (cricketer)',
  'Navjot Singh Sidhu': 'Navjot Singh Sidhu',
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

function parseOdiInfoboxStats(wikitext) {
  const idx = wikitext.search(/\{\{\s*Infobox cricketer/i);
  if (idx === -1) return null;
  const snippet = wikitext.slice(idx, idx + 8500);

  const fields = {};
  for (const line of snippet.split('\n')) {
    const m = line.match(/^\s*\|\s*([a-zA-Z0-9_]+)\s*=\s*(.*)$/);
    if (m) {
      fields[m[1].trim()] = m[2].trim();
    }
  }

  // Strictly find ONLY the ODI column
  for (let col = 1; col <= 4; col += 1) {
    const colLabel = cleanWikiValue(fields[`column${col}`] || '').toLowerCase();
    const isOdi = colLabel === 'odi' || colLabel.includes('one day international');
    if (!isOdi) continue;

    const matches = parseIntSafe(fields[`matches${col}`]) ?? 0;
    const runs = parseIntSafe(fields[`runs${col}`]) ?? 0;
    const highestScore = parseIntSafe(fields[`top_score${col}`]) ?? 0;
    const batAvg = parseFloatSafe(fields[`bat_avg${col}`]) ?? 0;

    let centuries = 0;
    let halfCenturies = 0;
    const hundredsStr = cleanWikiValue(fields[`100s_50s${col}`] || '');
    const hm = hundredsStr.match(/(\d+)\s*\/\s*(\d+)/);
    if (hm) {
      centuries = Number(hm[1]);
      halfCenturies = Number(hm[2]);
    }

    const wickets = parseIntSafe(fields[`wickets${col}`]) ?? 0;
    const fiveWickets = parseIntSafe(fields[`fivefor${col}`]) ?? 0;
    const deliv = parseIntSafe(fields[`deliveries${col}`]);
    const bowlAvg = parseFloatSafe(fields[`bowl_avg${col}`]);
    const bestBowling = parseBestBowling(fields[`best_bowling${col}`]);
    const economy =
      wickets > 0 && bowlAvg && bowlAvg > 0 && deliv && deliv > 0
        ? Number(((wickets * bowlAvg) / (deliv / 6)).toFixed(2))
        : null;

    let catches = 0;
    let stumpings = 0;
    const csStr = cleanWikiValue(fields[`catches_stumpings${col}`] || '');
    const csm = csStr.match(/(\d+)\s*\/\s*(\d+|–|-)/);
    if (csm) {
      catches = Number(csm[1]);
      if (csm[2] !== '–' && csm[2] !== '-') {
        stumpings = Number(csm[2]);
      }
    }

    return {
      matches,
      runs,
      highestScore,
      batAvg,
      centuries,
      halfCenturies,
      fours: null,
      sixes: null,
      wickets,
      bestBowling,
      economy,
      fiveWickets,
      catches,
      stumpings,
    };
  }

  return null;
}

function parseCsvRow(line) {
  const cols = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === ',' && !inQuotes) {
      cols.push(cur);
      cur = '';
    } else {
      cur += ch;
    }
  }
  cols.push(cur);
  return cols;
}

function buildCricsheetOdiBoundaries() {
  const statsByShortName = new Map();
  if (!fs.existsSync(CRICSHEET_DIR)) return statsByShortName;

  const files = fs.readdirSync(CRICSHEET_DIR).filter((f) => f.endsWith('.csv') && !f.endsWith('_info.csv'));
  for (const file of files) {
    const content = fs.readFileSync(path.join(CRICSHEET_DIR, file), 'utf8');
    const lines = content.split('\n');
    const seenBattersInMatch = new Set();

    for (let i = 1; i < lines.length; i += 1) {
      const line = lines[i];
      if (!line) continue;
      const cols = parseCsvRow(line);
      if (cols.length < 13) continue;
      const batter = cols[9]?.trim();
      const runsOffBat = Number(cols[12]) || 0;
      const nonBoundary = cols[19]?.trim() === '1';
      if (!batter) continue;

      let entry = statsByShortName.get(batter);
      if (!entry) {
        entry = { fours: 0, sixes: 0, matches: 0 };
        statsByShortName.set(batter, entry);
      }
      if (!seenBattersInMatch.has(batter)) {
        seenBattersInMatch.add(batter);
        entry.matches += 1;
      }
      if (!nonBoundary) {
        if (runsOffBat === 4) entry.fours += 1;
        else if (runsOffBat === 6) entry.sixes += 1;
      }
    }
  }
  return statsByShortName;
}

async function fetchWikiBatch(titles) {
  const url =
    'https://en.wikipedia.org/w/api.php?action=query&redirects=1&prop=revisions|pageimages&piprop=thumbnail&pithumbsize=400&rvprop=content&rvslots=main&format=json&titles=' +
    encodeURIComponent(titles.join('|'));

  const res = await fetch(url, {
    headers: { 'User-Agent': 'CricketCardBattle/1.0 (https://github.com/PraveenGaddi/ipl-card-battle)' },
  });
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

  return (title) => {
    let cur = title;
    for (let i = 0; i < 4; i += 1) {
      if (pagesByTitle.has(cur)) return pagesByTitle.get(cur);
      if (normMap.has(cur)) cur = normMap.get(cur);
      else break;
    }
    return pagesByTitle.get(cur) || null;
  };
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

const CRICSHEET_OVERRIDES = {
  'Sachin Tendulkar': 'SR Tendulkar',
  'Rohit Sharma': 'RG Sharma',
  'Virat Kohli': 'V Kohli',
  'MS Dhoni': 'MS Dhoni',
  'Jasprit Bumrah': 'JJ Bumrah',
  'Brian Lara': 'BC Lara',
  'Ricky Ponting': 'RT Ponting',
  'Kumar Sangakkara': 'KC Sangakkara',
  'Mahela Jayawardene': 'DPMD Jayawardene',
  'AB de Villiers': 'AB de Villiers',
  'Muttiah Muralitharan': 'M Muralitharan',
  'Sanath Jayasuriya': 'ST Jayasuriya',
  'Jacques Kallis': 'JH Kallis',
  'Adam Gilchrist': 'AC Gilchrist',
  'Sourav Ganguly': 'SC Ganguly',
  'Chris Gayle': 'CH Gayle',
  'Rahul Dravid': 'R Dravid',
  'Virender Sehwag': 'V Sehwag',
  'Yuvraj Singh': 'Yuvraj Singh',
  'Shikhar Dhawan': 'S Dhawan',
  'Shubman Gill': 'Shubman Gill',
  'KL Rahul': 'KL Rahul',
  'Ravindra Jadeja': 'RA Jadeja',
  'Mohammed Shami': 'Mohammed Shami',
  'Zaheer Khan': 'Z Khan',
  'Anil Kumble': 'A Kumble',
  'David Warner': 'DA Warner',
  'Steve Smith': 'SPD Smith',
  'Mitchell Starc': 'MA Starc',
  'Brett Lee': 'B Lee',
  'Pat Cummins': 'PJ Cummins',
  'Glenn Maxwell': 'GJ Maxwell',
  'Michael Clarke': 'MJ Clarke',
  'Matthew Hayden': 'ML Hayden',
  'Joe Root': 'JE Root',
  'Jos Buttler': 'JC Buttler',
  'Eoin Morgan': 'EJG Morgan',
  'Ben Stokes': 'BA Stokes',
  'Hashim Amla': 'HM Amla',
  'Quinton de Kock': 'Q de Kock',
  'Dale Steyn': 'DW Steyn',
  'Shaun Pollock': 'SM Pollock',
  'Kane Williamson': 'KS Williamson',
  'Ross Taylor': 'LRPL Taylor',
  'Trent Boult': 'TA Boult',
  'Martin Guptill': 'MJ Guptill',
  'Tillakaratne Dilshan': 'TM Dilshan',
  'Lasith Malinga': 'SL Malinga',
  'Chaminda Vaas': 'WPUJC Vaas',
  'Babar Azam': 'Babar Azam',
  'Inzamam-ul-Haq': 'Inzamam-ul-Haq',
  'Shahid Afridi': 'Shahid Afridi',
  'Shakib Al Hasan': 'Shakib Al Hasan',
  'Rashid Khan': 'Rashid Khan',
  'Suresh Raina': 'SK Raina',
  'Hardik Pandya': 'HH Pandya',
  'Shreyas Iyer': 'SS Iyer',
  'Suryakumar Yadav': 'SA Yadav',
  'Rishabh Pant': 'RR Pant',
  'Sanju Samson': 'SV Samson',
  'Ishan Kishan': 'Ishan Kishan',
  'Axar Patel': 'AR Patel',
  'Gautam Gambhir': 'G Gambhir',
  'Aaron Finch': 'AJ Finch',
  'Travis Head': 'TM Head',
  'Michael Hussey': 'MEK Hussey',
  'Shane Watson': 'SR Watson',
  'Andrew Symonds': 'A Symonds',
  'Jonny Bairstow': 'JM Bairstow',
  'Kevin Pietersen': 'KP Pietersen',
  'Jason Roy': 'JJ Roy',
  'Faf du Plessis': 'F du Plessis',
  'Graeme Smith': 'GC Smith',
  'Herschelle Gibbs': 'HH Gibbs',
  'David Miller': 'DA Miller',
  'Brendon McCullum': 'BB McCullum',
  'Daniel Vettori': 'DL Vettori',
  'Tom Latham': 'TWM Latham',
  'Angelo Mathews': 'AD Mathews',
  'Mohammad Yousuf': 'Mohammad Yousuf',
  'Shoaib Malik': 'Shoaib Malik',
  'Mohammad Hafeez': 'Mohammad Hafeez',
  'Shivnarine Chanderpaul': 'S Chanderpaul',
  'Shai Hope': 'SD Hope',
  'Kieron Pollard': 'KA Pollard',
  'Dwayne Bravo': 'DJ Bravo',
  'Tamim Iqbal': 'Tamim Iqbal',
  'Mushfiqur Rahim': 'Mushfiqur Rahim',
  'Ajinkya Rahane': 'AM Rahane',
  'Dinesh Karthik': 'KD Karthik',
  'Mitchell Marsh': 'MR Marsh',
  'Marcus Stoinis': 'MP Stoinis',
  'Alex Carey': 'AT Carey',
  'Matthew Wade': 'MS Wade',
  'Moeen Ali': 'MM Ali',
  'Chris Woakes': 'CR Woakes',
  'Sam Curran': 'SM Curran',
  'Liam Livingstone': 'LS Livingstone',
  'Harry Brook': 'HC Brook',
  'Phil Salt': 'PD Salt',
  'Aiden Markram': 'AK Markram',
  'JP Duminy': 'JP Duminy',
  'Daryl Mitchell': 'DJ Mitchell',
  'Devon Conway': 'DP Conway',
  'Mitchell Santner': 'MJ Santner',
  'James Neesham': 'JDS Neesham',
  'Mohammad Rizwan': 'Mohammad Rizwan',
  'Fakhar Zaman': 'Fakhar Zaman',
  'Imam-ul-Haq': 'Imam-ul-Haq',
  'Nicholas Pooran': 'N Pooran',
  'Evin Lewis': 'E Lewis',
  'Andre Russell': 'AD Russell',
  'Jason Holder': 'JO Holder',
  'Mahmudullah': 'Mahmudullah',
  'Mehidy Hasan Miraz': 'Mehidy Hasan Miraz',
  'Mohammad Nabi': 'Mohammad Nabi',
  'Rahmanullah Gurbaz': 'Rahmanullah Gurbaz',
  'Ibrahim Zadran': 'Ibrahim Zadran',
  'Paul Stirling': 'PR Stirling',
  'Sikandar Raza': 'Sikandar Raza',
};

async function main() {
  console.log('Aggregating ODI fours & sixes from Cricsheet...');
  const cricsheet = buildCricsheetOdiBoundaries();
  const cricsheetKeys = Array.from(cricsheet.keys());
  const hsciMap = await loadHsciPortraits();

  const wikiDataByCard = new Map();
  for (let i = 0; i < ODI_ROSTER.length; i += 40) {
    if (i > 0) await new Promise((r) => setTimeout(r, 1500));
    const chunk = ODI_ROSTER.slice(i, i + 40);
    const titles = chunk.map(([, name]) => WIKI_TITLE_OVERRIDES[name] || name);
    const resolvePage = await fetchWikiBatch(titles);
    for (const [cardNumber, name] of chunk) {
      const title = WIKI_TITLE_OVERRIDES[name] || name;
      const page = resolvePage(title);
      const wikitext = page?.revisions?.[0]?.slots?.main?.['*'] || '';
      const stats = parseOdiInfoboxStats(wikitext);
      const thumb = page?.thumbnail?.source || null;
      wikiDataByCard.set(cardNumber, { stats, thumb });
    }
  }

  let statsFound = 0;
  let boundariesFound = 0;
  let imgFound = 0;
  const missingStats = [];

  const cards = ODI_ROSTER.map(([cardNumber, name, country, role, specialCard, rarity]) => {
    const info = wikiDataByCard.get(cardNumber);
    const stats = info?.stats || {
      matches: null,
      runs: null,
      highestScore: null,
      batAvg: null,
      centuries: null,
      halfCenturies: null,
      fours: null,
      sixes: null,
      wickets: null,
      bestBowling: null,
      economy: null,
      fiveWickets: null,
      catches: null,
      stumpings: null,
    };
    if (info?.stats) statsFound += 1;
    else missingStats.push(name);

    // Match Cricsheet ODI fours & sixes
    let csKey = CRICSHEET_OVERRIDES[name];
    if (!csKey || !cricsheet.has(csKey)) {
      csKey = cricsheetKeys.find((k) => k.toLowerCase() === name.toLowerCase());
    }
    if (!csKey) {
      const parts = name.split(' ');
      const last = parts[parts.length - 1];
      const init = parts[0][0];
      const cands = cricsheetKeys.filter((k) => k.endsWith(` ${last}`) && k[0] === init);
      if (cands.length === 1) csKey = cands[0];
    }
    if (csKey && cricsheet.has(csKey)) {
      const b = cricsheet.get(csKey);
      stats.fours = b.fours;
      stats.sixes = b.sixes;
      boundariesFound += 1;
    }

    const image = hsciMap.get(name.toLowerCase()) || info?.thumb || null;
    if (image) imgFound += 1;

    return {
      id: `CRK${String(cardNumber).padStart(3, '0')}`,
      cardNumber,
      name,
      country,
      role,
      specialCard,
      rarity,
      image,
      statsCutoff: 'ODI Career (2026)',
      stats,
    };
  });

  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
  fs.writeFileSync(OUT_PATH, JSON.stringify(cards, null, 2), 'utf8');
  console.log(
    `Built ${cards.length} ODI cards. Wiki ODI stats: ${statsFound}/200, Cricsheet 4s/6s: ${boundariesFound}/200, Images: ${imgFound}/200.`
  );
  if (missingStats.length) console.log('Missing ODI stats:', missingStats);
}

main();
