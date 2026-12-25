// The grocery dictionary. One line per product:
//   id | emoji | English names | Persian names | German names | Finglish spellings
// The first name in each language is the one shown. Lines are grouped by aisle.
// Add a product by adding a line; `npm test` complains if two lines claim the same word.

export const AISLES = [
  { id: 'produce', name: 'Fruit & veg', emoji: '🥬' },
  { id: 'bakery', name: 'Bakery', emoji: '🍞' },
  { id: 'dairy', name: 'Dairy & eggs', emoji: '🥛' },
  { id: 'meat', name: 'Meat & fish', emoji: '🥩' },
  { id: 'pantry', name: 'Pantry', emoji: '🥫' },
  { id: 'spices', name: 'Spices & baking', emoji: '🧂' },
  { id: 'breakfast', name: 'Breakfast & spreads', emoji: '🥣' },
  { id: 'snacks', name: 'Snacks & sweets', emoji: '🍫' },
  { id: 'drinks', name: 'Drinks', emoji: '🧃' },
  { id: 'frozen', name: 'Frozen', emoji: '🧊' },
  { id: 'care', name: 'Body care', emoji: '🧴' },
  { id: 'health', name: 'Health', emoji: '💊' },
  { id: 'baby', name: 'Baby', emoji: '🍼' },
  { id: 'household', name: 'Household', emoji: '🧽' },
  { id: 'pet', name: 'Pets', emoji: '🐾' },
  { id: 'other', name: 'Everything else', emoji: '🛍️' },
];

