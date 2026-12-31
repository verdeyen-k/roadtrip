// Every country in the world, by region. The family can turn up in any of them!
// country | picture | hard clue | easier clue
// Don't put the country's name in its own clues. The last clue (the region and first letter) is made automatically.
// A country with no clues here has special places in places.js instead.
(function (root) {
  const TEXT = `
# North America
Canada | 🍁 | They put maple syrup on everything. | A hockey player and a beaver helped push the car out of the snow!
United States | 🦅
Mexico | 🌮
Greenland | 🧊

# Central America
Guatemala | 🌽 | They saw a bright green bird with a super long tail. It's on the flag AND the money. | They climbed the old Maya temples of Tikal, in the jungle!
Belize | 🤿 | They dove next to a giant, perfectly round blue hole in the sea. | It's the only country around here where the main language is English!
Honduras | ⚽ | They found stone staircases covered in Maya writing at Copán. | Its flag has five blue stars in the middle!
El Salvador | 🫓 | They ate pupusas, which are stuffed flat corn cakes. | It's the smallest country in Central America!
Nicaragua | 🌋 | They went sledding down a volcano. On purpose! | It has a giant lake with a volcano island in it!
Costa Rica | 🦥 | A sloth crossed the road. It took all afternoon. | This country has no army, but it has lots of rainforest. Its name means "rich coast"!
Panama | 🚢 | Dad bought a famous hat, but it was really from Ecuador. | They watched giant ships take a shortcut between two oceans!

# the Caribbean
Cuba | 🚙 | Everybody here drives colourful cars from the 1950s. | It's the biggest island in the Caribbean, and its capital is Havana!
Jamaica | 🎵 | A bobsled team from this hot, sunny place went to the Winter Olympics. | They danced to reggae music, and Usain Bolt zoomed past the car!
Haiti | 🥁 | They climbed to a giant fort on top of a mountain. | It shares an island with the Dominican Republic!
Dominican Republic | ⚾ | Everybody here is amazing at baseball. | It shares an island with Haiti!
Bahamas | 🐷 | Pigs swam up to the car and asked for snacks. | It has hundreds of sunny islands, very close to Florida!
Saint Kitts and Nevis | 🐒 | There might be more monkeys than people here. | It's the smallest country in all the Americas, and it's two islands!
Antigua and Barbuda | 🏖️ | People say it has a different beach for every day of the year. | It has two main islands, and both of them are in its name!
Dominica | 🦜 | They hiked to a lake that boils! | A purple parrot is on its flag. Don't mix it up with the country that has "Republic" in its name!
Saint Lucia | ⛰️ | They drove right up to a volcano that smells like rotten eggs. | It has two pointy mountains by the sea called the Pitons!
Saint Vincent and the Grenadines | 🏴‍☠️ | Pirate movies were filmed here. | It's one big island and a long line of little ones, with a volcano called La Soufrière!
Barbados | 🐟 | They ate flying fish for lunch. | Rihanna is from this island!
Grenada | 🌰 | The whole island smells like spices. | There's a nutmeg on its flag!
Trinidad and Tobago | 🛢️ | They found a lake made of sticky black tar. | The steelpan drum was invented on these two islands!

# South America
Colombia | ☕ | Mom drank six cups of coffee, and now she can't stop talking. | Shakira is from here, and so are lots of shiny green emeralds!
Venezuela | 💦 | They saw lightning over one lake almost every night. | They looked up at Angel Falls, the tallest waterfall in the world!
Guyana | 🦦 | They saw a giant river otter as long as Dad. | It's the only country in South America where the main language is English!
Suriname | 🌳 | Almost the whole country is covered in trees. | It's the smallest country in South America, and people here speak Dutch!
Ecuador | 🐢
Peru | 🦙
Brazil | 🦜
Bolivia | 🧂 | They drove across the biggest salt flat in the world. It looked like a giant mirror! | It has no beach, but it shares super high Lake Titicaca with Peru!
Paraguay | 🧉 | Its flag has a different picture on the back. | It has no ocean, and it's squeezed between Brazil, Argentina and Bolivia!
Uruguay | 🏆 | There are way more cows than people. | This little country won the very first soccer World Cup, in 1930!
Argentina | 🥩
Chile | 🌶️

# Northern Europe
Iceland | ♨️
Norway | 🛶 | They drove through the longest road tunnel in the world. | They saw deep blue fjords, and old Viking ships in Oslo!
Sweden | 🪑 | Dad built a shelf and had four screws left over. | IKEA, Pippi Longstocking and Minecraft all come from here!
Finland | 🦌
Denmark | 🧱 | Grandma stepped on a tiny plastic brick. OW! | LEGO comes from here, and there's a statue of the Little Mermaid!
Estonia | 💻 | Skype was first built here. | It's across the sea from Finland, and its capital is Tallinn!
Latvia | 🎶 | They heard thousands of people singing in one giant choir. | It's the middle one of the three Baltic countries, and its capital is Riga!
Lithuania | 🏀 | They found a hill covered in more than 100,000 crosses. | It's the biggest of the three Baltic countries, and its capital is Vilnius!

# Western Europe
Ireland | 🍀 | They looked for a pot of gold and only found sheep. | It's a very green island country with leprechaun stories and St. Patrick's Day!
United Kingdom | 💂
France | 🥐
Monaco | 🏎️ | Race cars zoomed past them on the city streets! | It's the second smallest country in the world, right next to France and the sea!
Belgium | 🧇 | They ate fries with mayonnaise. | They got waffles, chocolate and Smurfs in Brussels!
Netherlands | 🌷 | There are more bikes than people here. | They saw windmills, wooden shoes and a million tulips!
Luxembourg | 🏰 | All the buses and trains here are free! | It's a tiny country between France, Germany and Belgium!
Germany | 🥨 | They drove super fast on the Autobahn. | They ate a pretzel as big as the steering wheel, in Berlin!
Switzerland | 🧀 | The clocks are always right, and the cheese has holes. | They yodelled in the Alps and ate chocolate. Its flag is a square!
Liechtenstein | 👑 | It's so small that the car drove across it in about half an hour. | This tiny country is squished between Switzerland and Austria!
Austria | 🎻 | Mozart was born here. | They sang on the hills like in The Sound of Music, then went to Vienna!

# Southern Europe
Portugal | 🚋 | They ate little custard tarts until their tummies hurt. | Cristiano Ronaldo is from here. It's right next to Spain!
Spain | 💃 | They had dinner at 10 o'clock at night. | They danced flamenco, and saw a giant church in Barcelona that still wasn't finished!
Andorra | ⛷️ | They went skiing in the Pyrenees mountains. | It's a tiny country stuck between France and Spain!
Italy | 🍕
San Marino | 🗼 | It says it's the oldest republic in the world. | It's a tiny country on a mountain, with Italy all the way around it!
Vatican City | ⛪ | Guards in stripy blue and yellow uniforms told Dad to stop honking. | It's the smallest country in the world, inside Rome. The Pope lives here!
Malta | ⚔️ | They found stone temples that are older than the pyramids. | It's a little island country south of Sicily. Knights used to live here!
Greece | 🏺
Cyprus | 🐈 | Stories say the goddess Aphrodite came out of the sea foam here. | It's an island with a picture of itself on its flag!
Slovenia | 🐉 | They crossed a bridge guarded by green dragons in Ljubljana. | They rowed to a tiny church on an island in Lake Bled!
Croatia | 👔 | The necktie comes from here. | Its flag has red and white checkers, and it has more than 1,000 islands!
Bosnia and Herzegovina | 🌉 | They watched people dive off a very tall old stone bridge in Mostar. | The capital is Sarajevo. This country has the word "and" in its name!
Serbia | 🎾 | Novak Djokovic hit a tennis ball right over the car. | The capital is Belgrade, where two big rivers meet!
Montenegro | 🏔️ | They drove around a beautiful twisty bay called Kotor. | Its name means "Black Mountain"!
Kosovo | 🆕 | A giant sign here spells out NEWBORN. | It became a country in 2008, and its capital is Pristina!
North Macedonia | ☀️ | Its flag looks like a big yellow sun with stripes. | It's just above Greece, and its name starts with a direction!
Albania | 🦅 | There are little concrete bunkers everywhere. | A black eagle with two heads is on its red flag. The capital is Tirana!

# Eastern Europe
Poland | 🥟 | They saw the heaviest wild animals in Europe, called bison. | They ate pierogi in Warsaw!
Czechia | 🏰 | The word "robot" was first used in a play from here. | They saw a famous old clock and a huge castle in Prague!
Slovakia | 🏰 | It has more castles for each person than almost anywhere. | The capital is Bratislava, and it used to be stuck together with Czechia!
Hungary | 🧩 | The Rubik's Cube was invented here. | They ate goulash and had a hot bath in Budapest!
Romania | 🧛 | The baby grew two pointy teeth... just kidding! | They visited Dracula's castle in Transylvania!
Bulgaria | 🌹 | People here nod for NO and shake their heads for YES! | They smelled a whole valley of roses. The capital is Sofia!
Moldova | 🍇 | They got lost in the biggest wine cellar in the world. It has streets! | It's a little country between Romania and Ukraine!
Ukraine | 🌻 | They saw giant fields of sunflowers. | Its flag is blue on top and yellow on the bottom, like the sky over a field of wheat!
Belarus | 🥔 | People here eat more potatoes than almost anybody. | It's between Poland and Russia, and its capital is Minsk!
Russia | 🪆

# the Middle East
Turkey | 🧿
Syria | 🏺 | Damascus is one of the oldest cities in the whole world. | It's just below Turkey, and next to Iraq!
Lebanon | 🌲 | They ate hummus and tabbouleh by the sea. | It has a green cedar tree on its flag!
Israel | 🌊 | They found old scrolls hidden in caves for 2,000 years. | They floated in the Dead Sea without even trying. Its flag has a blue star!
Palestine | 🫒 | They picked olives from trees that are hundreds of years old. | They visited Bethlehem!
Jordan | 🐫 | They camped in a red desert that looks like Mars. | They found Petra, a city carved into pink rock!
Iraq | 📜 | Some of the first writing ever was done here. | It has two famous rivers, the Tigris and the Euphrates. The capital is Baghdad!
Iran | 🐱 | It's a really good place to buy a fluffy carpet or a fluffy cat. | It used to be called Persia, and its capital is Tehran!
Kuwait | 🗼 | They saw blue towers that look like giant marbles on sticks. | It's a small, very hot country between Iraq and Saudi Arabia!
Saudi Arabia | 🕋 | It's a giant country with no rivers at all! | Millions of Muslims travel to Mecca here!
Bahrain | 🌴 | One lonely tree has lived in the desert here for about 400 years. | It's a tiny island country with a long bridge to Saudi Arabia!
Qatar | ⚽ | Robots rode the camels in a camel race! | The soccer World Cup was here in 2022!
United Arab Emirates | 🏙️
Oman | ⛵ | Sinbad the Sailor is said to have come from here. | It's on the corner of Arabia, next to Yemen, and its capital is Muscat!
Yemen | 🌳 | They saw strange trees shaped like umbrellas, with red sap called dragon's blood. | It's at the very bottom of Arabia, below Saudi Arabia!

# the Caucasus Mountains
Georgia | 🍞 | They went down into one of the deepest caves in the world. | It has the same name as an American state, but it's in the mountains by the Black Sea!
Armenia | ⛪ | Every kid here learns chess at school! | It was the first country to become Christian. The capital is Yerevan!
Azerbaijan | 🔥 | They saw a hillside that has been on fire for a very long time. | The capital is Baku, with skyscrapers shaped like flames!

# Central Asia
Kazakhstan | 🚀 | A rocket to space blasted off right over the car! | It's the biggest country in the world with no ocean beach!
Uzbekistan | 🕌 | To get to the ocean from here, you have to cross at least TWO other countries. | They saw shiny blue tiles in Samarkand, on the old Silk Road!
Turkmenistan | 🔥 | A huge hole in the desert has been burning since long before Mom was a kid. | The capital is full of white marble, and it's just above Iran!
Kyrgyzstan | 🦅 | A hunter let a golden eagle sit on the car. | Its flag is red, with the top of a round tent inside a sun!
Tajikistan | 🏔️ | More than 90% of this country is mountains! | They drove the super high Pamir Highway. The capital is Dushanbe!
Afghanistan | 🪁 | The kids had a kite fight. | It's between Iran and Pakistan, and its capital is Kabul!

# South Asia
Pakistan | 🏔️ | Lots of the world's soccer balls are made here. | It has K2, the second tallest mountain in the world!
India | 🐘
Nepal | 🏔️
Bhutan | 🐉 | This country measures how HAPPY everybody is. | It's in the Himalayas, with a big white dragon on its flag!
Bangladesh | 🐅 | A tiger swam past in a swampy forest. | It has India on almost every side, and its capital is Dhaka!
Sri Lanka | 🍵 | They took a train through hills covered in tea. | It's a teardrop-shaped island just below India!
Maldives | 🏝️ | This is the flattest country in the world! | It's more than 1,000 tiny coral islands in the Indian Ocean!

# East Asia
China | 🐼
Mongolia | 🐎
North Korea | 🚧 | Hardly any tourists get to come here. | The capital is Pyongyang. It's on top of a country with almost the same name!
South Korea | 🎤 | They learned a dance from BTS. | They ate kimchi in Seoul!
Japan | 🍣
Taiwan | 🧋 | The garbage truck plays music like an ice cream truck! | Bubble tea was invented on this island!

# Southeast Asia
Myanmar | 🛕 | They flew a hot air balloon over thousands of old temples. | It used to be called Burma, and it's next to Thailand!
Thailand | 🛺 | They rode a tuk-tuk to a floating market. | They ate pad thai in Bangkok!
Laos | 🫙 | They found a field full of giant stone jars, and nobody knows for sure why. | It has no ocean, and it's between Thailand and Vietnam!
Cambodia | 🛕
Vietnam | 🍜 | They floated past thousands of pointy islands in Ha Long Bay. | They ate pho noodle soup in Hanoi!
Malaysia | 🏙️ | They sniffed the biggest flower in the world. It stinks! | They went up the giant twin towers in Kuala Lumpur!
Singapore | 🦁 | Dad got told off about chewing gum. | It's a country that's just one city, with a statue that's half lion, half fish!
Brunei | 👑 | The sultan here lives in a palace with more than 1,700 rooms. | It's a tiny, rich country on the island of Borneo!
Indonesia | 🐉
Timor-Leste | 🐊 | A story says this island used to be a crocodile! | It's half of an island, between Indonesia and Australia!
Philippines | 🍫 | They saw more than 1,000 round hills that look like chocolate drops. | It has more than 7,000 islands, and its capital is Manila!

# North Africa
Egypt | 🐪
Libya | 🏜️ | It's almost all desert, with lots of oil under the sand. | The capital is Tripoli. It's right next to Egypt!
Tunisia | 🌟 | Part of Star Wars was filmed in the desert here. | Hannibal and his war elephants came from Carthage, which was here!
Algeria | 🏜️ | They saw paintings on rocks that are thousands of years old. | It's the biggest country in all of Africa!
Morocco | 🫖 | They saw goats standing in a tree! | They drank mint tea in the markets of Marrakesh, close to Spain!
Sudan | 🔺 | It has more pyramids than Egypt! | The capital is Khartoum, where the Blue Nile meets the White Nile!

# West Africa
Mauritania | 🚂 | They rode on one of the longest trains in the world, full of iron rocks. | It's a big desert country just above Senegal!
Mali | 📜
Niger | 🦒 | They saw the last wild giraffes in West Africa. | It has the same name as a big river, and it's just above Nigeria!
Senegal | 🥁 | They drove past a lake that sometimes turns PINK. | The capital is Dakar, the city that a famous desert race was named after!
Gambia | 🚣 | They crossed the river to look at some very friendly crocodiles. | It's the smallest country on the African mainland, and it's skinny like its river!
Guinea-Bissau | 🦛 | Hippos here swim in the salty sea! | It has a dash in its name, and people speak Portuguese!
Guinea | 🎶 | Three huge rivers begin in the mountains here. | The capital is Conakry. Three other countries have this name inside their names!
Sierra Leone | 💎 | They looked for diamonds and found a sock. | The capital is Freetown, and its name means "Lion Mountains"!
Liberia | ⭐ | Its flag looks like America's, but with only one star. | It was started by people who came from America, and many of them had been freed from slavery!
Ivory Coast | 🍫 | This country grows more cocoa beans than any other in the world! | Its name is about elephant tusks and the beach!
Ghana | 🪘 | They bought bright, stripy kente cloth. | It's between Ivory Coast and Togo, and its capital is Accra!
Togo | 🏠 | They saw mud houses that look like tiny castles. | It's a very skinny country between Ghana and Benin!
Benin | 🛶 | They visited a village built on stilts in a lake. | It's right between Togo and Nigeria!
Burkina Faso | 🎬 | Africa's biggest film festival is here. | The capital has a super fun name: Ouagadougou!
Nigeria | 🎥 | They were in a movie! The movies here are called Nollywood. | More people live here than in any other country in Africa!
Cape Verde | 🐢 | Baby sea turtles raced them to the sea. | It's a bunch of volcano islands in the ocean, west of Senegal!

# Central Africa
Chad | 🏜️ | They saw crocodiles living in the middle of the desert. | It has the same name as its big lake, and as some guys!
Cameroon | 🦁 | They saw the biggest frog in the world. It's as heavy as a cat! | Its soccer team is called the Indomitable Lions!
Central African Republic | 🐘 | They saw a big crowd of forest elephants in a muddy clearing. | Its name tells you exactly where it is!
Equatorial Guinea | 🌴 | It's the only country in Africa where Spanish is a main language. | Its capital used to be on an island, and its name sounds like "equator"!
Gabon | 🦍 | They saw hippos and elephants walking on the beach. | It's almost all rainforest, and it's on the equator, by the sea. The big city is Libreville!
Republic of the Congo | 🦍 | From the capital, you can see another country's capital across the river. | The capital is Brazzaville. It's the SMALLER of two neighbours with the same river name!
DR Congo | 🦓 | They saw an okapi. It looks like a zebra mixed with a giraffe! | It's the second biggest country in Africa, and its capital is Kinshasa!
Sao Tome and Principe | 🍫 | They stood with one foot on each side of the equator, on a tiny island. | It's two little islands in the ocean near Gabon!

# East Africa
Eritrea | 🚲 | Everybody here loves bike races. | It's on the Red Sea, just above Ethiopia!
Djibouti | 🧂 | They floated in a super salty lake, way below the sea. | It's a tiny country on the corner of the Red Sea, and it starts with a silent letter!
Ethiopia | ☕ | The calendar here has 13 months! | They saw churches carved down into the rock. Coffee was first found here!
Somalia | 🐫 | There are millions and millions of camels here. | It has the longest coast on Africa's mainland, and it's shaped like a 7!
South Sudan | 🆕 | Millions of antelopes ran past the car. | It's the newest country in the world. It started in 2011!
Uganda | 🦍 | They tiptoed past a family of mountain gorillas. | It's next to Kenya, on giant Lake Victoria, and its capital is Kampala!
Kenya | 🏃 | The fastest marathon runners in the world passed the car. | They saw lions in the Maasai Mara, near Nairobi!
Rwanda | 🦍 | People call this the Land of a Thousand Hills. | It's a small, super clean country with gorillas. The capital is Kigali!
Burundi | 🥁 | They heard amazing drummers with drums on their heads. | It's a tiny country just below Rwanda!
Tanzania | 🦁
Seychelles | 🥥 | They found the biggest seed in the world. It's a giant coconut! | It's more than 100 islands in the Indian Ocean, with giant tortoises!
Comoros | 🐟 | A fish that everybody thought was extinct was found swimming here. | It's a few volcano islands between Madagascar and Africa!
Mauritius | 🦤 | The dodo bird used to live here! | It's an island in the Indian Ocean, east of Madagascar!
Madagascar | 🐒

# Southern Africa
Angola | 🌊 | They saw a super rare giant black antelope. | People here speak Portuguese. It's on the ocean, and its capital is Luanda!
Zambia | 🦇 | Ten million bats flew over the car! | It's shaped a bit like a butterfly, and its capital is Lusaka!
Malawi | 🐠 | They swam with hundreds of kinds of colourful fish in one giant lake. | It's a long, skinny country next to its long, skinny lake!
Mozambique | 🐬 | They looked for dugongs, which are like sea cows. | It's on the coast across from Madagascar, and its capital is Maputo!
Zimbabwe | 🌈
Botswana | 🐘 | It has more elephants than any other country! | They paddled through the Okavango, a river that ends in the desert!
Namibia | 🏜️ | They sledded down giant orange sand dunes. | They saw shipwrecks on the foggy Skeleton Coast!
Eswatini | 💃 | It still has a king, and he's in charge. | It's a tiny country that used to be called Swaziland!
Lesotho | 🏔️ | The whole country is up high in the mountains, and there's even skiing! | It has South Africa all the way around it!
South Africa | ⛰️

# Oceania
Australia | 🦘
New Zealand | 🥝
Papua New Guinea | 🐦 | People here speak more than 800 languages! | They saw birds of paradise. It shares a big island with Indonesia!
Solomon Islands | 🌺 | Some people here have dark skin and naturally blond hair. | It's a long chain of islands east of Papua New Guinea, named after a king in the Bible!
Vanuatu | 🌋 | They mailed a postcard from a post office UNDER the water. | People here jump off tall towers with vines on their ankles!
Fiji | 🏉 | They cheered for a gold medal rugby team. | It has more than 300 islands, and people say "Bula!" to say hello!
Tonga | 🐋 | They saw giant whales with their babies. | It's the only kingdom in the Pacific, and it's near Fiji!
Samoa | 🌴 | This country skipped a whole day in 2011! | They swam in a giant ocean hole called To Sua. It's an island country just above Tonga!
Tuvalu | 🌐 | Lots of websites use this country's letters: dot TV! | It's a super tiny country north of Fiji, and hardly anybody visits!
Kiribati | 🌅 | Its name is said like "Kiri-bass". | Its islands are spread out in every direction from where the equator crosses the date line!
Nauru | 🐦 | It got rich from very, very old bird poop. | It's the smallest island country in the world, and it has no official capital!
Marshall Islands | 🤿 | People here made maps of the waves out of sticks. | The islands are super skinny rings of coral, north of Kiribati. The capital is Majuro!
Micronesia | 🪙 | They tried to pay with a stone coin bigger than the car! | Its name means "small islands"!
Palau | 🪼 | They swam in a lake full of jellyfish that don't really sting. | It's a small island country east of the Philippines, with a yellow circle on its blue flag!
`;
  const COUNTRIES = [];
  let region = '';
  TEXT.trim().split('\n').forEach(line => {
    if (line[0] === '#') { region = line.slice(2).trim(); return; }
    if (!line.trim()) return;
    const [name, pic, ...clues] = line.split('|').map(s => s.trim());
    COUNTRIES.push({ name, pic, region, clues });
  });
  if (typeof module !== 'undefined') module.exports = COUNTRIES; else root.COUNTRIES = COUNTRIES;
})(this);
