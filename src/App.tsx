import { useState, useEffect } from "react";

declare global {
  interface Window {
    storage?: { get: (key: string) => Promise<{ value: string } | null>; set: (key: string, value: string) => Promise<void> };
  }
}

type Word = { id: number; fi: string; en: string; si: string; cat: string; ex?: string; exEn?: string };

const CATEGORIES = ["All","Greetings","Pronouns","Numbers","Verbs","Nouns","Adjectives","Time","Connectives"];

const WORDS = [
  // GREETINGS (1-20)
  {id:1,fi:"hei",en:"hello",si:"හෙලෝ",cat:"Greetings",ex:"Hei! Kuinka voit?",exEn:"Hello! How are you?"},
  {id:2,fi:"moi",en:"hi",si:"හායි",cat:"Greetings",ex:"Moi, olen Matti.",exEn:"Hi, I am Matti."},
  {id:3,fi:"kiitos",en:"thank you",si:"ස්තූතියි",cat:"Greetings",ex:"Kiitos paljon!",exEn:"Thank you very much!"},
  {id:4,fi:"ole hyvä",en:"you're welcome / here you are",si:"ස්තූතියි කියන්න දෙයක් නැහැ / මෙන්න",cat:"Greetings",ex:"Ole hyvä!",exEn:"You're welcome!"},
  {id:5,fi:"anteeksi",en:"sorry / excuse me",si:"සමාවෙන්න",cat:"Greetings",ex:"Anteeksi, missä on pankki?",exEn:"Excuse me, where is the bank?"},
  {id:6,fi:"näkemiin",en:"goodbye",si:"ආයුබෝවන්/ගිහින් එන්නම්",cat:"Greetings",ex:"Näkemiin! Huomiseen!",exEn:"Goodbye! See you tomorrow!"},
  {id:7,fi:"hei hei",en:"bye bye",si:"බායි බායි",cat:"Greetings"},
  {id:8,fi:"hyvää huomenta",en:"good morning",si:"සුභ උදෑසනක්",cat:"Greetings",ex:"Hyvää huomenta! Nukuitko hyvin?",exEn:"Good morning! Did you sleep well?"},
  {id:9,fi:"hyvää päivää",en:"good day",si:"සුභ දිනයක්",cat:"Greetings"},
  {id:10,fi:"hyvää iltaa",en:"good evening",si:"සුභ සැන්දෑවක්",cat:"Greetings"},
  {id:11,fi:"hyvää yötä",en:"good night",si:"සුභ රාත්‍රියක්",cat:"Greetings",ex:"Hyvää yötä! Nuku hyvin!",exEn:"Good night! Sleep well!"},
  {id:12,fi:"tervetuloa",en:"welcome",si:"ආදරයෙන් පිළිගනිමු",cat:"Greetings",ex:"Tervetuloa Suomeen!",exEn:"Welcome to Finland!"},
  {id:13,fi:"kuinka voit",en:"how are you",si:"ඔබ කොහොමද",cat:"Greetings",ex:"Kuinka voit tänään?",exEn:"How are you today?"},
  {id:14,fi:"hyvin, kiitos",en:"fine, thank you",si:"හොඳයි, ස්තූතියි",cat:"Greetings",ex:"Hyvin, kiitos. Entä sinä?",exEn:"Fine, thank you. And you?"},
  {id:15,fi:"kyllä",en:"yes",si:"ඔව්",cat:"Greetings",ex:"Kyllä, se on oikein.",exEn:"Yes, that is correct."},
  {id:16,fi:"ei",en:"no / not",si:"නෑ",cat:"Greetings",ex:"Ei, en tiedä.",exEn:"No, I don't know."},
  {id:17,fi:"ole kiltti",en:"please",si:"කරුණාකර",cat:"Greetings",ex:"Ole kiltti, auta minua.",exEn:"Please, help me."},
  {id:18,fi:"Suomi",en:"Finland",si:"ෆින්ලන්තය",cat:"Greetings",ex:"Minä asun Suomessa.",exEn:"I live in Finland."},
  {id:19,fi:"suomalainen",en:"Finnish / Finn",si:"ෆින්ලන්ත / ෆින්ලන්ත ජාතිකයා",cat:"Greetings",ex:"Olen suomalainen.",exEn:"I am Finnish."},
  {id:20,fi:"kieli",en:"language",si:"භාෂාව",cat:"Greetings",ex:"Suomen kieli on kaunis.",exEn:"The Finnish language is beautiful."},
  // PRONOUNS (21-35)
  {id:21,fi:"minä",en:"I",si:"මම",cat:"Pronouns",ex:"Minä olen opiskelija.",exEn:"I am a student."},
  {id:22,fi:"sinä",en:"you",si:"ඔබ",cat:"Pronouns",ex:"Sinä olet ystävä.",exEn:"You are a friend."},
  {id:23,fi:"hän",en:"he / she",si:"ඔහු / ඇය",cat:"Pronouns",ex:"Hän on opettaja.",exEn:"He/She is a teacher."},
  {id:24,fi:"me",en:"we",si:"අපි",cat:"Pronouns",ex:"Me asumme Helsingissä.",exEn:"We live in Helsinki."},
  {id:25,fi:"te",en:"you (plural)",si:"ඔබලා",cat:"Pronouns"},
  {id:26,fi:"he",en:"they",si:"ඔවුන්",cat:"Pronouns",ex:"He tulevat huomenna.",exEn:"They are coming tomorrow."},
  {id:27,fi:"se",en:"it",si:"එය",cat:"Pronouns",ex:"Se on hyvä idea.",exEn:"It is a good idea."},
  {id:28,fi:"tämä",en:"this",si:"මේ",cat:"Pronouns",ex:"Tämä on minun kirjani.",exEn:"This is my book."},
  {id:29,fi:"tuo",en:"that",si:"ඒ",cat:"Pronouns",ex:"Tuo auto on uusi.",exEn:"That car is new."},
  {id:30,fi:"mikä",en:"what",si:"මොකක්ද",cat:"Pronouns",ex:"Mikä se on?",exEn:"What is it?"},
  {id:31,fi:"missä",en:"where",si:"කොහෙද",cat:"Pronouns",ex:"Missä sinä asut?",exEn:"Where do you live?"},
  {id:32,fi:"milloin",en:"when",si:"කවදාද",cat:"Pronouns",ex:"Milloin tulet?",exEn:"When are you coming?"},
  {id:33,fi:"miksi",en:"why",si:"ඇයි",cat:"Pronouns",ex:"Miksi sinä itket?",exEn:"Why are you crying?"},
  {id:34,fi:"kuka",en:"who",si:"කවුද",cat:"Pronouns",ex:"Kuka olet sinä?",exEn:"Who are you?"},
  {id:35,fi:"kuinka paljon",en:"how much",si:"කොච්චරද / කීයද",cat:"Pronouns",ex:"Kuinka paljon tämä maksaa?",exEn:"How much does this cost?"},
  // NUMBERS (36-50)
  {id:36,fi:"yksi",en:"one",si:"එකක්",cat:"Numbers",ex:"Minulla on yksi koira.",exEn:"I have one dog."},
  {id:37,fi:"kaksi",en:"two",si:"දෙකක්",cat:"Numbers",ex:"Kaksi kahvia, kiitos.",exEn:"Two coffees, please."},
  {id:38,fi:"kolme",en:"three",si:"තුනක්",cat:"Numbers"},
  {id:39,fi:"neljä",en:"four",si:"හතරක්",cat:"Numbers",ex:"Perheessäni on neljä henkilöä.",exEn:"There are four people in my family."},
  {id:40,fi:"viisi",en:"five",si:"පහක්",cat:"Numbers"},
  {id:41,fi:"kuusi",en:"six",si:"හයක්",cat:"Numbers"},
  {id:42,fi:"seitsemän",en:"seven",si:"හතක්",cat:"Numbers"},
  {id:43,fi:"kahdeksan",en:"eight",si:"අටක්",cat:"Numbers"},
  {id:44,fi:"yhdeksän",en:"nine",si:"නවයක්",cat:"Numbers"},
  {id:45,fi:"kymmenen",en:"ten",si:"දහයක්",cat:"Numbers",ex:"Kymmenen euroa.",exEn:"Ten euros."},
  {id:46,fi:"kaksikymmentä",en:"twenty",si:"විස්සක්",cat:"Numbers"},
  {id:47,fi:"sata",en:"hundred",si:"සියයක්",cat:"Numbers"},
  {id:48,fi:"tuhat",en:"thousand",si:"දහසක්",cat:"Numbers"},
  {id:49,fi:"ensimmäinen",en:"first",si:"පළමු",cat:"Numbers"},
  {id:50,fi:"toinen",en:"second / another",si:"දෙවන / තවත්",cat:"Numbers",ex:"Toinen kahvi, kiitos.",exEn:"Another coffee, please."},
  // VERBS (51-100)
  {id:51,fi:"olla",en:"to be",si:"වෙනවා",cat:"Verbs",ex:"Minä olen onnellinen.",exEn:"I am happy."},
  {id:52,fi:"tehdä",en:"to do / make",si:"කරනවා",cat:"Verbs",ex:"Mitä sinä teet?",exEn:"What are you doing?"},
  {id:53,fi:"sanoa",en:"to say",si:"කියනවා",cat:"Verbs",ex:"Hän sanoo kiitos.",exEn:"He/She says thank you."},
  {id:54,fi:"mennä",en:"to go",si:"යනවා",cat:"Verbs",ex:"Minä menen kauppaan.",exEn:"I go to the store."},
  {id:55,fi:"tulla",en:"to come",si:"එනවා",cat:"Verbs",ex:"Tule tänne!",exEn:"Come here!"},
  {id:56,fi:"nähdä",en:"to see",si:"දකිනවා",cat:"Verbs",ex:"Näen sinut.",exEn:"I see you."},
  {id:57,fi:"antaa",en:"to give",si:"දෙනවා",cat:"Verbs",ex:"Anna minulle vettä.",exEn:"Give me some water."},
  {id:58,fi:"ottaa",en:"to take / have",si:"ගන්නවා",cat:"Verbs",ex:"Otan kahvia.",exEn:"I'll have coffee."},
  {id:59,fi:"tietää",en:"to know",si:"දන්නවා",cat:"Verbs",ex:"En tiedä.",exEn:"I don't know."},
  {id:60,fi:"haluta",en:"to want",si:"අවශ්‍ය වෙනවා / කැමති වෙනවා",cat:"Verbs",ex:"Haluan oppia suomea.",exEn:"I want to learn Finnish."},
  {id:61,fi:"voida",en:"can / be able to",si:"පුළුවන්",cat:"Verbs",ex:"Voin auttaa sinua.",exEn:"I can help you."},
  {id:62,fi:"pitää",en:"to like / must",si:"කැමතියි / කළ යුතුයි",cat:"Verbs",ex:"Pidän kahvista.",exEn:"I like coffee."},
  {id:63,fi:"saada",en:"to get / receive",si:"ලැබෙනවා",cat:"Verbs",ex:"Sain kirjeen.",exEn:"I received a letter."},
  {id:64,fi:"ajatella",en:"to think",si:"හිතනවා",cat:"Verbs",ex:"Ajattelen sinua.",exEn:"I think of you."},
  {id:65,fi:"lukea",en:"to read",si:"කියවනවා",cat:"Verbs",ex:"Luen kirjaa.",exEn:"I am reading a book."},
  {id:66,fi:"kirjoittaa",en:"to write",si:"ලියනවා",cat:"Verbs",ex:"Kirjoitan viestin.",exEn:"I write a message."},
  {id:67,fi:"puhua",en:"to speak",si:"කතා කරනවා",cat:"Verbs",ex:"Puhun suomea.",exEn:"I speak Finnish."},
  {id:68,fi:"kuulla",en:"to hear",si:"ඇසෙනවා",cat:"Verbs",ex:"Kuulen musiikin.",exEn:"I hear music."},
  {id:69,fi:"syödä",en:"to eat",si:"කනවා",cat:"Verbs",ex:"Syön aamupalaa.",exEn:"I am eating breakfast."},
  {id:70,fi:"juoda",en:"to drink",si:"බොනවා",cat:"Verbs",ex:"Juon kahvia.",exEn:"I drink coffee."},
  {id:71,fi:"nukkua",en:"to sleep",si:"නිදාගන්නවා",cat:"Verbs",ex:"Nukun hyvin.",exEn:"I sleep well."},
  {id:72,fi:"herätä",en:"to wake up",si:"අවදිවෙනවා",cat:"Verbs",ex:"Herään seitsemältä.",exEn:"I wake up at seven."},
  {id:73,fi:"löytää",en:"to find",si:"සොයාගන්නවා",cat:"Verbs",ex:"Löysin avaimeni.",exEn:"I found my keys."},
  {id:74,fi:"käyttää",en:"to use",si:"භාවිතා කරනවා",cat:"Verbs",ex:"Käytän puhelinta.",exEn:"I use a phone."},
  {id:75,fi:"avata",en:"to open",si:"විවෘත කරනවා",cat:"Verbs",ex:"Avaa ovi!",exEn:"Open the door!"},
  {id:76,fi:"sulkea",en:"to close",si:"වහනවා",cat:"Verbs"},
  {id:77,fi:"ostaa",en:"to buy",si:"මිලදීගන්නවා",cat:"Verbs",ex:"Ostan ruokaa.",exEn:"I buy food."},
  {id:78,fi:"myydä",en:"to sell",si:"විකුණනවා",cat:"Verbs"},
  {id:79,fi:"maksaa",en:"to pay / cost",si:"ගෙවනවා / මිල වෙනවා",cat:"Verbs",ex:"Maksan laskun.",exEn:"I pay the bill."},
  {id:80,fi:"odottaa",en:"to wait",si:"බලාසිටිනවා",cat:"Verbs",ex:"Odotan bussia.",exEn:"I wait for the bus."},
  {id:81,fi:"kysyä",en:"to ask",si:"අහනවා",cat:"Verbs"},
  {id:82,fi:"vastata",en:"to answer / reply",si:"පිළිතුරු දෙනවා",cat:"Verbs",ex:"Vastaan puhelimeen.",exEn:"I answer the phone."},
  {id:83,fi:"auttaa",en:"to help",si:"උදව් කරනවා",cat:"Verbs",ex:"Voin auttaa!",exEn:"I can help!"},
  {id:84,fi:"tarvita",en:"to need",si:"අවශ්‍යයි",cat:"Verbs",ex:"Tarvitsen apua.",exEn:"I need help."},
  {id:85,fi:"rakastaa",en:"to love",si:"ආදරය කරනවා",cat:"Verbs",ex:"Rakastan sinua.",exEn:"I love you."},
  {id:86,fi:"lähteä",en:"to leave / depart",si:"පිටත් වෙනවා",cat:"Verbs",ex:"Lähden kotiin.",exEn:"I leave for home."},
  {id:87,fi:"palata",en:"to return",si:"ආපහු එනවා",cat:"Verbs"},
  {id:88,fi:"muistaa",en:"to remember",si:"මතක තබාගන්නවා / මතකයි",cat:"Verbs",ex:"Muistatko minut?",exEn:"Do you remember me?"},
  {id:89,fi:"unohtaa",en:"to forget",si:"අමතකවෙනවා",cat:"Verbs",ex:"Unohdin avaimet.",exEn:"I forgot the keys."},
  {id:90,fi:"asua",en:"to live / reside",si:"ජීවත් වෙනවා",cat:"Verbs",ex:"Asun Helsingissä.",exEn:"I live in Helsinki."},
  {id:91,fi:"oppia",en:"to learn",si:"ඉගෙනගන්නවා",cat:"Verbs",ex:"Opin suomea.",exEn:"I learn Finnish."},
  {id:92,fi:"opettaa",en:"to teach",si:"උගන්වනවා",cat:"Verbs",ex:"Hän opettaa suomea.",exEn:"He/She teaches Finnish."},
  {id:93,fi:"työskennellä",en:"to work",si:"වැඩකරනවා",cat:"Verbs",ex:"Työskentelen toimistossa.",exEn:"I work in an office."},
  {id:94,fi:"soittaa",en:"to call / play (music)",si:"අමතනවා / වාදනය කරනවා",cat:"Verbs",ex:"Soitan sinulle.",exEn:"I will call you."},
  {id:95,fi:"laulaa",en:"to sing",si:"ගයනවා",cat:"Verbs",ex:"Laulan laulua.",exEn:"I sing a song."},
  {id:96,fi:"juosta",en:"to run",si:"දුවනවා",cat:"Verbs",ex:"Juoksen joka aamu.",exEn:"I run every morning."},
  {id:97,fi:"kävellä",en:"to walk",si:"ඇවිදිනවා",cat:"Verbs",ex:"Kävelen kouluun.",exEn:"I walk to school."},
  {id:98,fi:"istua",en:"to sit",si:"හිඳිනවා",cat:"Verbs",ex:"Istu alas!",exEn:"Sit down!"},
  {id:99,fi:"seisoa",en:"to stand",si:"සිටිනවා",cat:"Verbs"},
  {id:100,fi:"käydä",en:"to go to / visit / attend",si:"යනවා / සහභාගී වෙනවා",cat:"Verbs",ex:"Käyn kaupassa.",exEn:"I go to the store."},
  // NOUNS (101-170)
  {id:101,fi:"päivä",en:"day",si:"දිනය",cat:"Nouns",ex:"Hyvää päivää!",exEn:"Good day!"},
  {id:102,fi:"aika",en:"time",si:"වෙලාව",cat:"Nouns",ex:"Minulla on aikaa.",exEn:"I have time."},
  {id:103,fi:"vuosi",en:"year",si:"අවුරුද්ද",cat:"Nouns",ex:"Tänä vuonna.",exEn:"This year."},
  {id:104,fi:"mies",en:"man",si:"මිනිසා",cat:"Nouns"},
  {id:105,fi:"nainen",en:"woman",si:"කාන්තාව",cat:"Nouns"},
  {id:106,fi:"lapsi",en:"child",si:"දරුවා",cat:"Nouns",ex:"Lapsi nukkuu.",exEn:"The child sleeps."},
  {id:107,fi:"perhe",en:"family",si:"පවුල",cat:"Nouns",ex:"Perheeni on tärkeä.",exEn:"My family is important."},
  {id:108,fi:"äiti",en:"mother",si:"අම්මා",cat:"Nouns",ex:"Äitini rakastaa minua.",exEn:"My mother loves me."},
  {id:109,fi:"isä",en:"father",si:"තාත්තා",cat:"Nouns"},
  {id:110,fi:"veli",en:"brother",si:"සහෝදරයා",cat:"Nouns"},
  {id:111,fi:"sisar",en:"sister",si:"සහෝදරිය",cat:"Nouns"},
  {id:112,fi:"ystävä",en:"friend",si:"යහළුවා",cat:"Nouns",ex:"Sinä olet hyvä ystävä.",exEn:"You are a good friend."},
  {id:113,fi:"koulu",en:"school",si:"පාසල",cat:"Nouns",ex:"Menen kouluun.",exEn:"I go to school."},
  {id:114,fi:"työ",en:"work / job",si:"රැකියාව",cat:"Nouns",ex:"Työ on hyvä.",exEn:"The job is good."},
  {id:115,fi:"talo",en:"house / building",si:"ගෙය",cat:"Nouns",ex:"Asun isossa talossa.",exEn:"I live in a big house."},
  {id:116,fi:"kaupunki",en:"city",si:"නගරය",cat:"Nouns",ex:"Helsinki on suuri kaupunki.",exEn:"Helsinki is a big city."},
  {id:117,fi:"maa",en:"country / land",si:"රට",cat:"Nouns",ex:"Suomi on kaunis maa.",exEn:"Finland is a beautiful country."},
  {id:118,fi:"vesi",en:"water",si:"ජලය",cat:"Nouns",ex:"Juon vettä.",exEn:"I drink water."},
  {id:119,fi:"ruoka",en:"food",si:"කෑම",cat:"Nouns",ex:"Ruoka on hyvää.",exEn:"The food is good."},
  {id:120,fi:"raha",en:"money",si:"සල්ලි",cat:"Nouns",ex:"Minulla ei ole rahaa.",exEn:"I don't have money."},
  {id:121,fi:"auto",en:"car",si:"කාරය",cat:"Nouns",ex:"Autoni on punainen.",exEn:"My car is red."},
  {id:122,fi:"tie",en:"road",si:"මාර්ගය",cat:"Nouns"},
  {id:123,fi:"kirja",en:"book",si:"පොත",cat:"Nouns",ex:"Luen kirjaa.",exEn:"I read a book."},
  {id:124,fi:"puhelin",en:"phone",si:"දුරකථනය",cat:"Nouns",ex:"Puhelimeni on rikki.",exEn:"My phone is broken."},
  {id:125,fi:"ovi",en:"door",si:"දොර",cat:"Nouns",ex:"Avaa ovi!",exEn:"Open the door!"},
  {id:126,fi:"ikkuna",en:"window",si:"ජනේලය",cat:"Nouns"},
  {id:127,fi:"pöytä",en:"table",si:"මේසය",cat:"Nouns"},
  {id:128,fi:"tuoli",en:"chair",si:"පුටුව",cat:"Nouns"},
  {id:129,fi:"sänky",en:"bed",si:"ඇඳ",cat:"Nouns"},
  {id:130,fi:"keittiö",en:"kitchen",si:"කුස්සිය",cat:"Nouns"},
  {id:131,fi:"huone",en:"room",si:"කාමරය",cat:"Nouns",ex:"Huone on siisti.",exEn:"The room is clean."},
  {id:132,fi:"kauppa",en:"shop / store",si:"කඩය",cat:"Nouns",ex:"Menen kauppaan.",exEn:"I go to the shop."},
  {id:133,fi:"ravintola",en:"restaurant",si:"ආපනශාලාව",cat:"Nouns",ex:"Syömme ravintolassa.",exEn:"We eat at the restaurant."},
  {id:134,fi:"sairaala",en:"hospital",si:"රෝහල",cat:"Nouns"},
  {id:135,fi:"koira",en:"dog",si:"බල්ලා",cat:"Nouns",ex:"Koirani on iso.",exEn:"My dog is big."},
  {id:136,fi:"kissa",en:"cat",si:"පූසා",cat:"Nouns",ex:"Kissani nukkuu.",exEn:"My cat sleeps."},
  {id:137,fi:"aurinko",en:"sun",si:"ඉර",cat:"Nouns",ex:"Aurinko paistaa.",exEn:"The sun is shining."},
  {id:138,fi:"kuu",en:"moon",si:"හඳ",cat:"Nouns"},
  {id:139,fi:"meri",en:"sea",si:"මුහුද",cat:"Nouns"},
  {id:140,fi:"joki",en:"river",si:"ගඟ",cat:"Nouns"},
  {id:141,fi:"metsä",en:"forest",si:"වනය",cat:"Nouns",ex:"Käyn metsässä.",exEn:"I go to the forest."},
  {id:142,fi:"sää",en:"weather",si:"කාලගුණය",cat:"Nouns",ex:"Sää on hyvä tänään.",exEn:"The weather is good today."},
  {id:143,fi:"lumi",en:"snow",si:"හිම",cat:"Nouns",ex:"Lumi on valkoinen.",exEn:"Snow is white."},
  {id:144,fi:"sade",en:"rain",si:"වැස්ස",cat:"Nouns"},
  {id:145,fi:"nimi",en:"name",si:"නම",cat:"Nouns",ex:"Mikä sinun nimesi on?",exEn:"What is your name?"},
  {id:146,fi:"sana",en:"word",si:"වචනය",cat:"Nouns",ex:"Opin uusia sanoja.",exEn:"I learn new words."},
  {id:147,fi:"numero",en:"number",si:"අංකය",cat:"Nouns"},
  {id:148,fi:"väri",en:"color",si:"වර්ණය",cat:"Nouns"},
  {id:149,fi:"ongelma",en:"problem",si:"ගැටලුව",cat:"Nouns",ex:"Minulla on ongelma.",exEn:"I have a problem."},
  {id:150,fi:"vastaus",en:"answer",si:"පිළිතුර",cat:"Nouns"},
  {id:151,fi:"kysymys",en:"question",si:"ප්‍රශ්නය",cat:"Nouns"},
  {id:152,fi:"kahvi",en:"coffee",si:"කෝපි",cat:"Nouns",ex:"Haluatko kahvia?",exEn:"Do you want coffee?"},
  {id:153,fi:"maito",en:"milk",si:"කිරි",cat:"Nouns"},
  {id:154,fi:"leipä",en:"bread",si:"පාන්",cat:"Nouns"},
  {id:155,fi:"elämä",en:"life",si:"ජීවිතය",cat:"Nouns",ex:"Elämä on kaunista.",exEn:"Life is beautiful."},
  {id:156,fi:"tunne",en:"feeling / emotion",si:"හැඟීම",cat:"Nouns"},
  {id:157,fi:"laulu",en:"song",si:"ගීතය",cat:"Nouns",ex:"Rakastan tätä laulua.",exEn:"I love this song."},
  {id:158,fi:"musiikki",en:"music",si:"සංගීතය",cat:"Nouns",ex:"Rakastan musiikkia.",exEn:"I love music."},
  {id:159,fi:"pää",en:"head",si:"හිස",cat:"Nouns"},
  {id:160,fi:"silmä",en:"eye",si:"ඇස",cat:"Nouns"},
  {id:161,fi:"käsi",en:"hand",si:"අත",cat:"Nouns"},
  {id:162,fi:"sydän",en:"heart",si:"හදවත",cat:"Nouns",ex:"Sydämeni lyö nopeasti.",exEn:"My heart beats fast."},
  {id:163,fi:"jalka",en:"foot / leg",si:"පය / කකුල",cat:"Nouns"},
  {id:164,fi:"ääni",en:"voice / sound",si:"හඬ",cat:"Nouns"},
  {id:165,fi:"hammas",en:"tooth",si:"දත",cat:"Nouns"},
  {id:166,fi:"lääkäri",en:"doctor",si:"වෛද්‍යවරයා",cat:"Nouns"},
  {id:167,fi:"opettaja",en:"teacher",si:"ගුරුවරයා",cat:"Nouns",ex:"Opettaja on mukava.",exEn:"The teacher is nice."},
  {id:168,fi:"opiskelija",en:"student",si:"සිසුවා",cat:"Nouns",ex:"Olen opiskelija.",exEn:"I am a student."},
  {id:169,fi:"Helsinki",en:"Helsinki",si:"හෙල්සින්කි",cat:"Nouns",ex:"Helsinki on Suomen pääkaupunki.",exEn:"Helsinki is the capital of Finland."},
  {id:170,fi:"euro",en:"euro",si:"යූරෝ",cat:"Nouns",ex:"Se maksaa kymmenen euroa.",exEn:"It costs ten euros."},
  // ADJECTIVES (171-200)
  {id:171,fi:"hyvä",en:"good",si:"හොඳ",cat:"Adjectives",ex:"Hyvä työ!",exEn:"Good job!"},
  {id:172,fi:"huono",en:"bad",si:"නරක",cat:"Adjectives"},
  {id:173,fi:"iso / suuri",en:"big / large",si:"ලොකු",cat:"Adjectives",ex:"Iso koira.",exEn:"A big dog."},
  {id:174,fi:"pieni",en:"small",si:"කුඩා",cat:"Adjectives",ex:"Pieni kissa.",exEn:"A small cat."},
  {id:175,fi:"pitkä",en:"tall / long",si:"උස / දිග",cat:"Adjectives",ex:"Hän on pitkä.",exEn:"He/She is tall."},
  {id:176,fi:"lyhyt",en:"short",si:"කෙටි",cat:"Adjectives"},
  {id:177,fi:"uusi",en:"new",si:"අලුත්",cat:"Adjectives",ex:"Uusi kirja.",exEn:"A new book."},
  {id:178,fi:"vanha",en:"old",si:"පැරණි",cat:"Adjectives",ex:"Vanha talo.",exEn:"An old house."},
  {id:179,fi:"nuori",en:"young",si:"තරුණ",cat:"Adjectives"},
  {id:180,fi:"nopea",en:"fast",si:"වේගවත්",cat:"Adjectives"},
  {id:181,fi:"hidas",en:"slow",si:"මන්දගාමී",cat:"Adjectives"},
  {id:182,fi:"kaunis",en:"beautiful",si:"සුන්දර",cat:"Adjectives",ex:"Kaunis nainen.",exEn:"A beautiful woman."},
  {id:183,fi:"helppo",en:"easy",si:"පහසු",cat:"Adjectives",ex:"Tämä on helppo.",exEn:"This is easy."},
  {id:184,fi:"vaikea",en:"difficult",si:"අපහසු",cat:"Adjectives",ex:"Suomi on vaikea kieli.",exEn:"Finnish is a difficult language."},
  {id:185,fi:"kallis",en:"expensive",si:"මිල අධික",cat:"Adjectives"},
  {id:186,fi:"halpa",en:"cheap",si:"ලාභ",cat:"Adjectives"},
  {id:187,fi:"kuuma",en:"hot",si:"උණු",cat:"Adjectives",ex:"Kahvi on kuuma.",exEn:"Coffee is hot."},
  {id:188,fi:"kylmä",en:"cold",si:"සීතල",cat:"Adjectives",ex:"Talvi on kylmä.",exEn:"Winter is cold."},
  {id:189,fi:"lämmin",en:"warm",si:"උණුසුම්",cat:"Adjectives"},
  {id:190,fi:"sairas",en:"sick / ill",si:"රෝගී",cat:"Adjectives",ex:"Olen sairas tänään.",exEn:"I am sick today."},
  {id:191,fi:"terve",en:"healthy",si:"සෞඛ්‍යමත්",cat:"Adjectives"},
  {id:192,fi:"väsynyt",en:"tired",si:"වෙහෙසට පත්",cat:"Adjectives",ex:"Olen väsynyt.",exEn:"I am tired."},
  {id:193,fi:"onnellinen",en:"happy",si:"සතුටු",cat:"Adjectives",ex:"Olen onnellinen.",exEn:"I am happy."},
  {id:194,fi:"surullinen",en:"sad",si:"දුකින් සිටින",cat:"Adjectives",ex:"Hän on surullinen.",exEn:"He/She is sad."},
  {id:195,fi:"tärkeä",en:"important",si:"වැදගත්",cat:"Adjectives",ex:"Tämä on tärkeää.",exEn:"This is important."},
  {id:196,fi:"oikea",en:"right / correct",si:"නිවැරදි",cat:"Adjectives"},
  {id:197,fi:"väärä",en:"wrong",si:"වැරදි",cat:"Adjectives"},
  {id:198,fi:"siisti",en:"clean / tidy",si:"පිරිසිදු",cat:"Adjectives"},
  {id:199,fi:"likainen",en:"dirty",si:"අපිරිසිදු",cat:"Adjectives"},
  {id:200,fi:"ihana",en:"wonderful",si:"අපූරු",cat:"Adjectives",ex:"Ihana päivä!",exEn:"What a wonderful day!"},
  // TIME (201-225)
  {id:201,fi:"tänään",en:"today",si:"අද",cat:"Time",ex:"Tänään on hyvä päivä.",exEn:"Today is a good day."},
  {id:202,fi:"huomenna",en:"tomorrow",si:"හෙට",cat:"Time",ex:"Tulen huomenna.",exEn:"I will come tomorrow."},
  {id:203,fi:"eilen",en:"yesterday",si:"ඊයේ",cat:"Time",ex:"Eilen söin pizzaa.",exEn:"Yesterday I ate pizza."},
  {id:204,fi:"nyt",en:"now",si:"දැන්",cat:"Time",ex:"Tule nyt!",exEn:"Come now!"},
  {id:205,fi:"sitten",en:"then / ago",si:"ඉන්පසු",cat:"Time"},
  {id:206,fi:"myöhemmin",en:"later",si:"පසුව",cat:"Time"},
  {id:207,fi:"aina",en:"always",si:"සෑමවිටම",cat:"Time",ex:"Olen aina valmis.",exEn:"I am always ready."},
  {id:208,fi:"usein",en:"often",si:"බොහෝ විට",cat:"Time"},
  {id:209,fi:"joskus",en:"sometimes",si:"සමහරවිට",cat:"Time"},
  {id:210,fi:"aamu",en:"morning",si:"උදෑසන",cat:"Time",ex:"Aamulla juon kahvia.",exEn:"In the morning I drink coffee."},
  {id:211,fi:"ilta",en:"evening",si:"සැන්දෑව",cat:"Time"},
  {id:212,fi:"yö",en:"night",si:"රාත්‍රිය",cat:"Time",ex:"Yöllä on hiljaista.",exEn:"At night it is quiet."},
  {id:213,fi:"viikko",en:"week",si:"සතිය",cat:"Time"},
  {id:214,fi:"kuukausi",en:"month",si:"මාසය",cat:"Time"},
  {id:215,fi:"tunti",en:"hour",si:"පැය",cat:"Time",ex:"Odotan tunnin.",exEn:"I wait for an hour."},
  {id:216,fi:"minuutti",en:"minute",si:"මිනිත්තුව",cat:"Time"},
  {id:217,fi:"maanantai",en:"Monday",si:"සඳුදා",cat:"Time"},
  {id:218,fi:"tiistai",en:"Tuesday",si:"අඟහරුවාදා",cat:"Time"},
  {id:219,fi:"keskiviikko",en:"Wednesday",si:"බදාදා",cat:"Time"},
  {id:220,fi:"torstai",en:"Thursday",si:"බ්‍රහස්පතින්දා",cat:"Time"},
  {id:221,fi:"perjantai",en:"Friday",si:"සිකුරාදා",cat:"Time"},
  {id:222,fi:"lauantai",en:"Saturday",si:"සෙනසුරාදා",cat:"Time"},
  {id:223,fi:"sunnuntai",en:"Sunday",si:"ඉරිදා",cat:"Time"},
  {id:224,fi:"talvi",en:"winter",si:"ශීතකාලය",cat:"Time",ex:"Talvi on kylmä Suomessa.",exEn:"Winter is cold in Finland."},
  {id:225,fi:"kesä",en:"summer",si:"ගිම්හානය",cat:"Time",ex:"Kesällä on lämmin.",exEn:"In summer it is warm."},
  // CONNECTIVES (226-250)
  {id:226,fi:"ja",en:"and",si:"සහ",cat:"Connectives",ex:"Kahvi ja tee.",exEn:"Coffee and tea."},
  {id:227,fi:"tai",en:"or",si:"හෝ",cat:"Connectives"},
  {id:228,fi:"mutta",en:"but",si:"නමුත්",cat:"Connectives",ex:"Haluan tulla, mutta en voi.",exEn:"I want to come, but I can't."},
  {id:229,fi:"koska",en:"because",si:"නිසා",cat:"Connectives",ex:"En tule, koska olen sairas.",exEn:"I won't come because I am sick."},
  {id:230,fi:"kun",en:"when / as",si:"වන විට",cat:"Connectives"},
  {id:231,fi:"jos",en:"if",si:"නම්",cat:"Connectives",ex:"Jos tulee lunta, en mene ulos.",exEn:"If it snows, I won't go out."},
  {id:232,fi:"myös",en:"also / too",si:"ද / ත්",cat:"Connectives",ex:"Minä tulen myös.",exEn:"I am coming too."},
  {id:233,fi:"vain",en:"only",si:"පමණක්",cat:"Connectives"},
  {id:234,fi:"kaikki",en:"all / everything",si:"සියල්ල",cat:"Connectives",ex:"Kaikki on hyvin.",exEn:"Everything is fine."},
  {id:235,fi:"paljon",en:"a lot / much",si:"ගොඩක් / බොහෝ",cat:"Connectives",ex:"Kiitos paljon!",exEn:"Thank you very much!"},
  {id:236,fi:"vähän",en:"a little",si:"ටිකක්",cat:"Connectives",ex:"Puhun vähän suomea.",exEn:"I speak a little Finnish."},
  {id:237,fi:"hyvin",en:"well",si:"හොඳින්",cat:"Connectives",ex:"Puhut hyvin!",exEn:"You speak well!"},
  {id:238,fi:"ehkä",en:"maybe / perhaps",si:"සමහරවිට",cat:"Connectives",ex:"Ehkä tulen huomenna.",exEn:"Maybe I will come tomorrow."},
  {id:239,fi:"tietysti",en:"of course",si:"අනිවාර්යයෙන්ම",cat:"Connectives",ex:"Tietysti! Tulen!",exEn:"Of course! I'll come!"},
  {id:240,fi:"sama",en:"same",si:"එකම",cat:"Connectives"},
  {id:241,fi:"kanssa",en:"with / together",si:"සමඟ",cat:"Connectives",ex:"Tulen sinun kanssasi.",exEn:"I will come with you."},
  {id:242,fi:"ilman",en:"without",si:"නැතිව",cat:"Connectives"},
  {id:243,fi:"ennen",en:"before",si:"කලින්",cat:"Connectives"},
  {id:244,fi:"jälkeen",en:"after",si:"පසු",cat:"Connectives"},
  {id:245,fi:"niin",en:"so / then",si:"එසේ / එවිට / ඒ නිසා",cat:"Connectives"},
  {id:246,fi:"vielä",en:"still / yet",si:"තවම",cat:"Connectives",ex:"Olen vielä täällä.",exEn:"I am still here."},
  {id:247,fi:"jo",en:"already",si:"දැනටමත්",cat:"Connectives",ex:"Olen jo kotona.",exEn:"I am already at home."},
  {id:248,fi:"enemmän",en:"more",si:"වැඩි",cat:"Connectives"},
  {id:249,fi:"lisää",en:"more / additional",si:"තව",cat:"Connectives",ex:"Haluatko lisää kahvia?",exEn:"Do you want more coffee?"},
  {id:250,fi:"erittäin",en:"very / extremely",si:"ඉතා",cat:"Connectives",ex:"Erittäin hyvä!",exEn:"Very good!"},
];