const RAW = {
  produce: `
tomato|🍅|tomatoes|گوجه,گوجه فرنگی|Tomaten,tomate|goje,gojeh
cherrytomato|🍅|cherry tomatoes|گوجه گیلاسی,گوجه چری|Kirschtomaten,cherrytomaten|goje gilasi
cucumber|🥒|cucumber|خیار|Gurke,salatgurke,gurken|khiar
potato|🥔|potatoes|سیب زمینی|Kartoffeln,kartoffel|sib zamini
sweetpotato|🍠|sweet potatoes|سیب زمینی شیرین|Süßkartoffeln,süßkartoffel|
onion|🧅|onions|پیاز|Zwiebeln,zwiebel|piaz
redonion|🧅|red onions|پیاز قرمز|Rote Zwiebeln|
springonion|🌱|spring onions,scallions,green onions|پیازچه|Frühlingszwiebeln,lauchzwiebeln|piazche
garlic|🧄|garlic|سیر|Knoblauch|sir
ginger|🌱|ginger|زنجبیل|Ingwer|zanjabil
carrot|🥕|carrots|هویج|Karotten,möhren,karotte|havij
pepper|🌶️|bell peppers,capsicum,red pepper,green pepper|فلفل دلمه ای,فلفل دلمه|Paprika|felfel dolmei
chili|🌶️|chili,chilli,hot pepper,chili peppers|فلفل,فلفل تند|Chilischoten,peperoni|felfel
eggplant|🍆|eggplant,aubergine|بادمجان,بادمجون|Aubergine,auberginen|bademjan,bademjoon
zucchini|🥒|zucchini,courgette|کدو,کدو سبز|Zucchini|kadoo
pumpkin|🎃|pumpkin|کدو حلوایی,کدو تنبل|Kürbis,hokkaido|kadoo halvaei
lettuce|🥬|lettuce,salad|کاهو|Kopfsalat,salat,eisbergsalat|kahoo
spinach|🥬|spinach|اسفناج|Spinat|esfenaj
cabbage|🥬|cabbage|کلم|Weißkohl,kohl|kalam
broccoli|🥦|broccoli|بروکلی,کلم بروکلی|Brokkoli|brokli
cauliflower|🥦|cauliflower|گل کلم|Blumenkohl|gol kalam
celery|🥬|celery|کرفس|Staudensellerie,sellerie|karafs
leek|🥬|leek|تره فرنگی|Lauch,porree|tareh farangi
mushroom|🍄|mushrooms|قارچ|Champignons,pilze|gharch
corn|🌽|corn,sweetcorn|ذرت,بلال|Mais|zorrat,balal
radish|🌱|radish|تربچه|Radieschen|torobche
beetroot|🟣|beetroot,beets|لبو,چغندر|Rote Bete|laboo
asparagus|🥬|asparagus|مارچوبه|Spargel|
greenbeans|🌱|green beans|لوبیا سبز|Grüne Bohnen|loobia sabz
freshherbs|🌿|fresh herbs,herbs|سبزی,سبزی خوردن|Frische Kräuter,kräuter|sabzi
parsley|🌿|parsley|جعفری|Petersilie|jafari
cilantro|🌿|cilantro,coriander|گشنیز|Koriander|geshniz
dill|🌿|dill|شوید,شبت|Dill|shevid
mint|🌿|mint|نعنا,نعناع|Minze|nana
basil|🌿|basil|ریحان|Basilikum|reyhan
apple|🍎|apples|سیب|Äpfel,apfel|sib
banana|🍌|bananas|موز|Bananen,banane|moz
orange|🍊|oranges|پرتقال|Orangen,apfelsinen|porteghal
tangerine|🍊|tangerines,mandarins,clementines|نارنگی|Mandarinen,clementinen|narengi
lemon|🍋|lemons|لیمو,لیمو ترش|Zitronen,zitrone|limoo
lime|🍋|limes|لایم|Limetten,limette|
grapes|🍇|grapes|انگور|Trauben,weintrauben|angoor
strawberry|🍓|strawberries|توت فرنگی|Erdbeeren|toot farangi
blueberry|🍇|blueberries|بلوبری|Heidelbeeren,blaubeeren|
raspberry|🍓|raspberries|تمشک|Himbeeren|tameshk
cherry|🍒|cherries|گیلاس|Kirschen|gilas
sourcherry|🍒|sour cherries|آلبالو|Sauerkirschen|albaloo
peach|🍑|peaches|هلو|Pfirsiche,pfirsich|holoo
apricot|🍑|apricots|زردآلو|Aprikosen|zardaloo
plum|🟣|plums|آلو|Pflaumen,zwetschgen|aloo
pear|🍐|pears|گلابی|Birnen,birne|golabi
watermelon|🍉|watermelon|هندوانه,هندونه|Wassermelone|hendoone
melon|🍈|melon,honeydew|خربزه,طالبی|Honigmelone,melone|kharboze,talebi
mango|🥭|mango|انبه|Mango|anbe
pineapple|🍍|pineapple|آناناس|Ananas|ananas
kiwi|🥝|kiwi|کیوی|Kiwis|
pomegranate|🔴|pomegranate|انار|Granatapfel|anar
avocado|🥑|avocado|آووکادو,آوکادو|Avocados|
fruit|🍎|fruit|میوه|Obst|mive`,
  bakery: `
bread|🍞|bread|نان,نون|Brot|nan,noon
toast|🍞|toast bread,toast|نان تست,نون تست|Toastbrot|nan tost
rolls|🥖|bread rolls,buns|نان گرد|Brötchen,semmeln|
baguette|🥖|baguette|باگت,نان باگت|Baguettes|
lavash|🥖|lavash,flatbread|لواش,نان لواش|Fladenbrot,yufka|lavash bread
barbari|🥖|barbari,barbari bread|بربری,نان بربری|Barbari-Brot|noon barbari
sangak|🥖|sangak,sangak bread|سنگک,نان سنگک|Sangak-Brot|noon sangak
tortilla|🌯|tortillas,wraps|تورتیلا,نان تورتیلا|Tortilla-Wraps|
croissant|🥐|croissants|کروسان|Croissant|
cake|🍰|cake|کیک|Kuchen,torte|keyk
pretzel|🥨|pretzels|پرتزل|Brezeln,brezel|`,
  dairy: `
milk|🥛|milk|شیر|Milch,vollmilch,h-milch|shir
lactosefree|🥛|lactose free milk|شیر بدون لاکتوز|Laktosefreie Milch|
oatmilk|🥛|oat milk|شیر جو,شیر جو دوسر|Hafermilch,haferdrink|shir jo
almondmilk|🥛|almond milk|شیر بادام|Mandelmilch,mandeldrink|
soymilk|🥛|soy milk|شیر سویا|Sojamilch,sojadrink|
eggs|🥚|eggs|تخم مرغ,تخم‌مرغ|Eier,ei|tokhme morgh,tokhm morgh
butter|🧈|butter|کره|Butter|kare
margarine|🧈|margarine|مارگارین|Margarine|
yogurt|🥣|yogurt,yoghurt|ماست|Joghurt,naturjoghurt|mast
greekyogurt|🥣|greek yogurt,greek yoghurt|ماست یونانی|Griechischer Joghurt|
skyr|🥣|skyr|اسکیر|Skyr|
quark|🥣|quark|کوارک|Speisequark,magerquark|
cheese|🧀|cheese|پنیر|Käse|panir
feta|🧀|feta,feta cheese|پنیر فتا,پنیر سفید|Hirtenkäse,schafskäse,fetakäse|panir feta
mozzarella|🧀|mozzarella|موزارلا,پنیر موزارلا|Mozzarella|
gouda|🧀|gouda|گودا,پنیر گودا|Gouda|
parmesan|🧀|parmesan|پارمزان,پنیر پارمزان|Parmesan|
creamcheese|🧀|cream cheese,philadelphia|پنیر خامه ای|Frischkäse|panir khamei
cream|🥛|cream,whipping cream|خامه|Sahne,schlagsahne|khame
sourcream|🥣|sour cream|خامه ترش|Schmand,saure sahne,creme fraiche|
kashk|🥣|kashk|کشک|Kaschk|
doogh|🥛|doogh,ayran|دوغ|Ayran|doogh
kefir|🥛|kefir|کفیر|Kefir|
pudding|🍮|pudding|پودینگ|Puddings|`,
  meat: `
chicken|🍗|chicken|مرغ|Hähnchen,huhn,hühnchen|morgh
chickenbreast|🍗|chicken breast,chicken breasts|سینه مرغ,فیله مرغ|Hähnchenbrust,hähnchenbrustfilet|sine morgh
chickenthigh|🍗|chicken thighs,chicken legs|ران مرغ|Hähnchenschenkel|ran morgh
mince|🥩|minced meat,ground beef,mince,ground meat|گوشت چرخ کرده,گوشت چرخی|Hackfleisch,rinderhack|gusht charkhi
beef|🥩|beef|گوشت گاو,گوشت گوساله|Rindfleisch|gusht gav
lamb|🥩|lamb|گوشت گوسفند,گوشت بره|Lammfleisch,lamm|gusht gusfand
meat|🥩|meat|گوشت|Fleisch|gusht,goosht
steak|🥩|steak|استیک|Steaks|
turkey|🍗|turkey|بوقلمون|Pute,putenbrust|booghalamoon
sausage|🌭|sausages|سوسیس|Würstchen,wurst,bratwurst|sosis
salami|🍖|salami|سالامی|Salamis|
ham|🥓|ham,cold cuts|کالباس,ژامبون|Schinken,aufschnitt|kalbas
fish|🐟|fish|ماهی|Fisch|mahi
salmon|🐟|salmon|ماهی سالمون,سالمون|Lachs|
shrimp|🦐|shrimp,prawns|میگو|Garnelen|meygoo
tofu|⬜|tofu|توفو|Tofu|
hummus|🥣|hummus|حمص,هوموس|Hummus|`,
  pantry: `
rice|🍚|rice,basmati rice|برنج|Reis,basmatireis|berenj
pasta|🍝|pasta,noodles|پاستا,ماکارونی|Nudeln|makaroni
spaghetti|🍝|spaghetti|اسپاگتی|Spaghetti|
lasagna|🍝|lasagna sheets,lasagna|لازانیا|Lasagneplatten|
couscous|🍚|couscous|کوسکوس|Couscous|
bulgur|🍚|bulgur|بلغور|Bulgur|balghoor
quinoa|🍚|quinoa|کینوا|Quinoa|
lentils|🥣|lentils|عدس|Linsen|adas
chickpeas|🥣|chickpeas|نخود|Kichererbsen|nokhod
splitpeas|🥣|split peas|لپه|Schälerbsen|lape
kidneybeans|🥣|kidney beans,red beans|لوبیا قرمز|Kidneybohnen|loobia ghermez
beans|🥣|beans|لوبیا|Bohnen|loobia
pintobeans|🥣|pinto beans|لوبیا چیتی|Wachtelbohnen|loobia chiti
tomatopaste|🥫|tomato paste|رب,رب گوجه,رب گوجه فرنگی|Tomatenmark|rob
passata|🥫|tomato sauce,passata,pasta sauce|سس گوجه,سس پاستا|Passierte Tomaten,tomatensauce|
cannedtomato|🥫|canned tomatoes,chopped tomatoes|کنسرو گوجه|Dosentomaten,gehackte tomaten|
tuna|🐟|tuna,canned tuna|تن ماهی,تن,کنسرو تن|Thunfisch|tone mahi
oil|🌻|oil,cooking oil,sunflower oil|روغن,روغن آفتابگردان|Sonnenblumenöl,öl,rapsöl|roghan
oliveoil|🌿|olive oil|روغن زیتون|Olivenöl|roghan zeytoon
ghee|🧈|ghee|روغن حیوانی|Butterschmalz|
vinegar|🍶|vinegar|سرکه|Essig|serke
soysauce|🍶|soy sauce|سس سویا,سویا سس|Sojasauce,sojasoße|
ketchup|🍅|ketchup|کچاپ,سس کچاپ|Ketchup|
mayo|🥚|mayonnaise,mayo|مایونز,سس مایونز|Mayonnaise|
mustard|🌭|mustard|خردل|Senf|khardal
olives|🌿|olives|زیتون|Oliven|zeytoon
pickles|🥒|pickles,gherkins|خیارشور,ترشی|Gewürzgurken,essiggurken|khiarshoor,torshi
pomegranatemolasses|🔴|pomegranate molasses|رب انار|Granatapfelsirup|robe anar
coconutmilk|🥥|coconut milk|شیر نارگیل|Kokosmilch|
stock|🍲|stock cubes,broth,bouillon|عصاره مرغ,عصاره|Brühwürfel,gemüsebrühe,brühe|
soup|🍲|soup|سوپ|Suppe|
barley|🌾|barley|جو|Graupen,gerste|jo
noodlesinstant|🍜|instant noodles,ramen|نودل|Instantnudeln|`,
  spices: `
salt|🧂|salt|نمک|Salz|namak
blackpepper|🧂|black pepper,pepper|فلفل سیاه|Pfeffer,schwarzer pfeffer|felfel siah
turmeric|🟡|turmeric|زردچوبه|Kurkuma|zardchoobe
saffron|🌺|saffron|زعفران|Safran|zaferan
cinnamon|🟤|cinnamon|دارچین|Zimt|darchin
cumin|🟤|cumin|زیره|Kreuzkümmel|zire
cardamom|🟢|cardamom|هل|Kardamom|hel
sumac|🔴|sumac|سماق|Sumach|somagh
paprikapowder|🔴|paprika powder|پاپریکا|Paprikapulver|
driedmint|🌿|dried mint|نعنا خشک|Getrocknete Minze|nana khoshk
driedlime|🟤|dried limes|لیمو عمانی|Getrocknete Limetten|limoo amani
barberries|🔴|barberries|زرشک|Berberitzen|zereshk
flour|🌾|flour|آرد|Mehl|ard
sugar|🍚|sugar|شکر|Zucker|shekar
sugarcubes|🧊|sugar cubes|قند|Würfelzucker|ghand
yeast|💧|yeast|مایه خمیر,خمیر مایه|Hefe|
bakingpowder|🥄|baking powder|بیکینگ پودر|Backpulver|
bakingsoda|🥄|baking soda|جوش شیرین|Natron|joosh shirin
vanilla|🌼|vanilla,vanilla sugar|وانیل|Vanillezucker,vanille|
starch|🥄|corn starch,starch|نشاسته|Speisestärke|neshaste
rosewater|🌹|rose water|گلاب|Rosenwasser|golab`,
  breakfast: `
jam|🍓|jam|مربا|Marmelade,konfitüre|moraba
honey|🍯|honey|عسل|Honig|asal
nutella|🍫|nutella,chocolate spread|نوتلا,شکلات صبحانه|Nuss-Nougat-Creme|
peanutbutter|🥜|peanut butter|کره بادام زمینی|Erdnussbutter,erdnussmus|
tahini|🥣|tahini|ارده|Tahin,sesammus|arde
halva|🍮|halva|حلوا,حلوا ارده|Halwa|halva ardeh
oats|🌾|oats,oatmeal,porridge|جو دوسر,جو پرک|Haferflocken|
muesli|🥣|muesli,granola|موسلی,گرانولا|Müsli|
cereal|🥣|cereal,cornflakes|کورن فلکس,غلات صبحانه|Frühstücksflocken|`,
  snacks: `
chocolate|🍫|chocolate|شکلات|Schokolade|shokolat
chips|🍟|chips,crisps,potato chips|چیپس|Kartoffelchips|chips
popcorn|🍿|popcorn|پاپ کورن,چس فیل|Popcorn|
cookies|🍪|cookies,biscuits|بیسکویت,کلوچه,بیسکوییت|Kekse|biskoit
candy|🍬|candy,sweets,gummy bears|آبنبات,پاستیل|Süßigkeiten,gummibärchen|pastil
nuts|🥜|nuts,mixed nuts|آجیل|Nüsse,nussmischung|ajil
pistachio|🟢|pistachios|پسته|Pistazien|peste
almond|🌰|almonds|بادام|Mandeln|badam
walnut|🌰|walnuts|گردو|Walnüsse|gerdoo
cashew|🌰|cashews|بادام هندی|Cashewkerne|
peanut|🥜|peanuts|بادام زمینی|Erdnüsse|badam zamini
sunflowerseeds|🌻|sunflower seeds|تخمه,تخمه آفتابگردان|Sonnenblumenkerne|tokhme
dates|🌴|dates|خرما|Datteln|khorma
raisins|🍇|raisins|کشمش|Rosinen|keshmesh
gum|🍬|chewing gum,gum|آدامس|Kaugummi|adams
crackers|🍘|crackers|کراکر|Cracker|
proteinbar|🍫|protein bars|پروتئین بار|Proteinriegel|`,
  drinks: `
water|💧|water,still water|آب,آب معدنی|Wasser,stilles wasser|ab,ab madani
sparklingwater|💧|sparkling water,soda water|آب گازدار|Sprudelwasser,sprudel,mineralwasser|
juice|🧃|juice|آبمیوه,آب میوه|Saft|abmive
orangejuice|🧃|orange juice|آب پرتقال|Orangensaft|
applejuice|🧃|apple juice|آب سیب|Apfelsaft|
lemonjuice|🍋|lemon juice|آبلیمو,آب لیمو|Zitronensaft|ablimoo
cola|🥤|cola,coke,coca cola|کولا,نوشابه,کوکا|Coca-Cola|nooshabe
soda|🥤|soda,lemonade,sprite,fanta,7up,7 up|لیموناد,سون آپ|Limonade,limo|
energydrink|⚡|energy drink,red bull|نوشیدنی انرژی زا,ردبول|Energydrink|
tea|🍵|tea,black tea|چای,چایی|Tee,schwarztee|chai,chay
greentea|🍵|green tea|چای سبز|Grüner Tee|chai sabz
herbaltea|🍵|herbal tea,chamomile tea|دمنوش|Kräutertee,kamillentee|damnoosh
coffee|☕|coffee,ground coffee,coffee beans|قهوه|Kaffee,kaffeebohnen|ghahve
coffeepods|☕|coffee pods,coffee capsules|کپسول قهوه|Kaffeekapseln|
cocoa|☕|cocoa,hot chocolate|کاکائو,پودر کاکائو|Kakao|
beer|🍺|beer|آبجو|Bier|abjo
wine|🍷|wine|شراب|Wein,rotwein,weißwein|sharab`,
  frozen: `
icecream|🍦|ice cream|بستنی|Eis,eiscreme|bastani
frozenpizza|🍕|frozen pizza,pizza|پیتزا,پیتزا یخ زده|Tiefkühlpizza|
fries|🍟|fries,french fries,frozen fries|سیب زمینی سرخ کرده|Pommes|
frozenveg|🧊|frozen vegetables,frozen veg|سبزیجات یخ زده,سبزیجات منجمد|Tiefkühlgemüse|
peas|🌱|peas,frozen peas|نخود فرنگی|Erbsen|nokhod farangi
frozenberries|🍇|frozen berries,frozen fruit|میوه یخ زده|Tiefkühlbeeren|
fishsticks|🐟|fish fingers,fish sticks|فیش فینگر|Fischstäbchen|
ice|🧊|ice cubes,ice|یخ|Eiswürfel|yakh`,
  care: `
shampoo|🧴|shampoo|شامپو|Shampoo,haarshampoo|shampo
conditioner|🧴|conditioner,hair conditioner|نرم کننده مو,نرم کننده|Haarspülung,spülung|
hairmask|🧴|hair mask|ماسک مو|Haarkur,haarmaske|
hairoil|🧴|hair oil|روغن مو|Haaröl|
hairgel|🧴|hair gel,hair wax,hairspray|ژل مو,واکس مو,اسپری مو|Haargel,haarspray|
hairdye|🎨|hair dye|رنگ مو|Haarfarbe|rang moo
showergel|🧴|shower gel,body wash|شامپو بدن,ژل حمام|Duschgel|shampo badan
soap|🧼|soap|صابون|Seife|saboon
handsoap|🧼|hand soap|مایع دستشویی,صابون مایع|Handseife,flüssigseife|maye dastshooyi
toothpaste|🦷|toothpaste|خمیر دندان,خمیر دندون|Zahnpasta,zahncreme|khamir dandan
toothbrush|🦷|toothbrush|مسواک|Zahnbürste,zahnbürsten|mesvak
floss|🦷|dental floss,floss|نخ دندان|Zahnseide|nakh dandan
mouthwash|💧|mouthwash|دهانشویه|Mundspülung,mundwasser|dahanshooye
deodorant|🧴|deodorant,deo|دئودورانت,مام,اسپری بدن|Deospray|
razor|🪒|razors,razor blades|تیغ,ژیلت,خودتراش|Rasierer,rasierklingen|tigh
shavingcream|🪒|shaving cream,shaving foam|خمیر ریش,کف ریش|Rasierschaum|
facewash|🧼|face wash,cleanser|ژل شستشوی صورت,فیس واش|Gesichtsreiniger,waschgel|
micellar|💧|micellar water,makeup remover|میسلار واتر,آرایش پاک کن|Mizellenwasser,abschminktücher|
moisturizer|🧴|moisturizer,face cream,cream for face|کرم صورت,مرطوب کننده,آبرسان|Gesichtscreme|
bodylotion|🧴|body lotion,lotion|لوسیون,لوسیون بدن|Bodylotion|
handcream|🧴|hand cream|کرم دست|Handcreme|kerem dast
sunscreen|🌞|sunscreen,sunblock|ضد آفتاب,کرم ضد آفتاب|Sonnencreme|zede aftab
lipbalm|💋|lip balm,chapstick|بالم لب|Lippenpflege,labello|
makeup|💄|makeup,mascara,lipstick,foundation|لوازم آرایش,ریمل,رژ لب,کرم پودر|Schminke,lippenstift|
nailpolish|💅|nail polish,nail polish remover|لاک,لاک پاک کن|Nagellack,nagellackentferner|
perfume|🌸|perfume|عطر,ادکلن|Parfüm|atr
cottonpads|☁️|cotton pads|پد آرایشی,پنبه|Wattepads,watte|panbe
qtips|☁️|cotton buds,q-tips|گوش پاک کن|Wattestäbchen|goosh pak kon
pads|🌸|sanitary pads,pads,panty liners|نوار بهداشتی,پد بهداشتی|Binden,slipeinlagen|navar behdashti
tampons|🌸|tampons|تامپون|Tampons|
wetwipes|🧻|wet wipes|دستمال مرطوب|Feuchttücher|dastmal martoob`,
  health: `
painkiller|💊|painkillers,ibuprofen,paracetamol|مسکن,ایبوپروفن,استامینوفن|Schmerztabletten|
vitamins|💊|vitamins,vitamin d,multivitamin|ویتامین,ویتامین دی|Vitamine|
magnesium|💊|magnesium|منیزیم|Magnesiumtabletten|
bandaids|🩹|band-aids,plasters|چسب زخم|Pflaster|chasb zakhm
tissuespocket|🤧|pocket tissues|دستمال جیبی|Taschentücher|
coughdrops|🍬|cough drops|قرص گلو,آبنبات گلو|Hustenbonbons|
nasalspray|💧|nasal spray|اسپری بینی|Nasenspray|
condoms|🛡️|condoms|کاندوم|Kondome|
disinfectant|🧴|hand sanitizer,disinfectant|ضدعفونی کننده,ژل ضدعفونی|Desinfektionsmittel|`,
  baby: `
diapers|👶|diapers,nappies|پوشک|Windeln|pooshak
babywipes|👶|baby wipes|دستمال مرطوب بچه|Babyfeuchttücher|
babyfood|🍼|baby food|غذای کودک,غذای بچه|Babynahrung,babybrei|
formula|🍼|baby formula,formula|شیر خشک|Säuglingsmilch|shir khoshk`,
  household: `
toiletpaper|🧻|toilet paper|دستمال توالت|Toilettenpapier,klopapier|dastmal toalet
papertowels|🧻|paper towels,kitchen roll,kitchen paper|دستمال آشپزخانه,دستمال حوله ای,حوله کاغذی|Küchenrolle,küchentücher|
tissues|🤧|tissues|دستمال,دستمال کاغذی|Kosmetiktücher|dastmal,dastmal kaghazi
dishsoap|🧽|dish soap,washing up liquid|مایع ظرفشویی,مایع ظرف|Spülmittel,spüli|maye zarfshooyi
dishtabs|💧|dishwasher tablets,dishwasher tabs|قرص ماشین ظرفشویی,قرص ظرفشویی|Spülmaschinentabs|ghors zarfshooyi
dishsalt|🧂|dishwasher salt|نمک ماشین ظرفشویی|Spülmaschinensalz|
rinseaid|💧|rinse aid|جلادهنده|Klarspüler|
detergent|🧺|laundry detergent,detergent,washing powder|مایع لباسشویی,پودر لباسشویی|Waschmittel|maye lebasshooyi
softener|🧺|fabric softener,softener|نرم کننده لباس|Weichspüler|
stainremover|🧺|stain remover,bleach|لکه بر,وایتکس|Fleckenentferner|vaytex
sponge|🧽|sponges|اسکاچ,اسفنج|Schwämme,spülschwämme|eskach
cleaner|🧴|all purpose cleaner,cleaning spray,cleaner|شوینده,اسپری تمیزکننده|Allzweckreiniger|
glasscleaner|✨|glass cleaner,window cleaner|شیشه پاک کن,شیشه شور|Glasreiniger|
toiletcleaner|🚽|toilet cleaner|جرم گیر|WC-Reiniger|jermgir
limescale|🚿|limescale remover,descaler|رسوب زدا|Entkalker|
trashbags|🗑️|trash bags,garbage bags,bin bags,bin liners|کیسه زباله,کیسه آشغال|Müllbeutel,müllsäcke|kise zobale
foil|📄|aluminium foil,aluminum foil,foil,tin foil|فویل|Alufolie|foil
clingfilm|📄|cling film,plastic wrap|سلفون,سلفون غذا|Frischhaltefolie|
bakingpaper|📄|baking paper,parchment paper|کاغذ روغنی|Backpapier|kaghaz roghani
freezerbags|🛍️|freezer bags,zip bags,ziplock bags|کیسه فریزر,زیپ کیپ|Gefrierbeutel|kise freezer
batteries|🔋|batteries|باتری|Batterien|batri
lightbulb|💡|light bulbs|لامپ|Glühbirnen|lamp
candles|🕯️|candles|شمع|Kerzen|sham
matches|🔥|matches,lighter|کبریت,فندک|Streichhölzer,feuerzeug|
airfreshener|🌸|air freshener|خوشبو کننده هوا|Lufterfrischer|
gloves|🧤|rubber gloves|دستکش,دستکش ظرفشویی|Gummihandschuhe|dastkesh
flowers|💐|flowers|گل|Blumen|gol`,
  pet: `
catfood|🐈|cat food|غذای گربه|Katzenfutter|ghazaye gorbe
catlitter|🐈|cat litter|خاک گربه|Katzenstreu|khak gorbe
dogfood|🐕|dog food|غذای سگ|Hundefutter|ghazaye sag`,
};

const list = (s) => (s || '').split(',').map((x) => x.trim()).filter(Boolean);

export const CATALOG = Object.entries(RAW).flatMap(([aisle, block]) =>
  block.trim().split('\n').map((line) => {
    const [id, emoji, en, fa, de, fi] = line.split('|');
    const [E, F, D] = [list(en), list(fa), list(de)];
    return { id, emoji, aisle, en: E[0], fa: F[0], de: D[0], names: { en: E, fa: F, de: D, fi: list(fi) } };
  }));
