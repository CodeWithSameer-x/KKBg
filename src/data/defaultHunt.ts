import { ClueMeta, HuntConfig, HuntProgress, LegendaryKeyMeta, ShayariItem } from '../types/hunt';

export const HUNT_IMAGES = {
  heroChest: './src/assets/images/khazana_hero_chest_1796827764853.jpg',
  treasureMap: './src/assets/images/khazana_treasure_map_1796827765774.jpg',
  lanternChamber: './src/assets/images/khazana_lantern_chamber_1796827766120.jpg',
  keepsakePostcard: './src/assets/images/khazana_keepsake_postcard_1796827767844.jpg',
  grandVault: './src/assets/images/khazana_grand_vault_1796827767844.jpg',
  palaceGateway: './src/assets/images/khazana_palace_gateway_1796916692470.jpg',
  royalEnvelope: './src/assets/images/khazana_royal_envelope_1796916692752.jpg',
  mehfilNight: './src/assets/images/khazana_mehfil_night_1796916690482.jpg',
  astrolabeChamber: './src/assets/images/khazana_astrolabe_chamber_1796919976753.jpg',
  vaultMechanism: './src/assets/images/khazana_vault_mechanism_1796919976842.jpg',
} as const;

export const LEGENDARY_KEYS: LegendaryKeyMeta[] = [
  {
    index: 1,
    roman: 'I',
    name: 'Noor Key',
    title: 'Key of First Dawn',
    clueId: 1,
    gemColor: '#F6D377',
    whisper: 'Unlocks the outer iron seal of light.',
  },
  {
    index: 2,
    roman: 'II',
    name: 'Zarrin Key',
    title: 'Key of Burnished Gold',
    clueId: 2,
    gemColor: '#EAB954',
    whisper: 'Carved from ancient royal leaf beneath the vault foil.',
  },
  {
    index: 3,
    roman: 'III',
    name: 'Raaz Key',
    title: 'Key of Hidden Ciphers',
    clueId: 3,
    gemColor: '#D84B68',
    whisper: 'Forged inside the spinning brass cryptex.',
  },
  {
    index: 4,
    roman: 'IV',
    name: 'Sitaara Key',
    title: 'Key of Starlight',
    clueId: 5,
    gemColor: '#69C6FF',
    whisper: 'Drawn from the aligned midnight constellation.',
  },
  {
    index: 5,
    roman: 'V',
    name: 'Chiragh Key',
    title: 'Key of the Lantern',
    clueId: 6,
    gemColor: '#FF9F43',
    whisper: 'Recovered from the shadowy chronicler’s study.',
  },
  {
    index: 6,
    roman: 'VI',
    name: 'Falak Key',
    title: 'Key of the Cosmos',
    clueId: 7,
    gemColor: '#A78BFA',
    whisper: 'Released when the celestial astrolabe rings locked.',
  },
  {
    index: 7,
    roman: 'VII',
    name: 'Sada Key',
    title: 'Key of Echoes',
    clueId: 9,
    gemColor: '#4ADE80',
    whisper: 'Awakened by the resonant palace lanterns.',
  },
  {
    index: 8,
    roman: 'VIII',
    name: 'Saaya Key',
    title: 'Key of Shadows',
    clueId: 10,
    gemColor: '#F43F5E',
    whisper: 'Captured inside the precision obsidian lock.',
  },
  {
    index: 9,
    roman: 'IX',
    name: 'Taqdeer Key',
    title: 'Master Key of Destiny',
    clueId: 11,
    gemColor: '#FFE599',
    whisper: 'The ninth and final sovereign key of the Royal Khazana.',
  },
];

