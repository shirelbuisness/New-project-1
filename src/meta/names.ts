// Which friends are on which level. They join gradually, so there is always
// someone new to meet. First names and nicknames only: no surnames, gods,
// religious figures or celebrities. Someone from India should review them.

/** One entry per level, in order; one name for each disc that is not the queen. */
export const LINEUP: string[][] = [
  ['Arjun'],                   // the sporty one opens the game
  ['Dev'],                     // cowboy
  ['Suresh', 'Kabir'],        // chef, pirate
  ['Vikas', 'Nikhil'],           // show-off and nerd
  ['Dadaji'],                  // grandpa wears the crown of level 5 well
  ['Rocky', 'Meera'],          // rock star, detective
  ['Tarun', 'Bunty'],             // wizard, clown
  ['Isha', 'Divya', 'Neha'],   // ninja, diver, fighter
];

export const NAMES: string[] = [...new Set(LINEUP.flat())];

/** How many different name sets exist. A set number travels inside links. */
export const NAME_SETS = 1000;

export const namesForLevel = (levelId: number, count: number): string[] => {
  const names = LINEUP[(levelId - 1) % LINEUP.length].slice(0, count);
  // Fill up with other friends, never the same one twice on a board.
  for (let i = 0; names.length < count && i < NAMES.length; i++) {
    const name = NAMES[(levelId + i) % NAMES.length];
    if (!names.includes(name)) names.push(name);
  }
  return names;
};

/** Everyone met on the levels up to this one. */
export const metBy = (levelId: number): string[] => [...new Set(LINEUP.slice(0, levelId).flat())];
