# Rambunctious Road Trip 🚗🌍

A very noisy family is driving across the world. Read the clues, spin the globe, and find where they stopped!
**Be the first to find them 10 times, or find them the most before time runs out!**

Play it at **https://verdeyengames.com/roadtrip/**, or open `index.html` in a browser.

## How to play

- The car drives off and stops somewhere new. It usually isn't too far from the last stop.
- You get 3 or 4 clues for each stop. They get easier, and a new one comes every 10 seconds. The last clue lights up a part of the world and tells you the first letter.
- Drag the globe to spin it. Pinch, scroll or press + to zoom in. Tiny countries are dots.
- Tap **any country in the world**, then press "They're here!"
- Wrong country? You wait 3 seconds, but you find out which way to go and if you're close.

## The two games

- **Race to 10:** the first player to find the family 10 times wins.
- **Out of Time:** pick 2, 3 or 5 minutes. Whoever finds them the most times before the clock runs out wins! The clock stops while the
  car is driving, and while somebody who pressed their colour is answering. A tie means you both win.

## Choose who you are!

You fell out of the car at a rest stop, and now you're chasing it! Everybody has a power, and you can use it 3 times each game.
Two players can be the same one.

- 👨 **Dad, "It's a shortcut!"** Guess wrong and go again right away.
- 👩 **Mom, "I asked for directions"** Get the next clue right now.
- 👵 **Grandma, "Turn the music UP!"** Nobody else can guess for 5 seconds. In 1 player, it stops the clock.
- 🧒 **Kid, "I spy..."** See the first letter of the country.
- 👶 **Baby, "BLAAAAARP!"** Burp half of the wrong countries off the globe.
- 🐶 **Dog, "Sniff sniff"** An arrow shows which way they went from the last stop.

## Ways to play

- **1 player:** try to beat your best. It remembers your best time, and your most finds in Out of Time.
- **Against computers:** Very Easy, Easy, Medium, Hard or Insane.
- **Friends on one screen (2 to 4 players):** press your colour first, then press "They're here!" If you're wrong, you're out until the next clue.
- **Online (2 to 4 players):** one person makes a room, and friends join with the 4-letter code. The first right answer gets
  the point. If the room maker leaves, the room closes.

## Add your own places!

`countries.js` has a line of clues for every country. `places.js` has special places, like the Pyramids and Santa's Village.

## The files

`countries.js` and `places.js` are the clues, `trip.js` plans the trip, `ui.js` is the screen, `online.js` is the online rooms `family.js` is who you can be, `globe.js` draws the globe and `world.js` is the shape of every country
(made by `tools/build-world.js` from Natural Earth, which is free for anybody to use).
Run `npm test` to check that the places and trips are OK.