export const DEFAULT_SHAYARI: ShayariItem[] = [
  {
    id: 'sh-1',
    category: 'Janamdin Dua',
    hinglish:
      'Har subah tumhari muskaan se roshan ho,\nHar shaam sukoon ka ek naya aalam ho,\nMubarak ho tumhe ye khubsurat janamdin {name},\nKhuda kare khushiyon ka har raasta tumhare kadam ho.',
    hindi:
      'हर सुबह तुम्हारी मुस्कान से रोशन हो,\nहर शाम सुकून का एक नया आलम हो,\nमुबारक हो तुम्हें ये ख़ूबसूरत जन्मदिन {name},\nख़ुदा करे ख़ुशियों का हर रास्ता तुम्हारे क़दम हो।',
  },
  {
    id: 'sh-2',
    category: 'Sachchi Dosti',
    hinglish:
      'Kuch rishte khoon ke nahi, rooh ke hote hain,\nBina kahe har dard aur khushi samajh jaate hain,\nDuniya mein laakhon log milte hain safar mein,\nPar tum jaise dost sirf taqdeer se mil paate hain.',
    hindi:
      'कुछ रिश्ते ख़ून के नहीं, रूह के होते हैं,\nबिना कहे हर दर्द और ख़ुशी समझ जाते हैं,\nदुनिया में लाखों लोग मिलते हैं सफ़र में,\nपर तुम जैसे दोस्त सिर्फ़ तक़दीर से मिल पाते हैं।',
  },
  {
    id: 'sh-3',
    category: 'Khazana & Yaadein',
    hinglish:
      'Sone chandi ke sandook mein kya rakha hai,\nAsli khazana toh hamari yaadon ka baksa hai,\nJitni baar kholte hain purani baatein {name},\nHar lamha aaj bhi utna hi taza lagta hai.',
    hindi:
      'सोने चाँदी के संदूक में क्या रखा है,\nअसली ख़ज़ाना तो हमारी यादों का बक्सा है,\nजितनी बार खोलते हैं पुरानी बातें {name},\nहर लम्हा आज भी उतना ही ताज़ा लगता है।',
  },
  {
    id: 'sh-4',
    category: 'Janamdin Dua',
    hinglish:
      'Dua hai ke tumhare saare khwaab haqeeqat ban jaayein,\nZindagi ke har mod par nai manzilein mil jaayein,\nYun hi chamakti raho sitaaron ki tarah,\nKe andhere bhi tumhari roshni se sharma jaayein.',
    hindi:
      'दुआ है कि तुम्हारे सारे ख़्वाब हक़ीक़त बन जाएँ,\nज़िंदगी के हर मोड़ पर नई मंज़िलें मिल जाएँ,\nयूँ ही चमकती रहो सितारों की तरह,\nकि अंधेरे भी तुम्हारी रोशनी से शर्मा जाएँ।',
  },
  {
    id: 'sh-5',
    category: 'Sachchi Dosti',
    hinglish:
      'Waqt badalta hai, mausam badalte hain,\nPar sacche yaaron ke dil kabhi nahi badalte,\nChahe jitni bhi dooriyaan aa jaayein darmiyaan,\nEk aawaaz par saath khade milte hain.',
    hindi:
      'वक़्त बदलता है, मौसम बदलते हैं,\nपर सच्चे यारों के दिल कभी नहीं बदलते,\nचाहे जितनी भी दूरियाँ आ जाएँ दरमियान,\nएक आवाज़ पर साथ खड़े मिलते हैं।',
  },
  {
    id: 'sh-6',
    category: 'Khazana & Yaadein',
    hinglish:
      'Raat ki khamoshi mein jo hans-hans kar guzari,\nWoh be-matlab si baatein thi sabse pyari,\nAaj janamdin par bas itna kehna hai {name},\nTumhari dosti hai meri sabse badi sarmayadari.',
    hindi:
      'रात की ख़ामोशी में जो हँस-हँस कर गुज़ारी,\nवो बे-मतलब सी बातें थीं सबसे प्यारी,\nआज जन्मदिन पर बस इतना कहना है {name},\nतुम्हारी दोस्ती है मेरी सबसे बड़ी सरमायादारी।',
  },
  {
    id: 'sh-7',
    category: 'Janamdin Dua',
    hinglish:
      'Phoolon ki tarah mehekti rahe zindagi tumhari,\nChandni si chamakti rahe har raat pyari,\nGham ka saaya bhi na aaye kabhi qareeb,\nYahi hai aaj dil se nikli dua hamari.',
    hindi:
      'फूलों की तरह महकती रहे ज़िंदगी तुम्हारी,\nचाँदनी सी चमकती रहे हर रात प्यारी,\nग़म का साया भी न आए कभी क़रीब,\nयही है आज दिल से निकली दुआ हमारी।',
  },
  {
    id: 'sh-8',
    category: 'Sachchi Dosti',
    hinglish:
      'Har kisi ke naseeb mein aisa hamdard nahi hota,\nJo bina shart har waqt saath khada hota,\nShukriya {name} meri duniya ko khubsurat banane ka,\nTumhare bina ye safar itna haseen na hota.',
    hindi:
      'हर किसी के नसीब में ऐसा हमदर्द नहीं होता,\nजो बिना शर्त हर वक़्त साथ खड़ा होता,\nशुक्रिया {name} मेरी दुनिया को ख़ूबसूरत बनाने का,\nतुम्हारे बिना ये सफ़र इतना हसीन न होता।',
  },
];

