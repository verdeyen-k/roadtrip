// Special places the family can go. Add your own here! (Every other country is in countries.js.)
// [name, picture, latitude, longitude, [hard clue, medium clue, easy clue], country]
// Leave the country out if the name already ends with it. Don't put the place's name in its own clues.
(function (root) {
  const node = typeof module !== 'undefined';
  const COUNTRIES = node ? require('./countries.js') : root.COUNTRIES, WORLD = node ? require('./world.js') : root.WORLD;
  const SHORT = { USA: 'United States', England: 'United Kingdom' };
  const SPECIAL = [
    ['San Francisco, USA', '🌉', 37.8, -122.4, ['Fog rolled in and Dad drove past the same sea lion three times.', 'They rode a cable car up a super steep hill.', 'They honked the whole way across a giant red-orange bridge!']],
    ['Grand Canyon, USA', '🏜️', 36.1, -112.1, ['A river took millions of years to make this place.', 'The kids yelled "ECHO!" and it yelled back.', 'They parked next to a gigantic, super deep hole in the ground!']],
    ['New York City, USA', '🗽', 40.7, -74.0, ['The car got stuck behind a hundred yellow taxis.', 'They dropped a pizza slice from a very tall skyscraper.', 'They waved at a big green lady holding a torch!']],
    ['Alaska, USA', '🐻', 63.1, -151.0, ['The sun stayed up almost all night, so nobody would go to bed.', 'A moose sat on the car.', 'They are in the biggest and coldest state in America!']],
    ['Hawaii, USA', '🌋', 19.6, -155.5, ['They needed a boat, because roads don\'t go in the ocean.', 'Grandma won a surfing contest.', 'They danced the hula on an island with volcanoes!']],
    ['Chichén Itzá, Mexico', '🌮', 20.7, -88.6, ['They ate so many tacos that the car got slower.', 'They saw a stone pyramid in the jungle, but NOT in Egypt.', 'The Maya people built this pyramid long ago!']],
    ['Amazon Rainforest, Brazil', '🦜', -3.5, -62.0, ['It rained, and rained, and then it rained.', 'A parrot learned to say "Are we there yet?"', 'They saw piranhas in the biggest river in the world!']],
    ['Machu Picchu, Peru', '🦙', -13.2, -72.5, ['The air is thin because they are so high up.', 'A llama spat on the windshield.', 'They found an old Inca city on top of a mountain!']],
    ['Galápagos Islands, Ecuador', '🐢', -0.7, -90.5, ['Charles Darwin came here to look at birds.', 'Blue-footed birds did a funny dance for them.', 'A giant tortoise raced the car on these islands. The tortoise won!']],
    ['Rio de Janeiro, Brazil', '🎉', -22.9, -43.2, ['They played soccer on the beach and lost to a grandma.', 'They joined a huge carnival parade with feathers and drums.', 'A giant statue on a mountain had its arms open wide!']],
    ['Easter Island, Chile', '🗿', -27.1, -109.3, ['They are very, very far from any other land.', 'The baby had a staring contest and lost.', 'They are surrounded by giant stone heads!']],
    ['Patagonia, South America', '🐧', -49.3, -73.0, ['It was so windy that Dad\'s hat went to another country.', 'They saw penguins, but they\'re not in Antarctica.', 'They are almost at the very bottom of South America!'], 'Argentina'],
    ['Greenland', '🧊', 69.2, -51.0, ['It isn\'t very green at all.', 'A dog sled passed them.', 'They are on the biggest island in the world, and it\'s covered in ice!']],
    ['Iceland', '♨️', 64.9, -18.5, ['They drove past a volcano AND a glacier.', 'They looked for elves and took a bath in hot blue water.', 'It isn\'t all ice, even though the name sounds like it!']],
    ['London, England', '💂', 51.5, -0.1, ['Mom had to drive on the left side of the road.', 'They raced a red double-decker bus.', 'They made faces at a palace guard and heard Big Ben go BONG!']],
    ['Paris, France', '🗼', 48.9, 2.4, ['The back seat is full of croissant crumbs.', 'They went to a museum and the Mona Lisa smiled at them.', 'They parked under the Eiffel Tower!']],
    ['Rome, Italy', '🏛️', 41.9, 12.5, ['They tossed coins into a fountain and made a wish for more gelato.', 'They ate spaghetti in a very, very old city.', 'They pretended to be gladiators in the Colosseum!']],
    ['Athens, Greece', '🏺', 38.0, 23.7, ['The dog ate a whole block of feta cheese.', 'The Olympics began in this country.', 'They saw a temple for the goddess Athena!']],
    ['Santa\'s Village, Finland', '🎅', 66.5, 25.7, ['They saw green lights dancing in the sky.', 'A reindeer sniffed the car, and it was NOT for sale.', 'The kids gave their wish list to a man with a big white beard!']],
    ['Moscow, Russia', '🪆', 55.8, 37.6, ['They opened a doll, and there was a doll inside, and a doll inside that.', 'They bought furry hats in the biggest country in the world.', 'They saw a cathedral with swirly domes like ice cream in Red Square!']],
    ['Lake Baikal, Russia', '🦭', 53.5, 108.0, ['They drove for days and days through Siberia.', 'They saw seals, but nowhere near the ocean.', 'They are at the deepest lake in the world!']],
    ['Istanbul, Turkey', '🧿', 41.0, 29.0, ['They got lost in a giant market with thousands of shops.', 'About a hundred street cats got in the car.', 'This city is in Europe AND Asia at the same time!']],
    ['Pyramids of Giza, Egypt', '🐪', 30.0, 31.1, ['There is sand in everybody\'s shoes.', 'A camel tried to get in the back seat.', 'The dog barked at the Sphinx!']],
    ['Timbuktu, Mali', '📜', 16.8, -3.0, ['They saw libraries full of very old books.', 'They are at the edge of the Sahara Desert.', 'People say this city\'s name when they mean somewhere REALLY far away!']],
    ['Serengeti, Tanzania', '🦁', -2.3, 34.8, ['They had to wait for a million wildebeest to cross.', 'A giraffe licked the roof.', 'They went on a safari and saw lions, zebras and elephants!']],
    ['Victoria Falls, Africa', '🌈', -17.9, 25.9, ['They got soaked, and there was a rainbow.', 'People here call it "The Smoke That Thunders".', 'They are at a super huge waterfall in Africa!'], 'Zimbabwe'],
    ['Cape Town, South Africa', '⛰️', -33.9, 18.4, ['Penguins stole their picnic on a warm beach.', 'They rode up a mountain that\'s as flat as a table.', 'They are almost at the very bottom of Africa!']],
    ['Madagascar', '🐒', -19.0, 47.0, ['Some trees here look like they\'re upside down.', 'A chameleon hid on the dashboard.', 'Ring-tailed lemurs jumped all over the car!']],
    ['Dubai, United Arab Emirates', '🏙️', 25.2, 55.3, ['They went skiing indoors, in the middle of a desert.', 'They saw islands shaped like a palm tree.', 'They rode an elevator up the tallest building in the world!']],
    ['Taj Mahal, India', '🐘', 27.2, 78.0, ['A cow sat in the road and nobody could move.', 'Grandma asked for extra spicy curry, and then she cried.', 'They saw a shiny white marble palace that is really a tomb!']],
    ['Mount Everest, Nepal', '🏔️', 28.0, 86.9, ['The car is making a funny noise because there\'s not much air.', 'A yak is following them.', 'They tried to drive up the tallest mountain in the world!']],
    ['Great Wall of China', '🐼', 40.4, 116.6, ['They ate so many dumplings.', 'They walked, and walked, and it just kept going.', 'It\'s thousands of miles long and was built to keep armies out!'], 'China'],
    ['Mongolia', '🐎', 46.9, 103.8, ['They slept in a round tent called a ger.', 'Everybody here can ride a horse, even little kids.', 'Genghis Khan came from here, right between Russia and China!']],
    ['Angkor Wat, Cambodia', '🛕', 13.4, 103.9, ['Monkeys took the car keys.', 'Giant tree roots are growing all over the old buildings.', 'They are at the biggest temple in the world!']],
    ['Komodo Island, Indonesia', '🐉', -8.6, 119.5, ['This country has thousands and thousands of islands.', 'Everybody stayed in the car, with the windows UP.', 'They got chased by the biggest lizard in the world. It\'s called a dragon!']],
    ['Tokyo, Japan', '🍣', 35.7, 139.7, ['A robot brought them their lunch.', 'A bullet train zoomed right past them.', 'They ate sushi and saw Mount Fuji far away!']],
    ['Sydney, Australia', '🎭', -33.9, 151.2, ['It\'s summer here in December!', 'They ate lunch next to a giant bridge and a harbour.', 'They sang very loudly in a building that looks like white sails!']],
    ['Uluru, Australia', '🦘', -25.3, 131.0, ['There is red dust all over the car.', 'A kangaroo hopped along next to them.', 'They found a gigantic red rock in the middle of the outback!']],
    ['Great Barrier Reef, Australia', '🐠', -18.3, 147.7, ['The car is wearing a snorkel.', 'The kids think they found Nemo.', 'They are swimming over the biggest coral in the world!']],
    ['New Zealand', '🥝', -40.0, 176.0, ['There are way more sheep than people.', 'They saw a round little bird that can\'t fly.', 'They found the hobbit houses from the movies!']]
  ];
  const byName = {};
  COUNTRIES.forEach(c => { byName[c.name] = c; });
  // The last clue gives away the region (it lights up on the globe) and the first letter.
  const last = c => `It's in ${c.region}, and it starts with the letter ${c.name[0]}!`;
  const PLACES = SPECIAL.map(([name, pic, lat, lon, clues, country]) => {
    const end = name.split(', ').pop(), c = byName[country || SHORT[end] || end];
    if (!c) throw new Error('No country for ' + name);
    return { name, pic, lat, lon, country: c.name, region: c.region, clues: clues.concat(last(c)) };
  }).concat(COUNTRIES.filter(c => c.clues.length).map(c => {
    const { lat, lon } = WORLD.countries[c.name];
    return { name: c.name, pic: c.pic, lat, lon, country: c.name, region: c.region, clues: c.clues.concat(last(c)) };
  }));
  if (node) module.exports = PLACES; else root.PLACES = PLACES;
})(this);
