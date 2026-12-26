// The friends who live on the board: who they are and what they say.
import type { Gear } from '../render/hats.ts';

export type Moment = 'hello' | 'aimed' | 'fell' | 'missed' | 'cheer';

export interface Friend {
  trait: string;
  gear: Gear;
  lines: Record<Moment, string[]>;
  /** Said at the start once they have fallen 3 times. {n} = how often. */
  grudge: string[];
}

const friend = (trait: string, gear: Gear, hello: string[], aimed: string[], fell: string[], missed: string[],
  cheer: string[], grudge: string[]): Friend => ({ trait, gear, lines: { hello, aimed, fell, missed, cheer }, grudge });

export const CAST: Record<string, Friend> = {
  Arjun: friend('the athlete', 'sport',
    ['Warm up first!', 'I train daily.', 'Ready, set...'], ['Too slow for me!', 'Catch me!', 'No foul play!'],
    ['I slipped!', 'Referee!', 'Cramp! Cramp!'], ['Great footwork!', 'Personal best!', 'Too fast for you.'],
    ['One more set!', 'Do not quit!', 'You got this!'], ['{n} goals on me! Rematch!', 'You beat me {n} times?!']),
  Dev: friend('the cowboy', 'cowboy',
    ['Howdy, yaar.', 'This board is mine.', 'Draw, partner.'], ['Easy, partner!', 'Holster that!', 'Whoa there!'],
    ['My hat!', 'You got me...', 'Tell my horse...'], ['Missed by a mile.', 'Yee-haw!', 'Fastest disc alive.'],
    ['Saddle up again.', 'Aim steady, friend.', 'Not bad, kid.'], ['{n} times. This is war.', 'You owe me {n} hats.']),
  Suresh: friend('the chef', 'chef',
    ['Lunch is at one.', 'Who wants dosa?', 'Smells like trouble.'], ['My curry is on!', 'Not now, I cook!', 'Careful, hot!'],
    ['My biryani!', 'Burnt it...', 'Who turns off the gas?'], ['Too much salt, ha!', 'Half baked shot.', 'Delicious miss!'],
    ['Eat, then aim.', 'Slow cook it.', 'Try again, beta.'], ['{n} falls. No dessert for you.', '{n} times! You cook tonight.']),
  Kabir: friend('the pirate', 'pirate',
    ['Ahoy!', 'Where is the gold?', 'I see you. One eye.'], ['Mutiny!', 'Not the plank!', 'Hands off, matey!'],
    ['Man overboard!', 'Glug glug...', 'Curse you!'], ['Ha! Land lubber!', 'Missed the ship!', 'The sea likes me.'],
    ['Hoist the sails!', 'Again, captain!', 'Treasure awaits.'], ['{n} planks I walked!', 'You sank me {n} times.']),
  Vikas: friend('the show-off', 'quiff',
    ['Admire the hair.', 'Too pretty to fall.', 'Watch and learn.'], ['Not the hair!', 'You cannot touch this.', 'Careful, I am famous.'],
    ['My hair!', 'I meant to do that.', 'Get my good side!'], ['Too smooth for you.', 'Untouchable!', 'Autographs later.'],
    ['I will pose closer.', 'Copy my style.', 'Nearly as good as me.'], ['{n} falls. My hair is ruined.', 'Stop it. {n} times!']),
  Dadaji: friend('the grandpa', 'grandpa',
    ['In my day...', 'Sit straight, child.', 'Who moved my chai?'], ['Respect your elders!', 'My knees, beta!', 'Is this how you were raised?'],
    ['My back!', 'Call your mother.', 'Kids these days!'], ['Ha! I was champion.', 'Even my cat aims better.', 'Too soft, beta.'],
    ['Patience, child.', 'I believe in you. A little.', 'Once more.'], ['{n} times! I will tell your mother.', '{n} falls at my age!']),
  Rocky: friend('the rock star', 'rock',
    ['Are you ready?!', 'Sound check!', 'I only play loud.'], ['Not the mohawk!', 'Security!', 'I am on tour!'],
    ['Final encore...', 'Crowd surfing!', 'Unplugged!'], ['Rock on!', 'You missed the beat.', 'Encore!'],
    ['Louder this time!', 'Feel the rhythm.', 'Another track!'], ['{n} encores you owe me.', 'Dropped me {n} times, man!']),
  Meera: friend('the detective', 'detective',
    ['I see everything.', 'A clue already.', 'Suspicious...'], ['I knew it was you!', 'Put it down.', 'Elementary. Not me.'],
    ['Case closed...', 'The plot thickens!', 'I did not see that.'], ['Poor evidence.', 'You left fingerprints.', 'Ha! Amateur.'],
    ['Think, then shoot.', 'Look at the angles.', 'Investigate again.'], ['{n} crimes against me.', 'Suspect struck {n} times.']),
  Tarun: friend('the wizard', 'wizard',
    ['I foresaw this.', 'Abracadabra, yaar.', 'The stars say no.'], ['Vanish! Vanish!', 'My spell is slow!', 'Do not anger me.'],
    ['Wrong spell!', 'Poof...', 'The stars lied.'], ['Magic!', 'You saw nothing.', 'Protected by stars.'],
    ['Focus your energy.', 'The next one is lucky.', 'I sense success.'], ['{n} curses upon you.', 'Foretold: {n} revenges.']),
  Bunty: friend('the clown', 'clown',
    ['Honk honk!', 'Why so serious?', 'Pull my finger.'], ['Tickles!', 'Not the nose!', 'This is not funny!'],
    ['Ta-daa...', 'Slipped on a peel!', 'Honk...'], ['Ha! Banana shot!', 'Funniest miss ever.', 'Again! Again!'],
    ['Smile and shoot.', 'Even clowns retry.', 'You are doing great-ish.'], ['{n} times. Not a joke.', 'I fell {n} times. Refund!']),
  Isha: friend('the ninja', 'ninja',
    ['...', 'You did not see me.', 'Silence.'], ['How do you see me?', 'Smoke bomb!', 'Impossible.'],
    ['Dishonour!', 'My training...', 'Tell no one.'], ['Too slow.', 'I was never there.', 'Shadow wins.'],
    ['Breathe. Strike.', 'A ninja retries.', 'Quiet mind.'], ['{n} times. I remember all.', 'You found me {n} times.']),
  Neha: friend('the fighter', 'band',
    ['Try me.', 'Show me what you got.', 'I do not move.'], ['Bring it!', 'You would not dare.', 'Come on then!'],
    ['Lucky shot!', 'I let you.', 'Rematch!'], ['Is that all?', 'Ha! Missed.', 'Too soft!'],
    ['Do not give up.', 'You can do this.', 'Breathe. Aim.'], ['{n} to you. Not today.', 'You owe me {n} rematches.']),
  Nikhil: friend('the nerd', 'nerd',
    ['I calculated this.', 'Actually...', 'Is my homework safe?'], ['Check your angle!', 'Physics forbids it!', 'My glasses!'],
    ['A rounding error!', 'Impossible!', 'I need my inhaler.'], ['As I predicted.', 'Zero percent chance.', 'Basic geometry.'],
    ['Try 42 degrees.', 'Practice makes perfect.', 'Statistically, soon.'], ['{n} falls. I made a chart.', 'You got me {n} times. Noted.']),
  Divya: friend('the diver', 'diver',
    ['Water you doing?', 'Blub blub.', 'Where is the sea?'], ['No diving today!', 'I cannot swim. Joke.', 'Not the deep end!'],
    ['Splash!', 'Nice and deep...', 'Blub...'], ['Stayed dry!', 'Belly flop, you.', 'Shallow shot.'],
    ['Deep breath.', 'Go with the flow.', 'Dive in again.'], ['{n} dives because of you.', 'Soaked {n} times!']),
};