const speak = (text: string, lang = "fi-FI") => {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang;
  u.rate = 0.85;
  window.speechSynthesis.speak(u);
};

const C = {
  bg: "#0d1117", surface: "#161b22", card: "#21262d", border: "#30363d",
  primary: "#00c4a0", primaryDim: "#00c4a018", purple: "#9f7aea", purpleDim: "#9f7aea18",
  amber: "#f0a54e", text: "#e6edf3", muted: "#8b949e", dim: "#484f58",
  success: "#3fb950", successDim: "#3fb95018", danger: "#f85149", dangerDim: "#f8514918",
  sinhala: "#fbbf60",
};

export default function App() {
  const [view, setView] = useState("browse");
  const [learned, setLearned] = useState<Set<number>>(new Set());
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("All");
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [quizWord, setQuizWord] = useState<Word | null>(null);
  const [quizOptions, setQuizOptions] = useState<Word[]>([]);
  const [selectedAns, setSelectedAns] = useState<number | null>(null);
  const [score, setScore] = useState({ c: 0, t: 0 });
  const [quizMode, setQuizMode] = useState("fi2en"); // "fi2en" or "en2fi"

  useEffect(() => {
    const load = async () => {
      try {
        const r = await window.storage?.get("fi_learned");
        if (r?.value) setLearned(new Set(JSON.parse(r.value) as number[]));
      } catch {}
    };
    load();
  }, []);

  const saveLearn = async (newSet: Set<number>) => {
    try { await window.storage?.set("fi_learned", JSON.stringify(Array.from(newSet))); } catch {}
  };

  const toggleLearned = (id: number) => {
    const s = new Set(learned);
    s.has(id) ? s.delete(id) : s.add(id);
    setLearned(s);
    saveLearn(s);
  };

  const catWords = catFilter === "All" ? WORDS : WORDS.filter(w => w.cat === catFilter);
  const filtered = catWords.filter(w =>
    !search || w.fi.toLowerCase().includes(search.toLowerCase()) ||
    w.en.toLowerCase().includes(search.toLowerCase()) || w.si.includes(search)
  );

  const startQuiz = () => {
    const pool = catFilter === "All" ? WORDS : catWords;
    if (pool.length < 4) return;
    const word = pool[Math.floor(Math.random() * pool.length)];
    const wrong = pool.filter(w => w.id !== word.id).sort(() => Math.random() - 0.5).slice(0, 3);
    setQuizWord(word);
    setQuizOptions([...wrong, word].sort(() => Math.random() - 0.5));
    setSelectedAns(null);
  };

  const handleAnswer = (optId: number) => {
    if (selectedAns !== null) return;
    setSelectedAns(optId);
    setScore(s => ({ c: s.c + (optId === quizWord?.id ? 1 : 0), t: s.t + 1 }));
  };

  useEffect(() => { if (view === "quiz") startQuiz(); }, [view, catFilter]);

  const flashWord = filtered[Math.min(cardIdx, filtered.length - 1)];
  const learnedPct = Math.round((learned.size / 250) * 100);

  const s = {
    card: { background: C.card, border: `1px solid ${C.border}`, borderRadius: "12px", padding: "16px" },
    tag: (color: string) => ({ fontSize: "11px", background: `${color}18`, color, padding: "2px 8px", borderRadius: "10px", border: `1px solid ${color}30`, display: "inline-block" }),
    btn: (active: boolean, ac = C.primary) => ({
      padding: "8px 14px", fontSize: "14px", background: active ? `${ac}18` : "transparent",
      border: `1px solid ${active ? ac : C.border}`, borderRadius: "8px",
      color: active ? ac : C.muted, cursor: "pointer", transition: "all 0.15s", fontFamily: "inherit",
    }),
  };

  return (
    <div style={{ background: C.bg, minHeight: "600px", color: C.text, fontFamily: "'Outfit', 'Segoe UI', system-ui, sans-serif", fontSize: "15px" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&family=Noto+Sans+Sinhala:wght@400;500&display=swap');
        *{box-sizing:border-box;margin:0;padding:0}
        ::-webkit-scrollbar{width:5px}::-webkit-scrollbar-thumb{background:#30363d;border-radius:3px}
        .wc{transition:transform 0.18s,border-color 0.18s}.wc:hover{transform:translateY(-2px);border-color:#00c4a050!important}
        .fi-face,.en-face{backface-visibility:hidden;-webkit-backface-visibility:hidden;position:absolute;inset:0}
        .en-face{transform:rotateY(180deg)}
        .flip-inner{transition:transform 0.5s;transform-style:preserve-3d}
        .flipped{transform:rotateY(180deg)}
        button{cursor:pointer;font-family:inherit}
        input{font-family:inherit}
        .nav{padding:10px 14px;font-size:14px;background:transparent;border:none;border-bottom:2px solid transparent;color:#8b949e;transition:all 0.15s;cursor:pointer}
        .nav.on{border-bottom-color:#00c4a0;color:#00c4a0;font-weight:500}
        .nav:hover{color:#e6edf3}
        .opt{width:100%;padding:13px 16px;border-radius:10px;border:1px solid #30363d;background:#21262d;color:#e6edf3;text-align:left;font-size:14px;margin-bottom:10px;cursor:pointer;transition:all 0.12s;display:flex;justify-content:space-between;align-items:center}
        .opt:hover:not(:disabled){border-color:#9f7aea;background:#9f7aea12}
        .opt:disabled{cursor:default}
        .opt.correct{border-color:#3fb950!important;background:#3fb95015!important;color:#3fb950!important}
        .opt.wrong{border-color:#f85149!important;background:#f8514915!important;color:#f85149!important}
        .si{font-family:'Noto Sans Sinhala',serif}
      `}</style>

      {/* HEADER */}
      <div style={{ background: C.surface, borderBottom: `1px solid ${C.border}`, padding: "0 20px" }}>
        <div style={{ maxWidth: 900, margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center", height: 58 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 26 }}>🇫🇮</span>
            <div>
              <div style={{ fontWeight: 700, fontSize: 17, letterSpacing: "-0.3px" }}>Finnish Learner</div>
              <div style={{ fontSize: 11, color: C.muted }}>250 most common words · EN + සිංහල</div>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 13, color: C.primary, fontWeight: 600 }}>{learned.size}/250</div>
              <div style={{ fontSize: 11, color: C.muted }}>learned</div>
            </div>
            <div style={{ width: 60, height: 6, background: C.border, borderRadius: 3 }}>
              <div style={{ height: "100%", background: C.primary, borderRadius: 3, width: `${learnedPct}%`, transition: "width 0.4s" }} />
            </div>
          </div>
        </div>
      </div>

      {/* NAV */}
      <div style={{ background: C.surface, borderBottom: `1px solid ${C.border}`, padding: "0 20px" }}>
        <div style={{ maxWidth: 900, margin: "0 auto", display: "flex", gap: 2 }}>
          {[["browse","📚 Browse"],["flashcard","🃏 Flashcards"],["quiz","🎯 Quiz"]].map(([id,label]) => (
            <button key={id} className={`nav ${view===id?"on":""}`} onClick={() => setView(id)}>{label}</button>
          ))}
        </div>
      </div>

      <div style={{ maxWidth: 900, margin: "0 auto", padding: "20px 20px 40px" }}>

        {/* ── BROWSE ── */}
        {view === "browse" && <>
          <div style={{ marginBottom: 16 }}>
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="🔍  Search Finnish, English, or සිංහල..."
              style={{ width: "100%", padding: "10px 14px", background: C.card, border: `1px solid ${C.border}`, borderRadius: 10, color: C.text, fontSize: 15, outline: "none", marginBottom: 12 }} />
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
              <span style={{ fontSize: 12, color: C.muted }}>Filter:</span>
              {CATEGORIES.map(cat => (
                <button key={cat} onClick={() => setCatFilter(cat)}
                  style={{ ...s.btn(catFilter === cat), padding: "5px 12px", fontSize: 12, borderRadius: 20 }}>{cat}</button>
              ))}
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10, marginBottom: 18 }}>
            {[["Words shown", filtered.length, C.primary], ["Learned", filtered.filter(w=>learned.has(w.id)).length, C.purple], ["Remaining", filtered.filter(w=>!learned.has(w.id)).length, C.amber]].map(([l,v,c]) => (
              <div key={l} style={{ ...s.card, textAlign: "center", padding: "12px 10px" }}>
                <div style={{ fontSize: 26, fontWeight: 700, color: c as string }}>{v}</div>
                <div style={{ fontSize: 11, color: C.muted }}>{l}</div>
              </div>
            ))}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))", gap: 10 }}>
            {filtered.map(w => (
              <div key={w.id} className="wc"
                style={{ ...s.card, borderColor: learned.has(w.id) ? `${C.primary}45` : C.border, position: "relative" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <span style={s.tag(C.purple)}>{w.cat}</span>
                  <div style={{ display: "flex", gap: 6 }}>
                    <button onClick={() => speak(w.fi)} title="Listen" style={{ color: C.muted, fontSize: 15, background: "none", border: "none", padding: 2, transition: "color 0.15s" }}
                      onMouseEnter={e=>(e.target as HTMLElement).style.color=C.primary} onMouseLeave={e=>(e.target as HTMLElement).style.color=C.muted}>🔊</button>
                    <button onClick={() => toggleLearned(w.id)} title={learned.has(w.id)?"Unmark":"Mark learned"}
                      style={{ color: learned.has(w.id) ? C.primary : C.dim, fontSize: 15, background: "none", border: "none", padding: 2, fontWeight: 700 }}>
                      {learned.has(w.id) ? "✓" : "○"}
                    </button>
                  </div>
                </div>
                <div style={{ fontSize: 22, fontWeight: 700, color: C.primary, marginBottom: 5, letterSpacing: "-0.2px" }}>{w.fi}</div>
                <div style={{ fontSize: 13, color: C.text, marginBottom: 3 }}>🇬🇧 {w.en}</div>
                <div className="si" style={{ fontSize: 14, color: C.sinhala }}>🇱🇰 {w.si}</div>
                {w.ex && <div style={{ marginTop: 8, borderTop: `1px solid ${C.border}`, paddingTop: 8 }}>
                  <div style={{ fontSize: 12, color: C.muted, fontStyle: "italic" }}>"{w.ex}"</div>
                  <div style={{ fontSize: 11, color: C.dim, marginTop: 2 }}>{w.exEn}</div>
                </div>}
              </div>
            ))}
          </div>
        </>}

        {/* ── FLASHCARDS ── */}
        {view === "flashcard" && flashWord && <>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14, flexWrap: "wrap", gap: 8 }}>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {CATEGORIES.map(cat => (
                <button key={cat} onClick={() => { setCatFilter(cat); setCardIdx(0); setFlipped(false); }}
                  style={{ ...s.btn(catFilter === cat), padding: "4px 11px", fontSize: 12, borderRadius: 20 }}>{cat}</button>
              ))}
            </div>
            <span style={{ fontSize: 13, color: C.muted }}>{Math.min(cardIdx+1, filtered.length)} / {filtered.length}</span>
          </div>

          <div style={{ height: 5, background: C.border, borderRadius: 3, marginBottom: 22 }}>
            <div style={{ height: "100%", background: `linear-gradient(90deg,${C.primary},${C.purple})`, borderRadius: 3, width: `${((cardIdx+1)/filtered.length)*100}%`, transition: "width 0.3s" }} />
          </div>

          <div style={{ perspective: 1000, height: 330, marginBottom: 22, cursor: "pointer" }} onClick={() => setFlipped(f => !f)}>
            <div className={`flip-inner ${flipped?"flipped":""}`} style={{ width: "100%", height: "100%", position: "relative" }}>
              {/* Front */}
              <div className="fi-face" style={{ background: C.card, border: `2px solid ${C.primary}35`, borderRadius: 16, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                <div style={{ fontSize: 11, color: C.muted, letterSpacing: 2, marginBottom: 16, textTransform: "uppercase" }}>Finnish</div>
                <div style={{ fontSize: 52, fontWeight: 800, color: C.primary, textAlign: "center", marginBottom: 10, letterSpacing: "-1px" }}>{flashWord.fi}</div>
                <span style={s.tag(C.purple)}>{flashWord.cat}</span>
                <button onClick={e => { e.stopPropagation(); speak(flashWord.fi); }}
                  style={{ position: "absolute", top: 16, right: 16, background: C.primaryDim, border: `1px solid ${C.primary}30`, borderRadius: 8, padding: "6px 10px", color: C.primary, fontSize: 16 }}>🔊</button>
                <div style={{ position: "absolute", bottom: 14, fontSize: 12, color: C.dim }}>tap to reveal</div>
              </div>
              {/* Back */}
              <div className="en-face" style={{ background: C.card, border: `2px solid ${C.purple}35`, borderRadius: 16, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 28, textAlign: "center" }}>
                <div style={{ fontSize: 11, color: C.muted, letterSpacing: 2, marginBottom: 14, textTransform: "uppercase" }}>Meaning</div>
                <div style={{ fontSize: 30, fontWeight: 700, color: C.primary, marginBottom: 14 }}>{flashWord.fi}</div>
                <div style={{ display: "flex", gap: 24, marginBottom: 18 }}>
                  <div>
                    <div style={{ fontSize: 11, color: C.muted }}>🇬🇧 English</div>
                    <div style={{ fontSize: 20, fontWeight: 600, color: C.text }}>{flashWord.en}</div>
                  </div>
                  <div style={{ width: 1, background: C.border }} />
                  <div>
                    <div style={{ fontSize: 11, color: C.muted }}>🇱🇰 Sinhala</div>
                    <div className="si" style={{ fontSize: 20, fontWeight: 500, color: C.sinhala }}>{flashWord.si}</div>
                  </div>
                </div>
                {flashWord.ex && <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 10, padding: "10px 14px", width: "100%" }}>
                  <div style={{ fontSize: 13, color: C.muted, fontStyle: "italic" }}>"{flashWord.ex}"</div>
                  <div style={{ fontSize: 12, color: C.dim, marginTop: 3 }}>{flashWord.exEn}</div>
                </div>}
              </div>
            </div>
          </div>

          <div style={{ display: "flex", gap: 10, justifyContent: "center", alignItems: "center" }}>
            <button onClick={() => { setCardIdx(i => Math.max(0, i-1)); setFlipped(false); }}
              disabled={cardIdx === 0}
              style={{ ...s.card, padding: "10px 22px", fontSize: 18, color: cardIdx===0 ? C.dim : C.text, cursor: cardIdx===0?"not-allowed":"pointer" }}>←</button>
            <button onClick={() => toggleLearned(flashWord.id)}
              style={{ ...s.card, padding: "10px 18px", borderColor: learned.has(flashWord.id) ? C.primary : C.border, color: learned.has(flashWord.id) ? C.primary : C.muted, fontSize: 13, fontWeight: 500 }}>
              {learned.has(flashWord.id) ? "✓ Learned" : "○ Mark Learned"}
            </button>
            <button onClick={() => { setCardIdx(i => Math.min(filtered.length-1, i+1)); setFlipped(false); }}
              disabled={cardIdx >= filtered.length-1}
              style={{ ...s.card, padding: "10px 22px", fontSize: 18, color: cardIdx>=filtered.length-1 ? C.dim : C.text, cursor: cardIdx>=filtered.length-1?"not-allowed":"pointer" }}>→</button>
          </div>
          <div style={{ textAlign: "center", marginTop: 10 }}>
            <button onClick={() => { setCardIdx(Math.floor(Math.random()*filtered.length)); setFlipped(false); }}
              style={{ color: C.muted, fontSize: 13, background: "none", border: "none" }}>🔀 Random card</button>
          </div>
        </>}

        {/* ── QUIZ ── */}
        {view === "quiz" && quizWord && <>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18, flexWrap: "wrap", gap: 10 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ ...s.card, padding: "8px 14px", display: "flex", gap: 10 }}>
                <span style={{ color: C.success, fontWeight: 700 }}>{score.c}</span>
                <span style={{ color: C.muted }}>/</span>
                <span style={{ color: C.text }}>{score.t}</span>
                {score.t > 0 && <span style={{ color: C.dim, fontSize: 12 }}>({Math.round(score.c/score.t*100)}%)</span>}
              </div>
              <div style={{ display: "flex", gap: 4 }}>
                <button onClick={() => setQuizMode("fi2en")} style={{ ...s.btn(quizMode==="fi2en"), fontSize: 12, padding: "5px 10px" }}>FI → EN</button>
                <button onClick={() => setQuizMode("en2fi")} style={{ ...s.btn(quizMode==="en2fi"), fontSize: 12, padding: "5px 10px" }}>EN → FI</button>
              </div>
            </div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {CATEGORIES.map(cat => (
                <button key={cat} onClick={() => setCatFilter(cat)}
                  style={{ ...s.btn(catFilter===cat), padding: "4px 11px", fontSize: 12, borderRadius: 20 }}>{cat}</button>
              ))}
            </div>
          </div>

          <div style={{ ...s.card, textAlign: "center", padding: "36px 24px", marginBottom: 22 }}>
            <div style={{ fontSize: 11, color: C.muted, letterSpacing: 2, textTransform: "uppercase", marginBottom: 10 }}>
              {quizMode === "fi2en" ? "What does this Finnish word mean?" : "Choose the Finnish word for:"}
            </div>
            {quizMode === "fi2en" ? (
              <div style={{ fontSize: 52, fontWeight: 800, color: C.primary, letterSpacing: "-1px", marginBottom: 12 }}>{quizWord.fi}</div>
            ) : (
              <div>
                <div style={{ fontSize: 30, fontWeight: 700, color: C.text, marginBottom: 6 }}>{quizWord.en}</div>
                <div className="si" style={{ fontSize: 20, color: C.sinhala }}>{quizWord.si}</div>
              </div>
            )}
            <span style={s.tag(C.purple)}>{quizWord.cat}</span>
            <br />
            <button onClick={() => speak(quizWord.fi)}
              style={{ marginTop: 14, background: C.primaryDim, border: `1px solid ${C.primary}30`, borderRadius: 8, padding: "7px 14px", color: C.primary, fontSize: 14 }}>🔊 Listen</button>
          </div>

          <div>
            {quizOptions.map(opt => {
              const isCorrect = opt.id === quizWord.id;
              const isSelected = opt.id === selectedAns;
              let cls = "opt";
              if (selectedAns !== null) {
                if (isCorrect) cls += " correct";
                else if (isSelected) cls += " wrong";
              }
              return (
                <button key={opt.id} className={cls}
                  disabled={selectedAns !== null}
                  onClick={() => handleAnswer(opt.id)}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    {quizMode === "fi2en" ? (
                      <>
                        <span>{opt.en}</span>
                        <span className="si" style={{ fontSize: 13, color: C.sinhala + "99" }}>{opt.si}</span>
                      </>
                    ) : (
                      <span style={{ fontWeight: 600, color: selectedAns !== null && isCorrect ? C.success : "inherit" }}>{opt.fi}</span>
                    )}
                  </div>
                  {selectedAns !== null && isCorrect && <span>✓</span>}
                  {selectedAns !== null && isSelected && !isCorrect && <span>✗</span>}
                </button>
              );
            })}
          </div>

          {selectedAns && (
            <div style={{ textAlign: "center", marginTop: 8 }}>
              <div style={{ fontSize: 22, marginBottom: 6 }}>
                {selectedAns === quizWord.id ? "🎉 Correct!" : `❌ Correct answer: ${quizMode==="fi2en" ? quizWord.en : quizWord.fi}`}
              </div>
              {quizWord.ex && <div style={{ fontSize: 13, color: C.muted, marginBottom: 14, fontStyle: "italic" }}>
                "{quizWord.ex}" — {quizWord.exEn}
              </div>}
              <button onClick={startQuiz}
                style={{ padding: "11px 30px", background: C.primary, border: "none", borderRadius: 10, color: "#0d1117", fontWeight: 700, fontSize: 15 }}>
                Next →
              </button>
            </div>
          )}
        </>}

      </div>
    </div>
  );
}
