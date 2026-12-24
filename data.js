window.SN_DATA = (() => {
  'use strict';

  const BASE_COUNTRIES = [
    { code: 'NG', name: 'Nigeria', flag: '🇳🇬', season: 1528, weekly: 1541, alltime: 1516, games: 18420, acc: 71, trend: 9 },
    { code: 'JP', name: 'Japan', flag: '🇯🇵', season: 1574, weekly: 1568, alltime: 1569, games: 31240, acc: 75, trend: 4 },
    { code: 'SG', name: 'Singapore', flag: '🇸🇬', season: 1566, weekly: 1579, alltime: 1562, games: 14890, acc: 76, trend: 11 },
    { code: 'AU', name: 'Australia', flag: '🇦🇺', season: 1558, weekly: 1552, alltime: 1555, games: 24510, acc: 72, trend: 2 },
    { code: 'DE', name: 'Germany', flag: '🇩🇪', season: 1551, weekly: 1548, alltime: 1549, games: 29830, acc: 72, trend: -1 },
    { code: 'FI', name: 'Finland', flag: '🇫🇮', season: 1549, weekly: 1561, alltime: 1552, games: 11200, acc: 74, trend: 7 },
    { code: 'NL', name: 'Netherlands', flag: '🇳🇱', season: 1544, weekly: 1539, alltime: 1546, games: 16740, acc: 73, trend: -3 },
    { code: 'GB', name: 'United Kingdom', flag: '🇬🇧', season: 1539, weekly: 1534, alltime: 1541, games: 38900, acc: 71, trend: -2 },
    { code: 'KR', name: 'South Korea', flag: '🇰🇷', season: 1537, weekly: 1545, alltime: 1538, games: 21340, acc: 73, trend: 5 },
    { code: 'CA', name: 'Canada', flag: '🇨🇦', season: 1535, weekly: 1530, alltime: 1534, games: 26410, acc: 70, trend: 1 },
    { code: 'SE', name: 'Sweden', flag: '🇸🇪', season: 1533, weekly: 1529, alltime: 1531, games: 12950, acc: 72, trend: 0 },
    { code: 'CH', name: 'Switzerland', flag: '🇨🇭', season: 1531, weekly: 1536, alltime: 1529, games: 9840, acc: 73, trend: 3 },
    { code: 'FR', name: 'France', flag: '🇫🇷', season: 1526, weekly: 1522, alltime: 1524, games: 28110, acc: 70, trend: -1 },
    { code: 'GH', name: 'Ghana', flag: '🇬🇭', season: 1521, weekly: 1532, alltime: 1509, games: 8920, acc: 69, trend: 8 },
    { code: 'US', name: 'United States', flag: '🇺🇸', season: 1519, weekly: 1514, alltime: 1521, games: 68420, acc: 68, trend: -2 },
    { code: 'IN', name: 'India', flag: '🇮🇳', season: 1517, weekly: 1525, alltime: 1514, games: 52300, acc: 69, trend: 6 },
    { code: 'UA', name: 'Ukraine', flag: '🇺🇦', season: 1515, weekly: 1521, alltime: 1512, games: 19430, acc: 71, trend: 4 },
    { code: 'PL', name: 'Poland', flag: '🇵🇱', season: 1514, weekly: 1510, alltime: 1515, games: 15620, acc: 70, trend: -1 },
    { code: 'KE', name: 'Kenya', flag: '🇰🇪', season: 1512, weekly: 1519, alltime: 1505, games: 7640, acc: 69, trend: 6 },
    { code: 'NO', name: 'Norway', flag: '🇳🇴', season: 1511, weekly: 1508, alltime: 1513, games: 8410, acc: 70, trend: 0 },
    { code: 'IE', name: 'Ireland', flag: '🇮🇪', season: 1509, weekly: 1513, alltime: 1508, games: 7120, acc: 70, trend: 3 },
    { code: 'ES', name: 'Spain', flag: '🇪🇸', season: 1506, weekly: 1502, alltime: 1504, games: 17850, acc: 68, trend: -2 },
    { code: 'IT', name: 'Italy', flag: '🇮🇹', season: 1504, weekly: 1498, alltime: 1506, games: 19230, acc: 69, trend: -4 },
    { code: 'BR', name: 'Brazil', flag: '🇧🇷', season: 1501, weekly: 1507, alltime: 1498, games: 34210, acc: 67, trend: 4 },
    { code: 'NZ', name: 'New Zealand', flag: '🇳🇿', season: 1499, weekly: 1504, alltime: 1501, games: 6980, acc: 69, trend: 2 },
    { code: 'EG', name: 'Egypt', flag: '🇪🇬', season: 1496, weekly: 1501, alltime: 1491, games: 9420, acc: 66, trend: 5 },
    { code: 'ZA', name: 'South Africa', flag: '🇿🇦', season: 1494, weekly: 1489, alltime: 1492, games: 12130, acc: 66, trend: -3 },
    { code: 'AR', name: 'Argentina', flag: '🇦🇷', season: 1491, weekly: 1495, alltime: 1489, games: 11540, acc: 67, trend: 2 },
    { code: 'PH', name: 'Philippines', flag: '🇵🇭', season: 1489, weekly: 1496, alltime: 1485, games: 22190, acc: 66, trend: 6 },
    { code: 'ID', name: 'Indonesia', flag: '🇮🇩', season: 1486, weekly: 1482, alltime: 1484, games: 23450, acc: 65, trend: -1 },
    { code: 'TR', name: 'Türkiye', flag: '🇹🇷', season: 1484, weekly: 1488, alltime: 1482, games: 14120, acc: 66, trend: 3 },
    { code: 'MX', name: 'Mexico', flag: '🇲🇽', season: 1481, weekly: 1477, alltime: 1480, games: 16230, acc: 64, trend: -2 },
    { code: 'UY', name: 'Uruguay', flag: '🇺🇾', season: 1479, weekly: 1485, alltime: 1476, games: 3840, acc: 67, trend: 5 },
    { code: 'CO', name: 'Colombia', flag: '🇨🇴', season: 1474, weekly: 1470, alltime: 1472, games: 8620, acc: 64, trend: -1 },
    { code: 'PK', name: 'Pakistan', flag: '🇵🇰', season: 1471, weekly: 1478, alltime: 1468, games: 11240, acc: 64, trend: 4 },
    { code: 'ET', name: 'Ethiopia', flag: '🇪🇹', season: 1468, weekly: 1473, alltime: 1463, games: 4120, acc: 65, trend: 5 },
    { code: 'MA', name: 'Morocco', flag: '🇲🇦', season: 1465, weekly: 1461, alltime: 1464, games: 6410, acc: 63, trend: -2 },
    { code: 'RW', name: 'Rwanda', flag: '🇷🇼', season: 1462, weekly: 1469, alltime: 1458, games: 2490, acc: 66, trend: 7 },
    { code: 'VN', name: 'Vietnam', flag: '🇻🇳', season: 1459, weekly: 1465, alltime: 1457, games: 10830, acc: 65, trend: 4 },
    { code: 'TH', name: 'Thailand', flag: '🇹🇭', season: 1454, weekly: 1449, alltime: 1455, games: 9320, acc: 63, trend: -3 }
  ];

  const RIVAL_HANDLES = [
    'Taka_88', 'AmaraK', 'LukasB', 'NadiaM', 'Kofi_Dev', 'SofiiaR', 'MateoV', 'Aisha_Z',
    'Rohan99', 'ChloeP', 'HenrikN', 'MeiLing', 'DiegoC', 'TariqH', 'Zara_O', 'BenjiW',
    'ElenaT', 'SamuelA', 'HanaS', 'Omar_F', 'FreyaL', 'YusufK', 'CamilaG', 'DariusP',
    'Ines_M', 'ArjunD', 'KlaraV', 'Tunde_X', 'Sora_J', 'MartaK', 'JonasE', 'LeilaR'
  ];

  const CATEGORIES = [
    { id: 'general', name: 'General', desc: 'Mixed global trivia' },
    { id: 'capitals', name: 'Capitals', desc: 'World capital cities' },
    { id: 'flags', name: 'Flags', desc: 'Identify national flags' },
    { id: 'science', name: 'Science', desc: 'Physics, bio & space' },
    { id: 'history', name: 'History', desc: 'Global milestones' },
    { id: 'sports', name: 'Sports', desc: 'World sports & records' },
    { id: 'math', name: 'Math', desc: 'Quick mental math' },
    { id: 'random', name: 'Random', desc: 'Surprise category' }
  ];

  function flagSvg(code) {
    const wrap = (inner) => `<svg viewBox="0 0 180 120" width="180" height="120" class="flag-frame" role="img" aria-label="National flag">${inner}</svg>`;
    switch (code) {
      case 'NG': return wrap('<rect width="60" height="120" x="0" fill="#008751"/><rect width="60" height="120" x="60" fill="#FFFFFF"/><rect width="60" height="120" x="120" fill="#008751"/>');
      case 'GH': return wrap('<rect width="180" height="40" y="0" fill="#CE1126"/><rect width="180" height="40" y="40" fill="#FCD116"/><rect width="180" height="40" y="80" fill="#006B3F"/><polygon points="90,42 94.6,56.2 109.5,56.2 97.4,65 102,79.2 90,70.4 78,79.2 82.6,65 70.5,56.2 85.4,56.2" fill="#000000"/>');
      case 'JP': return wrap('<rect width="180" height="120" fill="#FFFFFF"/><circle cx="90" cy="60" r="34" fill="#BC002D"/>');
      case 'FR': return wrap('<rect width="60" height="120" x="0" fill="#0055A4"/><rect width="60" height="120" x="60" fill="#FFFFFF"/><rect width="60" height="120" x="120" fill="#EF4135"/>');
      case 'DE': return wrap('<rect width="180" height="40" y="0" fill="#000000"/><rect width="180" height="40" y="40" fill="#DD0000"/><rect width="180" height="40" y="80" fill="#FFCE00"/>');
      case 'UA': return wrap('<rect width="180" height="60" y="0" fill="#0057B7"/><rect width="180" height="60" y="60" fill="#FFD700"/>');
      case 'SE': return wrap('<rect width="180" height="120" fill="#006AA7"/><rect x="52" y="0" width="24" height="120" fill="#FECC00"/><rect x="0" y="48" width="180" height="24" fill="#FECC00"/>');
      case 'CH': return '<svg viewBox="0 0 120 120" width="120" height="120" class="flag-frame" role="img" aria-label="National flag"><rect width="120" height="120" fill="#FF0000"/><rect x="49" y="24" width="22" height="72" fill="#FFFFFF"/><rect x="24" y="49" width="72" height="22" fill="#FFFFFF"/></svg>';
      case 'CI': return wrap('<rect width="60" height="120" x="0" fill="#F77F00"/><rect width="60" height="120" x="60" fill="#FFFFFF"/><rect width="60" height="120" x="120" fill="#009E60"/>');
      case 'BW': return wrap('<rect width="180" height="120" fill="#6CACE4"/><rect y="42" width="180" height="36" fill="#FFFFFF"/><rect y="48" width="180" height="24" fill="#000000"/>');
      case 'EE': return wrap('<rect width="180" height="40" y="0" fill="#0072CE"/><rect width="180" height="40" y="40" fill="#000000"/><rect width="180" height="40" y="80" fill="#FFFFFF"/>');
      case 'BD': return wrap('<rect width="180" height="120" fill="#006A4E"/><circle cx="80" cy="60" r="34" fill="#F42A41"/>');
      case 'ID': return wrap('<rect width="180" height="60" y="0" fill="#CE1126"/><rect width="180" height="60" y="60" fill="#FFFFFF"/>');
      case 'CO': return wrap('<rect width="180" height="60" y="0" fill="#FCD116"/><rect width="180" height="30" y="60" fill="#003893"/><rect width="180" height="30" y="90" fill="#CE1126"/>');
      default: return wrap('<rect width="180" height="120" fill="#475569"/>');
    }
  }

  const QUESTIONS = [
    // General
    { id: 'g1', cat: 'general', diff: 'standard', q: 'Which ocean is the largest on Earth by surface area?', o: ['Atlantic Ocean', 'Indian Ocean', 'Pacific Ocean', 'Arctic Ocean'], a: 2 },
    { id: 'g2', cat: 'general', diff: 'standard', q: 'Which continent has the largest number of sovereign countries?', o: ['Asia', 'Africa', 'Europe', 'South America'], a: 1 },
    { id: 'g3', cat: 'general', diff: 'standard', q: 'How many standard time zones does Russia span?', o: ['5', '7', '9', '11'], a: 3 },
    { id: 'g4', cat: 'general', diff: 'standard', q: 'Which language has the most native speakers worldwide?', o: ['English', 'Mandarin Chinese', 'Spanish', 'Hindi'], a: 1 },
    { id: 'g5', cat: 'general', diff: 'standard', q: 'What is the longest river in South America?', o: ['Orinoco', 'Paraná', 'Amazon', 'São Francisco'], a: 2 },
    { id: 'g6', cat: 'general', diff: 'standard', q: 'Which country gifted the Statue of Liberty to the United States?', o: ['United Kingdom', 'France', 'Spain', 'Italy'], a: 1 },
    { id: 'g7', cat: 'general', diff: 'standard', q: 'Which desert is the largest hot desert in the world?', o: ['Gobi', 'Kalahari', 'Arabian', 'Sahara'], a: 3 },
    { id: 'g8', cat: 'general', diff: 'standard', q: 'What currency is officially used in Japan?', o: ['Won', 'Yuan', 'Yen', 'Baht'], a: 2 },
    { id: 'g9', cat: 'general', diff: 'hard', q: 'Which strait separates Europe from Africa at its narrowest point?', o: ['Strait of Hormuz', 'Strait of Gibraltar', 'Bosphorus', 'Bab-el-Mandeb'], a: 1 },
    { id: 'g10', cat: 'general', diff: 'hard', q: 'Which country is the world’s largest landlocked nation by area?', o: ['Mongolia', 'Chad', 'Kazakhstan', 'Bolivia'], a: 2 },
    { id: 'g11', cat: 'general', diff: 'hard', q: 'What is the deepest known point in Earth’s oceans?', o: ['Tonga Trench', 'Challenger Deep', 'Java Trench', 'Puerto Rico Trench'], a: 1 },
    { id: 'g12', cat: 'general', diff: 'hard', q: 'Which sovereign nation has the most official time zones (including territories)?', o: ['Russia', 'United States', 'France', 'United Kingdom'], a: 2 },

    // Capitals
    { id: 'c1', cat: 'capitals', diff: 'standard', q: 'What is the capital city of Nigeria?', o: ['Lagos', 'Abuja', 'Kano', 'Ibadan'], a: 1 },
    { id: 'c2', cat: 'capitals', diff: 'standard', q: 'What is the capital city of Australia?', o: ['Sydney', 'Melbourne', 'Canberra', 'Perth'], a: 2 },
    { id: 'c3', cat: 'capitals', diff: 'standard', q: 'What is the capital city of Canada?', o: ['Toronto', 'Vancouver', 'Montreal', 'Ottawa'], a: 3 },
    { id: 'c4', cat: 'capitals', diff: 'standard', q: 'What is the capital city of Brazil?', o: ['Rio de Janeiro', 'São Paulo', 'Brasília', 'Salvador'], a: 2 },
    { id: 'c5', cat: 'capitals', diff: 'standard', q: 'What is the capital city of Kenya?', o: ['Mombasa', 'Nairobi', 'Kisumu', 'Nakuru'], a: 1 },
    { id: 'c6', cat: 'capitals', diff: 'standard', q: 'What is the capital city of South Korea?', o: ['Busan', 'Incheon', 'Seoul', 'Daegu'], a: 2 },
    { id: 'c7', cat: 'capitals', diff: 'standard', q: 'What is the capital city of Egypt?', o: ['Alexandria', 'Cairo', 'Luxor', 'Giza'], a: 1 },
    { id: 'c8', cat: 'capitals', diff: 'hard', q: 'What is the capital city of Kazakhstan?', o: ['Almaty', 'Astana', 'Tashkent', 'Bishkek'], a: 1 },
    { id: 'c9', cat: 'capitals', diff: 'hard', q: 'What is the capital city of New Zealand?', o: ['Auckland', 'Christchurch', 'Wellington', 'Hamilton'], a: 2 },
    { id: 'c10', cat: 'capitals', diff: 'hard', q: 'What is the capital city of Morocco?', o: ['Casablanca', 'Marrakesh', 'Rabat', 'Tangier'], a: 2 },
    { id: 'c11', cat: 'capitals', diff: 'hard', q: 'What is the capital city of Myanmar?', o: ['Yangon', 'Mandalay', 'Naypyidaw', 'Bago'], a: 2 },
    { id: 'c12', cat: 'capitals', diff: 'hard', q: 'What is the capital city of Uruguay?', o: ['Asunción', 'Montevideo', 'Quito', 'La Paz'], a: 1 },

    // Flags
    { id: 'f1', cat: 'flags', diff: 'standard', q: 'Which country does this flag belong to?', flag: 'NG', o: ['Nigeria', 'Pakistan', 'Ireland', 'Ghana'], a: 0 },
    { id: 'f2', cat: 'flags', diff: 'standard', q: 'Which country does this flag belong to?', flag: 'GH', o: ['Senegal', 'Ghana', 'Cameroon', 'Ethiopia'], a: 1 },
    { id: 'f3', cat: 'flags', diff: 'standard', q: 'Which country does this flag belong to?', flag: 'JP', o: ['South Korea', 'Bangladesh', 'Japan', 'Palau'], a: 2 },
    { id: 'f4', cat: 'flags', diff: 'standard', q: 'Which country does this flag belong to?', flag: 'DE', o: ['Belgium', 'Germany', 'Netherlands', 'Austria'], a: 1 },
    { id: 'f5', cat: 'flags', diff: 'standard', q: 'Which country does this flag belong to?', flag: 'UA', o: ['Sweden', 'Kazakhstan', 'Ukraine', 'Poland'], a: 2 },
    { id: 'f6', cat: 'flags', diff: 'standard', q: 'Which country does this flag belong to?', flag: 'SE', o: ['Finland', 'Denmark', 'Norway', 'Sweden'], a: 3 },
    { id: 'f7', cat: 'flags', diff: 'standard', q: 'Which country does this flag belong to?', flag: 'CH', o: ['Denmark', 'Switzerland', 'Austria', 'Georgia'], a: 1 },
    { id: 'f8', cat: 'flags', diff: 'standard', q: 'Which country does this flag belong to?', flag: 'FR', o: ['Netherlands', 'Italy', 'France', 'Russia'], a: 2 },
    { id: 'f9', cat: 'flags', diff: 'hard', q: 'Which country does this flag belong to?', flag: 'CI', o: ['Ireland', 'Côte d’Ivoire', 'India', 'Niger'], a: 1 },
    { id: 'f10', cat: 'flags', diff: 'hard', q: 'Which country does this flag belong to?', flag: 'BW', o: ['Estonia', 'Botswana', 'Argentina', 'Finland'], a: 1 },
    { id: 'f11', cat: 'flags', diff: 'hard', q: 'Which country does this flag belong to?', flag: 'EE', o: ['Latvia', 'Finland', 'Estonia', 'Lithuania'], a: 2 },
    { id: 'f12', cat: 'flags', diff: 'hard', q: 'Which country does this flag belong to?', flag: 'BD', o: ['Japan', 'Bangladesh', 'Libya', 'Tunisia'], a: 1 },
    { id: 'f13', cat: 'flags', diff: 'hard', q: 'Which country does this flag belong to?', flag: 'ID', o: ['Poland', 'Austria', 'Indonesia', 'Singapore'], a: 2 },
    { id: 'f14', cat: 'flags', diff: 'hard', q: 'Which country does this flag belong to?', flag: 'CO', o: ['Ecuador', 'Venezuela', 'Colombia', 'Romania'], a: 2 },

    // Science
    { id: 's1', cat: 'science', diff: 'standard', q: 'What is the chemical symbol for gold?', o: ['Ag', 'Gd', 'Au', 'Fe'], a: 2 },
    { id: 's2', cat: 'science', diff: 'standard', q: 'Which planet in our solar system is known for its prominent ring system?', o: ['Jupiter', 'Saturn', 'Uranus', 'Neptune'], a: 1 },
    { id: 's3', cat: 'science', diff: 'standard', q: 'Which gas makes up roughly 78% of Earth’s atmosphere?', o: ['Oxygen', 'Carbon dioxide', 'Nitrogen', 'Argon'], a: 2 },
    { id: 's4', cat: 'science', diff: 'standard', q: 'How many bones are in the typical adult human body?', o: ['186', '206', '226', '254'], a: 1 },
    { id: 's5', cat: 'science', diff: 'standard', q: 'What powerhouse organelle generates most of a cell’s ATP?', o: ['Ribosome', 'Golgi apparatus', 'Mitochondrion', 'Lysosome'], a: 2 },
    { id: 's6', cat: 'science', diff: 'standard', q: 'At what temperature are Celsius and Fahrenheit equal?', o: ['0°', '-32°', '-40°', '-273°'], a: 2 },
    { id: 's7', cat: 'science', diff: 'hard', q: 'Which element has the atomic number 26?', o: ['Copper', 'Zinc', 'Iron', 'Nickel'], a: 2 },
    { id: 's8', cat: 'science', diff: 'hard', q: 'Roughly how long does sunlight take to reach Earth?', o: ['1 minute 20 seconds', '8 minutes 20 seconds', '18 minutes', '42 minutes'], a: 1 },
    { id: 's9', cat: 'science', diff: 'hard', q: 'What SI unit is used to measure electrical resistance?', o: ['Volt', 'Ampere', 'Ohm', 'Watt'], a: 2 },
    { id: 's10', cat: 'science', diff: 'hard', q: 'Which subatomic particle carries no electrical charge?', o: ['Proton', 'Electron', 'Neutron', 'Positron'], a: 2 },

    // History
    { id: 'h1', cat: 'history', diff: 'standard', q: 'In which year did World War II officially end?', o: ['1943', '1945', '1947', '1950'], a: 1 },
    { id: 'h2', cat: 'history', diff: 'standard', q: 'Which ancient civilization built the pyramids of Giza?', o: ['Babylonians', 'Egyptians', 'Romans', 'Phoenicians'], a: 1 },
    { id: 'h3', cat: 'history', diff: 'standard', q: 'Who became the first Black president of South Africa in 1994?', o: ['Desmond Tutu', 'Thabo Mbeki', 'Nelson Mandela', 'Steve Biko'], a: 2 },
    { id: 'h4', cat: 'history', diff: 'standard', q: 'In what year did humans first walk on the Moon?', o: ['1965', '1969', '1972', '1975'], a: 1 },
    { id: 'h5', cat: 'history', diff: 'standard', q: 'Which famous trade route connected China to the Mediterranean world?', o: ['Amber Road', 'Silk Road', 'Incense Route', 'Salt Trail'], a: 1 },
    { id: 'h6', cat: 'history', diff: 'standard', q: 'In what year did Nigeria gain independence from Britain?', o: ['1957', '1960', '1963', '1966'], a: 1 },
    { id: 'h7', cat: 'history', diff: 'hard', q: 'Which medieval West African ruler of Mali was famed for his 1324 pilgrimage to Mecca?', o: ['Sundiata Keita', 'Mansa Musa', 'Askia Muhammad', 'Sonni Ali'], a: 1 },
    { id: 'h8', cat: 'history', diff: 'hard', q: 'In which year did the Berlin Wall fall?', o: ['1985', '1987', '1989', '1991'], a: 2 },
    { id: 'h9', cat: 'history', diff: 'hard', q: 'Which city was destroyed by the eruption of Mount Vesuvius in 79 CE?', o: ['Carthage', 'Pompeii', 'Athens', 'Syracuse'], a: 1 },
    { id: 'h10', cat: 'history', diff: 'hard', q: 'Who invented the movable-type printing press in Europe around 1440?', o: ['Galileo Galilei', 'Johannes Gutenberg', 'Leonardo da Vinci', 'Nicolaus Copernicus'], a: 1 },

    // Sports
    { id: 'sp1', cat: 'sports', diff: 'standard', q: 'How many players per team are on the pitch in a standard football (soccer) match?', o: ['9', '10', '11', '12'], a: 2 },
    { id: 'sp2', cat: 'sports', diff: 'standard', q: 'Which country has won the most FIFA Men’s World Cup titles?', o: ['Germany', 'Italy', 'Argentina', 'Brazil'], a: 3 },
    { id: 'sp3', cat: 'sports', diff: 'standard', q: 'In basketball, how many points is a shot made from beyond the arc?', o: ['2', '3', '4', '5'], a: 1 },
    { id: 'sp4', cat: 'sports', diff: 'standard', q: 'How many rings appear in the Olympic symbol?', o: ['4', '5', '6', '7'], a: 1 },
    { id: 'sp5', cat: 'sports', diff: 'standard', q: 'Which city hosted the 2024 Summer Olympic Games?', o: ['Tokyo', 'London', 'Paris', 'Los Angeles'], a: 2 },
    { id: 'sp6', cat: 'sports', diff: 'standard', q: 'Which African nation won the 2023 Africa Cup of Nations (played in early 2024)?', o: ['Nigeria', 'Côte d’Ivoire', 'Senegal', 'Morocco'], a: 1 },
    { id: 'sp7', cat: 'sports', diff: 'hard', q: 'Who holds the men’s 100m world record of 9.58 seconds?', o: ['Yohan Blake', 'Tyson Gay', 'Usain Bolt', 'Carl Lewis'], a: 2 },
    { id: 'sp8', cat: 'sports', diff: 'hard', q: 'Which Grand Slam tennis tournament is played on clay courts?', o: ['Wimbledon', 'Australian Open', 'US Open', 'French Open'], a: 3 },
    { id: 'sp9', cat: 'sports', diff: 'hard', q: 'In cricket, how many balls are bowled in a single standard over?', o: ['4', '5', '6', '8'], a: 2 },
    { id: 'sp10', cat: 'sports', diff: 'hard', q: 'Which nation won the inaugural FIFA Men’s World Cup in 1930?', o: ['Brazil', 'Argentina', 'Uruguay', 'Italy'], a: 2 },

    // Math
    { id: 'm1', cat: 'math', diff: 'standard', q: 'Solve quickly:', expr: '14 × 6 = ?', o: ['72', '84', '86', '92'], a: 1 },
    { id: 'm2', cat: 'math', diff: 'standard', q: 'What is 25% of 160?', o: ['32', '36', '40', '48'], a: 2 },
    { id: 'm3', cat: 'math', diff: 'standard', q: 'Solve quickly:', expr: '√144 + 9 = ?', o: ['19', '20', '21', '23'], a: 2 },
    { id: 'm4', cat: 'math', diff: 'standard', q: 'How many degrees are in the interior angles of a triangle?', o: ['90°', '180°', '270°', '360°'], a: 1 },
    { id: 'm5', cat: 'math', diff: 'standard', q: 'Which of these numbers is prime?', o: ['21', '27', '29', '33'], a: 2 },
    { id: 'm6', cat: 'math', diff: 'standard', q: 'Solve quickly:', expr: '2⁵ = ?', o: ['16', '24', '32', '64'], a: 2 },
    { id: 'm7', cat: 'math', diff: 'hard', q: 'Solve quickly:', expr: '17 × 13 = ?', o: ['211', '221', '231', '241'], a: 1 },
    { id: 'm8', cat: 'math', diff: 'hard', q: 'What is the sum of the first 10 positive integers (1 + 2 + … + 10)?', o: ['45', '50', '55', '60'], a: 2 },
    { id: 'm9', cat: 'math', diff: 'hard', q: 'Solve quickly:', expr: '3x + 7 = 28 → x = ?', o: ['6', '7', '8', '9'], a: 1 },
    { id: 'm10', cat: 'math', diff: 'hard', q: 'What is 15% of 240?', o: ['30', '34', '36', '42'], a: 2 }
  ];

  return { BASE_COUNTRIES, RIVAL_HANDLES, CATEGORIES, QUESTIONS, flagSvg };
})();