export const CLUE_CATALOG: ClueMeta[] = [
  {
    id: 1,
    chapter: '01',
    act: 'Act I · Palace Gates',
    title: 'The Crimson Wax Seal',
    mechanicLabel: 'Riddle Lock',
    mapX: 8,
    mapY: 80,
    wishHeadline: 'The First Gate Yields',
    wishBody:
      'Every legend begins with a single unspoken word. The outer iron gate of the midnight palace has unlatched—and the Noor Key now glows in your satchel.',
    shayariHinglish:
      'Pehla taala khul gaya, ab raaz gehre honge,\nIs shahi mehal mein har qadam par naye pehre honge.',
    shayariHindi:
      'पहला ताला खुल गया, अब राज़ गहरे होंगे,\nइस शाही महल में हर क़दम पर नए पहरे होंगे।',
    rewardSummary: 'Key I: Noor Key (Key of First Dawn)',
    keyIndex: 1,
    keyName: 'Noor Key',
    keySubtitle: 'Key of First Dawn',
    keyColor: '#F6D377',
  },
  {
    id: 2,
    chapter: '02',
    act: 'Act I · Palace Gates',
    title: 'The Gilded Scratch Relic',
    mechanicLabel: 'Gold Foil Reveal',
    mapX: 16,
    mapY: 48,
    wishHeadline: 'Hidden Beneath the Gold',
    wishBody:
      'Beneath centuries of burnished gold leaf lies the Zarrin Key and the first encrypted archive reel of the palace keepers.',
    shayariHinglish:
      'Sone ki parat ke neeche purani dastaan chhupi hai,\nJo sabr se dhoondhe, usi ko ye pehchaan mili hai.',
    shayariHindi:
      'सोने की परत के नीचे पुरानी दास्तान छुपी है,\nजो सब्र से ढूँढे, उसी को ये पहचान मिली है।',
    rewardSummary: 'Key II: Zarrin Key & Secret Archive Reel I',
    hasVideo: true,
    videoId: 'reel-1',
    keyIndex: 2,
    keyName: 'Zarrin Key',
    keySubtitle: 'Key of Burnished Gold',
    keyColor: '#EAB954',
  },
  {
    id: 3,
    chapter: '03',
    act: 'Act I · Palace Gates',
    title: 'The Brass Cryptex',
    mechanicLabel: '3-Letter Cipher',
    mapX: 25,
    mapY: 76,
    wishHeadline: 'The Inner Cipher Cracked',
    wishBody:
      'The heavy brass cylinders clicked into alignment, releasing the Raaz Key and eight ancient inscribed tablets from the royal scribe’s archive.',
    shayariHinglish:
      'Teen aksharon ne khol diya sadiyon purana taala,\nAage badho musafir, ab aur gehra hoga ujala.',
    shayariHindi:
      'तीन अक्षरों ने खोल दिया सदियों पुराना ताला,\nआगे बढ़ो मुसाफ़िर, अब और गहरा होगा उजाला।',
    rewardSummary: 'Key III: Raaz Key & Royal Cipher Tablets',
    keyIndex: 3,
    keyName: 'Raaz Key',
    keySubtitle: 'Key of Hidden Ciphers',
    keyColor: '#D84B68',
  },
  {
    id: 4,
    chapter: '04',
    act: 'Act I · Palace Gates',
    title: 'The Crumbling Bridge of Traps',
    mechanicLabel: 'Memory Trap Bridge',
    mapX: 33,
    mapY: 34,
    wishHeadline: 'Crossed Above the Abyss',
    wishBody:
      'Not a single crumbling stone could stop your stride. You crossed the suspended obsidian chasm and unlocked the monumental archway into Act II.',
    shayariHinglish:
      'Tootte pattharon par bhi tere qadam nahi dagmagaye,\nDoosre mehal ke band darwaze ab tere aage jhuk aaye.',
    shayariHindi:
      'टूटते पत्थरों पर भी तेरे क़दम नहीं डगमगाए,\nदूसरे महल के बंद दरवाज़े अब तेरे आगे झुक आए।',
    rewardSummary: 'Act II Bridge Gate Conquered · +150 Mohurs',
  },
  {
    id: 5,
    chapter: '05',
    act: 'Act II · Enchanted Chambers',
    title: 'The Starlight Constellation',
    mechanicLabel: 'Relic Pair Match',
    mapX: 42,
    mapY: 66,
    wishHeadline: 'Written in the Palace Sky',
    wishBody:
      'All six celestial relics have locked into symmetry across the star chamber floor, forging the Sitaara Key and unlocking Archive Reel II.',
    shayariHinglish:
      'Sitaaron ki bhasha samajh li tune khamosh raat mein,\nAb chauthi chaabi chamak rahi hai tere hi haath mein.',
    shayariHindi:
      'सितारों की भाषा समझ ली तूने ख़ामोश रात में,\nअब चौथी चाबी चमक रही है तेरे ही हाथ में।',
    rewardSummary: 'Key IV: Sitaara Key, Archive Reel II & Vault Pass',
    hasVideo: true,
    videoId: 'reel-2',
    keyIndex: 4,
    keyName: 'Sitaara Key',
    keySubtitle: 'Key of Starlight',
    keyColor: '#69C6FF',
  },
  {
    id: 6,
    chapter: '06',
    act: 'Act II · Enchanted Chambers',
    title: 'The Midnight Study',
    mechanicLabel: 'Lantern Search',
    mapX: 50,
    mapY: 32,
    wishHeadline: 'The Royal Chronicler’s Note',
    wishBody:
      'Your glowing lantern uncovered all four hidden relics inside the dark study, forging the warm Chiragh Key.',
    shayariHinglish:
      'Andheron mein bhi roshni ka raasta dhoondh liya,\nPaanchwi chaabi mil gayi, ab manzil door nahi.',
    shayariHindi:
      'अंधेरों में भी रोशनी का रास्ता ढूँढ लिया,\nपाँचवीं चाबी मिल गई, अब मंज़िल दूर नहीं।',
    rewardSummary: 'Key V: Chiragh Key & Ancient Palace Chronicle',
    keyIndex: 5,
    keyName: 'Chiragh Key',
    keySubtitle: 'Key of the Lantern',
    keyColor: '#FF9F43',
  },
  {
    id: 7,
    chapter: '07',
    act: 'Act II · Enchanted Chambers',
    title: 'The Celestial Astrolabe',
    mechanicLabel: 'Orbit Ring Alignment',
    mapX: 59,
    mapY: 68,
    wishHeadline: 'When the Ancient Rings Align',
    wishBody:
      'Three heavy brass rings snapped into the 12 o’clock starlight beam, forging the Falak Key and unlocking Archive Reel III.',
    shayariHinglish:
      'Jab chaand, sitaare aur suraj ek seedh mein aate hain,\nTabhi band mehal ke gehre darwaze khul jaate hain.',
    shayariHindi:
      'जब चाँद, सितारे और सूरज एक सीध में आते हैं,\nतभी बंद महल के गहरे दरवाज़े खुल जाते हैं।',
    rewardSummary: 'Key VI: Falak Key, Archive Reel III & Sanctum Pass',
    hasVideo: true,
    videoId: 'reel-3',
    keyIndex: 6,
    keyName: 'Falak Key',
    keySubtitle: 'Key of the Cosmos',
    keyColor: '#A78BFA',
  },
  {
    id: 8,
    chapter: '08',
    act: 'Act II · Enchanted Chambers',
    title: 'The Sunbeam Mirror Chamber',
    mechanicLabel: 'Mirror Laser Puzzle',
    mapX: 67,
    mapY: 30,
    wishHeadline: 'The Ruby Prism Shatters',
    wishBody:
      'You bounced the golden sunbeam across four antique brass mirrors straight into the Ruby Prism, blasting open the obsidian gate into Act III!',
    shayariHinglish:
      'Aaine se aaine tak roshni ka jadoo chal gaya,\nAakhri sanctum ka bhaari patthar pal bhar mein pighal gaya.',
    shayariHindi:
      'आईने से आईने तक रोशनी का जादू चल गया,\nआख़िरी सैंक्टम का भारी पत्थर पल भर में पिघल गया।',
    rewardSummary: 'Act III Sanctum Gate Breached · +150 Mohurs',
  },
  {
    id: 9,
    chapter: '09',
    act: 'Act III · Thriller Sanctum',
    title: 'The Hall of Echoing Lanterns',
    mechanicLabel: 'Musical Memory Trial',
    mapX: 74,
    mapY: 62,
    wishHeadline: 'The Echoes Obey Your Command',
    wishBody:
      'Every hanging glass lantern answered your rhythm note for note, shattering the acoustic seal and forging the Sada Key.',
    shayariHinglish:
      'Goonj utha poora darbaar in fanooson ki sada se,\nSaatwi chaabi chamak uthi tere har ek irade se.',
    shayariHindi:
      'गूँज उठा पूरा दरबार इन फ़ानूसों की सदा से,\nसातवीं चाबी चमक उठी तेरे हर एक इरादे से।',
    rewardSummary: 'Key VII: Sada Key (Key of Echoes)',
    keyIndex: 7,
    keyName: 'Sada Key',
    keySubtitle: 'Key of Echoes',
    keyColor: '#4ADE80',
  },
  {
    id: 10,
    chapter: '10',
    act: 'Act III · Thriller Sanctum',
    title: 'The Shadow Vault Tumblers',
    mechanicLabel: 'Thriller Precision Lockpick',
    mapX: 81,
    mapY: 36,
    wishHeadline: 'Fearless Under Pressure',
    wishBody:
      'Steady hands and razor focus—all four obsidian bolts sheared open, placing the crimson Saaya Key in your grasp.',
    shayariHinglish:
      'Koi taala, koi deewar rok nahi sakti tera rasta,\nAathwi chaabi mil gayi, ab sirf ek chaabi hai baaqi.',
    shayariHindi:
      'कोई ताला, कोई दीवार रोक नहीं सकती तेरा रास्ता,\nआठवीं चाबी मिल गई, अब सिर्फ़ एक चाबी है बाक़ी।',
    rewardSummary: 'Key VIII: Saaya Key & Final Sanctum Entry',
    keyIndex: 8,
    keyName: 'Saaya Key',
    keySubtitle: 'Key of Shadows',
    keyColor: '#F43F5E',
  },
  {
    id: 11,
    chapter: '11',
    act: 'Act III · Thriller Sanctum',
    title: 'The Five Sanctum Flames',
    mechanicLabel: 'Sacred Flame Ritual',
    mapX: 88,
    mapY: 56,
    wishHeadline: 'All Nine Unique Keys Forged!',
    wishBody:
      'The five ancient temple flames have fallen silent, forging the ninth and final Taqdeer Key! Only the Cursed Compass Labyrinth stands before the 3D Khazana Box.',
    shayariHinglish:
      'Nau ki nau chaabiyan ab tumhare paas aa gayin,\nAb aakhri bhool-bhulaiya paar karo—Khazana saamne hai!',
    shayariHindi:
      'नौ की नौ चाबियाँ अब तुम्हारे पास आ गईं,\nअब आख़िरी भूल-भुलैया पार करो—ख़ज़ाना सामने है!',
    rewardSummary: 'Key IX: Taqdeer Key & Final Archive Reel IV',
    hasVideo: true,
    videoId: 'reel-4',
    keyIndex: 9,
    keyName: 'Taqdeer Key',
    keySubtitle: 'Master Key of Destiny',
    keyColor: '#FFE599',
  },
  {
    id: 12,
    chapter: '12',
    act: 'Act III · Thriller Sanctum',
    title: 'The Cursed Compass Labyrinth',
    mechanicLabel: 'Fog-of-War Maze',
    mapX: 93,
    mapY: 20,
    wishHeadline: 'The Forbidden 3D Khazana Awaits',
    wishBody:
      'You escaped the midnight catacombs with all 3 seals and all 9 uniquely named keys! Step up to the 3D Royal Box and bring every single key one by one to its lock.',
    shayariHinglish:
      'Har paheli, har bhool-bhulaiya jeet li tune aaj,\nAb ek-ek karke nau chaabiyan lagao—khulne wala hai asli raaz!',
    shayariHindi:
      'हर पहेली, हर भूल-भुलैया जीत ली तूने आज,\nअब एक-एक करके नौ चाबियाँ लगाओ—खुलने वाला है असली राज़!',
    rewardSummary: 'Forbidden 3D Khazana Box & 9-Key Alignment Ritual',
  },
];

