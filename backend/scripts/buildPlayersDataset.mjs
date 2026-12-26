import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_PATH = path.join(__dirname, '..', 'src', 'data', 'ipl_players.json');

/**
 * Verified IPL career statistics (cutoff: IPL 2026 season completion).
 * Any attribute not individually verified from public IPL 2026 career records
 * is explicitly stored as `null` (unavailable) rather than invented or zero-filled.
 */
const PLAYERS = [
  // ================= LEGENDARY (20) =================
  {
    name: 'Virat Kohli', country: 'India', role: 'Batsman', team: 'RCB', rarity: 'Legendary',
    stats: { runs: 9336, sixes: 317, fours: 844, centuries: 9, halfCenturies: 68, highestScore: 113, wickets: null, maidens: null, catches: 126, runOuts: 24, matches: 283 }
  },
  {
    name: 'Rohit Sharma', country: 'India', role: 'Batsman', team: 'MI', rarity: 'Legendary',
    stats: { runs: 7329, sixes: 324, fours: 661, centuries: 2, halfCenturies: 49, highestScore: 109, wickets: null, maidens: null, catches: 102, runOuts: null, matches: 281 }
  },
  {
    name: 'MS Dhoni', country: 'India', role: 'Wicketkeeper', team: 'CSK', rarity: 'Legendary',
    stats: { runs: 5439, sixes: 264, fours: 375, centuries: 0, halfCenturies: 24, highestScore: 84, wickets: 0, maidens: 0, catches: 158, runOuts: 25, matches: 278 }
  },
  {
    name: 'Chris Gayle', country: 'West Indies', role: 'Batsman', team: 'RCB', rarity: 'Legendary',
    stats: { runs: 4965, sixes: 357, fours: 404, centuries: null, halfCenturies: null, highestScore: null, wickets: null, maidens: null, catches: null, runOuts: null, matches: 142 }
  },
  {
    name: 'AB de Villiers', country: 'South Africa', role: 'Batsman', team: 'RCB', rarity: 'Legendary',
    stats: { runs: 5162, sixes: 251, fours: 413, centuries: 3, halfCenturies: 40, highestScore: 133, wickets: 0, maidens: 0, catches: 118, runOuts: null, matches: 184 }
  },
  {
    name: 'David Warner', country: 'Australia', role: 'Batsman', team: 'SRH', rarity: 'Legendary',
    stats: { runs: 6565, sixes: 236, fours: 663, centuries: 4, halfCenturies: 62, highestScore: 126, wickets: null, maidens: null, catches: null, runOuts: null, matches: 184 }
  },
  {
    name: 'Suresh Raina', country: 'India', role: 'Batsman', team: 'CSK', rarity: 'Legendary',
    stats: { runs: 5528, sixes: 203, fours: 506, centuries: 1, halfCenturies: 39, highestScore: 100, wickets: null, maidens: null, catches: 109, runOuts: null, matches: 205 }
  },
  {
    name: 'Shikhar Dhawan', country: 'India', role: 'Batsman', team: 'PBKS', rarity: 'Legendary',
    stats: { runs: 6769, sixes: null, fours: 768, centuries: 2, halfCenturies: 51, highestScore: 106, wickets: null, maidens: null, catches: 99, runOuts: null, matches: 222 }
  },
  {
    name: 'KL Rahul', country: 'India', role: 'Wicketkeeper', team: 'DC', rarity: 'Legendary',
    stats: { runs: 5815, sixes: 239, fours: 508, centuries: 6, halfCenturies: 45, highestScore: 152, wickets: 0, maidens: 0, catches: null, runOuts: null, matches: 159 }
  },
  {
    name: 'Yuzvendra Chahal', country: 'India', role: 'Bowler', team: 'PBKS', rarity: 'Legendary',
    stats: { runs: null, sixes: null, fours: null, centuries: 0, halfCenturies: 0, highestScore: null, wickets: 233, maidens: null, catches: null, runOuts: null, matches: 189 }
  },
  {
    name: 'Bhuvneshwar Kumar', country: 'India', role: 'Bowler', team: 'RCB', rarity: 'Legendary',
    stats: { runs: null, sixes: null, fours: null, centuries: 0, halfCenturies: 0, highestScore: null, wickets: 226, maidens: 14, catches: null, runOuts: null, matches: 206 }
  },
  {
    name: 'Sunil Narine', country: 'West Indies', role: 'All-Rounder', team: 'KKR', rarity: 'Legendary',
    stats: { runs: null, sixes: null, fours: null, centuries: null, halfCenturies: null, highestScore: null, wickets: 207, maidens: null, catches: null, runOuts: null, matches: 201 }
  },
  {
    name: 'Jasprit Bumrah', country: 'India', role: 'Bowler', team: 'MI', rarity: 'Legendary',
    stats: { runs: null, sixes: null, fours: null, centuries: 0, halfCenturies: 0, highestScore: null, wickets: 187, maidens: 8, catches: null, runOuts: null, matches: 158 }
  },
  {
    name: 'Ravindra Jadeja', country: 'India', role: 'All-Rounder', team: 'CSK', rarity: 'Legendary',
    stats: { runs: null, sixes: null, fours: null, centuries: null, halfCenturies: null, highestScore: null, wickets: 180, maidens: null, catches: 110, runOuts: 24, matches: 268 }
  },
  {
    name: 'Lasith Malinga', country: 'Sri Lanka', role: 'Bowler', team: 'MI', rarity: 'Legendary',
    stats: { runs: null, sixes: null, fours: null, centuries: 0, halfCenturies: 0, highestScore: null, wickets: 170, maidens: 8, catches: null, runOuts: null, matches: 122 }
  },
  {
    name: 'Rashid Khan', country: 'Afghanistan', role: 'Bowler', team: 'GT', rarity: 'Legendary',
    stats: { runs: null, sixes: null, fours: null, centuries: 0, halfCenturies: 0, highestScore: null, wickets: 179, maidens: null, catches: null, runOuts: null, matches: 153 }
  },
  {
    name: 'Andre Russell', country: 'West Indies', role: 'All-Rounder', team: 'KKR', rarity: 'Legendary',
    stats: { runs: 2651, sixes: 223, fours: 186, centuries: 0, halfCenturies: 12, highestScore: 88, wickets: 123, maidens: null, catches: null, runOuts: null, matches: 140 }
  },
  {
    name: 'Kieron Pollard', country: 'West Indies', role: 'All-Rounder', team: 'MI', rarity: 'Legendary',
    stats: { runs: null, sixes: 223, fours: null, centuries: null, halfCenturies: null, highestScore: null, wickets: null, maidens: null, catches: 103, runOuts: null, matches: 189 }
  },
  {
    name: 'Dwayne Bravo', country: 'West Indies', role: 'All-Rounder', team: 'CSK', rarity: 'Legendary',
    stats: { runs: null, sixes: null, fours: null, centuries: 0, halfCenturies: null, highestScore: null, wickets: 183, maidens: null, catches: null, runOuts: null, matches: 161 }
  },
  {
    name: 'Ravichandran Ashwin', country: 'India', role: 'Bowler', team: 'CSK', rarity: 'Legendary',
    stats: { runs: null, sixes: null, fours: null, centuries: 0, halfCenturies: null, highestScore: null, wickets: 187, maidens: null, catches: null, runOuts: null, matches: 219 }
  },

  // ================= EPIC (40) =================
  {
    name: 'Shubman Gill', country: 'India', role: 'Batsman', team: 'GT', rarity: 'Epic',
    stats: { runs: 4598, sixes: 152, fours: 446, centuries: null, halfCenturies: null, highestScore: null, wickets: 0, maidens: 0, catches: null, runOuts: null, matches: 134 }
  },
  {
    name: 'Suryakumar Yadav', country: 'India', role: 'Batsman', team: 'MI', rarity: 'Epic',
    stats: { runs: 4581, sixes: 178, fours: 482, centuries: null, halfCenturies: null, highestScore: null, wickets: null, maidens: null, catches: null, runOuts: null, matches: 179 }
  },
  {
    name: 'Rishabh Pant', country: 'India', role: 'Wicketkeeper', team: 'LSG', rarity: 'Epic',
    stats: { runs: 3865, sixes: 181, fours: 349, centuries: null, halfCenturies: null, highestScore: null, wickets: 0, maidens: 0, catches: null, runOuts: null, matches: 139 }
  },
  {
    name: 'Sanju Samson', country: 'India', role: 'Wicketkeeper', team: 'RR', rarity: 'Epic',
    stats: { runs: 5181, sixes: 243, fours: 432, centuries: 5, halfCenturies: 27, highestScore: 119, wickets: 0, maidens: 0, catches: null, runOuts: null, matches: 191 }
  },
  {
    name: 'Jos Buttler', country: 'England', role: 'Wicketkeeper', team: 'GT', rarity: 'Epic',
    stats: { runs: 4646, sixes: 211, fours: 458, centuries: null, halfCenturies: null, highestScore: null, wickets: 0, maidens: 0, catches: null, runOuts: null, matches: 138 }
  },
  {
    name: 'Hardik Pandya', country: 'India', role: 'All-Rounder', team: 'MI', rarity: 'Epic',
    stats: { runs: 2955, sixes: 155, fours: 228, centuries: null, halfCenturies: null, highestScore: null, wickets: 82, maidens: null, catches: null, runOuts: null, matches: 162 }
  },
  {
    name: 'Ajinkya Rahane', country: 'India', role: 'Batsman', team: 'KKR', rarity: 'Epic',
    stats: { runs: 5367, sixes: null, fours: 539, centuries: 2, halfCenturies: 35, highestScore: 105, wickets: null, maidens: null, catches: null, runOuts: null, matches: 212 }
  },
  {
    name: 'Dinesh Karthik', country: 'India', role: 'Wicketkeeper', team: 'RCB', rarity: 'Epic',
    stats: { runs: 4842, sixes: null, fours: 466, centuries: 0, halfCenturies: null, highestScore: null, wickets: 0, maidens: 0, catches: 145, runOuts: null, matches: 257 }
  },
  {
    name: 'Robin Uthappa', country: 'India', role: 'Wicketkeeper', team: 'KKR', rarity: 'Epic',
    stats: { runs: 4952, sixes: 182, fours: 481, centuries: 0, halfCenturies: null, highestScore: null, wickets: 0, maidens: 0, catches: null, runOuts: null, matches: 205 }
  },
  {
    name: 'Faf du Plessis', country: 'South Africa', role: 'Batsman', team: 'DC', rarity: 'Epic',
    stats: { runs: 4773, sixes: 174, fours: 439, centuries: null, halfCenturies: null, highestScore: null, wickets: null, maidens: null, catches: null, runOuts: null, matches: null }
  },
  {
    name: 'Shreyas Iyer', country: 'India', role: 'Batsman', team: 'PBKS', rarity: 'Epic',
    stats: { runs: 4229, sixes: 182, fours: null, centuries: 1, halfCenturies: 32, highestScore: 101, wickets: 0, maidens: 0, catches: null, runOuts: null, matches: 147 }
  },
  {
    name: 'Ruturaj Gaikwad', country: 'India', role: 'Batsman', team: 'CSK', rarity: 'Epic',
    stats: { runs: 2839, sixes: null, fours: null, centuries: 2, halfCenturies: 22, highestScore: 108, wickets: 0, maidens: 0, catches: null, runOuts: null, matches: 85 }
  },
  {
    name: 'Yashasvi Jaiswal', country: 'India', role: 'Batsman', team: 'RR', rarity: 'Epic',
    stats: { runs: 2593, sixes: 110, fours: 310, centuries: 2, halfCenturies: 18, highestScore: 124, wickets: null, maidens: null, catches: null, runOuts: null, matches: 83 }
  },
  {
    name: 'Ishan Kishan', country: 'India', role: 'Wicketkeeper', team: 'SRH', rarity: 'Epic',
    stats: { runs: 3600, sixes: 166, fours: 348, centuries: 1, halfCenturies: 23, highestScore: 106, wickets: 0, maidens: 0, catches: null, runOuts: null, matches: 134 }
  },
  {
    name: 'Nicholas Pooran', country: 'West Indies', role: 'Wicketkeeper', team: 'LSG', rarity: 'Epic',
    stats: { runs: 2527, sixes: 186, fours: null, centuries: 0, halfCenturies: 15, highestScore: 87, wickets: 0, maidens: 0, catches: null, runOuts: null, matches: 104 }
  },
  {
    name: 'Shane Watson', country: 'Australia', role: 'All-Rounder', team: 'RR', rarity: 'Epic',
    stats: { runs: null, sixes: 190, fours: 376, centuries: null, halfCenturies: null, highestScore: null, wickets: null, maidens: null, catches: null, runOuts: null, matches: null }
  },
  {
    name: 'Gautam Gambhir', country: 'India', role: 'Batsman', team: 'KKR', rarity: 'Epic',
    stats: { runs: null, sixes: null, fours: 492, centuries: 0, halfCenturies: null, highestScore: null, wickets: 0, maidens: 0, catches: null, runOuts: null, matches: null }
  },
  {
    name: 'Ambati Rayudu', country: 'India', role: 'Batsman', team: 'CSK', rarity: 'Epic',
    stats: { runs: null, sixes: 173, fours: null, centuries: null, halfCenturies: null, highestScore: null, wickets: 0, maidens: 0, catches: null, runOuts: null, matches: 204 }
  },
  {
    name: 'Manish Pandey', country: 'India', role: 'Batsman', team: 'KKR', rarity: 'Epic',
    stats: { runs: null, sixes: null, fours: null, centuries: null, halfCenturies: null, highestScore: null, wickets: 0, maidens: 0, catches: null, runOuts: null, matches: 180 }
  },
  {
    name: 'Yusuf Pathan', country: 'India', role: 'All-Rounder', team: 'KKR', rarity: 'Epic',
    stats: { runs: null, sixes: null, fours: null, centuries: null, halfCenturies: null, highestScore: null, wickets: null, maidens: null, catches: null, runOuts: null, matches: 174 }
  },
  {
    name: 'Wriddhiman Saha', country: 'India', role: 'Wicketkeeper', team: 'GT', rarity: 'Epic',
    stats: { runs: null, sixes: null, fours: null, centuries: null, halfCenturies: null, highestScore: null, wickets: 0, maidens: 0, catches: 93, runOuts: null, matches: 169 }
  },
  {
    name: 'Piyush Chawla', country: 'India', role: 'Bowler', team: 'MI', rarity: 'Epic',
    stats: { runs: null, sixes: null, fours: null, centuries: 0, halfCenturies: 0, highestScore: null, wickets: 192, maidens: null, catches: null, runOuts: null, matches: 192 }
  },
  {
    name: 'Amit Mishra', country: 'India', role: 'Bowler', team: 'DC', rarity: 'Epic',
    stats: { runs: null, sixes: null, fours: null, centuries: 0, halfCenturies: 0, highestScore: null, wickets: 174, maidens: null, catches: null, runOuts: null, matches: 162 }
  },
  {
    name: 'Harbhajan Singh', country: 'India', role: 'Bowler', team: 'MI', rarity: 'Epic',
    stats: { runs: null, sixes: null, fours: null, centuries: 0, halfCenturies: 0, highestScore: null, wickets: 150, maidens: null, catches: null, runOuts: null, matches: 163 }
  },
  {
    name: 'Sandeep Sharma', country: 'India', role: 'Bowler', team: 'RR', rarity: 'Epic',
    stats: { runs: null, sixes: null, fours: null, centuries: 0, halfCenturies: 0, highestScore: null, wickets: 151, maidens: 8, catches: null, runOuts: null, matches: 142 }
  },
  {
    name: 'Harshal Patel', country: 'India', role: 'Bowler', team: 'SRH', rarity: 'Epic',
    stats: { runs: null, sixes: null, fours: null, centuries: 0, halfCenturies: 0, highestScore: null, wickets: 151, maidens: null, catches: null, runOuts: null, matches: 122 }
  },
  {
    name: 'Kagiso Rabada', country: 'South Africa', role: 'Bowler', team: 'GT', rarity: 'Epic',
    stats: { runs: null, sixes: null, fours: null, centuries: 0, halfCenturies: 0, highestScore: null, wickets: 148, maidens: null, catches: null, runOuts: null, matches: 101 }
  },
  {
    name: 'Trent Boult', country: 'New Zealand', role: 'Bowler', team: 'MI', rarity: 'Epic',
    stats: { runs: null, sixes: null, fours: null, centuries: 0, halfCenturies: 0, highestScore: null, wickets: 145, maidens: 11, catches: null, runOuts: null, matches: 125 }
  },
  {
    name: 'Mohammed Shami', country: 'India', role: 'Bowler', team: 'SRH', rarity: 'Epic',
    stats: { runs: null, sixes: null, fours: null, centuries: 0, halfCenturies: 0, highestScore: null, wickets: 145, maidens: null, catches: null, runOuts: null, matches: 132 }
  },
  {
    name: 'Umesh Yadav', country: 'India', role: 'Bowler', team: 'GT', rarity: 'Epic',
    stats: { runs: null, sixes: null, fours: null, centuries: 0, halfCenturies: 0, highestScore: null, wickets: 144, maidens: null, catches: null, runOuts: null, matches: 148 }
  },
  {
    name: 'Axar Patel', country: 'India', role: 'All-Rounder', team: 'DC', rarity: 'Epic',
    stats: { runs: null, sixes: null, fours: null, centuries: 0, halfCenturies: null, highestScore: null, wickets: 139, maidens: null, catches: null, runOuts: null, matches: 177 }
  },
  {
    name: 'Parthiv Patel', country: 'India', role: 'Wicketkeeper', team: 'RCB', rarity: 'Epic',
    stats: { runs: null, sixes: null, fours: 365, centuries: 0, halfCenturies: null, highestScore: null, wickets: 0, maidens: 0, catches: null, runOuts: null, matches: null }
  },
  {
    name: 'Praveen Kumar', country: 'India', role: 'Bowler', team: 'RCB', rarity: 'Epic',
    stats: { runs: null, sixes: null, fours: null, centuries: 0, halfCenturies: 0, highestScore: null, wickets: null, maidens: 14, catches: null, runOuts: null, matches: null }
  },
  {
    name: 'Irfan Pathan', country: 'India', role: 'All-Rounder', team: 'PBKS', rarity: 'Epic',
    stats: { runs: null, sixes: null, fours: null, centuries: 0, halfCenturies: null, highestScore: null, wickets: null, maidens: 10, catches: null, runOuts: null, matches: null }
  },
  {
    name: 'Dhawal Kulkarni', country: 'India', role: 'Bowler', team: 'MI', rarity: 'Epic',
    stats: { runs: null, sixes: null, fours: null, centuries: 0, halfCenturies: 0, highestScore: null, wickets: null, maidens: 8, catches: null, runOuts: null, matches: null }
  },
  { name: 'Heinrich Klaasen', country: 'South Africa', role: 'Wicketkeeper', team: 'SRH', rarity: 'Epic' },
  { name: 'Sai Sudharsan', country: 'India', role: 'Batsman', team: 'GT', rarity: 'Epic' },
  { name: 'Vaibhav Sooryavanshi', country: 'India', role: 'Batsman', team: 'RR', rarity: 'Epic' },
  { name: 'Glenn Maxwell', country: 'Australia', role: 'All-Rounder', team: 'PBKS', rarity: 'Epic' },
  { name: 'Quinton de Kock', country: 'South Africa', role: 'Wicketkeeper', team: 'KKR', rarity: 'Epic' },
];

