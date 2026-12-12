/* ==========================================================================
   DATA: 5 Interactive 3D Sanctuaries + 21 Shrines In Development,
   Patron Saint Icons, Medieval Cities, Pilgrimage Roads & Durham Saints
   ========================================================================== */
(function (global) {
  const P = (global.Peregrinatio = global.Peregrinatio || {});

  /* Unique vector SVG inner markup (24x24 viewBox centered at 0,0) for each patron saint */
  const SAINT_ICONS = {
    dove: '<path d="M-7,2 C-4,-5 2,-6 7,-3 C4,0 5,4 1,5 L-2,3 L-6,6 Z" fill="#f7f1e1" stroke="#2c4c6b" stroke-width="1.2"/><circle cx="4" cy="-2" r="0.9" fill="#2c4c6b"/>',
    saltire: '<path d="M-6,-6 L6,6 M6,-6 L-6,6" stroke="#2c4c6b" stroke-width="2.6" stroke-linecap="round"/><path d="M-6,-6 L6,6 M6,-6 L-6,6" stroke="#e0b44c" stroke-width="0.9" stroke-linecap="round"/>',
    chirho: '<path d="M0,-7 L0,7 M-5,-3 L5,3 M5,-3 L-5,3" stroke="#692842" stroke-width="1.6" stroke-linecap="round"/><path d="M0,-7 C5,-7 5,-1 0,-1" fill="none" stroke="#692842" stroke-width="1.6"/>',
    celticCross: '<circle cx="0" cy="-1" r="4.5" fill="none" stroke="#b88b2e" stroke-width="1.4"/><path d="M0,-8 L0,8 M-6,-1 L6,-1" stroke="#385e47" stroke-width="2.2" stroke-linecap="round"/>',
    crypt: '<path d="M-6,6 L-6,-1 A6,6 0 0,1 6,-1 L6,6 Z" fill="none" stroke="#2c4c6b" stroke-width="1.7"/><path d="M0,-4 L0,5 M-3,0 L3,0" stroke="#b88b2e" stroke-width="1.4"/>',
    cuthbertCross: '<path d="M0,-7 L2.4,-2.4 L7,0 L2.4,2.4 L0,7 L-2.4,2.4 L-7,0 L-2.4,-2.4 Z" fill="#e0b44c" stroke="#b33224" stroke-width="1.1"/><circle cx="0" cy="0" r="1.7" fill="#b33224"/>',
    shamrock: '<circle cx="0" cy="-3.5" r="3" fill="#385e47"/><circle cx="-3.3" cy="1.2" r="3" fill="#385e47"/><circle cx="3.3" cy="1.2" r="3" fill="#385e47"/><path d="M0,3 L0,7.5" stroke="#385e47" stroke-width="1.6" stroke-linecap="round"/>',
    pallium: '<path d="M-5,-6 L0,1 L5,-6 M0,1 L0,7" fill="none" stroke="#2c4c6b" stroke-width="2" stroke-linecap="round"/><circle cx="0" cy="3.5" r="1.2" fill="#b33224"/><circle cx="-3" cy="-3.5" r="1" fill="#b33224"/><circle cx="3" cy="-3.5" r="1" fill="#b33224"/>',
    sanctuary: '<path d="M-6,5 L-6,-2 L0,-6 L6,-2 L6,5 Z" fill="none" stroke="#2c4c6b" stroke-width="1.6"/><path d="M-2.5,5 L-2.5,0 L2.5,0 L2.5,5" fill="#e0b44c" stroke="#2c4c6b" stroke-width="1"/>',
    well: '<path d="M-6,1 Q-3,-2 0,1 T6,1 M-6,5 Q-3,2 0,5 T6,5" fill="none" stroke="#2c4c6b" stroke-width="1.6" stroke-linecap="round"/><path d="M0,-7 C3,-3 3,-1 0,-1 C-3,-1 -3,-3 0,-7 Z" fill="#b33224"/>',
    lily: '<path d="M0,7 L0,-5 M0,0 C-4,-2 -6,-5 -4,-7 C-1,-6 0,-3 0,0 M0,0 C4,-2 6,-5 4,-7 C1,-6 0,-3 0,0" fill="none" stroke="#2c4c6b" stroke-width="1.6" stroke-linecap="round"/><circle cx="0" cy="-6" r="1.4" fill="#e0b44c"/>',
    starMary: '<polygon points="0,-7.5 2,-2 7.5,-2 3,1.5 4.8,7 0,3.6 -4.8,7 -3,1.5 -7.5,-2 -2,-2" fill="#e0b44c" stroke="#692842" stroke-width="1"/>',
    crownAbbess: '<path d="M-6,4 L-7,-3 L-3,0 L0,-5 L3,0 L7,-3 L6,4 Z" fill="#e0b44c" stroke="#2c4c6b" stroke-width="1.2"/><line x1="-6" y1="6.5" x2="6" y2="6.5" stroke="#2c4c6b" stroke-width="1.5"/>',
    davidCross: '<path d="M0,-7.5 L0,7.5 M-6.5,0 L6.5,0" stroke="#e0b44c" stroke-width="2.8" stroke-linecap="round"/><path d="M0,-7.5 L0,7.5 M-6.5,0 L6.5,0" stroke="#241c15" stroke-width="0.9"/>',
    palmSword: '<path d="M-5,6 L5,-6 M2,-6 L5,-6 L5,-3" fill="none" stroke="#b33224" stroke-width="1.7" stroke-linecap="round"/><path d="M-4,-5 C1,-2 4,2 5,6" fill="none" stroke="#385e47" stroke-width="1.7" stroke-linecap="round"/>',
    ringCrown: '<circle cx="0" cy="2" r="4.5" fill="none" stroke="#e0b44c" stroke-width="2"/><polygon points="0,-7 2.5,-3.5 -2.5,-3.5" fill="#b33224"/>',
    mitreRain: '<path d="M-5,4 L0,-6 L5,4 Z" fill="#2c4c6b" stroke="#e0b44c" stroke-width="1.2"/><circle cx="-4" cy="7" r="1" fill="#2c4c6b"/><circle cx="0" cy="7.5" r="1" fill="#2c4c6b"/><circle cx="4" cy="7" r="1" fill="#2c4c6b"/>',
    chalice: '<path d="M-5,-6 L5,-6 C5,0 2,2 0,2 C-2,2 -5,0 -5,-6 Z M0,2 L0,6 M-4,6 L4,6" fill="#e0b44c" stroke="#692842" stroke-width="1.2"/>',
    scapular: '<rect x="-4.5" y="-5.5" width="9" height="11" rx="1" fill="#6d4f37" stroke="#e0b44c" stroke-width="1.2"/><path d="M0,-3 L0,3 M-2.5,0 L2.5,0" stroke="#e0b44c" stroke-width="1.2"/>',
    tudorRose: '<circle cx="0" cy="0" r="5.8" fill="#b33224" stroke="#e0b44c" stroke-width="1.2"/><circle cx="0" cy="0" r="3.2" fill="#f7f1e1" stroke="#e0b44c" stroke-width="0.9"/><circle cx="0" cy="0" r="1.3" fill="#e0b44c"/>',
    becket: '<path d="M-5,3 L0,-6 L5,3 Z" fill="#b33224" stroke="#e0b44c" stroke-width="1.2"/><line x1="-6" y1="6" x2="6" y2="-2" stroke="#241c15" stroke-width="1.6" stroke-linecap="round"/>'
  };

  /* 5 Interactive 3D Sanctuaries + 21 Shrines In Development */
  const SHRINES = [
    {
      id: 'iona',
      name: 'Iona Abbey',
      region: 'Isle of Iona, Argyll & Bute, Scotland',
      coords: '56.3346° N, 6.3917° W',
      tradition: 'Celtic / Early Monastic',
      dedication: 'St Columba of Iona (Colum Cille)',
      founded: 'AD 563',
      icon: 'dove',
      status: 'development',
      x: 342, y: 406,
      summary: 'Founded by St Columba in AD 563, Iona became the radiant cradle of Gaelic monasticism, missionary outreach to Northumbria, and Insular manuscript illumination.',
      history: 'Crossing from Ireland with twelve companions, Columba established a monastic community whose scriptorium helped shape the Insular gospel tradition. Destroyed repeatedly by Viking raids and rebuilt as a Benedictine abbey around 1200, Iona endures as an ecumenical sanctuary of prayer and pilgrimage.',
      quote: 'Be Thou a bright flame before me, be Thou a guiding star above me. — Attributed to St Columba'
    },
    {
      id: 'standrews',
      name: 'St Andrews Cathedral',
      region: 'Fife, Scotland',
      coords: '56.3396° N, 2.7879° W',
      tradition: 'Celtic / Medieval Catholic',
      dedication: 'St Andrew the Apostle',
      founded: 'c. 1158 (shrine earlier)',
      icon: 'saltire',
      status: 'development',
      x: 562, y: 416,
      summary: 'Scotland’s greatest medieval cathedral, housing relics of St Andrew the Apostle and drawing pilgrims from across Northern Europe.',
      history: 'Venerated since Pictish times as Kinrymont, St Andrews became the ecclesiastical capital of medieval Scotland. Its colossal Romanesque and Gothic cathedral—once over 119 metres long—stood above the North Sea until the Scottish Reformation of 1559.',
      quote: 'O good Cross, made beautiful by the limbs of the Lord. — Passio Sancti Andreae'
    },
    {
      id: 'whithorn',
      name: 'Whithorn Priory',
      region: 'Dumfries & Galloway, Scotland',
      coords: '54.7327° N, 4.4178° W',
      tradition: 'Celtic / Early Monastic',
      dedication: 'St Ninian (Candida Casa)',
      founded: 'Late 4th / 5th century',
      icon: 'chirho',
      status: 'development',
      x: 454, y: 586,
      summary: 'Site of St Ninian’s Candida Casa (“Shining White House”), among the earliest documented Christian foundations in Scotland.',
      history: 'Recorded by the Venerable Bede as a stone church dedicated to St Martin of Tours, Whithorn grew into a royal pilgrimage shrine frequented by Scottish monarchs including King James IV, who journeyed there on foot.',
      quote: 'A church of stone, built in a manner unusual among the Britons, called Candida Casa. — Bede, Historia Ecclesiastica III.4'
    },
    {
      id: 'lindisfarne',
      name: 'Holy Island of Lindisfarne',
      region: 'Northumberland, England',
      coords: '55.6691° N, 1.8007° W',
      tradition: 'Celtic / Early Monastic',
      dedication: 'St Aidan, St Cuthbert & the Lindisfarne Gospels',
      founded: 'AD 635',
      icon: 'celticCross',
      status: 'active',
      has3D: true,
      x: 622, y: 498,
      summary: 'Founded from Iona by St Aidan at King Oswald’s invitation; birthplace of the Lindisfarne Gospels and St Cuthbert’s first resting place.',
      history: 'Cut off twice daily by the North Sea tides, Lindisfarne was the spiritual dynamo of Anglo-Saxon Northumbria. Here Eadfrith illuminated the Lindisfarne Gospels in honour of God and St Cuthbert around AD 700, uniting Celtic knotwork, Anglo-Saxon metalwork motifs, and Mediterranean script.',
      quote: 'Eadfrith, Bishop of the Lindisfarne Church, originally wrote this book for God and for St Cuthbert. — Colophon of the Lindisfarne Gospels'
    },
    {
      id: 'hexham',
      name: 'Hexham Abbey',
      region: 'Northumberland, England',
      coords: '54.9714° N, 2.1021° W',
      tradition: 'Anglican / Early Monastic',
      dedication: 'St Andrew & St Wilfrid',
      founded: 'AD 674',
      icon: 'crypt',
      status: 'development',
      x: 598, y: 562,
      summary: 'Built by St Wilfrid from reused Roman stones of Hadrian’s Wall; preserves one of the finest surviving Anglo-Saxon relic crypts in Britain.',
      history: 'Dedicated to St Andrew, Wilfrid’s basilica astonished contemporaries for its subterranean stone chambers and spiral staircases. The seventh-century crypt still survives beneath the abbey choir alongside the Anglo-Saxon Frith Stool of sanctuary.',
      quote: 'No house this side of the Alps was built on such a scale. — Stephen of Ripon, Life of Wilfrid'
    },
    {
      id: 'durham',
      name: 'Durham Cathedral',
      region: 'Durham, England',
      coords: '54.7732° N, 1.5764° W',
      tradition: 'Anglican / Benedictine Heritage',
      dedication: 'Christ, Blessed Mary the Virgin & St Cuthbert of Durham',
      founded: 'AD 995 (Cathedral begun 1093)',
      icon: 'cuthbertCross',
      status: 'active',
      has3D: true,
      x: 638, y: 596,
      summary: 'Crowning a rocky bend of the River Wear, Durham enshrines St Cuthbert behind the High Altar and the Venerable Bede in the western Galilee Chapel.',
      history: 'Following the wanderings of St Cuthbert’s community from Lindisfarne, the Norman cathedral begun in 1093 pioneered high stone rib-vaulting across Europe. Click below to enter the full-viewport interactive 3D sanctuary and walk the nave and cloisters.',
      quote: 'Always keep peace and divine charity among yourselves. — Last words of St Cuthbert'
    },
    {
      id: 'downpatrick',
      name: 'Down Cathedral',
      region: 'Downpatrick, County Down, Northern Ireland',
      coords: '54.3270° N, 5.7192° W',
      tradition: 'Celtic / Anglican',
      dedication: 'St Patrick, St Brigid & St Columba',
      founded: '5th century tradition (Abbey 1183)',
      icon: 'shamrock',
      status: 'development',
      x: 344, y: 632,
      summary: 'Standing on the Hill of Down in Ulster, traditionally revered as the burial hill of St Patrick alongside St Brigid and St Columba.',
      history: 'From the early monastic church at Saul nearby to the Benedictine abbey established by John de Courcy in 1183, Downpatrick became Ulster’s foremost pilgrimage hill, marked today by a massive Mourne granite slab inscribed “PATRIC”.',
      quote: 'Christ with me, Christ before me, Christ behind me, Christ in me. — Lorica of St Patrick'
    },
    {
      id: 'york',
      name: 'York Minster',
      region: 'York, North Yorkshire, England',
      coords: '53.9623° N, 1.0819° W',
      tradition: 'Anglican',
      dedication: 'St Peter & Shrine of St William of York',
      founded: 'AD 627 (Gothic Minster begun c. 1220)',
      icon: 'pallium',
      status: 'active',
      has3D: true,
      x: 678, y: 684,
      summary: 'Seat of the Northern Province, enshrining twelfth-century Archbishop St William FitzHerbert amidst Europe’s greatest expanse of medieval stained glass.',
      history: 'Where King Edwin of Northumbria was baptised by St Paulinus in AD 627, the present Gothic Minster rose over two and a half centuries. Its Great East Window and St William Window recount salvation history and the miracles of York’s patron archbishop.',
      quote: 'In Thy light shall we see light. — Psalm 36:9'
    },
    {
      id: 'beverley',
      name: 'Beverley Minster',
      region: 'Beverley, East Riding of Yorkshire, England',
      coords: '53.8391° N, 0.4244° W',
      tradition: 'Anglican',
      dedication: 'St John of Beverley',
      founded: 'c. AD 700',
      icon: 'sanctuary',
      status: 'development',
      x: 726, y: 706,
      summary: 'Gothic masterpiece housing the tomb of St John of Beverley—teacher of Bede—and famed across medieval England for its sanctuary right.',
      history: 'Founded by St John, Bishop of Hexham and York, Beverley Minster became a celebrated royal pilgrimage site after King Athelstan and later King Henry V attributed victory at Agincourt to St John’s intercession.',
      quote: 'He was a man of deep holiness, remembered by his disciple Bede for charity and healing.'
    },
    {
      id: 'holywell',
      name: "St Winefride's Well",
      region: 'Holywell, Flintshire, Wales',
      coords: '53.2775° N, 3.2244° W',
      tradition: 'Catholic',
      dedication: 'St Winefride (Gwenffrewi), Virgin & Martyr',
      founded: '7th century (Well-house c. 1500)',
      icon: 'well',
      status: 'development',
      x: 526, y: 762,
      summary: 'A healing spring enclosed by a splendid late-Gothic vaulted well-house, notable for unbroken pilgrimage across more than thirteen centuries.',
      history: 'According to medieval Welsh tradition, the spring burst forth where the seventh-century martyr Winefride was struck down and restored to life through St Beuno’s prayers. Even after the Reformation, pilgrims continued to gather quietly at its waters.',
      quote: 'Fons vitae: a spring of living water rising in witness to steadfast faith.'
    },
    {
      id: 'walsingham-anglican',
      name: 'Shrine of Our Lady of Walsingham',
      region: 'Little Walsingham, Norfolk, England',
      coords: '52.8935° N, 0.8737° E',
      tradition: 'Anglican',
      dedication: 'Our Lady of Walsingham (The Holy House)',
      founded: 'AD 1061 (Restored 1931)',
      icon: 'lily',
      status: 'development',
      x: 824, y: 822,
      summary: 'Rooted in Richeldis de Faverches’s 1061 vision of the Holy House of Nazareth, earning medieval England the title “Our Lady’s Dowry”.',
      history: 'Second only to Canterbury among medieval English shrines, Walsingham welcomed kings, peasants, and Erasmus alike before its destruction in 1538. Restored in the twentieth century, it draws pilgrims to the Holy House and well for healing and prayer.',
      quote: 'Look upon the Incarnation: here the Word was made flesh and dwelt among us.'
    },
    {
      id: 'slipper-chapel',
      name: 'Slipper Chapel (Catholic National Shrine)',
      region: 'Houghton St Giles, Norfolk, England',
      coords: '52.8758° N, 0.8691° E',
      tradition: 'Catholic',
      dedication: 'St Catherine of Alexandria & Our Lady of Walsingham',
      founded: 'c. 1340',
      icon: 'starMary',
      status: 'development',
      x: 816, y: 846,
      summary: 'Fourteenth-century wayside chapel where medieval pilgrims removed their shoes before walking the final Holy Mile barefoot into Walsingham.',
      history: 'Surviving the Dissolution as a barn and forge, the Decorated Gothic chapel was restored in 1897 and designated the Catholic National Shrine of Our Lady in 1934.',
      quote: 'Put off thy shoes from off thy feet, for the place whereon thou standest is holy ground.'
    },
    {
      id: 'ely',
      name: 'Ely Cathedral',
      region: 'Ely, Cambridgeshire, England',
      coords: '52.3986° N, 0.2642° E',
      tradition: 'Anglican',
      dedication: 'The Holy Trinity & St Etheldreda (Æthelthryth)',
      founded: 'AD 673',
      icon: 'crownAbbess',
      status: 'development',
      x: 774, y: 888,
      summary: '“The Ship of the Fens”, crowned by its matchless fourteenth-century timber Octagon Lantern above the monastery founded by St Etheldreda.',
      history: 'Queen Æthelthryth founded a double monastery on the Isle of Ely in AD 673. Her incorrupt shrine drew centuries of pilgrims across the marshland causeways, funding one of medieval England’s boldest feats of engineering.',
      quote: 'Rising above the flat Fens like a vessel of stone sailing toward heaven.'
    },
    {
      id: 'kingscollege',
      name: "King's College Chapel",
      region: 'Cambridge, Cambridgeshire, England',
      coords: '52.2048° N, 0.1165° E',
      tradition: 'Anglican (Choral Foundation)',
      dedication: 'Our Lady & St Nicholas (Founded by King Henry VI)',
      founded: 'AD 1446 (Completed 1515)',
      icon: 'tudorRose',
      status: 'active',
      has3D: true,
      x: 758, y: 922,
      summary: 'Masterwork of English Perpendicular Gothic crowned by the world’s largest fan vault, 26 Renaissance Flemish stained-glass windows, and Rubens’s Adoration of the Magi.',
      history: 'Founded by King Henry VI in 1446 and brought to completion under Henry VII and Henry VIII, the twelve-bay chapel rises above the River Cam as a radiant vessel of light and daily choral worship.',
      quote: 'Tax not the royal Saint with vain expense, with ill-matched aims the Architect who planned. — William Wordsworth'
    },
    {
      id: 'stdavids',
      name: 'St Davids Cathedral',
      region: 'St Davids, Pembrokeshire, Wales',
      coords: '51.8820° N, 5.2683° W',
      tradition: 'Celtic / Anglican',
      dedication: 'St David (Dewi Sant), Patron of Wales',
      founded: '6th century',
      icon: 'davidCross',
      status: 'development',
      x: 378, y: 940,
      summary: 'Tucked in the sheltered valley of Glyn Rhosyn on the western tip of Wales; medieval Christendom reckoned two pilgrimages here equal to one to Rome.',
      history: 'St David established an austere monastic community living on bread, herbs, and water. The purple-sandstone cathedral begun in 1181 still houses his restored medieval shrine beside the ruins of the Bishop’s Palace.',
      quote: 'Be joyful, keep the faith, and do the little things that you have heard and seen with me. — St David'
    },
    {
      id: 'stalbans',
      name: 'St Albans Cathedral',
      region: 'St Albans, Hertfordshire, England',
      coords: '51.7506° N, 0.3422° W',
      tradition: 'Anglican',
      dedication: 'St Alban, Protomartyr of Britain',
      founded: 'c. AD 300 site (Abbey AD 793)',
      icon: 'palmSword',
      status: 'development',
      x: 732, y: 966,
      summary: 'Built of Roman bricks from Verulamium on the hill where Britain’s first recorded Christian martyr gave his life to shelter a fugitive priest.',
      history: 'Venerated since late antiquity and visited by St Germanus of Auxerre in AD 429, St Albans preserves England’s longest medieval nave and a reassembled fourteenth-century Purbeck marble pedestal shrine.',
      quote: 'I worship and adore the true and living God who created all things. — Passion of St Alban (Bede, HE I.7)'
    },
    {
      id: 'westminster',
      name: 'Westminster Abbey',
      region: 'Westminster, London, England',
      coords: '51.4993° N, 0.1273° W',
      tradition: 'Anglican (Royal Peculiar)',
      dedication: 'St Peter & Shrine of St Edward the Confessor',
      founded: 'AD 960 / 1065 (Rebuilt 1245)',
      icon: 'ringCrown',
      status: 'development',
      x: 746, y: 1004,
      summary: 'Centred on the jewel-like Cosmati mosaic shrine of King Edward the Confessor, the only major medieval saint’s tomb in England to retain its relics.',
      history: 'Rebuilt by King Henry III in French Rayonnant Gothic specifically to honour St Edward, the abbey unites royal coronation liturgy with Benedictine pilgrimage around the Confessor’s Chapel.',
      quote: 'Domine, dirige nos — Lord, guide us.'
    },
    {
      id: 'winchester',
      name: 'Winchester Cathedral',
      region: 'Winchester, Hampshire, England',
      coords: '51.0606° N, 1.3131° W',
      tradition: 'Anglican',
      dedication: 'The Holy Trinity, St Peter, St Paul & St Swithun',
      founded: 'AD 648 (Cathedral begun 1079)',
      icon: 'mitreRain',
      status: 'development',
      x: 662, y: 1054,
      summary: 'Ancient Wessex seat housing the shrine of humble ninth-century Bishop St Swithun and the starting point of the Pilgrims’ Way to Canterbury.',
      history: 'Bishop Swithun asked to be buried outdoors where passers-by might tread and rain fall upon his grave; his translation inside the Old Minster in 971 sparked an immense medieval pilgrimage cult.',
      quote: 'Blessed are the meek, for they shall inherit the earth.'
    },
    {
      id: 'glastonbury',
      name: 'Glastonbury Abbey',
      region: 'Glastonbury, Somerset, England',
      coords: '51.1476° N, 2.7146° W',
      tradition: 'Celtic / Benedictine Heritage',
      dedication: 'St Mary the Virgin, St Patrick & St Dunstan',
      founded: 'Early Christian / 7th century',
      icon: 'chalice',
      status: 'development',
      x: 562, y: 1044,
      summary: 'The evocative ruins of Britain’s most storied early abbey, shaped by St Dunstan’s tenth-century monastic reform and legends of the earliest British Church.',
      history: 'Revered across medieval Europe as the “Old Church” of wattle dedicated to the Virgin Mary, Glastonbury rose to unmatched splendour before the martyrdom of its last abbot, Blessed Richard Whiting, in 1539.',
      quote: 'From ancient wattle to vaulted choir, a witness to Christ’s first planting in Britain.'
    },
    {
      id: 'aylesford',
      name: 'Aylesford Priory (The Friars)',
      region: 'Aylesford, Kent, England',
      coords: '51.2981° N, 0.4712° E',
      tradition: 'Catholic',
      dedication: 'Our Lady of Mount Carmel & St Simon Stock',
      founded: 'AD 1242 (Restored 1949)',
      icon: 'scapular',
      status: 'development',
      x: 794, y: 1030,
      summary: 'First Carmelite priory founded in Europe after the order’s arrival from the Holy Land, intimately linked with St Simon Stock.',
      history: 'Returned to the Carmelite friars in 1949 after four centuries of private ownership, Aylesford’s medieval courtyards and open-air pilgrimage shrine stand beside the River Medway along the road to Canterbury.',
      quote: 'Flos Carmeli, vitis florigera — Flower of Carmel, blossoming vine.'
    },
    {
      id: 'canterbury',
      name: 'Canterbury Cathedral',
      region: 'Canterbury, Kent, England',
      coords: '51.2797° N, 1.0828° E',
      tradition: 'Anglican',
      dedication: 'Christ Church & Shrine of St Thomas Becket',
      founded: 'AD 597 (St Augustine)',
      icon: 'becket',
      status: 'active',
      has3D: true,
      x: 846, y: 1036,
      summary: 'Mother church of English Christianity founded by St Augustine in AD 597 and Europe’s foremost medieval pilgrimage goal after Thomas Becket’s martyrdom in 1170.',
      history: 'Immortalised by Geoffrey Chaucer’s pilgrims, the Trinity Chapel shrine of St Thomas Becket was destroyed in 1538; today a single burning candle marks the place where pilgrims knelt for nearly four centuries.',
      quote: 'For the name of Jesus and the protection of the Church, I am ready to embrace death. — St Thomas Becket'
    },

    /* ---------------- ADDITIONAL SHRINES IN DEVELOPMENT ---------------- */
    {
      id: 'glasgow',
      name: 'Glasgow Cathedral',
      region: 'Glasgow, Scotland',
      coords: '55.8629° N, 4.2346° W',
      tradition: 'Celtic / Medieval Heritage',
      dedication: 'St Mungo (Kentigern)',
      founded: '6th century (Cathedral 1136)',
      status: 'development',
      x: 468, y: 472,
      summary: 'Development slot reserved for the Lower Church shrine of St Mungo and the sole medieval mainland Scottish cathedral to survive the Reformation intact.'
    },
    {
      id: 'bardsey',
      name: 'Bardsey Island (Ynys Enlli)',
      region: 'Gwynedd, Wales',
      coords: '52.7628° N, 4.7875° W',
      tradition: 'Celtic / Early Monastic',
      dedication: 'St Cadfan & the Twenty Thousand Saints',
      founded: '6th century',
      status: 'development',
      x: 410, y: 822,
      summary: 'Development slot reserved for the remote tidal island off the Llŷn Peninsula revered in Welsh tradition as the burial ground of twenty thousand saints.'
    },
    {
      id: 'burystedmunds',
      name: 'Bury St Edmunds Abbey',
      region: 'Suffolk, England',
      coords: '52.2442° N, 0.7176° E',
      tradition: 'Benedictine Heritage',
      dedication: 'St Edmund, King & Martyr',
      founded: 'c. AD 903',
      status: 'development',
      x: 814, y: 906,
      summary: 'Development slot reserved for the great royal abbey enshrining King Edmund of East Anglia, martyred in AD 869.'
    },
    {
      id: 'worcester',
      name: 'Worcester Cathedral',
      region: 'Worcestershire, England',
      coords: '52.1887° N, 2.2206° W',
      tradition: 'Anglican',
      dedication: 'Christ & St Mary; Shrines of St Oswald & St Wulfstan',
      founded: 'AD 680 (Cathedral begun 1084)',
      status: 'development',
      x: 602, y: 906,
      summary: 'Development slot reserved for the Severn-side cathedral preserving St Wulfstan’s Norman crypt and medieval shrine heritage.'
    },
    {
      id: 'chichester',
      name: 'Chichester Cathedral',
      region: 'West Sussex, England',
      coords: '50.8365° N, 0.7805° W',
      tradition: 'Anglican',
      dedication: 'The Holy Trinity & Shrine of St Richard of Chichester',
      founded: 'AD 1075',
      status: 'development',
      x: 706, y: 1086,
      summary: 'Development slot reserved for the Sussex cathedral honouring Bishop St Richard (“To see Thee more clearly, love Thee more dearly, follow Thee more nearly”).'
    }
  ];

  const MEDIEVAL_CITIES = [
    { name: 'Edinburgh', x: 528, y: 462 },
    { name: 'Carlisle', x: 540, y: 584 },
    { name: 'York', x: 695, y: 696 },
    { name: 'Chester', x: 556, y: 760 },
    { name: 'Lincoln', x: 726, y: 786 },
    { name: 'Norwich', x: 856, y: 846 },
    { name: 'Oxford', x: 668, y: 954 },
    { name: 'Bristol', x: 572, y: 1004 },
    { name: 'London', x: 762, y: 992 },
    { name: 'Winchester', x: 682, y: 1066 }
  ];

  const DURHAM_SAINTS = {
    cuthbert: {
      name: 'St Cuthbert of Lindisfarne & Durham',
      era: 'c. AD 634 – 687 · Bishop & Hermit of Farne',
      bio: 'Shepherd of Lauderdale turned monk of Melrose, Prior and Bishop of Lindisfarne, and solitary on Inner Farne. Known for deep compassion, gentle kinship with sea creatures, and tireless preaching across Northumbria, his incorrupt body was carried from Viking raids until resting permanently at Durham in AD 995.',
      quotes: [
        {
          text: 'Always keep peace and divine charity among yourselves; when necessity requires you to take counsel about your state, see that you are of one mind.',
          source: 'Bede, Life of St Cuthbert, ch. 39'
        },
        {
          text: 'Know and remember that if necessity shall ever compel you out of two evils to choose one, I had much rather that you should dig up my bones from their grave and depart, than consent to the iniquity of schismatics.',
          source: 'Bede, Life of St Cuthbert, ch. 39'
        },
        {
          text: 'Do not fear; no one who trusts in the Lord and serves Him faithfully is ever forsaken by His providence.',
          source: 'Anonymous Life of St Cuthbert'
        }
      ]
    },
    bede: {
      name: 'The Venerable St Bede',
      era: 'c. AD 672 – 735 · Monk of Wearmouth-Jarrow & Doctor of the Church',
      bio: 'Entered Wearmouth monastery at age seven and devoted his entire life to Scripture, liturgy, astronomy, music, and history. Author of the Ecclesiastical History of the English People, his relics were brought to Durham in the eleventh century and rest in the Galilee Chapel beneath the words: “Christ is the Morning Star.”',
      quotes: [
        {
          text: 'Christ is the Morning Star, who when the night of this world is past, brings to His saints the promise of the light of life, and opens everlasting day.',
          source: 'Bede, Commentary on Revelation (inscribed above his tomb in Durham)'
        },
        {
          text: 'I have always taken delight in learning, or teaching, or writing.',
          source: 'Bede, Historia Ecclesiastica Gentis Anglorum, V.24'
        },
        {
          text: 'Glory be to the Father, and to the Son, and to the Holy Spirit — as he named the Holy Spirit, he breathed his last upon the floor of his cell.',
          source: 'Cuthbert of Jarrow, Letter on the Death of Bede (Ascension Eve, 735)'
        }
      ]
    }
  };

  P.DATA = {
    SAINT_ICONS,
    SHRINES,
    MEDIEVAL_CITIES,
    DURHAM_SAINTS,
    getShrineById: function (id) {
      return SHRINES.find(function (s) { return s.id === id; }) || null;
    }
  };
})(window);