function getDefaultCountdownIso(): string {
  const target = new Date(Date.now() + 2 * 60 * 60 * 1000 + 15 * 60 * 1000);
  return target.toISOString();
}

export function createDefaultConfig(): HuntConfig {
  return {
    senderName: 'Mohammad Sameer',
    defaultFriendName: '',
    ownerPin: '1736',
    birthdayTargetIso: getDefaultCountdownIso(),
    celebrationLiveNow: false,
    riddleQuestion:
      'I follow you silently through every dark palace hall, yet I vanish the instant the candles go out. No sword can cut me and no iron lock can trap me. What am I?',
    riddleAnswer: 'shadow',
    riddleHints: [
      'You see it stretching across the floor whenever lantern light shines behind you.',
      'It starts with the letter "S" and ends with "w".',
      'The answer is: shadow',
    ],
    cryptexCode: 'KEY',
    cryptexClues: [
      'Dial 1: First letter of "Khazana" — the forbidden royal vault you seek.',
      'Dial 2: First letter of "Eclipse" — when the palace gates awaken.',
      'Dial 3: First letter of "Yonder" — what lies beyond the twelfth chamber.',
    ],
    personalLetter:
      'Dear {name},\n\nSurprise! You thought this was just a mysterious royal treasure hunt—but every single chamber, trap bridge, mirror laser, labyrinth, and all nine legendary keys were secretly crafted just to celebrate YOU.\n\nI wanted to give you something unforgettable that could not be unwrapped in three seconds—an entire 3D royal adventure leading straight to this moment. Thank you for being such an extraordinary part of my life, for the laughter, the warmth, and every memory we share.\n\nMay this new year of your life overflow with endless happiness, grand dreams coming true, peace, and unstoppable success.\n\nHappy Birthday, always!',
    customShayari:
      'Har kadam par khushiyan tumhara intezaar karein,\nDua hai ke har khwaab tumhara aasmaan chhu le {name},\nJanamdin mubarak ho — dil se yahi dua hai,\nTumhari muskaan yun hi saari zindagi roshan rahe.',
    reasonsList: [
      'Tablet I: Only a sharp mind notices what hides in plain sight beneath gilded stone.',
      'Tablet II: The palace compass points not to north, but to the seeker with patience.',
      'Tablet III: Twelve chambers across three acts guard the nine uniquely named sovereign keys.',
      'Tablet IV: Cross the Crumbling Bridge of Traps to enter the Enchanted Chambers.',
      'Tablet V: Bounce the sunbeam across four antique mirrors to shatter the Ruby Prism.',
      'Tablet VI: In the dark study, move the lantern slowly where the ink still glows.',
      'Tablet VII: Listen closely to the echoing lanterns—rhythm opens what force cannot.',
      'Tablet VIII: Bring all nine named keys one by one to the 3D chest to uncover the true secret.',
    ],
    finaleVideoUrl: './videos/royal-birthday-reel.mp4',
    videos: [
      {
        id: 'reel-1',
        clueId: 2,
        title: 'Archive Reel I: The Palace Warning',
        subtitle: 'Recovered beneath the antique gold foil',
        durationLabel: '0:24',
        customUrl: '',
        accentColor: '#E0AD48',
        posterImage: HUNT_IMAGES.palaceGateway,
        scriptLines: [
          'Classified Vault Transmission #01...',
          'Welcome inside the outer walls, {name}.',
          'You hold the Noor Key and the Zarrin Key—two of the nine sovereign keys.',
          'Beware the Crumbling Bridge of Traps guarding Act II ahead.',
          'Follow the golden compass. Seven more legendary keys remain.',
        ],
      },
      {
        id: 'reel-2',
        clueId: 5,
        title: 'Archive Reel II: The Starlight Cipher',
        subtitle: 'Recovered from the constellation chamber',
        durationLabel: '0:28',
        customUrl: '',
        accentColor: '#D64B65',
        posterImage: HUNT_IMAGES.lanternChamber,
        scriptLines: [
          'Classified Vault Transmission #02...',
          'You conquered the trap bridge and claimed the Sitaara Key, {name}.',
          'The Midnight Study and Sunbeam Mirror Chamber await ahead.',
          'Every named key you forge awakens the dormant 3D chest.',
          'Do not turn back now. The real mystery awaits in Act III.',
        ],
      },
      {
        id: 'reel-3',
        clueId: 7,
        title: 'Archive Reel III: The Astrolabe Prophecy',
        subtitle: 'Recovered by aligning the celestial brass rings',
        durationLabel: '0:26',
        customUrl: '',
        accentColor: '#EAB954',
        posterImage: HUNT_IMAGES.astrolabeChamber,
        scriptLines: [
          'Classified Vault Transmission #03...',
          'The ancient astrolabe has yielded the Falak Key to you, {name}.',
          'Align the Sunbeam Mirrors next to shatter the gate into Act III.',
          'Only three final keys and the Cursed Labyrinth remain.',
          'Steady your nerves. The greatest twist of this game is locked inside.',
        ],
      },
      {
        id: 'reel-4',
        clueId: 11,
        title: 'Archive Reel IV: The Nine Keys Forged',
        subtitle: 'Recovered from the Five Sanctum Flames',
        durationLabel: '0:32',
        customUrl: '',
        accentColor: '#E0AD48',
        posterImage: HUNT_IMAGES.grandVault,
        scriptLines: [
          'All nine uniquely named keys are finally in your hands, {name}.',
          'Noor, Zarrin, Raaz, Sitaara, Chiragh, Falak, Sada, Saaya, and Taqdeer...',
          'Conquer the final Cursed Compass Labyrinth right ahead.',
          'Then step up to the 3D Khazana Box and bring each key one by one to open it!',
          'Turn up your sound—the secret awaits!',
        ],
      },
    ],
    vouchers: [
      {
        id: 'voucher-coffee',
        title: 'Royal Coffee & Dessert Treat',
        description: 'Redeemable on any afternoon you want warm drinks, dessert, and zero rush.',
        code: 'KHAZANA-BREW',
        unlockedAtClue: 5,
      },
      {
        id: 'voucher-movie',
        title: 'Curated Movie Marathon Night',
        description: 'You pick every single film. Snacks, cozy blankets, and commentary included.',
        code: 'KHAZANA-REEL',
        unlockedAtClue: 7,
      },
      {
        id: 'voucher-adventure',
        title: 'Spontaneous Day-Out Adventure',
        description: 'One full outing planned completely for you—just show up smiling.',
        code: 'KHAZANA-GOLD',
        unlockedAtClue: 10,
      },
      {
        id: 'voucher-favor',
        title: 'No-Questions-Asked Royal VIP Pass',
        description: 'Valid 24/7 for pep talks, treats, or any spontaneous favor.',
        code: 'KHAZANA-VIP',
        unlockedAtClue: 11,
      },
    ],
  };
}

