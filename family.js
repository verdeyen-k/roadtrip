// Who you can play as. Everybody can use their power 3 times each game. What each power does is in ui.js (usePower).
(function (root) {
  const FAMILY = [
    { id: 'dad', pic: '👨', name: 'Dad', power: "It's a shortcut!", about: 'Guess wrong and go again right away, with no waiting.' },
    { id: 'mom', pic: '👩', name: 'Mom', power: 'I asked for directions', about: 'Get the next clue right now.' },
    { id: 'grandma', pic: '👵', name: 'Grandma', power: 'Turn the music UP!', about: 'So loud that nobody else can guess for 5 seconds. In 1 player, it stops the clock.' },
    { id: 'kid', pic: '🧒', name: 'Kid', power: 'I spy...', about: 'See the first letter of the country.' },
    { id: 'baby', pic: '👶', name: 'Baby', power: 'BLAAAAARP!', about: 'Burp half of the wrong countries off the globe.' },
    { id: 'dog', pic: '🐶', name: 'Dog', power: 'Sniff sniff', about: 'An arrow shows which way they went from the last stop.' }
  ];
  const api = { FAMILY, USES: 3, LOUD: 5 };
  if (typeof module !== 'undefined') module.exports = api; else root.Family = api;
})(this);
