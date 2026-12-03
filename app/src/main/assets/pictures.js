'use strict';
const cardPictures = new Map([
  [
    "[\"mouse\",\"мышь, мы́шка, мышка\",\"computing: input device\"]",
    "mulberry-1.svg"
  ],
  [
    "[\"mouse\",\"мышь, мы́шка, мышка\",\"rodent of the genus Mus\"]",
    "mulberry-2.svg"
  ],
  [
    "[\"umbrella\",\"зонт, зо́нтик, зонтик\",\"cloth-covered frame used for protection against rain or sun\"]",
    "mulberry-3.svg"
  ],
  [
    "[\"apple\",\"яблоко, я́блоко\",\"fruit of Malus domestica\"]",
    "mulberry-4.svg"
  ],
  [
    "[\"bicycle\",\"велосипе́д, ве́лик, велосипед\",\"vehicle\"]",
    "mulberry-5.svg"
  ],
  [
    "[\"water\",\"полива́ть, поли́ть\",\"to pour water into the soil surrounding (plants)\"]",
    "mulberry-6.svg"
  ],
  [
    "[\"moon\",\"луна, луна́, ме́сяц, месяц\",\"the natural satellite of planet Earth\"]",
    "mulberry-7.svg"
  ],
  [
    "[\"ball\",\"мяч, шар, мя́чик, ша́рик\",\"object, generally spherical, used for playing games\"]",
    "mulberry-8.svg"
  ],
  [
    "[\"banana\",\"банан, бана́н\",\"fruit\"]",
    "mulberry-9.svg"
  ],
  [
    "[\"bird\",\"птица, по́тка, пта́х, пта́ха, пта́шка, пти́ца\",\"animal\"]",
    "mulberry-10.svg"
  ],
  [
    "[\"boat\",\"ло́дка, бот, ладья́, чёлн, шлю́пка\",\"water craft\"]",
    "mulberry-11.svg"
  ],
  [
    "[\"bread\",\"хлеб\",\"baked dough made from cereals\"]",
    "mulberry-12.svg"
  ],
  [
    "[\"bus\",\"авто́бус, автобус\",\"vehicle\"]",
    "mulberry-13.svg"
  ],
  [
    "[\"cake\",\"торт, кекс, пиро́жное\",\"type of sweet dessert\"]",
    "mulberry-14.svg"
  ],
  [
    "[\"car\",\"авто́, автомаши́на, автомоби́ль, маши́на, та́чка\",\"automobile, a vehicle steered by a driver\"]",
    "mulberry-15.svg"
  ],
  [
    "[\"carrot\",\"морковь, морко́вка, морко́вь, мо́рква, морква́\",\"Daucus carota ssp. sativus\"]",
    "mulberry-16.svg"
  ],
  [
    "[\"cat\",\"кот, кошка, ко́шка\",\"domestic species\"]",
    "mulberry-17.svg"
  ],
  [
    "[\"cheese\",\"сыр, тво́рог, творо́г\",\"dairy product\"]",
    "mulberry-18.svg"
  ],
  [
    "[\"clock\",\"часы́, часы\",\"instrument to measure or keep track of time\"]",
    "mulberry-19.svg"
  ],
  [
    "[\"dog\",\"пёс, пси́на, соба́ка, собака\",\"animal\"]",
    "mulberry-20.svg"
  ],
  [
    "[\"door\",\"дверь, две́ри\",\"portal of entry into a building, room or vehicle\"]",
    "mulberry-21.svg"
  ],
  [
    "[\"egg\",\"яйцо, яйцо́\",\"edible egg of a domestic fowl; the contents of such an egg or eggs used as food\"]",
    "mulberry-22.svg"
  ],
  [
    "[\"fish\",\"рыба, ры́ба\",\"vertebrate animal\"]",
    "mulberry-23.svg"
  ],
  [
    "[\"flower\",\"цвето́к, цветы́, цветок\",\"reproductive structure in angiosperms\"]",
    "mulberry-24.svg"
  ],
  [
    "[\"fork\",\"вилка, ви́лка\",\"eating utensil\"]",
    "mulberry-25.svg"
  ],
  [
    "[\"horse\",\"конь, лошадь, ло́шадь\",\"members of the species Equus ferus\"]",
    "mulberry-26.svg"
  ],
  [
    "[\"house\",\"дом\",\"human abode\"]",
    "mulberry-27.svg"
  ],
  [
    "[\"knife\",\"нож, но́жик\",\"utensil or tool designed for cutting\"]",
    "mulberry-28.svg"
  ],
  [
    "[\"lemon\",\"лимон, лимо́н\",\"citrus fruit\"]",
    "mulberry-29.svg"
  ],
  [
    "[\"milk\",\"молоко, молоко́\",\"liquid\"]",
    "mulberry-30.svg"
  ],
  [
    "[\"orange\",\"апельсин, апельси́н\",\"fruit\"]",
    "mulberry-31.svg"
  ],
  [
    "[\"pear\",\"груша, гру́ша\",\"fruit\"]",
    "mulberry-32.svg"
  ],
  [
    "[\"pencil\",\"карандаш, каранда́ш\",\"graphite writing-instrument\"]",
    "mulberry-33.svg"
  ],
  [
    "[\"potato\",\"карто́фель, карто́фелина, карто́ха, карто́шка, картофель\",\"plant tuber eaten as starchy vegetable\"]",
    "mulberry-34.svg"
  ],
  [
    "[\"rabbit\",\"кро́лик, крольчи́ха, кролик\",\"mammal\"]",
    "mulberry-35.svg"
  ],
  [
    "[\"shirt\",\"соро́чка, руба́шка, рубашка\",\"article of clothing\"]",
    "mulberry-36.svg"
  ],
  [
    "[\"spoon\",\"ложка, ло́жечка, ло́жка\",\"scooped utensil for eating (or serving)\"]",
    "mulberry-37.svg"
  ],
  [
    "[\"sun\",\"солнце, со́лнце\",\"the star around which the Earth revolves\"]",
    "mulberry-38.svg"
  ],
  [
    "[\"table\",\"стол, таблица\",\"item of furniture\"]",
    "mulberry-39.svg"
  ],
  [
    "[\"tomato\",\"помидор, томат, помидо́р, тома́т\",\"fruit\"]",
    "mulberry-40.svg"
  ],
  [
    "[\"train\",\"поезд, по́езд, парово́з\",\"line of connected cars or carriages\"]",
    "mulberry-41.svg"
  ],
  [
    "[\"tree\",\"дерево, де́рево, дре́во\",\"large woody plant\"]",
    "mulberry-42.svg"
  ],
  [
    "[\"water\",\"вода, вода́\",\"inorganic compound H₂O\"]",
    "mulberry-43.svg"
  ],
  [
    "[\"window\",\"окно, окно́, око́шко\",\"opening for light and air\"]",
    "mulberry-44.svg"
  ],
  ["[\"ant\",\"муравей, мураве́й, мура́шка, мураве́ль\",\"insect\"]","mulberry-45.svg"],
  ["[\"antelope\",\"антилопа, антило́па\",\"mammal of the family Bovidae\"]","mulberry-46.svg"],
  ["[\"beetle\",\"жук, жесткокры́лый\",\"insect\"]","mulberry-47.svg"],
  ["[\"buffalo\",\"бу́йвол, буйвол\",\"bovid of the Bubalina subtribe\"]","mulberry-48.svg"],
  ["[\"camel\",\"верблюд, верблю́д\",\"beast of burden\"]","mulberry-49.svg"],
  ["[\"cheetah\",\"гепа́рд, гепард\",\"Acinonyx jubatus\"]","mulberry-50.svg"],
  ["[\"chimpanzee\",\"шимпанзе́, шимпанзе\",\"any hominid of the genus Pan\"]","mulberry-51.svg"],
  ["[\"chipmunk\",\"бурунду́к, бурундук\",\"rodent\"]","mulberry-52.svg"],
  ["[\"crocodile\",\"крокоди́л, крокодил\",\"reptile\"]","mulberry-53.svg"],
  ["[\"deer\",\"оле́нь, олень\",\"animal of the family Cervidae\"]","mulberry-54.svg"],
  ["[\"dragonfly\",\"стрекоза́, стрекоза\",\"insect of the infraorder Anisoptera\"]","mulberry-55.svg"],
  ["[\"elephant\",\"слон, слони́ха\",\"mammal\"]","mulberry-56.svg"],
  ["[\"ferret\",\"хорёк, хорь\",\"the mammal Mustela putorius furo\"]","mulberry-57.svg"],
  ["[\"flamingo\",\"флами́нго, фламинго\",\"bird\"]","mulberry-58.svg"],
  ["[\"giraffe\",\"жираф, жира́ф, гира́ф, жира́фа\",\"mammal\"]","mulberry-59.svg"],
  ["[\"goldfish\",\"золота́я ры́бка, золотая рыбка\",\"fish\"]","mulberry-60.svg"],
  ["[\"goose\",\"гусь, гуса́к, гусы́ня\",\"a grazing waterfowl of the family Anatidae\"]","mulberry-61.svg"],
  ["[\"hedgehog\",\"ёж, ёжик, ежа́к, ежи́ха\",\"animal\"]","mulberry-62.svg"],
  ["[\"heron\",\"ца́пля, цапля\",\"bird\"]","mulberry-63.svg"],
  ["[\"hippopotamus\",\"бегемо́т, гиппопота́м, бегемот\",\"African mammal\"]","mulberry-64.svg"],
  ["[\"kangaroo\",\"кенгуру́, кенгуру\",\"marsupial\"]","mulberry-65.svg"],
  ["[\"koala\",\"коа́ла, коала\",\"a tree-dwelling marsupial that resembles a small bear\"]","mulberry-66.svg"],
  ["[\"leopard\",\"барс, леопа́рд, леопард\",\"a large wild cat with a spotted coat, Panthera pardus\"]","mulberry-67.svg"],
  ["[\"ostrich\",\"страус, стра́ус\",\"large flightless bird\"]","mulberry-68.svg"],
  ["[\"owl\",\"сыч, сова, сова́, фи́лин\",\"bird\"]","mulberry-69.svg"],
  ["[\"panda\",\"бамбуковый медведь, па́нда, панда\",\"Ailuropoda melanoleuca\"]","mulberry-70.svg"],
  ["[\"peacock\",\"павли́н, па́ва, павлин\",\"pheasant of one of the genera Pavo and Afropavo\"]","mulberry-71.svg"],
  ["[\"pelican\",\"пелика́н, пеликан\",\"any of various seabirds of the family Pelecanidae\"]","mulberry-72.svg"],
  ["[\"penguin\",\"пингвин, пингви́н\",\"flightless sea bird\"]","mulberry-73.svg"],
  ["[\"polar bear\",\"бе́лый медве́дь, поля́рный медве́дь, белый медведь\",\"Ursus maritimus\"]","mulberry-74.svg"],
  ["[\"reindeer\",\"кари́бу, се́верный оле́нь, северный олень\",\"Rangifer tarandus\"]","mulberry-75.svg"],
  ["[\"rhinoceros\",\"носоро́г, носорог\",\"herbivorous pachyderm with horn(s)\"]","mulberry-76.svg"],
  ["[\"swan\",\"лебедь, ле́бедь\",\"waterfowl of the genus Cygnus\"]","mulberry-77.svg"],
  ["[\"tiger\",\"тигр\",\"The mammal Panthera tigris\"]","mulberry-78.svg"],
  ["[\"tortoise\",\"черепа́ха, желвь\",\"land-dwelling reptile\"]","mulberry-79.svg"],
  ["[\"walrus\",\"морж\",\"large Arctic marine mammal\"]","mulberry-80.svg"],
  ["[\"wasp\",\"оса́, оса\",\"insect\"]","mulberry-81.svg"],
  ["[\"zebra\",\"зебра, зе́бра\",\"African animal\"]","mulberry-82.svg"],
  ["[\"acorn\",\"жёлудь\",\"fruit of the oak tree\"]","mulberry-83.svg"],
  ["[\"artichoke\",\"артишо́к, артишок\",\"vegetable\"]","mulberry-84.svg"],
  ["[\"bagel\",\"бейгл, бу́блик, бара́нка, бе́йгель, кре́ндель, рога́лик\",\"toroidal bread roll that is boiled and then baked\"]","mulberry-85.svg"],
  ["[\"baked beans\",\"тушёная фасо́ль\",\"food\"]","mulberry-86.svg"],
  ["[\"beetroot\",\"свёкла, бура́к, буря́к, свекла́\",\"normally deep-red-coloured root vegetable\"]","mulberry-87.svg"],
  ["[\"broccoli\",\"бро́кколи, брокколи\",\"plant Brassica oleracea var. italica\"]","mulberry-88.svg"],
  ["[\"butternut squash\",\"тыква мускатная\",\"Cucurbita moschata cultivar\"]","mulberry-89.svg"],
  ["[\"celeriac\",\"сельдере́й, сельдере́й души́стый, сельдере́й культу́рный, сельдере́й паху́чий\",\"form of celery\"]","mulberry-90.svg"],
  ["[\"chicken breast\",\"кури́ная гру́дка\",\"chicken body meat\"]","mulberry-91.svg"],
  ["[\"cornflakes\",\"ко̀рнфле́кс, кукуру́зные хло́пья, хло́пья\",\"breakfast cereal\"]","mulberry-92.svg"],
  ["[\"courgette\",\"кабачо́к, цукки́ни\",\"a small marrow/squash\"]","mulberry-93.svg"],
  ["[\"croissant\",\"круасса́н, рога́лик, круассан\",\"a flaky roll or pastry in a form of a crescent\"]","mulberry-94.svg"],
  ["[\"garlic\",\"чесно́к, чеснок\",\"plant\"]","mulberry-95.svg"],
  ["[\"garlic bread\",\"чесно́чный хлеб\",\"bread topped with garlic\"]","mulberry-96.svg"],
  ["[\"hazelnut\",\"лесно́й оре́х, оре́х, фунду́к\",\"fruit\"]","mulberry-97.svg"],
  ["[\"leek\",\"лук-поре́й, поре́й, лук-порей\",\"vegetable\"]","mulberry-98.svg"],
  ["[\"macaroni\",\"рожок, макаро́ны\",\"type of pasta\"]","mulberry-99.svg"],
  ["[\"muesli\",\"мю́сли\",\"breakfast dish\"]","mulberry-100.svg"],
  ["[\"olive oil\",\"оли́вковое ма́сло, оливковое масло\",\"oil pressed from olives\"]","mulberry-101.svg"],
  ["[\"omelette\",\"омле́т, яи́чница, омлет\",\"dish made with beaten eggs\"]","mulberry-102.svg"],
  ["[\"peanut\",\"ара́хис, земляно́й оре́х, кита́йский оре́х\",\"a legume resembling a nut\"]","mulberry-103.svg"],
  ["[\"peanut butter\",\"ара́хисовое ма́сло, оре́ховое ма́сло, арахисовая паста\",\"spread made from ground peanuts\"]","mulberry-104.svg"],
  ["[\"raisin\",\"изю́м, изю́мина, изюм\",\"dried grape\"]","mulberry-105.svg"],
  ["[\"ravioli\",\"равиоль\",\"type of Italian pasta and dish\"]","mulberry-106.svg"],
  ["[\"rhubarb\",\"реве́нь, ревень\",\"any plant of the genus Rheum\"]","mulberry-107.svg"],
  ["[\"spinach\",\"шпина́т, шпинат\",\"a particular edible plant, Spinacia oleracea\"]","mulberry-108.svg"],
  ["[\"turnip\",\"ре́па, ре́пка, турне́пс\",\"white root of Brassica rapa\"]","mulberry-109.svg"],
  ["[\"yogurt\",\"йо́гурт, простоква́ша\",\"a milk-based product thickened by a bacterium-aided curdling process\"]","mulberry-110.svg"],
  ["[\"cactus\",\"ка́ктус, кактус\",\"member of the Cactaceae\"]","mulberry-111.svg"],
  ["[\"clover\",\"кле́вер, клевер\",\"plant in genus Trifolium\"]","mulberry-112.svg"],
  ["[\"daffodil\",\"нарци́сс, нарцисс\",\"flower\"]","mulberry-113.svg"],
  ["[\"daisy\",\"маргари́тка\",\"Bellis perennis\"]","mulberry-114.svg"],
  ["[\"ivy\",\"плющ\",\"plant of the genus Hedera\"]","mulberry-115.svg"],
  ["[\"tulip\",\"тюльпа́н, тюльпан\",\"plant\"]","mulberry-116.svg"],
  ["[\"ambulance\",\"ско́рая по́мощь, автомоби́ль ско́рой по́мощи, каре́та, каре́та ско́рой по́мощи, неотло́жка, санита́рная маши́на\",\"emergency vehicle\"]","mulberry-117.svg"],
  ["[\"apron\",\"пере́дник, фа́ртук, фартук\",\"clothing\"]","mulberry-118.svg"],
  ["[\"baking tray\",\"про́тивень\",\"oven-proof tray\"]","mulberry-119.svg"],
  ["[\"beach towel\",\"пля́жное полоте́нце\",\"towel used at the beach\"]","mulberry-120.svg"],
  ["[\"blackboard\",\"доска́, [[школьный|шко́льная]] [[доска́]], кла́ссная доска́\",\"a surface that can be written upon with chalk\"]","mulberry-121.svg"],
  ["[\"bookcase\",\"кни́жный шкаф, этаже́рка\",\"furniture displaying books\"]","mulberry-122.svg"],
  ["[\"bubble wrap\",\"пузырчатая упаковка\",\"cushioning material\"]","mulberry-123.svg"],
  ["[\"can opener\",\"открыва́шка, консе́рвный нож\",\"device used to open tin cans\"]","mulberry-124.svg"],
  ["[\"chandelier\",\"лю́стра, люстра\",\"branched, often ornate, lighting fixture suspended from the ceiling\"]","mulberry-125.svg"],
  ["[\"chest of drawers\",\"комо́д, скры́ня, шифонье́р, шкаф\",\"furniture for the storage of clothes\"]","mulberry-126.svg"],
  ["[\"chisel\",\"долото́, зуби́ло, стаме́ска\",\"tool consisting of a slim oblong block of metal\"]","mulberry-127.svg"],
  ["[\"clothes peg\",\"прище́пка\",\"an object used to attach wet laundry to a clothesline\"]","mulberry-128.svg"],
  ["[\"colander\",\"дуршла́г, дуршлаг\",\"a bowl-shaped kitchen utensil with holes in it used for draining food such as pasta\"]","mulberry-129.svg"],
  ["[\"crayon\",\"[[цветно́й]] [[каранда́ш]], пасте́ль\",\"colored chalk or wax\"]","mulberry-130.svg"],
  ["[\"dental floss\",\"[[ни́тка]] для [[чистка|чи́стки]] [[зуб|зубо́в]], зубна́я нить, флосс\",\"cord of thin filaments used to clean the gaps between the teeth\"]","mulberry-131.svg"],
  ["[\"frying pan\",\"сковорода́, сковоро́дка, сковорода\",\"long-handled, shallow pan used for frying food\"]","mulberry-132.svg"],
  ["[\"grater\",\"тёрка\",\"a tool with which one grates\"]","mulberry-133.svg"],
  ["[\"guitar\",\"гита́ра, гитара\",\"musical instrument\"]","mulberry-134.svg"],
  ["[\"hairbrush\",\"расчёска, щётка, щётка для воло́с\",\"a brush used in hair care\"]","mulberry-135.svg"],
  ["[\"hairdryer\",\"фен\",\"electrical appliance for drying hair\"]","mulberry-136.svg"],
  ["[\"headphones\",\"нау́шники, наушники\",\"pair of speakers worn over or in the ears so only the wearer can hear the sound\"]","mulberry-137.svg"],
  ["[\"helicopter\",\"вертолёт, гелико́птер, геликопте́р\",\"aircraft\"]","mulberry-138.svg"],
  ["[\"ironing board\",\"глади́льная доска́, гладильная доска\",\"a long board on which one can iron\"]","mulberry-139.svg"],
  ["[\"magnet\",\"магни́т, магнит\",\"piece of material that attracts some metals by magnetism\"]","mulberry-140.svg"],
  ["[\"microphone\",\"микрофо́н, микрофон\",\"transducer of sound waves to electricity\"]","mulberry-141.svg"],
  ["[\"microscope\",\"микроскоп, микроско́п\",\"an optical instrument\"]","mulberry-142.svg"],
  ["[\"nail clippers\",\"кни́псеры для ногте́й, щи́пчики для ногте́й\",\"nail trimmer\"]","mulberry-143.svg"],
  ["[\"paperclip\",\"скрепка\",\"\"]","mulberry-144.svg"],
  ["[\"pencil sharpener\",\"точи́лка, точилка\",\"device used to sharpen pencils\"]","mulberry-145.svg"],
  ["[\"pliers\",\"кле́щи, куса́чки, пассати́жи, плоскогу́бцы, щипцы́\",\"gripping tool which multiplies the strength of the user's hand\"]","mulberry-146.svg"],
  ["[\"police car\",\"патру́льная маши́на, полице́йская маши́на, полице́йский автомоби́ль\",\"automobile used by a police officer\"]","mulberry-147.svg"],
  ["[\"rolling pin\",\"ска́лка, скалка\",\"food preparation utensil\"]","mulberry-148.svg"],
  ["[\"skateboard\",\"скейт, скейтбо́рд, скейтборд\",\"sports/recreation platform on wheels\"]","mulberry-149.svg"],
  ["[\"stapler\",\"сшива́тель, сте́плер, степлер\",\"device which binds together paper\"]","mulberry-150.svg"],
  ["[\"stethoscope\",\"стетоско́п, стетоскоп\",\"medical instrument\"]","mulberry-151.svg"],
  ["[\"tape measure\",\"ме́рная ле́нта, метр, руле́тка, сантиме́тр\",\"graduated ribbon for length measurement\"]","mulberry-152.svg"],
  ["[\"teapot\",\"зава́рник, зава́рочный ча́йник, заварно́й ча́йник, ча́йник\",\"vessel for tea\"]","mulberry-153.svg"],
  ["[\"thermometer\",\"гра́дусник, термо́метр, термометр\",\"apparatus used to measure temperature\"]","mulberry-154.svg"],
  ["[\"toaster\",\"то́стер, тостер\",\"device for toasting bread\"]","mulberry-155.svg"],
  ["[\"toothbrush\",\"зубна́я щётка, зубная щётка\",\"brush for cleaning the teeth and tongue\"]","mulberry-156.svg"],
  ["[\"watering can\",\"ле́йка, лейка\",\"utensil for watering plants\"]","mulberry-157.svg"],
  ["[\"wheelbarrow\",\"та́чка, теле́жка, тачка\",\"small cart\"]","mulberry-158.svg"],
  ["[\"wheelchair\",\"инвали́дная коля́ска, инвали́дное кре́сло, кре́сло-ката́лка, кре́сло-коля́ска\",\"chair\"]","mulberry-159.svg"],
  ["[\"xylophone\",\"ксилофо́н, ксилофон\",\"musical instrument\"]","mulberry-160.svg"]
]);