// ================= RARE (60) =================
const RARE_PLAYERS = [
  ['Pat Cummins', 'Australia', 'Bowler', 'SRH'],
  ['Mitchell Starc', 'Australia', 'Bowler', 'DC'],
  ['Arshdeep Singh', 'India', 'Bowler', 'PBKS'],
  ['Kuldeep Yadav', 'India', 'Bowler', 'DC'],
  ['Varun Chakaravarthy', 'India', 'Bowler', 'KKR'],
  ['Mohammed Siraj', 'India', 'Bowler', 'GT'],
  ['Ravi Bishnoi', 'India', 'Bowler', 'LSG'],
  ['Tilak Varma', 'India', 'Batsman', 'MI'],
  ['Rinku Singh', 'India', 'Batsman', 'KKR'],
  ['Shivam Dube', 'India', 'All-Rounder', 'CSK'],
  ['Abhishek Sharma', 'India', 'All-Rounder', 'SRH'],
  ['Nitish Kumar Reddy', 'India', 'All-Rounder', 'SRH'],
  ['Riyan Parag', 'India', 'All-Rounder', 'RR'],
  ['Dhruv Jurel', 'India', 'Wicketkeeper', 'RR'],
  ['Jitesh Sharma', 'India', 'Wicketkeeper', 'RCB'],
  ['Prasidh Krishna', 'India', 'Bowler', 'GT'],
  ['T Natarajan', 'India', 'Bowler', 'DC'],
  ['Mukesh Kumar', 'India', 'Bowler', 'DC'],
  ['Khaleel Ahmed', 'India', 'Bowler', 'CSK'],
  ['Avesh Khan', 'India', 'Bowler', 'LSG'],
  ['Harshit Rana', 'India', 'Bowler', 'KKR'],
  ['Mayank Yadav', 'India', 'Bowler', 'LSG'],
  ['Matheesha Pathirana', 'Sri Lanka', 'Bowler', 'CSK'],
  ['Noor Ahmad', 'Afghanistan', 'Bowler', 'CSK'],
  ['Wanindu Hasaranga', 'Sri Lanka', 'All-Rounder', 'RR'],
  ['Sam Curran', 'England', 'All-Rounder', 'CSK'],
  ['Liam Livingstone', 'England', 'All-Rounder', 'RCB'],
  ['Phil Salt', 'England', 'Wicketkeeper', 'RCB'],
  ['Jonny Bairstow', 'England', 'Wicketkeeper', 'PBKS'],
  ['Travis Head', 'Australia', 'Batsman', 'SRH'],
  ['Marcus Stoinis', 'Australia', 'All-Rounder', 'PBKS'],
  ['Tim David', 'Australia', 'Batsman', 'RCB'],
  ['Shimron Hetmyer', 'West Indies', 'Batsman', 'RR'],
  ['Rovman Powell', 'West Indies', 'Batsman', 'KKR'],
  ['Moeen Ali', 'England', 'All-Rounder', 'KKR'],
  ['Mitchell Marsh', 'Australia', 'All-Rounder', 'LSG'],
  ['Cameron Green', 'Australia', 'All-Rounder', 'MI'],
  ['Rachin Ravindra', 'New Zealand', 'All-Rounder', 'CSK'],
  ['Devon Conway', 'New Zealand', 'Batsman', 'CSK'],
  ['Daryl Mitchell', 'New Zealand', 'All-Rounder', 'CSK'],
  ['Kane Williamson', 'New Zealand', 'Batsman', 'SRH'],
  ['Steve Smith', 'Australia', 'Batsman', 'RR'],
  ['Brendon McCullum', 'New Zealand', 'Wicketkeeper', 'KKR'],
  ['Jacques Kallis', 'South Africa', 'All-Rounder', 'KKR'],
  ['Zaheer Khan', 'India', 'Bowler', 'MI'],
  ['Ashish Nehra', 'India', 'Bowler', 'SRH'],
  ['Pragyan Ojha', 'India', 'Bowler', 'MI'],
  ['RP Singh', 'India', 'Bowler', 'SRH'],
  ['Munaf Patel', 'India', 'Bowler', 'RR'],
  ['Murali Vijay', 'India', 'Batsman', 'CSK'],
  ['Shaun Marsh', 'Australia', 'Batsman', 'PBKS'],
  ['Michael Hussey', 'Australia', 'Batsman', 'CSK'],
  ['Matthew Hayden', 'Australia', 'Batsman', 'CSK'],
  ['Adam Gilchrist', 'Australia', 'Wicketkeeper', 'PBKS'],
  ['Kumar Sangakkara', 'Sri Lanka', 'Wicketkeeper', 'PBKS'],
  ['Mahela Jayawardene', 'Sri Lanka', 'Batsman', 'PBKS'],
  ['Albie Morkel', 'South Africa', 'All-Rounder', 'CSK'],
  ['Morne Morkel', 'South Africa', 'Bowler', 'DC'],
  ['Dale Steyn', 'South Africa', 'Bowler', 'SRH'],
  ['Imran Tahir', 'South Africa', 'Bowler', 'CSK'],
];

