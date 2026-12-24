// The four friends who live on the board: who they are and what they say.
import type { Gear } from '../render/hats.ts';

export type Moment = 'hello' | 'aimed' | 'fell' | 'missed' | 'cheer';

export interface Friend {
  trait: string;
  gear: Gear;
  lines: Record<Moment, string[]>;
  /** Said at the start once they have fallen 3 times. {n} = how often. */
  grudge: string[];
}

export const CAST: Record<string, Friend> = {
  Rahul: {
    trait: 'the scaredy-cat', gear: 'tuft',
    lines: {
      hello: ['Please, not me.', 'I am not here.', 'Is that a striker?!'],
      aimed: ['Not me!', 'Aim over there!', 'My knees!'],
      fell: ['Mummyyy!', 'I knew it!', 'Why always me?'],
      missed: ['I survived!', 'Oh thank you!', 'Phew, phew!'],
      cheer: ['I... believe in you?', 'Okay, try again.', 'Even I feel bad.'],
    },
    grudge: ['{n} times you got me!', 'You again?! {n} falls!'],
  },
  Neha: {
    trait: 'the fearless one', gear: 'band',
    lines: {
      hello: ['Try me.', 'Show me what you got.', 'I do not move.'],
      aimed: ['Bring it!', 'You would not dare.', 'Come on then!'],
      fell: ['Lucky shot!', 'I let you.', 'Rematch!'],
      missed: ['Is that all?', 'Ha! Missed.', 'Too soft!'],
      cheer: ['Do not give up.', 'You can do this.', 'Breathe. Aim.'],
    },
    grudge: ['{n} to you. Not today.', 'You owe me {n} rematches.'],
  },
  Vikas: {
    trait: 'the show-off', gear: 'quiff',
    lines: {
      hello: ['Admire the hair.', 'Too pretty to fall.', 'Watch and learn.'],
      aimed: ['Not the hair!', 'You cannot touch this.', 'Careful, I am famous.'],
      fell: ['My hair!', 'I meant to do that.', 'Get my good side!'],
      missed: ['Too smooth for you.', 'Untouchable!', 'Autographs later.'],
      cheer: ['I will pose closer.', 'Copy my style.', 'Nearly as good as me.'],
    },
    grudge: ['{n} falls. My hair is ruined.', 'Stop it. {n} times!'],
  },
  Sneha: {
    trait: 'the sleepyhead', gear: 'nightcap',
    lines: {
      hello: ['Five more minutes...', 'Is it morning?', 'Shh. Napping.'],
      aimed: ['Huh? Me?', 'Not before chai!', 'Wake me later.'],
      fell: ['Nice bed down here.', 'Goodnight!', 'So comfy...'],
      missed: ['Did you shoot?', 'Back to sleep.', 'Zzz... what?'],
      cheer: ['Take a nap first.', 'No rush, yaar.', 'You will get it.'],
    },
    grudge: ['{n} times you woke me!', 'I dreamt you got me {n} times.'],
  },
};
