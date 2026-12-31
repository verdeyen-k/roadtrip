# Rambunctious Road Trip 🚗🌍

A very noisy family is driving across the world. Read the clues, spin the globe, and find where they stopped!
**The first player to find the family 10 times wins.**

Play it at **https://verdeyengames.com/roadtrip/**, or open `index.html` in a browser.

## How to play

- The car drives off and stops somewhere new. It usually isn't too far from the last stop.
- You get 3 or 4 clues for each stop. They get easier, and a new one comes every 10 seconds. The last clue lights up a part of the world and tells you the first letter.
- Drag the globe to spin it. Pinch, scroll or press + to zoom in. Tiny countries are dots.
- Tap **any country in the world**, then press "They're here!"
- Wrong country? You wait 3 seconds, but you find out which way to go and if you're close.

## Ways to play

- **1 player:** find them 10 times as fast as you can. It remembers your best time.
- **Against computers:** Very Easy, Easy, Medium, Hard or Insane.
- **Friends on one screen (2 to 4 players):** press your colour first, then press "They're here!" If you're wrong, you're out until the next clue.
- **Online (2 to 4 players):** one person makes a room, and friends join with the 4-letter code. The first right answer gets
  the point. If the room maker leaves, the room closes.

## Add your own places!

`countries.js` has a line of clues for every country. `places.js` has special places, like the Pyramids and Santa's Village.

## The files

`countries.js` and `places.js` are the clues, `trip.js` plans the trip, `ui.js` is the screen, `online.js` is the online rooms `globe.js` draws the globe and `world.js` is the shape of every country
(made by `tools/build-world.js` from Natural Earth, which is free for anybody to use).
Run `npm test` to check that the places and trips are OK.