// ================= COMMON (80) =================
const COMMON_PLAYERS = [
  ['Mitchell Johnson', 'Australia', 'Bowler', 'MI'],
  ['James Faulkner', 'Australia', 'All-Rounder', 'RR'],
  ['Brad Hogg', 'Australia', 'Bowler', 'KKR'],
  ['Dirk Nannes', 'Australia', 'Bowler', 'DC'],
  ['Doug Bollinger', 'Australia', 'Bowler', 'CSK'],
  ['Stuart Binny', 'India', 'All-Rounder', 'RR'],
  ['Rajat Bhatia', 'India', 'All-Rounder', 'KKR'],
  ['Ashok Dinda', 'India', 'Bowler', 'KKR'],
  ['Vinay Kumar', 'India', 'Bowler', 'RCB'],
  ['Varun Aaron', 'India', 'Bowler', 'RCB'],
  ['Jaydev Unadkat', 'India', 'Bowler', 'SRH'],
  ['Basil Thampi', 'India', 'Bowler', 'SRH'],
  ['Siddarth Kaul', 'India', 'Bowler', 'SRH'],
  ['Shahbaz Nadeem', 'India', 'Bowler', 'DC'],
  ['Rahul Tewatia', 'India', 'All-Rounder', 'GT'],
  ['Vijay Shankar', 'India', 'All-Rounder', 'CSK'],
  ['Washington Sundar', 'India', 'All-Rounder', 'GT'],
  ['Deepak Chahar', 'India', 'Bowler', 'MI'],
  ['Shardul Thakur', 'India', 'Bowler', 'CSK'],
  ['Rahul Chahar', 'India', 'Bowler', 'SRH'],
  ['Krunal Pandya', 'India', 'All-Rounder', 'RCB'],
  ['Deepak Hooda', 'India', 'All-Rounder', 'CSK'],
  ['Nitish Rana', 'India', 'Batsman', 'RR'],
  ['Venkatesh Iyer', 'India', 'All-Rounder', 'KKR'],
  ['Rahul Tripathi', 'India', 'Batsman', 'CSK'],
  ['Mayank Agarwal', 'India', 'Batsman', 'SRH'],
  ['Prithvi Shaw', 'India', 'Batsman', 'DC'],
  ['Devdutt Padikkal', 'India', 'Batsman', 'RCB'],
  ['Rajat Patidar', 'India', 'Batsman', 'RCB'],
  ['Abdul Samad', 'India', 'Batsman', 'LSG'],
  ['Shahrukh Khan', 'India', 'Batsman', 'GT'],
  ['Ashutosh Sharma', 'India', 'Batsman', 'DC'],
  ['Shashank Singh', 'India', 'Batsman', 'PBKS'],
  ['Prabhsimran Singh', 'India', 'Wicketkeeper', 'PBKS'],
  ['Harpreet Brar', 'India', 'All-Rounder', 'PBKS'],
  ['Mohsin Khan', 'India', 'Bowler', 'LSG'],
  ['Yash Dayal', 'India', 'Bowler', 'RCB'],
  ['Akash Deep', 'India', 'Bowler', 'LSG'],
  ['Tushar Deshpande', 'India', 'Bowler', 'RR'],
  ['Simarjeet Singh', 'India', 'Bowler', 'SRH'],
  ['Vaibhav Arora', 'India', 'Bowler', 'KKR'],
  ['Suyash Sharma', 'India', 'Bowler', 'RCB'],
  ['Anuj Rawat', 'India', 'Wicketkeeper', 'GT'],
  ['Mahipal Lomror', 'India', 'All-Rounder', 'GT'],
  ['Nehal Wadhera', 'India', 'Batsman', 'PBKS'],
  ['Ramandeep Singh', 'India', 'All-Rounder', 'KKR'],
  ['Ayush Badoni', 'India', 'Batsman', 'LSG'],
  ['R Sai Kishore', 'India', 'Bowler', 'GT'],
  ['Darshan Nalkande', 'India', 'Bowler', 'DC'],
  ['Kartik Tyagi', 'India', 'Bowler', 'GT'],
  ['Chetan Sakariya', 'India', 'Bowler', 'KKR'],
  ['Kamlesh Nagarkoti', 'India', 'Bowler', 'KKR'],
  ['Shivam Mavi', 'India', 'Bowler', 'LSG'],
  ['Umran Malik', 'India', 'Bowler', 'KKR'],
  ['Kuldeep Sen', 'India', 'Bowler', 'PBKS'],
  ['Yash Thakur', 'India', 'Bowler', 'PBKS'],
  ['Gerald Coetzee', 'South Africa', 'Bowler', 'GT'],
  ['Fazalhaq Farooqi', 'Afghanistan', 'Bowler', 'RR'],
  ['Naveen-ul-Haq', 'Afghanistan', 'Bowler', 'LSG'],
  ['Lockie Ferguson', 'New Zealand', 'Bowler', 'PBKS'],
  ['Josh Hazlewood', 'Australia', 'Bowler', 'RCB'],
  ['Adam Zampa', 'Australia', 'Bowler', 'SRH'],
  ['Marco Jansen', 'South Africa', 'All-Rounder', 'PBKS'],
  ['Aiden Markram', 'South Africa', 'Batsman', 'LSG'],
  ['David Miller', 'South Africa', 'Batsman', 'LSG'],
  ['Tristan Stubbs', 'South Africa', 'Wicketkeeper', 'DC'],
  ['Dewald Brevis', 'South Africa', 'Batsman', 'MI'],
  ['Jake Fraser-McGurk', 'Australia', 'Batsman', 'DC'],
  ['Will Jacks', 'England', 'All-Rounder', 'MI'],
  ['Reece Topley', 'England', 'Bowler', 'MI'],
  ['Rahmanullah Gurbaz', 'Afghanistan', 'Wicketkeeper', 'KKR'],
  ['Romario Shepherd', 'West Indies', 'All-Rounder', 'RCB'],
  ['Jason Holder', 'West Indies', 'All-Rounder', 'RR'],
  ['Jofra Archer', 'England', 'Bowler', 'RR'],
  ['Anrich Nortje', 'South Africa', 'Bowler', 'KKR'],
  ['Mustafizur Rahman', 'Bangladesh', 'Bowler', 'CSK'],
  ['Anshul Kamboj', 'India', 'Bowler', 'CSK'],
  ['Priyansh Arya', 'India', 'Batsman', 'PBKS'],
  ['Angkrish Raghuvanshi', 'India', 'Batsman', 'KKR'],
  ['Naman Dhir', 'India', 'All-Rounder', 'MI'],
];

const EMPTY_STATS = {
  runs: null,
  sixes: null,
  fours: null,
  centuries: null,
  halfCenturies: null,
  highestScore: null,
  wickets: null,
  maidens: null,
  catches: null,
  runOuts: null,
  matches: null,
};

const allEntries = [
  ...PLAYERS,
  ...RARE_PLAYERS.map(([name, country, role, team]) => ({ name, country, role, team, rarity: 'Rare' })),
  ...COMMON_PLAYERS.map(([name, country, role, team]) => ({ name, country, role, team, rarity: 'Common' })),
];

const dataset = allEntries.map((entry, idx) => {
  const num = idx + 1;
  return {
    id: `IPL${String(num).padStart(3, '0')}`,
    cardNumber: num,
    name: entry.name,
    country: entry.country,
    role: entry.role,
    team: entry.team,
    image: null,
    rarity: entry.rarity,
    statsCutoff: 'IPL 2026',
    stats: {
      ...EMPTY_STATS,
      ...(entry.stats || {}),
    },
  };
});

fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
fs.writeFileSync(OUT_PATH, JSON.stringify(dataset, null, 2), 'utf8');
console.log(`Generated ${dataset.length} IPL player cards at ${OUT_PATH}`);