export const INITIAL_PROGRESS: HuntProgress = {
  recipientName: '',
  phase: 'GATEWAY',
  completedClues: [],
  claimedVouchers: [],
  sealedWishes: [],
  openedEnvelopes: [],
  wheelWins: [],
  quizTitle: null,
  goldCoins: 0,
  flippedBlessings: [],
  soundEnabled: true,
  startedAt: null,
};

export function interpolateName(text: string, name: string): string {
  const safeName = name.trim() || 'Seeker';
  return text.replace(/\{name\}/gi, safeName);
}

export function encodeConfigToHash(config: HuntConfig): string {
  try {
    const sharePayload = {
      senderName: config.senderName,
      defaultFriendName: config.defaultFriendName,
      birthdayTargetIso: config.birthdayTargetIso,
      celebrationLiveNow: config.celebrationLiveNow,
      riddleQuestion: config.riddleQuestion,
      riddleAnswer: config.riddleAnswer,
      cryptexCode: config.cryptexCode,
      personalLetter: config.personalLetter,
      customShayari: config.customShayari,
      finaleVideoUrl: config.finaleVideoUrl.startsWith('blob:') ? '' : config.finaleVideoUrl,
      videoUrls: config.videos.map((v) =>
        v.customUrl.startsWith('blob:') ? '' : v.customUrl
      ),
    };
    const json = JSON.stringify(sharePayload);
    const bytes = new TextEncoder().encode(json);
    let binary = '';
    bytes.forEach((b) => {
      binary += String.fromCharCode(b);
    });
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  } catch {
    return '';
  }
}

