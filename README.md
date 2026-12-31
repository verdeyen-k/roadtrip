# Rambunctious Road Trip 🚗🌍

A very noisy family is driving across the world. Read the clues, look at the map, and find where they stopped!
**The first player to find the family 10 times wins.**

Play it at **https://verdeyengames.com/roadtrip/**, or open `index.html` in a browser.

## How to play

- The car drives off and stops somewhere new. It usually isn't too far from the last stop.
- You get 3 clues for each stop. They get easier, and a new one comes every 8 seconds.
- Tap the right number on the map, or the name under it.
- Wrong place? You have to wait 3 seconds before you can try again.

## Ways to play

- **1 player:** find them 10 times as fast as you can. It remembers your best time.
- **Against computers:** Very Easy, Easy, Medium, Hard or Insane.
- **Friends on one screen (2 to 4 players):** press your colour first, then tap the place. If you're wrong, you're out until the next clue.
- **Online (2 to 4 players):** one person makes a room, and friends join with the 4-letter code. The first right answer gets
  the point. If the room maker leaves, the room closes.

## Add your own places!

All the places and clues are in `places.js`. Each one has a name, a picture, where it is, and 3 clues from hard to easy.

## The files

`places.js` is the places, `trip.js` plans the trip, `ui.js` is the screen, `online.js` is the online rooms and `world.js` is the map.
Run `npm test` to check that the places and trips are OK.
