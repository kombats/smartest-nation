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
    { code: 'SN', name: 'Senegal', flag: '🇸🇳', season: 1461, weekly: 1466, alltime: 1456, games: 5180, acc: 65, trend: 5 },
    { code: 'CM', name: 'Cameroon', flag: '🇨🇲', season: 1460, weekly: 1457, alltime: 1458, games: 4920, acc: 64, trend: 1 },
    { code: 'TZ', name: 'Tanzania', flag: '🇹🇿', season: 1458, weekly: 1462, alltime: 1453, games: 4410, acc: 64, trend: 3 },
    { code: 'VN', name: 'Vietnam', flag: '🇻🇳', season: 1459, weekly: 1465, alltime: 1457, games: 10830, acc: 65, trend: 4 },
    { code: 'TH', name: 'Thailand', flag: '🇹🇭', season: 1454, weekly: 1449, alltime: 1455, games: 9320, acc: 63, trend: -3 },
    { code: 'JM', name: 'Jamaica', flag: '🇯🇲', season: 1472, weekly: 1475, alltime: 1469, games: 3180, acc: 66, trend: 3 }
  ];

  const RIVAL_HANDLES = [
    'Taka_88', 'AmaraK', 'LukasB', 'NadiaM', 'Kofi_Dev', 'SofiiaR', 'MateoV', 'Aisha_Z',
    'Rohan99', 'ChloeP', 'HenrikN', 'MeiLing', 'DiegoC', 'TariqH', 'Zara_O', 'BenjiW',
    'ElenaT', 'SamuelA', 'HanaS', 'Omar_F', 'FreyaL', 'YusufK', 'CamilaG', 'DariusP',
    'Ines_M', 'ArjunD', 'KlaraV', 'Tunde_X', 'Sora_J', 'MartaK', 'JonasE', 'LeilaR',
    'Chidi_N', 'AminaS', 'KwameB', 'Femi_K', 'NgoziM', 'RafaelS', 'Yuki_T', 'MinSeo'
  ];

  const CATEGORIES = [
    { id: 'general', name: 'General', desc: 'Mixed global trivia' },
    { id: 'capitals', name: 'Capitals', desc: 'World & African capitals' },
    { id: 'flags', name: 'Flags', desc: 'Identify national flags' },
    { id: 'science', name: 'Science', desc: 'Physics, bio & space' },
    { id: 'history', name: 'History', desc: 'African & world history' },
    { id: 'sports', name: 'Sports', desc: 'AFCON, Olympics & more' },
    { id: 'math', name: 'Math', desc: 'Quick mental math' },
    { id: 'random', name: 'Random', desc: 'Surprise category' }
  ];

  function flagSvg(code) {
    const wrap = (inner) => `<svg viewBox="0 0 180 120" width="180" height="120" class="flag-frame" role="img" aria-label="National flag">${inner}</svg>`;
    const star5 = (cx, cy, r, fill) => {
      const pts = [];
      for (let i = 0; i < 10; i++) {
        const ang = (-90 + i * 36) * (Math.PI / 180);
        const rad = i % 2 === 0 ? r : r * 0.382;
        pts.push(`${(cx + Math.cos(ang) * rad).toFixed(1)},${(cy + Math.sin(ang) * rad).toFixed(1)}`);
      }
      return `<polygon points="${pts.join(' ')}" fill="${fill}"/>`;
    };
    switch (code) {
      case 'NG': return wrap('<rect width="60" height="120" x="0" fill="#008751"/><rect width="60" height="120" x="60" fill="#FFFFFF"/><rect width="60" height="120" x="120" fill="#008751"/>');
      case 'GH': return wrap(`<rect width="180" height="40" y="0" fill="#CE1126"/><rect width="180" height="40" y="40" fill="#FCD116"/><rect width="180" height="40" y="80" fill="#006B3F"/>${star5(90, 60, 18, '#000000')}`);
      case 'SN': return wrap(`<rect width="60" height="120" x="0" fill="#00853F"/><rect width="60" height="120" x="60" fill="#FDEF42"/><rect width="60" height="120" x="120" fill="#E31B23"/>${star5(90, 60, 17, '#00853F')}`);
      case 'CM': return wrap(`<rect width="60" height="120" x="0" fill="#007A5E"/><rect width="60" height="120" x="60" fill="#CE1126"/><rect width="60" height="120" x="120" fill="#FCD116"/>${star5(90, 60, 16, '#FCD116')}`);
      case 'ML': return wrap('<rect width="60" height="120" x="0" fill="#14B53A"/><rect width="60" height="120" x="60" fill="#FCD116"/><rect width="60" height="120" x="120" fill="#CE1126"/>');
      case 'GN': return wrap('<rect width="60" height="120" x="0" fill="#CE1126"/><rect width="60" height="120" x="60" fill="#FCD116"/><rect width="60" height="120" x="120" fill="#009460"/>');
      case 'CI': return wrap('<rect width="60" height="120" x="0" fill="#F77F00"/><rect width="60" height="120" x="60" fill="#FFFFFF"/><rect width="60" height="120" x="120" fill="#009E60"/>');
      case 'BJ': return wrap('<rect width="72" height="120" x="0" fill="#008751"/><rect width="108" height="60" x="72" y="0" fill="#FCD116"/><rect width="108" height="60" x="72" y="60" fill="#E8112D"/>');
      case 'MG': return wrap('<rect width="60" height="120" x="0" fill="#FFFFFF"/><rect width="120" height="60" x="60" y="0" fill="#FC3D32"/><rect width="120" height="60" x="60" y="60" fill="#007E3A"/>');
      case 'GA': return wrap('<rect width="180" height="40" y="0" fill="#009E60"/><rect width="180" height="40" y="40" fill="#FCD116"/><rect width="180" height="40" y="80" fill="#3A75C4"/>');
      case 'SL': return wrap('<rect width="180" height="40" y="0" fill="#1EB53A"/><rect width="180" height="40" y="40" fill="#FFFFFF"/><rect width="180" height="40" y="80" fill="#0072C6"/>');
      case 'BW': return wrap('<rect width="180" height="120" fill="#6CACE4"/><rect y="42" width="180" height="36" fill="#FFFFFF"/><rect y="48" width="180" height="24" fill="#000000"/>');
      case 'TZ': return wrap('<rect width="180" height="120" fill="#00A3DD"/><polygon points="0,0 180,0 0,120" fill="#1EB53A"/><line x1="0" y1="120" x2="180" y2="0" stroke="#FCD116" stroke-width="38"/><line x1="0" y1="120" x2="180" y2="0" stroke="#000000" stroke-width="26"/>');
      case 'JP': return wrap('<rect width="180" height="120" fill="#FFFFFF"/><circle cx="90" cy="60" r="34" fill="#BC002D"/>');
      case 'BD': return wrap('<rect width="180" height="120" fill="#006A4E"/><circle cx="80" cy="60" r="34" fill="#F42A41"/>');
      case 'FR': return wrap('<rect width="60" height="120" x="0" fill="#0055A4"/><rect width="60" height="120" x="60" fill="#FFFFFF"/><rect width="60" height="120" x="120" fill="#EF4135"/>');
      case 'IT': return wrap('<rect width="60" height="120" x="0" fill="#009246"/><rect width="60" height="120" x="60" fill="#FFFFFF"/><rect width="60" height="120" x="120" fill="#CE2B37"/>');
      case 'IE': return wrap('<rect width="60" height="120" x="0" fill="#169B62"/><rect width="60" height="120" x="60" fill="#FFFFFF"/><rect width="60" height="120" x="120" fill="#FF883E"/>');
      case 'BE': return wrap('<rect width="60" height="120" x="0" fill="#000000"/><rect width="60" height="120" x="60" fill="#FDDA24"/><rect width="60" height="120" x="120" fill="#EF3340"/>');
      case 'PE': return wrap('<rect width="60" height="120" x="0" fill="#D91023"/><rect width="60" height="120" x="60" fill="#FFFFFF"/><rect width="60" height="120" x="120" fill="#D91023"/>');
      case 'DE': return wrap('<rect width="180" height="40" y="0" fill="#000000"/><rect width="180" height="40" y="40" fill="#DD0000"/><rect width="180" height="40" y="80" fill="#FFCE00"/>');
      case 'NL': return wrap('<rect width="180" height="40" y="0" fill="#AE1C28"/><rect width="180" height="40" y="40" fill="#FFFFFF"/><rect width="180" height="40" y="80" fill="#21468B"/>');
      case 'AT': return wrap('<rect width="180" height="40" y="0" fill="#ED2939"/><rect width="180" height="40" y="40" fill="#FFFFFF"/><rect width="180" height="40" y="80" fill="#ED2939"/>');
      case 'UA': return wrap('<rect width="180" height="60" y="0" fill="#0057B7"/><rect width="180" height="60" y="60" fill="#FFD700"/>');
      case 'PL': return wrap('<rect width="180" height="60" y="0" fill="#FFFFFF"/><rect width="180" height="60" y="60" fill="#DC143C"/>');
      case 'ID': return wrap('<rect width="180" height="60" y="0" fill="#CE1126"/><rect width="180" height="60" y="60" fill="#FFFFFF"/>');
      case 'EE': return wrap('<rect width="180" height="40" y="0" fill="#0072CE"/><rect width="180" height="40" y="40" fill="#000000"/><rect width="180" height="40" y="80" fill="#FFFFFF"/>');
      case 'CO': return wrap('<rect width="180" height="60" y="0" fill="#FCD116"/><rect width="180" height="30" y="60" fill="#003893"/><rect width="180" height="30" y="90" fill="#CE1126"/>');
      case 'SE': return wrap('<rect width="180" height="120" fill="#006AA7"/><rect x="52" y="0" width="24" height="120" fill="#FECC00"/><rect x="0" y="48" width="180" height="24" fill="#FECC00"/>');
      case 'FI': return wrap('<rect width="180" height="120" fill="#FFFFFF"/><rect x="50" y="0" width="26" height="120" fill="#002F6C"/><rect x="0" y="47" width="180" height="26" fill="#002F6C"/>');
      case 'DK': return wrap('<rect width="180" height="120" fill="#C60C30"/><rect x="54" y="0" width="20" height="120" fill="#FFFFFF"/><rect x="0" y="50" width="180" height="20" fill="#FFFFFF"/>');
      case 'CH': return '<svg viewBox="0 0 120 120" width="120" height="120" class="flag-frame" role="img" aria-label="National flag"><rect width="120" height="120" fill="#FF0000"/><rect x="49" y="24" width="22" height="72" fill="#FFFFFF"/><rect x="24" y="49" width="72" height="22" fill="#FFFFFF"/></svg>';
      case 'JM': return wrap('<rect width="180" height="120" fill="#009B3A"/><polygon points="0,0 90,60 0,120" fill="#000000"/><polygon points="180,0 90,60 180,120" fill="#000000"/><line x1="0" y1="0" x2="180" y2="120" stroke="#FED100" stroke-width="22"/><line x1="180" y1="0" x2="0" y2="120" stroke="#FED100" stroke-width="22"/>');
      default: return wrap('<rect width="180" height="120" fill="#475569"/>');
    }
  }

  const QUESTIONS = [
    // ==================== GENERAL (24) ====================
    { id: 'g1', cat: 'general', diff: 'standard', q: 'Which ocean is the largest on Earth by surface area?', o: ['Atlantic Ocean', 'Indian Ocean', 'Pacific Ocean', 'Arctic Ocean'], a: 2 },
    { id: 'g2', cat: 'general', diff: 'standard', q: 'Which continent has the largest number of sovereign countries?', o: ['Asia', 'Africa', 'Europe', 'South America'], a: 1 },
    { id: 'g3', cat: 'general', diff: 'standard', q: 'How many standard time zones does Russia span?', o: ['5', '7', '9', '11'], a: 3 },
    { id: 'g4', cat: 'general', diff: 'standard', q: 'Which language has the most native speakers worldwide?', o: ['English', 'Mandarin Chinese', 'Spanish', 'Hindi'], a: 1 },
    { id: 'g5', cat: 'general', diff: 'standard', q: 'What is the longest river in South America?', o: ['Orinoco', 'Paraná', 'Amazon', 'São Francisco'], a: 2 },
    { id: 'g6', cat: 'general', diff: 'standard', q: 'Which country gifted the Statue of Liberty to the United States?', o: ['United Kingdom', 'France', 'Spain', 'Italy'], a: 1 },
    { id: 'g7', cat: 'general', diff: 'standard', q: 'Which desert is the largest hot desert in the world?', o: ['Gobi', 'Kalahari', 'Arabian', 'Sahara'], a: 3 },
    { id: 'g8', cat: 'general', diff: 'standard', q: 'What currency is officially used in Japan?', o: ['Won', 'Yuan', 'Yen', 'Baht'], a: 2 },
    { id: 'g9', cat: 'general', diff: 'standard', q: 'What is the most populous country in Africa?', o: ['Egypt', 'Ethiopia', 'Nigeria', 'DR Congo'], a: 2 },
    { id: 'g10', cat: 'general', diff: 'standard', q: 'Which mountain is the highest peak in Africa?', o: ['Mount Kenya', 'Mount Kilimanjaro', 'Mount Elgon', 'Mount Stanley'], a: 1 },
    { id: 'g11', cat: 'general', diff: 'standard', q: 'What currency is used in Nigeria?', o: ['Cedi', 'Shilling', 'Naira', 'Rand'], a: 2 },
    { id: 'g12', cat: 'general', diff: 'standard', q: 'Which African river is traditionally measured as the longest on the continent?', o: ['Congo River', 'Niger River', 'Zambezi River', 'Nile River'], a: 3 },
    { id: 'g13', cat: 'general', diff: 'standard', q: 'Which city is known as the economic hub of Nigeria and Africa’s largest metro by population?', o: ['Abuja', 'Port Harcourt', 'Lagos', 'Kano'], a: 2 },
    { id: 'g14', cat: 'general', diff: 'standard', q: 'Which country is home to both the Amazon Rainforest and the Pantanal wetlands?', o: ['Peru', 'Brazil', 'Colombia', 'Ecuador'], a: 1 },
    { id: 'g15', cat: 'general', diff: 'hard', q: 'Which strait separates Europe from Africa at its narrowest point?', o: ['Strait of Hormuz', 'Strait of Gibraltar', 'Bosphorus', 'Bab-el-Mandeb'], a: 1 },
    { id: 'g16', cat: 'general', diff: 'hard', q: 'Which country is the world’s largest landlocked nation by area?', o: ['Mongolia', 'Chad', 'Kazakhstan', 'Bolivia'], a: 2 },
    { id: 'g17', cat: 'general', diff: 'hard', q: 'What is the deepest known point in Earth’s oceans?', o: ['Tonga Trench', 'Challenger Deep', 'Java Trench', 'Puerto Rico Trench'], a: 1 },
    { id: 'g18', cat: 'general', diff: 'hard', q: 'Which sovereign nation has the most official time zones (including territories)?', o: ['Russia', 'United States', 'France', 'United Kingdom'], a: 2 },
    { id: 'g19', cat: 'general', diff: 'hard', q: 'Which African country is the largest by land area?', o: ['DR Congo', 'Sudan', 'Algeria', 'Libya'], a: 2 },
    { id: 'g20', cat: 'general', diff: 'hard', q: 'Which lake is the deepest in Africa and second-deepest in the world?', o: ['Lake Victoria', 'Lake Tanganyika', 'Lake Malawi', 'Lake Turkana'], a: 1 },
    { id: 'g21', cat: 'general', diff: 'hard', q: 'Which country is the world’s top producer of cocoa beans?', o: ['Ghana', 'Côte d’Ivoire', 'Nigeria', 'Brazil'], a: 1 },
    { id: 'g22', cat: 'general', diff: 'hard', q: 'What is the largest island country in Africa by land area?', o: ['Cape Verde', 'Comoros', 'Madagascar', 'Seychelles'], a: 2 },
    { id: 'g23', cat: 'general', diff: 'hard', q: 'Through which African country does the Equator NOT pass?', o: ['Kenya', 'Uganda', 'Gabon', 'Nigeria'], a: 3 },
    { id: 'g24', cat: 'general', diff: 'hard', q: 'Which currency is shared by Ghana’s neighbors Côte d’Ivoire and Senegal?', o: ['East African Shilling', 'West African CFA franc', 'Afro', 'Eco'], a: 1 },

    // ==================== CAPITALS (24) ====================
    { id: 'c1', cat: 'capitals', diff: 'standard', q: 'What is the capital city of Nigeria?', o: ['Lagos', 'Abuja', 'Kano', 'Ibadan'], a: 1 },
    { id: 'c2', cat: 'capitals', diff: 'standard', q: 'What is the capital city of Australia?', o: ['Sydney', 'Melbourne', 'Canberra', 'Perth'], a: 2 },
    { id: 'c3', cat: 'capitals', diff: 'standard', q: 'What is the capital city of Canada?', o: ['Toronto', 'Vancouver', 'Montreal', 'Ottawa'], a: 3 },
    { id: 'c4', cat: 'capitals', diff: 'standard', q: 'What is the capital city of Brazil?', o: ['Rio de Janeiro', 'São Paulo', 'Brasília', 'Salvador'], a: 2 },
    { id: 'c5', cat: 'capitals', diff: 'standard', q: 'What is the capital city of Kenya?', o: ['Mombasa', 'Nairobi', 'Kisumu', 'Nakuru'], a: 1 },
    { id: 'c6', cat: 'capitals', diff: 'standard', q: 'What is the capital city of South Korea?', o: ['Busan', 'Incheon', 'Seoul', 'Daegu'], a: 2 },
    { id: 'c7', cat: 'capitals', diff: 'standard', q: 'What is the capital city of Egypt?', o: ['Alexandria', 'Cairo', 'Luxor', 'Giza'], a: 1 },
    { id: 'c8', cat: 'capitals', diff: 'standard', q: 'What is the capital city of Ghana?', o: ['Kumasi', 'Accra', 'Takoradi', 'Tamale'], a: 1 },
    { id: 'c9', cat: 'capitals', diff: 'standard', q: 'What is the capital city of Senegal?', o: ['Saint-Louis', 'Thiès', 'Dakar', 'Touba'], a: 2 },
    { id: 'c10', cat: 'capitals', diff: 'standard', q: 'What is the capital city of Ethiopia?', o: ['Gondar', 'Addis Ababa', 'Mekelle', 'Hawassa'], a: 1 },
    { id: 'c11', cat: 'capitals', diff: 'standard', q: 'What is the capital city of Rwanda?', o: ['Kigali', 'Butare', 'Gisenyi', 'Rubavu'], a: 0 },
    { id: 'c12', cat: 'capitals', diff: 'standard', q: 'What is the capital city of Japan?', o: ['Osaka', 'Kyoto', 'Tokyo', 'Yokohama'], a: 2 },
    { id: 'c13', cat: 'capitals', diff: 'hard', q: 'What is the capital city of Kazakhstan?', o: ['Almaty', 'Astana', 'Tashkent', 'Bishkek'], a: 1 },
    { id: 'c14', cat: 'capitals', diff: 'hard', q: 'What is the capital city of New Zealand?', o: ['Auckland', 'Christchurch', 'Wellington', 'Hamilton'], a: 2 },
    { id: 'c15', cat: 'capitals', diff: 'hard', q: 'What is the capital city of Morocco?', o: ['Casablanca', 'Marrakesh', 'Rabat', 'Tangier'], a: 2 },
    { id: 'c16', cat: 'capitals', diff: 'hard', q: 'What is the capital city of Myanmar?', o: ['Yangon', 'Mandalay', 'Naypyidaw', 'Bago'], a: 2 },
    { id: 'c17', cat: 'capitals', diff: 'hard', q: 'What is the capital city of Uruguay?', o: ['Asunción', 'Montevideo', 'Quito', 'La Paz'], a: 1 },
    { id: 'c18', cat: 'capitals', diff: 'hard', q: 'What is the official political capital of Tanzania?', o: ['Dar es Salaam', 'Zanzibar City', 'Dodoma', 'Arusha'], a: 2 },
    { id: 'c19', cat: 'capitals', diff: 'hard', q: 'What is the official political capital of Côte d’Ivoire?', o: ['Abidjan', 'Yamoussoukro', 'Bouaké', 'San-Pédro'], a: 1 },
    { id: 'c20', cat: 'capitals', diff: 'hard', q: 'What is the capital city of Cameroon?', o: ['Douala', 'Yaoundé', 'Bamenda', 'Garoua'], a: 1 },
    { id: 'c21', cat: 'capitals', diff: 'hard', q: 'What is the capital city of Botswana?', o: ['Maun', 'Francistown', 'Gaborone', 'Kasane'], a: 2 },
    { id: 'c22', cat: 'capitals', diff: 'hard', q: 'What is the capital city of Namibia?', o: ['Swakopmund', 'Walvis Bay', 'Windhoek', 'Otjiwarongo'], a: 2 },
    { id: 'c23', cat: 'capitals', diff: 'hard', q: 'What is the capital city of Türkiye?', o: ['Istanbul', 'Izmir', 'Ankara', 'Bursa'], a: 2 },
    { id: 'c24', cat: 'capitals', diff: 'hard', q: 'What is the capital city of Switzerland (de facto federal seat)?', o: ['Zurich', 'Geneva', 'Bern', 'Basel'], a: 2 },

    // ==================== FLAGS (26) ====================
    { id: 'f1', cat: 'flags', diff: 'standard', q: 'Which country does this flag belong to?', flag: 'NG', o: ['Nigeria', 'Pakistan', 'Ireland', 'Ghana'], a: 0 },
    { id: 'f2', cat: 'flags', diff: 'standard', q: 'Which country does this flag belong to?', flag: 'GH', o: ['Senegal', 'Ghana', 'Cameroon', 'Ethiopia'], a: 1 },
    { id: 'f3', cat: 'flags', diff: 'standard', q: 'Which country does this flag belong to?', flag: 'JP', o: ['South Korea', 'Bangladesh', 'Japan', 'Palau'], a: 2 },
    { id: 'f4', cat: 'flags', diff: 'standard', q: 'Which country does this flag belong to?', flag: 'DE', o: ['Belgium', 'Germany', 'Netherlands', 'Austria'], a: 1 },
    { id: 'f5', cat: 'flags', diff: 'standard', q: 'Which country does this flag belong to?', flag: 'UA', o: ['Sweden', 'Kazakhstan', 'Ukraine', 'Poland'], a: 2 },
    { id: 'f6', cat: 'flags', diff: 'standard', q: 'Which country does this flag belong to?', flag: 'SE', o: ['Finland', 'Denmark', 'Norway', 'Sweden'], a: 3 },
    { id: 'f7', cat: 'flags', diff: 'standard', q: 'Which country does this flag belong to?', flag: 'CH', o: ['Denmark', 'Switzerland', 'Austria', 'Georgia'], a: 1 },
    { id: 'f8', cat: 'flags', diff: 'standard', q: 'Which country does this flag belong to?', flag: 'FR', o: ['Netherlands', 'Italy', 'France', 'Russia'], a: 2 },
    { id: 'f9', cat: 'flags', diff: 'standard', q: 'Which country does this flag belong to?', flag: 'IT', o: ['Ireland', 'Mexico', 'Italy', 'Hungary'], a: 2 },
    { id: 'f10', cat: 'flags', diff: 'standard', q: 'Which country does this flag belong to?', flag: 'SN', o: ['Senegal', 'Mali', 'Cameroon', 'Ghana'], a: 0 },
    { id: 'f11', cat: 'flags', diff: 'standard', q: 'Which country does this flag belong to?', flag: 'JM', o: ['Brazil', 'South Africa', 'Jamaica', 'Guyana'], a: 2 },
    { id: 'f12', cat: 'flags', diff: 'standard', q: 'Which country does this flag belong to?', flag: 'TZ', o: ['Kenya', 'Tanzania', 'Uganda', 'Namibia'], a: 1 },
    { id: 'f13', cat: 'flags', diff: 'standard', q: 'Which country does this flag belong to?', flag: 'NL', o: ['Russia', 'France', 'Netherlands', 'Luxembourg'], a: 2 },
    { id: 'f14', cat: 'flags', diff: 'hard', q: 'Which country does this flag belong to?', flag: 'CI', o: ['Ireland', 'Côte d’Ivoire', 'India', 'Niger'], a: 1 },
    { id: 'f15', cat: 'flags', diff: 'hard', q: 'Which country does this flag belong to?', flag: 'BW', o: ['Estonia', 'Botswana', 'Argentina', 'Finland'], a: 1 },
    { id: 'f16', cat: 'flags', diff: 'hard', q: 'Which country does this flag belong to?', flag: 'EE', o: ['Latvia', 'Finland', 'Estonia', 'Lithuania'], a: 2 },
    { id: 'f17', cat: 'flags', diff: 'hard', q: 'Which country does this flag belong to?', flag: 'BD', o: ['Japan', 'Bangladesh', 'Libya', 'Tunisia'], a: 1 },
    { id: 'f18', cat: 'flags', diff: 'hard', q: 'Which country does this flag belong to?', flag: 'ID', o: ['Poland', 'Austria', 'Indonesia', 'Singapore'], a: 2 },
    { id: 'f19', cat: 'flags', diff: 'hard', q: 'Which country does this flag belong to?', flag: 'CO', o: ['Ecuador', 'Venezuela', 'Colombia', 'Romania'], a: 2 },
    { id: 'f20', cat: 'flags', diff: 'hard', q: 'Which country does this flag belong to?', flag: 'CM', o: ['Senegal', 'Ghana', 'Cameroon', 'Guinea'], a: 2 },
    { id: 'f21', cat: 'flags', diff: 'hard', q: 'Which country does this flag belong to?', flag: 'ML', o: ['Guinea', 'Mali', 'Senegal', 'Benin'], a: 1 },
    { id: 'f22', cat: 'flags', diff: 'hard', q: 'Which country does this flag belong to?', flag: 'BJ', o: ['Madagascar', 'Togo', 'Benin', 'Congo'], a: 2 },
    { id: 'f23', cat: 'flags', diff: 'hard', q: 'Which country does this flag belong to?', flag: 'MG', o: ['Benin', 'Madagascar', 'Belarus', 'Oman'], a: 1 },
    { id: 'f24', cat: 'flags', diff: 'hard', q: 'Which country does this flag belong to?', flag: 'SL', o: ['Gabon', 'Sierra Leone', 'Estonia', 'Rwanda'], a: 1 },
    { id: 'f25', cat: 'flags', diff: 'hard', q: 'Which country does this flag belong to?', flag: 'GA', o: ['Sierra Leone', 'Gabon', 'Tanzania', 'Rwanda'], a: 1 },
    { id: 'f26', cat: 'flags', diff: 'hard', q: 'Which country does this flag belong to?', flag: 'BE', o: ['Germany', 'Belgium', 'Romania', 'Chad'], a: 1 },

    // ==================== SCIENCE (22) ====================
    { id: 's1', cat: 'science', diff: 'standard', q: 'What is the chemical symbol for gold?', o: ['Ag', 'Gd', 'Au', 'Fe'], a: 2 },
    { id: 's2', cat: 'science', diff: 'standard', q: 'Which planet in our solar system is known for its prominent ring system?', o: ['Jupiter', 'Saturn', 'Uranus', 'Neptune'], a: 1 },
    { id: 's3', cat: 'science', diff: 'standard', q: 'Which gas makes up roughly 78% of Earth’s atmosphere?', o: ['Oxygen', 'Carbon dioxide', 'Nitrogen', 'Argon'], a: 2 },
    { id: 's4', cat: 'science', diff: 'standard', q: 'How many bones are in the typical adult human body?', o: ['186', '206', '226', '254'], a: 1 },
    { id: 's5', cat: 'science', diff: 'standard', q: 'What powerhouse organelle generates most of a cell’s ATP?', o: ['Ribosome', 'Golgi apparatus', 'Mitochondrion', 'Lysosome'], a: 2 },
    { id: 's6', cat: 'science', diff: 'standard', q: 'At what temperature are Celsius and Fahrenheit equal?', o: ['0°', '-32°', '-40°', '-273°'], a: 2 },
    { id: 's7', cat: 'science', diff: 'standard', q: 'What is the chemical formula for water?', o: ['CO₂', 'H₂O', 'NaCl', 'O₂'], a: 1 },
    { id: 's8', cat: 'science', diff: 'standard', q: 'Which planet is known as the Red Planet?', o: ['Venus', 'Mars', 'Mercury', 'Jupiter'], a: 1 },
    { id: 's9', cat: 'science', diff: 'standard', q: 'Which blood type is commonly called the universal red-cell donor?', o: ['AB+', 'O−', 'A+', 'B−'], a: 1 },
    { id: 's10', cat: 'science', diff: 'standard', q: 'What force pulls objects toward the center of Earth?', o: ['Magnetism', 'Friction', 'Gravity', 'Inertia'], a: 2 },
    { id: 's11', cat: 'science', diff: 'standard', q: 'Which vitamin is produced by human skin when exposed to sunlight?', o: ['Vitamin A', 'Vitamin B12', 'Vitamin C', 'Vitamin D'], a: 3 },
    { id: 's12', cat: 'science', diff: 'hard', q: 'Which element has the atomic number 26?', o: ['Copper', 'Zinc', 'Iron', 'Nickel'], a: 2 },
    { id: 's13', cat: 'science', diff: 'hard', q: 'Roughly how long does sunlight take to reach Earth?', o: ['1 minute 20 seconds', '8 minutes 20 seconds', '18 minutes', '42 minutes'], a: 1 },
    { id: 's14', cat: 'science', diff: 'hard', q: 'What SI unit is used to measure electrical resistance?', o: ['Volt', 'Ampere', 'Ohm', 'Watt'], a: 2 },
    { id: 's15', cat: 'science', diff: 'hard', q: 'Which subatomic particle carries no electrical charge?', o: ['Proton', 'Electron', 'Neutron', 'Positron'], a: 2 },
    { id: 's16', cat: 'science', diff: 'hard', q: 'What is the hardest naturally occurring mineral on the Mohs scale?', o: ['Quartz', 'Corundum', 'Diamond', 'Topaz'], a: 2 },
    { id: 's17', cat: 'science', diff: 'hard', q: 'Which metal is liquid at standard room temperature (25 °C)?', o: ['Gallium', 'Mercury', 'Cesium', 'Lead'], a: 1 },
    { id: 's18', cat: 'science', diff: 'hard', q: 'What is the powerhouse law stating that energy cannot be created or destroyed?', o: ['Ohm’s Law', 'Conservation of Energy', 'Boyle’s Law', 'Hooke’s Law'], a: 1 },
    { id: 's19', cat: 'science', diff: 'hard', q: 'Which scientist first proposed the theory of natural selection alongside Charles Darwin?', o: ['Gregor Mendel', 'Alfred Russel Wallace', 'Louis Pasteur', 'Carl Linnaeus'], a: 1 },
    { id: 's20', cat: 'science', diff: 'hard', q: 'What is the chemical symbol for Tungsten?', o: ['Tu', 'Tg', 'W', 'Sn'], a: 2 },
    { id: 's21', cat: 'science', diff: 'hard', q: 'How many chambers does a healthy human heart have?', o: ['2', '3', '4', '5'], a: 2 },
    { id: 's22', cat: 'science', diff: 'hard', q: 'Which layer of Earth’s atmosphere contains the ozone layer?', o: ['Troposphere', 'Stratosphere', 'Mesosphere', 'Thermosphere'], a: 1 },

    // ==================== HISTORY (22) ====================
    { id: 'h1', cat: 'history', diff: 'standard', q: 'In which year did World War II officially end?', o: ['1943', '1945', '1947', '1950'], a: 1 },
    { id: 'h2', cat: 'history', diff: 'standard', q: 'Which ancient civilization built the pyramids of Giza?', o: ['Babylonians', 'Egyptians', 'Romans', 'Phoenicians'], a: 1 },
    { id: 'h3', cat: 'history', diff: 'standard', q: 'Who became the first Black president of South Africa in 1994?', o: ['Desmond Tutu', 'Thabo Mbeki', 'Nelson Mandela', 'Steve Biko'], a: 2 },
    { id: 'h4', cat: 'history', diff: 'standard', q: 'In what year did humans first walk on the Moon?', o: ['1965', '1969', '1972', '1975'], a: 1 },
    { id: 'h5', cat: 'history', diff: 'standard', q: 'Which famous trade route connected China to the Mediterranean world?', o: ['Amber Road', 'Silk Road', 'Incense Route', 'Salt Trail'], a: 1 },
    { id: 'h6', cat: 'history', diff: 'standard', q: 'In what year did Nigeria gain independence from Britain?', o: ['1957', '1960', '1963', '1966'], a: 1 },
    { id: 'h7', cat: 'history', diff: 'standard', q: 'Which West African country became the first sub-Saharan nation to gain independence in 1957?', o: ['Nigeria', 'Ghana', 'Senegal', 'Kenya'], a: 1 },
    { id: 'h8', cat: 'history', diff: 'standard', q: 'Who was the famous Nigerian author of the 1958 novel "Things Fall Apart"?', o: ['Wole Soyinka', 'Chinua Achebe', 'Ben Okri', 'Amos Tutuola'], a: 1 },
    { id: 'h9', cat: 'history', diff: 'standard', q: 'In 1986, which Nigerian writer became the first African to win the Nobel Prize in Literature?', o: ['Chinua Achebe', 'Wole Soyinka', 'Ngũgĩ wa Thiong’o', 'Nadine Gordimer'], a: 1 },
    { id: 'h10', cat: 'history', diff: 'standard', q: 'Which ancient North African city was Rome’s great rival in the Punic Wars?', o: ['Alexandria', 'Carthage', 'Cyrene', 'Memphis'], a: 1 },
    { id: 'h11', cat: 'history', diff: 'standard', q: 'Which ship sank on its maiden voyage across the Atlantic in April 1912?', o: ['Lusitania', 'Britannic', 'Titanic', 'Olympic'], a: 2 },
    { id: 'h12', cat: 'history', diff: 'hard', q: 'Which medieval West African ruler of Mali was famed for his 1324 pilgrimage to Mecca?', o: ['Sundiata Keita', 'Mansa Musa', 'Askia Muhammad', 'Sonni Ali'], a: 1 },
    { id: 'h13', cat: 'history', diff: 'hard', q: 'In which year did the Berlin Wall fall?', o: ['1985', '1987', '1989', '1991'], a: 2 },
    { id: 'h14', cat: 'history', diff: 'hard', q: 'Which city was destroyed by the eruption of Mount Vesuvius in 79 CE?', o: ['Carthage', 'Pompeii', 'Athens', 'Syracuse'], a: 1 },
    { id: 'h15', cat: 'history', diff: 'hard', q: 'Who invented the movable-type printing press in Europe around 1440?', o: ['Galileo Galilei', 'Johannes Gutenberg', 'Leonardo da Vinci', 'Nicolaus Copernicus'], a: 1 },
    { id: 'h16', cat: 'history', diff: 'hard', q: 'Which historic West African city in Mali was home to the famed Sankoré Madrasah university?', o: ['Gao', 'Timbuktu', 'Bamako', 'Djenné'], a: 1 },
    { id: 'h17', cat: 'history', diff: 'hard', q: 'Which kingdom in southern Nigeria was renowned for its intricate bronze plaques and sculptures?', o: ['Kingdom of Benin', 'Kanem-Bornu', 'Nri Kingdom', 'Oyo Empire'], a: 0 },
    { id: 'h18', cat: 'history', diff: 'hard', q: 'Who founded the Mali Empire in the 13th century?', o: ['Mansa Musa', 'Sundiata Keita', 'Askia the Great', 'Shaka Zulu'], a: 1 },
    { id: 'h19', cat: 'history', diff: 'hard', q: 'Which 1884–1885 conference formalized European colonial claims in Africa?', o: ['Treaty of Versailles', 'Berlin Conference', 'Congress of Vienna', 'Yalta Conference'], a: 1 },
    { id: 'h20', cat: 'history', diff: 'hard', q: 'Who was the 16th-century warrior queen of Zazzau (modern-day Zaria, Nigeria)?', o: ['Queen Moremi', 'Queen Amina', 'Queen Nzinga', 'Queen Hatshepsut'], a: 1 },
    { id: 'h21', cat: 'history', diff: 'hard', q: 'In which year did the Organization of African Unity (OAU) form in Addis Ababa?', o: ['1957', '1960', '1963', '1975'], a: 2 },
    { id: 'h22', cat: 'history', diff: 'hard', q: 'Which East African country successfully resisted colonization at the Battle of Adwa in 1896?', o: ['Kenya', 'Tanzania', 'Ethiopia', 'Somalia'], a: 2 },

    // ==================== SPORTS (20) ====================
    { id: 'sp1', cat: 'sports', diff: 'standard', q: 'How many players per team are on the pitch in a standard football (soccer) match?', o: ['9', '10', '11', '12'], a: 2 },
    { id: 'sp2', cat: 'sports', diff: 'standard', q: 'Which country has won the most FIFA Men’s World Cup titles?', o: ['Germany', 'Italy', 'Argentina', 'Brazil'], a: 3 },
    { id: 'sp3', cat: 'sports', diff: 'standard', q: 'In basketball, how many points is a shot made from beyond the arc?', o: ['2', '3', '4', '5'], a: 1 },
    { id: 'sp4', cat: 'sports', diff: 'standard', q: 'How many rings appear in the Olympic symbol?', o: ['4', '5', '6', '7'], a: 1 },
    { id: 'sp5', cat: 'sports', diff: 'standard', q: 'Which city hosted the 2024 Summer Olympic Games?', o: ['Tokyo', 'London', 'Paris', 'Los Angeles'], a: 2 },
    { id: 'sp6', cat: 'sports', diff: 'standard', q: 'Which African nation won the 2023 Africa Cup of Nations (played in early 2024)?', o: ['Nigeria', 'Côte d’Ivoire', 'Senegal', 'Morocco'], a: 1 },
    { id: 'sp7', cat: 'sports', diff: 'standard', q: 'Which country has won the most Africa Cup of Nations (AFCON) titles?', o: ['Cameroon', 'Ghana', 'Egypt', 'Nigeria'], a: 2 },
    { id: 'sp8', cat: 'sports', diff: 'standard', q: 'Which country became the first African nation to reach a FIFA Men’s World Cup semi-final (2022)?', o: ['Senegal', 'Ghana', 'Cameroon', 'Morocco'], a: 3 },
    { id: 'sp9', cat: 'sports', diff: 'standard', q: 'In which sport do players compete for the Wimbledon trophy?', o: ['Badminton', 'Tennis', 'Squash', 'Golf'], a: 1 },
    { id: 'sp10', cat: 'sports', diff: 'standard', q: 'How many minutes make up a standard regulation football (soccer) match?', o: ['80', '90', '100', '120'], a: 1 },
    { id: 'sp11', cat: 'sports', diff: 'hard', q: 'Who holds the men’s 100m world record of 9.58 seconds?', o: ['Yohan Blake', 'Tyson Gay', 'Usain Bolt', 'Carl Lewis'], a: 2 },
    { id: 'sp12', cat: 'sports', diff: 'hard', q: 'Which Grand Slam tennis tournament is played on clay courts?', o: ['Wimbledon', 'Australian Open', 'US Open', 'French Open'], a: 3 },
    { id: 'sp13', cat: 'sports', diff: 'hard', q: 'In cricket, how many balls are bowled in a single standard over?', o: ['4', '5', '6', '8'], a: 2 },
    { id: 'sp14', cat: 'sports', diff: 'hard', q: 'Which nation won the inaugural FIFA Men’s World Cup in 1930?', o: ['Brazil', 'Argentina', 'Uruguay', 'Italy'], a: 2 },
    { id: 'sp15', cat: 'sports', diff: 'hard', q: 'Which African country became the first to win Olympic men’s football gold in 1996?', o: ['Cameroon', 'Ghana', 'Nigeria', 'Egypt'], a: 2 },
    { id: 'sp16', cat: 'sports', diff: 'hard', q: 'Which Kenyan runner broke the 2-hour marathon barrier in an exhibition run in 2019?', o: ['Wilson Kipsang', 'Eliud Kipchoge', 'Kelvin Kiptum', 'David Rudisha'], a: 1 },
    { id: 'sp17', cat: 'sports', diff: 'hard', q: 'Which Nigerian hurdler set the women’s 100m hurdles world record of 12.12s in 2022?', o: ['Blessing Okagbare', 'Tobi Amusan', 'Chioma Ajunwa', 'Ese Brume'], a: 1 },
    { id: 'sp18', cat: 'sports', diff: 'hard', q: 'In which year did South Africa host the first FIFA World Cup held in Africa?', o: ['2006', '2010', '2014', '2018'], a: 1 },
    { id: 'sp19', cat: 'sports', diff: 'hard', q: 'How many total points is a touchdown (without extra point) in American football?', o: ['4', '5', '6', '7'], a: 2 },
    { id: 'sp20', cat: 'sports', diff: 'hard', q: 'Which country won the 1994 Africa Cup of Nations?', o: ['Zambia', 'Nigeria', 'Ghana', 'Egypt'], a: 1 },

    // ==================== MATH (18) ====================
    { id: 'm1', cat: 'math', diff: 'standard', q: 'Solve quickly:', expr: '14 × 6 = ?', o: ['72', '84', '86', '92'], a: 1 },
    { id: 'm2', cat: 'math', diff: 'standard', q: 'What is 25% of 160?', o: ['32', '36', '40', '48'], a: 2 },
    { id: 'm3', cat: 'math', diff: 'standard', q: 'Solve quickly:', expr: '√144 + 9 = ?', o: ['19', '20', '21', '23'], a: 2 },
    { id: 'm4', cat: 'math', diff: 'standard', q: 'How many degrees are in the interior angles of a triangle?', o: ['90°', '180°', '270°', '360°'], a: 1 },
    { id: 'm5', cat: 'math', diff: 'standard', q: 'Which of these numbers is prime?', o: ['21', '27', '29', '33'], a: 2 },
    { id: 'm6', cat: 'math', diff: 'standard', q: 'Solve quickly:', expr: '2⁵ = ?', o: ['16', '24', '32', '64'], a: 2 },
    { id: 'm7', cat: 'math', diff: 'standard', q: 'Solve quickly:', expr: '120 ÷ 8 = ?', o: ['12', '14', '15', '16'], a: 2 },
    { id: 'm8', cat: 'math', diff: 'standard', q: 'What is the perimeter of a square with side length 9 cm?', o: ['18 cm', '27 cm', '36 cm', '81 cm'], a: 2 },
    { id: 'm9', cat: 'math', diff: 'standard', q: 'Solve quickly:', expr: '19 + 47 = ?', o: ['64', '65', '66', '67'], a: 2 },
    { id: 'm10', cat: 'math', diff: 'hard', q: 'Solve quickly:', expr: '17 × 13 = ?', o: ['211', '221', '231', '241'], a: 1 },
    { id: 'm11', cat: 'math', diff: 'hard', q: 'What is the sum of the first 10 positive integers (1 + 2 + … + 10)?', o: ['45', '50', '55', '60'], a: 2 },
    { id: 'm12', cat: 'math', diff: 'hard', q: 'Solve quickly:', expr: '3x + 7 = 28 → x = ?', o: ['6', '7', '8', '9'], a: 1 },
    { id: 'm13', cat: 'math', diff: 'hard', q: 'What is 15% of 240?', o: ['30', '34', '36', '42'], a: 2 },
    { id: 'm14', cat: 'math', diff: 'hard', q: 'Solve quickly:', expr: '5! (factorial) = ?', o: ['60', '100', '120', '150'], a: 2 },
    { id: 'm15', cat: 'math', diff: 'hard', q: 'What is the next number in the Fibonacci sequence: 5, 8, 13, 21, ...?', o: ['32', '33', '34', '35'], a: 2 },
    { id: 'm16', cat: 'math', diff: 'hard', q: 'Solve quickly:', expr: '2³ × 3² = ?', o: ['48', '54', '64', '72'], a: 3 },
    { id: 'm17', cat: 'math', diff: 'hard', q: 'If a car travels 180 km in 2.5 hours, what is its average speed?', o: ['68 km/h', '70 km/h', '72 km/h', '75 km/h'], a: 2 },
    { id: 'm18', cat: 'math', diff: 'hard', q: 'What is the sum of the interior angles of a pentagon?', o: ['360°', '450°', '540°', '720°'], a: 2 }
  ];

  return { BASE_COUNTRIES, RIVAL_HANDLES, CATEGORIES, QUESTIONS, flagSvg };
})();