export function decodeConfigFromHash(hash: string, base: HuntConfig): HuntConfig | null {
  try {
    const match = hash.match(/khazana=([A-Za-z0-9_-]+)/);
    if (!match) return null;
    const b64 = match[1].replace(/-/g, '+').replace(/_/g, '/');
    const pad = b64.length % 4 === 0 ? '' : '='.repeat(4 - (b64.length % 4));
    const binary = atob(b64 + pad);
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    const parsed = JSON.parse(new TextDecoder().decode(bytes));

    const videos = base.videos.map((v, idx) => ({
      ...v,
      customUrl:
        Array.isArray(parsed.videoUrls) && typeof parsed.videoUrls[idx] === 'string'
          ? parsed.videoUrls[idx]
          : v.customUrl,
    }));

    return {
      ...base,
      senderName: typeof parsed.senderName === 'string' ? parsed.senderName : base.senderName,
      defaultFriendName:
        typeof parsed.defaultFriendName === 'string'
          ? parsed.defaultFriendName
          : base.defaultFriendName,
      birthdayTargetIso:
        typeof parsed.birthdayTargetIso === 'string'
          ? parsed.birthdayTargetIso
          : base.birthdayTargetIso,
      celebrationLiveNow:
        typeof parsed.celebrationLiveNow === 'boolean'
          ? parsed.celebrationLiveNow
          : base.celebrationLiveNow,
      riddleQuestion:
        typeof parsed.riddleQuestion === 'string' ? parsed.riddleQuestion : base.riddleQuestion,
      riddleAnswer:
        typeof parsed.riddleAnswer === 'string' ? parsed.riddleAnswer : base.riddleAnswer,
      cryptexCode:
        typeof parsed.cryptexCode === 'string' && parsed.cryptexCode.length === 3
          ? parsed.cryptexCode.toUpperCase()
          : base.cryptexCode,
      personalLetter:
        typeof parsed.personalLetter === 'string' ? parsed.personalLetter : base.personalLetter,
      customShayari:
        typeof parsed.customShayari === 'string' ? parsed.customShayari : base.customShayari,
      finaleVideoUrl:
        typeof parsed.finaleVideoUrl === 'string' ? parsed.finaleVideoUrl : base.finaleVideoUrl,
      videos,
    };
  } catch {
    return null;
  }
}
