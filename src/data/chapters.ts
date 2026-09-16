import { JLPT_VOCABULARY } from './jlptVocabulary'
import type { JlptLevel, VocabularyWord } from '../game/types'

export type Chapter = {
  id: string
  number: number
  title: string
  japaneseTitle: string
  description: string
  intro: DialogueLine[]
  epilogue: DialogueLine[]
  opponent: BattleOpponent
  complete: string
  words: VocabularyWord[]
  parts?: ChapterPart[]
}

export type ChapterPart = {
  id: string
  number: number
  title: string
  description: string
  intro: DialogueLine[]
  epilogue: DialogueLine[]
  opponent: BattleOpponent
  complete: string
  words: VocabularyWord[]
}

export type DialogueSpeaker = 'NARRATOR' | 'REN' | 'HANA' | 'JŪBEI' | 'SABURŌ' | 'ASHIGARU' | 'FALSE COLLECTOR' | 'KICHIROU' | 'SHIZURU' | 'HARU' | 'HARUNOBU' | 'GENZOU' | 'AKANE' | 'MASANORI' | 'NOBUMASA'
export type DialogueLine = { speaker: DialogueSpeaker; text: string }
export type BattleOpponent = {
  id: 'iwao-jubei' | 'saburo' | 'ashigaru-foot-soldier' | 'false-collector' | 'mizuno-kichiro' | 'lady-shizuru' | 'takamine-harunobu' | 'genzo-masatsugu' | 'akane-tomoe' | 'masanori' | 'takamine-nobumasa'
  name: string
  title: string
  masterEncounter?: boolean
  hidden?: boolean
  opening: string
  pressured: string
  counter: string
}

// `indices` point into the hand-authored N5 story deck (the first 150 cards of
// the N5 vocabulary). Stages without indices, and every stage on the other
// levels, are dealt cards spread evenly across the rest of the level's deck.
type PartTemplate = Omit<ChapterPart, 'words'> & { indices?: number[] }
type ChapterTemplate = Omit<Chapter, 'words' | 'parts'> & { indices: number[]; parts?: PartTemplate[] }

const chapterTemplate: ChapterTemplate[] = [
  {
    id: 'eastern-road', number: 1, title: 'The First Step', japaneseTitle: '旅立ち',
    description: 'Ren begins his dream and learns about the Five Masters.',
    parts: [
      {
        id: 'departure', number: 1, title: 'Departure', description: 'Ren takes his first steps and puts his basic training into practice.',
        intro: [
          { speaker: 'NARRATOR', text: 'At sunrise, Ren left home with one sword, one travel permit, and enough excitement for three people.' },
          { speaker: 'REN', text: 'Okay! Today’s the day I start becoming a kensei—the greatest swordsman in the whole realm!' },
          { speaker: 'REN', text: 'First, a quick warm-up. Then I’ll head for the capital and find someone strong to ask.' },
          { speaker: 'NARRATOR', text: 'Ren found a quiet clearing, set down his pack, and began with the exercises his first teacher had drilled into him.' },
        ],
        epilogue: [
          { speaker: 'REN', text: 'Not bad! A little faster tomorrow, and a lot faster the day after that.' },
          { speaker: 'NARRATOR', text: 'A dry chuckle came from beneath a nearby cedar tree. Ren had not been training alone after all.' },
          { speaker: 'JŪBEI', text: 'Enthusiasm is useful. Volume, less so.' },
          { speaker: 'REN', text: 'Oh! How long have you been there? Actually—do you know any great swordsmen?' },
        ],
        opponent: { id: 'iwao-jubei', name: 'Morning Training', title: 'Ren’s Warm-up', hidden: true, opening: '', pressured: '', counter: '' },
        complete: 'Ren finished his morning practice and discovered that a wandering swordsman had been watching.',
        indices: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
      },
      {
        id: 'five-masters', number: 2, title: 'The Five Masters', description: 'A wandering swordsman gives Ren’s impossible dream a direction.',
        intro: [
          { speaker: 'JŪBEI', text: 'You ask strangers very direct questions.' },
          { speaker: 'REN', text: 'It’s faster than guessing! I want to become a kensei. I thought I’d start at the capital.' },
          { speaker: 'JŪBEI', text: 'Not the capital. If you want that title, defeat the Five Masters and earn their crests.' },
          { speaker: 'JŪBEI', text: 'Bring all five crests to the Golden Dojo. Only those accepted there may stand among the realm’s greatest swordsmen.' },
          { speaker: 'REN', text: 'Five Masters and a Golden Dojo? That sounds amazing! Finally, I know where to begin.' },
          { speaker: 'JŪBEI', text: 'You have not heard the dangerous part yet.' },
          { speaker: 'REN', text: 'They’re called the Five Masters. I assumed there was a dangerous part.' },
        ],
        epilogue: [
          { speaker: 'JŪBEI', text: 'You listen well when the answer interests you. Let us see whether your hands can do the same.' },
          { speaker: 'REN', text: 'You want to test me? Great! I was hoping you’d say that.' },
          { speaker: 'JŪBEI', text: 'Do not celebrate yet, dreamer. Draw your sword.' },
        ],
        opponent: { id: 'iwao-jubei', name: 'Wandering Swordsman', title: 'Unnamed Ronin', opening: 'Listen first. Move second.', pressured: 'Good. Your eyes and hands are beginning to agree.', counter: 'Slow down. A rushed answer teaches you nothing.' },
        complete: 'The wandering swordsman explained the Five Masters and invited Ren to prove that his ambition had substance.',
        indices: [10, 11, 12, 13, 14, 15, 16, 17, 18, 19],
      },
      {
        id: 'first-lesson', number: 3, title: 'The First Lesson', description: 'Ren faces the wandering swordsman in his first true challenge.',
        intro: [
          { speaker: 'NARRATOR', text: 'The stranger drew a line in the dust and stepped behind it, his relaxed smile never leaving his face.' },
          { speaker: 'JŪBEI', text: 'I will give you openings. Choose carefully. Excitement is no excuse for a careless blade.' },
          { speaker: 'REN', text: 'Got it! Watch closely—I learn fast.' },
          { speaker: 'JŪBEI', text: 'That remains to be seen.' },
        ],
        epilogue: [
          { speaker: 'NARRATOR', text: 'Ren’s final cut stopped a breath from the old ronin’s sleeve. The stranger looked down at the blade, then grinned.' },
          { speaker: 'JŪBEI', text: 'Rough, reckless… but honest. That final cut was your best.' },
          { speaker: 'REN', text: 'Really? Then let’s go again! I can make the next one even better.' },
          { speaker: 'JŪBEI', text: 'Save that energy. You will need all of it against the first Master.' },
          { speaker: 'REN', text: 'Wait—you can’t tell me all that and leave without giving me your name!' },
          { speaker: 'JŪBEI', text: 'Earn your first crest. If we meet again, I may tell you.' },
          { speaker: 'NARRATOR', text: 'The old ronin turned away. Where he had stood, Ren found a plain stone charm pressed into the dust.' },
          { speaker: 'REN', text: 'All right! First crest, then the Golden Dojo. I’m coming for both!' },
        ],
        opponent: { id: 'iwao-jubei', name: 'Wandering Swordsman', title: 'Unnamed Ronin', opening: 'All right, dreamer. Show me what you can do.', pressured: 'Better. Your hands are finally listening to your eyes.', counter: 'One mistake is enough. Find your rhythm again.' },
        complete: 'The old ronin left Ren a stone charm and the first real direction toward his dream.',
        indices: [20, 21, 22, 23, 24, 25, 26, 27, 28, 29],
      },
    ],
    intro: [
      { speaker: 'NARRATOR', text: 'At sunrise, Ren left home with one sword, one travel permit, and an ambition far heavier than either.' },
      { speaker: 'REN', text: 'Okay! Today’s the day I start becoming a kensei—the greatest swordsman in the whole realm!' },
      { speaker: 'REN', text: 'Now I just need to figure out where great swordsmen go. The capital! That has to be it.' },
      { speaker: 'JŪBEI', text: 'You reached that conclusion rather quickly.' },
      { speaker: 'REN', text: 'Oh! You heard me? Great—do you know where I should start?' },
      { speaker: 'JŪBEI', text: 'Not the capital. If you want the title of kensei, you must defeat the Five Masters and earn their crests.' },
      { speaker: 'JŪBEI', text: 'Bring all five crests to the Golden Dojo. Only those accepted there may stand among the realm’s greatest swordsmen.' },
      { speaker: 'REN', text: 'Five Masters and a Golden Dojo? That sounds amazing! Finally, I know where to begin.' },
      { speaker: 'JŪBEI', text: 'You have not heard the dangerous part yet.' },
      { speaker: 'REN', text: 'They’re called the Five Masters. I assumed there was a dangerous part. Come on—test me!' },
    ],
    epilogue: [
      { speaker: 'NARRATOR', text: 'Ren’s final cut stopped a breath from the old ronin’s sleeve. The stranger looked down at the blade, then broke into a delighted grin.' },
      { speaker: 'JŪBEI', text: 'Rough, reckless… but honest. That final cut was your best.' },
      { speaker: 'REN', text: 'Really? Then let’s go again! I can make the next one even better.' },
      { speaker: 'JŪBEI', text: 'Save that energy. You will need all of it against the first Master.' },
      { speaker: 'REN', text: 'Wait—you can’t tell me all that and leave without giving me your name!' },
      { speaker: 'JŪBEI', text: 'Earn your first crest. If we meet again, I may tell you.' },
      { speaker: 'NARRATOR', text: 'The old ronin turned away. Where he had stood, Ren found a plain stone charm pressed into the dust.' },
      { speaker: 'REN', text: 'All right! First crest, then the Golden Dojo. I’m coming for both!' },
    ],
    opponent: { id: 'iwao-jubei', name: 'Wandering Swordsman', title: 'Unnamed Ronin', opening: 'All right, dreamer. Show me what you can do.', pressured: 'Better. Your hands are finally listening to your eyes.', counter: 'Ambition moves quickly. A disciplined blade does not.' },
    complete: 'The old ronin departed without giving Ren his name. In the dust, he left a plain stone charm—and the feeling that their duel had only just begun.',
    indices: [0, 1, 2, 3, 4, 5, 6, 7, 8, 29],
  },
  {
    id: 'river-crossing', number: 2, title: 'The River Crossing', japaneseTitle: '川越え',
    description: 'Ren rescues an unusual traveller and gains an unexpected companion.',
    parts: [
      {
        id: 'disobedient-river', number: 1, title: 'The Disobedient River', description: 'A cheerful stranger turns a simple river crossing into a rescue.',
        intro: [
          { speaker: 'NARRATOR', text: 'By midday, Ren reached a swollen river. In its shallows stood a young woman, balanced upon one stone and scolding the next.' },
          { speaker: 'HANA', text: 'By royal decree, you will stay exactly where—whoa!' },
          { speaker: 'NARRATOR', text: 'The stone remained perfectly still. Hana did not.' },
          { speaker: 'REN', text: 'I’ve got you! Grab my hand!' },
          { speaker: 'HANA', text: 'That was amazing! You have my royal gra—my thanks. Completely ordinary thanks.' },
          { speaker: 'REN', text: 'You’re okay! Good. I’m Ren. Do you always argue with rivers?' },
          { speaker: 'HANA', text: 'Only especially disobedient ones. I’m Hana—and I nearly had that crossing under control.' },
          { speaker: 'REN', text: 'Nearly counts! Stay close. I’ll find us a safer way across.' },
        ],
        epilogue: [
          { speaker: 'NARRATOR', text: 'Ren found a path through the current. Hana followed with impressive confidence and considerably less balance.' },
          { speaker: 'HANA', text: 'See? Perfectly graceful!' },
          { speaker: 'NARRATOR', text: 'Her sandal slipped on the final stone. Ren caught her for the second time that afternoon.' },
          { speaker: 'REN', text: 'You made it! That’s what matters.' },
          { speaker: 'HANA', text: 'Exactly. A dignified landing is still a landing.' },
        ],
        opponent: { id: 'saburo', name: 'River Crossing', title: 'Find Safe Footing', hidden: true, opening: '', pressured: '', counter: '' },
        complete: 'Ren guided Hana safely across the river, though Hana insisted the river had simply surrendered.',
      },
      {
        id: 'ordinary-traveller', number: 2, title: 'A Very Ordinary Traveller', description: 'Ren learns that Hana is friendly, mysterious, and terrible at pretending to be ordinary.',
        intro: [
          { speaker: 'NARRATOR', text: 'On the far bank, Ren shared his lunch while Hana attempted to wring an entire river from one sleeve.' },
          { speaker: 'REN', text: 'So where are you headed, Hana?' },
          { speaker: 'HANA', text: 'Anywhere far from— I mean, wherever common travellers commonly travel. I am extremely common.' },
          { speaker: 'REN', text: 'Okay! I’m looking for the Five Masters. I’m going to earn their crests and become a kensei.' },
          { speaker: 'HANA', text: 'The Five Masters? That’s wonderful! Reckless, possibly impossible, but wonderful!' },
          { speaker: 'REN', text: 'Impossible just means I’ll have to train harder.' },
          { speaker: 'SABURŌ', text: 'Touching. Now hand over your coins and provisions to Saburō, the fearsome River Wolf!' },
          { speaker: 'REN', text: 'The River Wolf? Is that your whole pack behind you?' },
          { speaker: 'SABURŌ', text: 'They are positioned somewhere extremely strategic.' },
          { speaker: 'HANA', text: 'Your loyal subjects are very good at hiding. Should we wait for them?' },
        ],
        epilogue: [
          { speaker: 'SABURŌ', text: 'A scouting exchange! Nothing more! The true River Wolf challenge begins shortly!' },
          { speaker: 'NARRATOR', text: 'Saburō retreated behind the nearest reeds, where several loud whispers suggested he was giving himself advice.' },
          { speaker: 'HANA', text: 'He seems very committed to the title.' },
          { speaker: 'REN', text: 'I like him! But if he comes back for our lunch, we’re fighting again.' },
        ],
        opponent: { id: 'saburo', name: 'Saburō', title: 'The River Wolf', opening: 'The River Wolf always tests his prey first!', pressured: 'That was merely a very tactical stumble!', counter: 'Ha! These fangs are not decorative!' },
        complete: 'Ren and Hana repelled Saburō’s first attempt, but the self-proclaimed River Wolf promised a proper challenge.',
      },
      {
        id: 'river-wolf', number: 3, title: 'The River Wolf', description: 'Ren protects his new friend—and their lunch—from Saburō’s grand rematch.',
        intro: [
          { speaker: 'NARRATOR', text: 'A few minutes later, Saburō burst from the reeds with twice the confidence and exactly the same number of wolves.' },
          { speaker: 'SABURŌ', text: 'Now you face the full and terrible might of my pack!' },
          { speaker: 'REN', text: 'It’s still just you! But all right—I never turn down good practice.' },
          { speaker: 'HANA', text: 'Ren, defend our honour! And the rice balls. Especially the rice balls.' },
          { speaker: 'SABURŌ', text: 'Coins, provisions, or that expensive-looking pouch!' },
          { speaker: 'HANA', text: 'This pouch is a treasured possession of the royal—of my perfectly ordinary family!' },
          { speaker: 'REN', text: 'You heard her. The pouch stays, the lunch stays, and Hana stays safe. Come on!' },
        ],
        epilogue: [
          { speaker: 'SABURŌ', text: 'A temporary defeat! The River Wolf shall return with a larger and much more present pack!' },
          { speaker: 'NARRATOR', text: 'Saburō vanished into the reeds. His threats travelled farther than he did; his forgotten lunch remained behind.' },
          { speaker: 'HANA', text: 'We won! And victory comes with rice balls. I like this arrangement.' },
          { speaker: 'REN', text: 'He left rice balls? I like winning already.' },
          { speaker: 'HANA', text: 'Evidence! Yes. We should guard it carefully… in our stomachs.' },
          { speaker: 'REN', text: 'So, Hana—where are you really headed?' },
          { speaker: 'HANA', text: 'With you! You need someone diplomatic, and I need someone who notices stepping stones.' },
          { speaker: 'REN', text: 'You want to come with me? Great! Travelling is more fun with company.' },
          { speaker: 'HANA', text: 'Wonderful! I knew you would recognize an excellent royal appoint—arrangement.' },
          { speaker: 'NARRATOR', text: 'And so Ren’s solitary journey became a journey of two—though only one of them appeared to have voted.' },
        ],
        opponent: { id: 'saburo', name: 'Saburō', title: 'The River Wolf', opening: 'Behold! The River Wolf’s true and final form!', pressured: 'A tactical retreat is still a wolf technique!', counter: 'Ha! The River Wolf has teeth after all!' },
        complete: 'Saburō fled with his pride bruised and his lunch forgotten. Hana claimed it as a victory feast, then joined Ren’s journey without waiting for a vote.',
      },
    ],
    intro: [
      { speaker: 'NARRATOR', text: 'By midday, Ren reached a swollen river. In its shallows stood a young woman, balanced upon one stone and losing an argument with the next.' },
      { speaker: 'HANA', text: 'By royal decree, you will stay exactly where—whoa!' },
      { speaker: 'NARRATOR', text: 'The stone remained perfectly still. Hana did not.' },
      { speaker: 'REN', text: 'Whoa—hold on! Grab my hand!' },
      { speaker: 'HANA', text: 'That was amazing! You have my royal gra—my thanks. Just normal thanks.' },
      { speaker: 'REN', text: 'You’re okay! Good. I’m Ren. Do you always argue with rivers?' },
      { speaker: 'HANA', text: 'Only especially disobedient ones. I’m Hana, by the way.' },
      { speaker: 'SABURŌ', text: 'And I am Saburō, the River Wolf! This crossing belongs to my fearsome pack.' },
      { speaker: 'REN', text: 'A whole pack? Where are they? I only see you.' },
      { speaker: 'SABURŌ', text: 'The others are positioned somewhere extremely strategic.' },
      { speaker: 'HANA', text: 'Your loyal subjects are very good at hiding. Should we wait for them?' },
    ],
    epilogue: [
      { speaker: 'SABURŌ', text: 'A temporary defeat! The River Wolf shall return with a larger and much more present pack!' },
      { speaker: 'NARRATOR', text: 'Saburō vanished into the reeds. His threats travelled farther than he did; his forgotten lunch remained behind.' },
      { speaker: 'HANA', text: 'We won! And victory comes with rice balls. I like this arrangement.' },
      { speaker: 'REN', text: 'He left rice balls? I like winning already.' },
      { speaker: 'HANA', text: 'Evidence! Yes. We should guard it carefully… in our stomachs.' },
      { speaker: 'REN', text: 'So, Hana—where are you headed?' },
      { speaker: 'HANA', text: 'I’m going with you! You need someone diplomatic, and I need someone who notices stepping stones.' },
      { speaker: 'REN', text: 'You want to come with me? Great! Travelling is more fun with company.' },
      { speaker: 'HANA', text: 'Wonderful! I knew you’d see what a good idea it was.' },
      { speaker: 'NARRATOR', text: 'And so Ren’s solitary journey became a journey of two—though only one of them appeared to have voted.' },
    ],
    opponent: { id: 'saburo', name: 'Saburō', title: 'The River Wolf', opening: 'Coins, provisions, or that very expensive-looking pouch!', pressured: 'A tactical retreat is still a wolf technique!', counter: 'Ha! The River Wolf has teeth after all!' },
    complete: 'Saburō fled with his pride bruised and his lunch forgotten. Hana claimed it as a victory feast, then announced she would accompany Ren—without waiting for his agreement.',
    indices: [9, 10, 11, 14, 15, 16, 17, 18, 19, 20],
  },
  {
    id: 'lantern-town', number: 3, title: 'The Lantern Town', japaneseTitle: '灯り町',
    description: 'Ren and Hana enter a guarded town where her disguise begins to unravel.',
    parts: [
      {
        id: 'lantern-gate', number: 1, title: 'The Lantern Gate', description: 'A nervous checkpoint guard finds Hana’s ordinary-traveller act less than convincing.',
        intro: [
          { speaker: 'NARRATOR', text: 'Two days later, Ren and Hana reached a post town glowing with evening lanterns. A line of armed foot soldiers guarded its gate.' },
          { speaker: 'HANA', text: 'Food! Baths! Beds without roots poking through them! This town has my royal appro—my very ordinary approval.' },
          { speaker: 'REN', text: 'And something smells amazing. Let’s get inside before I start eating the lanterns.' },
          { speaker: 'ASHIGARU', text: 'Stop! State your names, your business, and whether either of you is a suspicious noblewoman.' },
          { speaker: 'HANA', text: 'Certainly not. I am Hana, a humble subject—citizen! A humble citizen with no subjects at all.' },
          { speaker: 'REN', text: 'I’m Ren! Future kensei. We’re here for dinner and directions to the first Master.' },
          { speaker: 'ASHIGARU', text: 'Future what? Captain Kichirou ordered every unusual traveller inspected.' },
          { speaker: 'REN', text: 'Then inspect me first. Hana’s hungry, and she gets even less ordinary when she’s hungry.' },
        ],
        epilogue: [
          { speaker: 'NARRATOR', text: 'Ren slipped through the guard’s clumsy formation without landing a single cruel blow.' },
          { speaker: 'ASHIGARU', text: 'Wait! You cannot simply pass an official checkpoint!' },
          { speaker: 'REN', text: 'We answered your questions! Mostly. Come find us after dinner if you need another round.' },
          { speaker: 'HANA', text: 'A gracious solution. I hereby commend— Oh, look! Dumplings!' },
          { speaker: 'NARRATOR', text: 'Hana disappeared into the market. Ren followed, while the guard reached for his warning whistle.' },
        ],
        opponent: { id: 'ashigaru-foot-soldier', name: 'Town Foot Soldier', title: 'Lantern Gate Watch', opening: 'Inspection first. Dinner later!', pressured: 'How are you moving through the formation?', counter: 'Aha! Suspicious footwork!' },
        complete: 'Ren and Hana passed the gate, but the rattled foot soldier alerted the town patrol.',
        indices: [30, 31, 32, 33, 34, 35, 36, 37, 38, 39],
      },
      {
        id: 'market-pursuit', number: 2, title: 'The Market Pursuit', description: 'The town patrol closes in while Hana’s royal habits attract the wrong kind of attention.',
        intro: [
          { speaker: 'NARRATOR', text: 'The evening market was packed with people, bright shops, and exactly nowhere for two conspicuous travellers to disappear.' },
          { speaker: 'HANA', text: 'Two dumplings, please. You may charge them to the royal treas— Ren, why are you waving your arms?' },
          { speaker: 'REN', text: 'Because ordinary travellers pay with ordinary money!' },
          { speaker: 'HANA', text: 'Right. Of course. I knew that. My pouch appears to be… temporarily coinless.' },
          { speaker: 'ASHIGARU', text: 'There they are! Captain Kichirou wants both travellers brought in for questioning!' },
          { speaker: 'REN', text: 'Hana, take the dumplings. I’ll keep them busy.' },
          { speaker: 'HANA', text: 'Be careful! As your princess—I mean friend, I command—I mean strongly suggest it!' },
          { speaker: 'REN', text: 'You’re getting worse at this. Go!' },
        ],
        epilogue: [
          { speaker: 'NARRATOR', text: 'Ren led the patrol around carts, beneath banners, and straight through a bewildered troupe of festival dancers.' },
          { speaker: 'ASHIGARU', text: 'Surround him! Carefully! The captain said carefully!' },
          { speaker: 'REN', text: 'Your captain sounds reasonable. Maybe we should talk to him instead of wrecking the whole market.' },
          { speaker: 'HANA', text: 'A splendid idea. I was about to issue the same decree—suggestion.' },
          { speaker: 'NARRATOR', text: 'The soldiers lowered their spears. From beneath the largest lantern, their captain stepped forward.' },
        ],
        opponent: { id: 'ashigaru-foot-soldier', name: 'Town Patrol', title: 'Kichirou’s Foot Soldiers', opening: 'Close the lane! Do not let them reach the square!', pressured: 'He is reading every opening!', counter: 'Hold formation! He can still be cornered!' },
        complete: 'Ren outmanoeuvred the patrol without harming them and agreed to face their captain directly.',
        indices: [40, 41, 42, 43, 44, 45, 46, 47, 48, 49],
      },
      {
        id: 'captains-judgment', number: 3, title: 'The Captain’s Judgment', description: 'Captain Kichirou tests whether Ren is Hana’s protector—or her captor.',
        intro: [
          { speaker: 'KICHIROU', text: 'Enough. Mizuno Kichirou, captain of this town guard. You have embarrassed half my watch without seriously injuring one man.' },
          { speaker: 'REN', text: 'They were only following orders. Besides, I’m saving my best fight for the Five Masters.' },
          { speaker: 'KICHIROU', text: 'Then answer plainly. Why does your companion speak like a court noble and flee from court soldiers?' },
          { speaker: 'HANA', text: 'I do not flee. I make brisk, independent departures.' },
          { speaker: 'REN', text: 'Hana’s travelling with me because she chose to. Whatever she’s running from, I won’t let anyone drag my friend away.' },
          { speaker: 'KICHIROU', text: 'Loyal words can conceal selfish motives. I will judge your control before I judge your story.' },
          { speaker: 'REN', text: 'Fair enough. Watch closely—I’ll show you exactly what kind of swordsman I’m going to be.' },
        ],
        epilogue: [
          { speaker: 'NARRATOR', text: 'Steel rang once beneath the lanterns. Ren held his ground; Kichirou lowered his sword first.' },
          { speaker: 'KICHIROU', text: 'You fight to shield her, not restrain her. I was wrong about that.' },
          { speaker: 'REN', text: 'Good! Then we’re done here. Come on, Hana—I can still smell those dumplings.' },
          { speaker: 'KICHIROU', text: 'I said I was wrong about you. I said nothing about her.' },
          { speaker: 'HANA', text: 'Oh. I was hoping you would overlook that distinction.' },
          { speaker: 'KICHIROU', text: 'My orders concern a missing young noblewoman. If you know anything, trust that I mean her no harm.' },
          { speaker: 'HANA', text: 'If we meet anyone noble, Captain, you shall be the very first to—second. Ren would be first. Obviously.' },
          { speaker: 'REN', text: 'That’s right! Friends tell each other important things first.' },
          { speaker: 'HANA', text: 'Ren! This is not the time to become observant.' },
          { speaker: 'NARRATOR', text: 'They vanished into the lantern crowd. Kichirou let them go—then quietly ordered two soldiers to follow at a respectful distance.' },
        ],
        opponent: { id: 'mizuno-kichiro', name: 'Mizuno Kichirou', title: 'Captain of the Town Guard', opening: 'Show me the discipline behind those cheerful words.', pressured: 'Your technique protects her. That much is true.', counter: 'A careless answer can condemn an innocent person.' },
        complete: 'Kichirou lowered his sword, unconvinced but unwilling to arrest an innocent traveller by force.',
        indices: [50, 51, 52, 53, 54, 55, 56, 57, 58, 59],
      },
    ],
    intro: [
      { speaker: 'NARRATOR', text: 'Two days later, the unlikely pair reached a post town glowing with evening lanterns—and crowded with road guards.' },
      { speaker: 'HANA', text: 'Food! Baths! Beds that don’t have roots poking through them! I love this town already.' },
      { speaker: 'REN', text: 'Hot food! Finally— Wait. Why are all those guards staring at you?' },
      { speaker: 'HANA', text: 'Maybe I just have a friendly face? A very ordinary, very forgettable friendly face.' },
      { speaker: 'KICHIROU', text: 'Travellers. By order of the court, submit your names and belongings for inspection.' },
      { speaker: 'HANA', text: 'You cannot search a lady of the royal house—household! I said household. Very ordinary.' },
      { speaker: 'REN', text: 'Hana… that didn’t sound ordinary at all.' },
      { speaker: 'HANA', text: 'I heard it too. I was hoping everyone else had suddenly gone deaf.' },
      { speaker: 'KICHIROU', text: 'The young woman described in my orders speaks with unusual refinement. You will both come with me.' },
      { speaker: 'REN', text: 'Hana is travelling with me because she chose to. I won’t let you drag my friend away.' },
      { speaker: 'KICHIROU', text: 'I hoped you would choose the peaceful answer. Do not make me regret giving you the chance.' },
    ],
    epilogue: [
      { speaker: 'NARRATOR', text: 'Steel rang once beneath the lanterns. Ren held his ground; Kichirou lowered his sword first.' },
      { speaker: 'KICHIROU', text: 'You fight to shield her, not restrain her. I was wrong about that.' },
      { speaker: 'REN', text: 'Good! Then we’re done here. Come on, Hana—I can already smell dinner.' },
      { speaker: 'KICHIROU', text: 'I said I was wrong about you. I said nothing about her.' },
      { speaker: 'HANA', text: 'Oh. I was hoping he wouldn’t notice that distinction.' },
      { speaker: 'KICHIROU', text: 'My orders concern a missing young noblewoman. If you know anything, trust that I mean her no harm.' },
      { speaker: 'HANA', text: 'If we meet anyone noble, Captain, you’ll be the very first to know.' },
      { speaker: 'REN', text: 'The second. Friends tell each other important things first… right, Hana?' },
      { speaker: 'HANA', text: 'Ren! This is not the time to become observant.' },
      { speaker: 'NARRATOR', text: 'They disappeared into the lantern crowd before Kichirou could ask another question. He let them go—then ordered two guards to follow at a respectful distance.' },
    ],
    opponent: { id: 'mizuno-kichiro', name: 'Mizuno Kichirou', title: 'Captain of the Road Guard', opening: 'I will judge your control before I judge your story.', pressured: 'Your technique protects her. That much is true.', counter: 'A careless answer can condemn an innocent person.' },
    complete: 'Kichirou lowered his sword, unconvinced but unwilling to arrest an innocent traveller by force. As Ren and Hana vanished among the lanterns, the captain quietly ordered his men to follow at a distance.',
    indices: [12, 13, 21, 22, 23, 24, 25, 26, 27, 28],
  },
  {
    id: 'bamboo-dojo', number: 4, title: 'The Bamboo Dojo', japaneseTitle: '竹の道場',
    description: 'Hold your rhythm through the first Master’s trial.',
    parts: [
      {
        id: 'master-in-the-mist', number: 1, title: 'The Master in the Mist', description: 'The wandering swordsman reveals his true name and tests Ren’s foundation.',
        intro: [
          { speaker: 'NARRATOR', text: 'The stone charm led Ren and Hana beyond the town, into a bamboo grove where a quiet dojo waited in the morning mist.' },
          { speaker: 'REN', text: 'This has to be it! My first Master is somewhere in there.' },
          { speaker: 'HANA', text: 'A hidden dojo in a bamboo forest! We should enter with grace. I am extremely good at grace.' },
          { speaker: 'NARRATOR', text: 'Hana caught her sandal on the first step. Ren caught her before her introduction to the floor.' },
          { speaker: 'REN', text: 'Perfect entrance. Come on!' },
          { speaker: 'JŪBEI', text: 'Still announcing yourself before you arrive, I see.' },
          { speaker: 'REN', text: 'You! I knew we’d meet again. Wait… do you work for the Master?' },
          { speaker: 'JŪBEI', text: 'Iwao Jūbei. Keeper of the Wind Crest—and the first of the Five Masters you intend to defeat.' },
          { speaker: 'REN', text: 'You’re the first Master? That’s even better! I wanted another match anyway.' },
          { speaker: 'JŪBEI', text: 'First, show me that the foundation beneath that dream is sound.' },
        ],
        epilogue: [
          { speaker: 'NARRATOR', text: 'Jūbei turned aside Ren’s final cut, but the old swordsman’s feet had shifted for the first time.' },
          { speaker: 'REN', text: 'I moved you! Only a little, but that still counts.' },
          { speaker: 'JŪBEI', text: 'It counts as permission to enter the inner court. Do not mistake the threshold for victory.' },
          { speaker: 'HANA', text: 'Permission granted by a Master! That is practically a royal invita—an ordinary invitation.' },
          { speaker: 'REN', text: 'Threshold, inner court, victory. Got it! I’ll clear all three.' },
        ],
        opponent: { id: 'iwao-jubei', name: 'Master Iwao Jūbei', title: 'Master of Discipline', opening: 'Begin with what you know. Show me your foundation.', pressured: 'Good. Ambition has not made you forget the basics.', counter: 'A strong dream still falls on careless feet.' },
        complete: 'Ren proved his foundation and earned entry to the inner court of Jūbei’s dojo.',
        indices: [60, 61, 62, 63, 64, 65, 66, 67, 68, 69],
      },
      {
        id: 'broken-rhythm', number: 2, title: 'The Broken Rhythm', description: 'Jūbei changes stance and tempo, forcing Ren to recover from every disruption.',
        intro: [
          { speaker: 'NARRATOR', text: 'Inside the dojo, three rings had been brushed onto the floor. Jūbei stepped into the first and drew his sword.' },
          { speaker: 'JŪBEI', text: 'On the road, I gave you openings. Here, I will take away your rhythm.' },
          { speaker: 'REN', text: 'Then I’ll make a new rhythm.' },
          { speaker: 'JŪBEI', text: 'I will change my stance, crowd your thoughts, and punish every hurried answer.' },
          { speaker: 'REN', text: 'Sounds difficult. Good! Difficult training makes me stronger faster.' },
          { speaker: 'HANA', text: 'A stirring declaration! I shall record it for the royal arch—my travel diary.' },
          { speaker: 'JŪBEI', text: 'Cheer for him after he learns to breathe.' },
          { speaker: 'REN', text: 'I’m breathing! Probably too loudly, but I’m ready.' },
        ],
        epilogue: [
          { speaker: 'NARRATOR', text: 'Jūbei’s stance changed once, then twice. Ren stumbled, reset his feet, and answered each new rhythm with a steadier blade.' },
          { speaker: 'REN', text: 'For one second, everything felt slow. I could see exactly where to cut.' },
          { speaker: 'JŪBEI', text: 'Ranpū no Jin. Wind scatters the careless; discipline finds one clean path through it.' },
          { speaker: 'HANA', text: 'Ren has unlocked a secret technique! We should celebrate with something fried.' },
          { speaker: 'JŪBEI', text: 'He has glimpsed a technique. The crest is still beyond the final ring.' },
          { speaker: 'REN', text: 'Then let’s go to the final ring. I know I can reach that feeling again.' },
        ],
        opponent: { id: 'iwao-jubei', name: 'Master Iwao Jūbei', title: 'Second Stance · Broken Rhythm', masterEncounter: true, opening: 'I will change the rhythm. You will return to your center.', pressured: 'Better. Your hands are listening to your mind.', counter: 'One mistake is only one mistake. Do not give it another.' },
        complete: 'Ren endured Jūbei’s Chaotic Wind Formation without surrendering his rhythm.',
        indices: [70, 71, 72, 73, 74, 75, 76, 77, 78, 79],
      },
      {
        id: 'discipline-crest', number: 3, title: 'The Wind Crest', description: 'Ren faces Jūbei’s complete trial and fights to earn his first elemental crest.',
        intro: [
          { speaker: 'NARRATOR', text: 'At the final ring, the morning wind fell silent. Jūbei no longer looked like the amused wanderer Ren had met on the road.' },
          { speaker: 'JŪBEI', text: 'This is not practice. I will give you no pace to follow and no mistake twice.' },
          { speaker: 'REN', text: 'That’s okay. I’m not here to repeat the old me.' },
          { speaker: 'HANA', text: 'Ren! By the authority vested in me by absolutely no royal institution, you are forbidden to lose!' },
          { speaker: 'REN', text: 'Ha! I’ll obey that order.' },
          { speaker: 'JŪBEI', text: 'Your dream carried you to this ring. Discipline must carry you through it.' },
          { speaker: 'REN', text: 'Then watch closely, Master Jūbei. I’m taking my first real step toward the Golden Dojo!' },
        ],
        epilogue: [
          { speaker: 'NARRATOR', text: 'The final target split cleanly. For the first time that morning, the bamboo dojo became completely still.' },
          { speaker: 'REN', text: 'Did I do it? I did it, right?' },
          { speaker: 'JŪBEI', text: 'You lost your rhythm more than once.' },
          { speaker: 'REN', text: 'I know. But I found it again every time.' },
          { speaker: 'JŪBEI', text: 'Exactly. Discipline is not perfection. It is returning to your center before one mistake becomes ten.' },
          { speaker: 'JŪBEI', text: 'Ren, you have earned the Wind Crest. When confusion scatters your choices, let one clear gust carry falsehood away.' },
          { speaker: 'REN', text: 'My first crest! Four more, then the Golden Dojo!' },
          { speaker: 'HANA', text: 'You won! As your royal escort—travelling companion, I volunteer to guard the crest.' },
          { speaker: 'REN', text: 'You just want to put it in your pouch.' },
          { speaker: 'HANA', text: 'It is a very secure pouch. And the crest makes a lovely little jingle.' },
          { speaker: 'JŪBEI', text: 'Remember Kaze Harai. Do not fight every false path—let the wind clear one away.' },
          { speaker: 'NARRATOR', text: 'With one crest secured, Ren turned toward the next name: Lady Shizuru of the Foxfire Inn.' },
        ],
        opponent: { id: 'iwao-jubei', name: 'Master Iwao Jūbei', title: 'Final Stance · Discipline', masterEncounter: true, opening: 'The true trial begins. Keep your mind still, Ren.', pressured: 'Good. Do not let success make you careless.', counter: 'Return to your center. The trial is not over.' },
        complete: 'Ren earned the Wind Crest and learned Kaze Harai: once per battle, a disciplined gust carries one false answer away.',
        indices: [80, 81, 82, 83, 84, 85, 86, 87, 88, 89],
      },
    ],
    intro: [
      { speaker: 'NARRATOR', text: 'The stone charm led Ren and Hana beyond the town, into a bamboo grove where a quiet dojo waited in the morning mist.' },
      { speaker: 'REN', text: 'This has to be it! My first Master is somewhere in there.' },
      { speaker: 'HANA', text: 'A hidden dojo in a bamboo forest! We should enter with grace. I’m very good at grace.' },
      { speaker: 'NARRATOR', text: 'Hana caught her sandal on the first step. Ren caught her before her introduction to the floor.' },
      { speaker: 'REN', text: 'Graceful enough. Come on!' },
      { speaker: 'JŪBEI', text: 'Still announcing yourself before you arrive, I see.' },
      { speaker: 'REN', text: 'You! I knew we’d meet again. Wait… do you work for the Master?' },
      { speaker: 'JŪBEI', text: 'Iwao Jūbei. Keeper of the Wind Crest—and the first of the Five Masters you intend to defeat.' },
      { speaker: 'REN', text: 'You’re the first Master? That’s even better! I wanted another match anyway.' },
      { speaker: 'JŪBEI', text: 'This is not our roadside practice. I will break your rhythm, crowd your thoughts, and punish every careless cut.' },
      { speaker: 'REN', text: 'Then I’ll keep finding my rhythm again. That’s what training is for!' },
      { speaker: 'JŪBEI', text: 'Good answer. Now show me whether you can live by it.' },
    ],
    epilogue: [
      { speaker: 'NARRATOR', text: 'The final target split cleanly. For the first time that morning, the bamboo dojo became completely still.' },
      { speaker: 'REN', text: 'Did I do it? I did it, right?' },
      { speaker: 'JŪBEI', text: 'You lost your rhythm more than once.' },
      { speaker: 'REN', text: 'I know. But I found it again every time.' },
      { speaker: 'JŪBEI', text: 'Exactly. Discipline is not perfection. It is returning to your center before one mistake becomes ten.' },
      { speaker: 'JŪBEI', text: 'Ren, you have earned the Wind Crest.' },
      { speaker: 'REN', text: 'My first crest! Four more, then the Golden Dojo!' },
      { speaker: 'HANA', text: 'You won! As your royal escort—travelling companion, I volunteer to guard the crest.' },
      { speaker: 'REN', text: 'You just want to put it in your pouch.' },
      { speaker: 'HANA', text: 'It’s a very secure pouch! And it makes a lovely little jingle.' },
      { speaker: 'JŪBEI', text: 'When your mind settles, the world seems to slow. Remember that feeling. It is the first technique of a disciplined blade.' },
      { speaker: 'NARRATOR', text: 'With one crest secured and Jūbei’s lesson in his heart, Ren turned toward the next name: Lady Shizuru of the Foxfire Inn.' },
    ],
    opponent: { id: 'iwao-jubei', name: 'Master Iwao Jūbei', title: 'Master of Discipline', masterEncounter: true, opening: 'The trial begins. Keep your rhythm, Ren.', pressured: 'Good. Do not let success make you careless.', counter: 'One mistake is only one mistake. Return to your center.' },
    complete: 'Ren earned the Wind Crest and learned Kaze Harai, the Wind Sweep.',
    indices: [5, 7, 8, 14, 15, 16, 23, 26, 27, 28],
  },
  {
    id: 'foxfire-inn', number: 5, title: 'The Foxfire Inn', japaneseTitle: '狐火宿',
    description: 'Lady Shizuru teaches Ren to see through appearances and convincing decoys.',
    parts: [
      {
        id: 'room-with-two-doors', number: 1, title: 'The Room with Two Doors', description: 'A smiling innkeeper tests whether Ren notices more than the meal in front of him.',
        intro: [
          { speaker: 'NARRATOR', text: 'At blue hour, Ren and Hana reached an inn glowing beneath red maples. Every lantern carried the shadow of a fox.' },
          { speaker: 'HANA', text: 'A proper room, hot tea, and perhaps a small royal banq—one normal supper, please.' },
          { speaker: 'SHIZURU', text: 'Welcome to the Foxfire Inn. I am Shizuru. Travellers who notice the right door sleep warmly; the others sweep my courtyard.' },
          { speaker: 'REN', text: 'There are two doors? Great! We have twice the chance of picking one.' },
          { speaker: 'HANA', text: 'Ren, I do not believe that is how chances work.' },
          { speaker: 'SHIZURU', text: 'One door is painted. One is real. Look before enthusiasm carries you through a wall.' },
          { speaker: 'REN', text: 'Right. Eyes first, forehead second. I can do that!' },
        ],
        epilogue: [
          { speaker: 'NARRATOR', text: 'Ren stopped before the painted handle and found the true door reflected in a brass kettle.' },
          { speaker: 'SHIZURU', text: 'Untidy reasoning, correct answer.' },
          { speaker: 'REN', text: 'That counts! And I didn’t hit the wall.' },
          { speaker: 'HANA', text: 'A flawless victory by Ren’s usual standards.' },
          { speaker: 'SHIZURU', text: 'Eat. Your next lesson is already sitting beside the fire.' },
        ],
        opponent: { id: 'lady-shizuru', name: 'Lady Shizuru', title: 'Foxfire Innkeeper', opening: 'A convincing answer is not always the true one.', pressured: 'You noticed the detail I left out.', counter: 'The brightest decoy caught your eye.' },
        complete: 'Ren found the true door and earned Shizuru’s guarded interest.',
        indices: [90, 91, 92, 93, 94, 95, 96, 97, 98, 99],
      },
      {
        id: 'stranger-by-firelight', number: 2, title: 'The Stranger by Firelight', description: 'A courteous traveller named Haru joins supper while Shizuru hides truth among half-truths.',
        intro: [
          { speaker: 'NARRATOR', text: 'Beside the hearth sat a young retainer in a pale travelling cloak, calmly sharing his fish with the inn cat.' },
          { speaker: 'HARU', text: 'Haru. A travelling retainer with no lord worth mentioning.' },
          { speaker: 'REN', text: 'I’m Ren! Future kensei. This is Hana, champion of falling into rivers.' },
          { speaker: 'HANA', text: 'I slipped once. Twice at most. Haru, have we met at cour—somewhere common?' },
          { speaker: 'HARU', text: 'I would remember.' },
          { speaker: 'SHIZURU', text: 'Three travellers, three stories, and only two entirely honest names. Tell me, Ren—which words can you trust?' },
          { speaker: 'REN', text: 'Hana’s my friend. I trust her even when I don’t understand her. For everything else, I’ll look closer.' },
        ],
        epilogue: [
          { speaker: 'SHIZURU', text: 'You separated lies from fear without mistaking one for the other.' },
          { speaker: 'HARU', text: 'A rare courtesy. Most swordsmen cut first and name the truth afterward.' },
          { speaker: 'REN', text: 'That sounds backwards. If I’m wrong, I can’t uncut something.' },
          { speaker: 'HANA', text: 'A surprisingly wise sentence. I shall have it entered into the royal—travel record.' },
          { speaker: 'SHIZURU', text: 'Then perhaps you are ready to learn who owns this inn.' },
        ],
        opponent: { id: 'lady-shizuru', name: 'Lady Shizuru', title: 'Keeper of Half-Truths', opening: 'Look past the story you want to believe.', pressured: 'Good. Doubt without cruelty.', counter: 'Certainty makes an excellent blindfold.' },
        complete: 'Ren saw the fear beneath Hana’s evasions and won Haru’s quiet respect.',
        indices: [100, 101, 102, 103, 104, 105, 106, 107, 108, 109],
      },
      {
        id: 'perception-crest', number: 3, title: 'The Fire Crest', description: 'Shizuru reveals herself as the Second Master and fills the inn with veiling foxfire.',
        intro: [
          { speaker: 'NARRATOR', text: 'At midnight, every lantern in the inn went dark. One by one, foxfire flames appeared around Shizuru.' },
          { speaker: 'SHIZURU', text: 'Lady Shizuru, Second of the Five Masters. I keep the Fire Crest.' },
          { speaker: 'REN', text: 'You’re the Master? I knew this inn felt too interesting to be normal!' },
          { speaker: 'SHIZURU', text: 'You did not know. You hoped. Tonight you will learn the difference.' },
          { speaker: 'HANA', text: 'Ren, ignore the flashy foxfire and observe carefully! Advice I shall also attempt to follow.' },
          { speaker: 'HARU', text: 'A blade follows the eye. Make certain the eye follows truth.' },
          { speaker: 'REN', text: 'Got it. No guessing, no rushing. Show me the real target!' },
        ],
        epilogue: [
          { speaker: 'NARRATOR', text: 'The last false flame vanished. Ren’s blade stopped before the single lantern that cast a true shadow.' },
          { speaker: 'SHIZURU', text: 'Perception is not suspicion. It is seeing clearly without surrendering kindness.' },
          { speaker: 'REN', text: 'Then I’ll keep both—clear eyes and an open hand.' },
          { speaker: 'SHIZURU', text: 'Ren, you have earned the Fire Crest. Turn foxfire upon deception, and let a false answer become ash.' },
          { speaker: 'HANA', text: 'Two crests! Your pouch privileges remain under royal review.' },
          { speaker: 'HARU', text: 'Travel north. A village without a lord has need of eyes like yours—and hands willing to help.' },
          { speaker: 'NARRATOR', text: 'Before dawn, Haru departed alone. Hana watched him go with the uneasy feeling that she should have remembered his face.' },
        ],
        opponent: { id: 'lady-shizuru', name: 'Master Lady Shizuru', title: 'Master of Perception', masterEncounter: true, opening: 'Foxfire makes every false answer beautiful.', pressured: 'There. You saw the shadow behind the flame.', counter: 'Do not punish yourself. Ask what the decoy wanted you to miss.' },
        complete: 'Ren earned the Fire Crest and learned Homura Barai, which burns away a false answer.',
        indices: [110, 111, 112, 113, 114, 115, 116, 117, 118, 119],
      },
    ],
    intro: [{ speaker: 'NARRATOR', text: 'Ren and Hana reached the lantern-lit Foxfire Inn, where every warm welcome concealed a test.' }],
    epilogue: [{ speaker: 'NARRATOR', text: 'Ren left the inn carrying the Fire Crest and directions to a village without a lord.' }],
    opponent: { id: 'lady-shizuru', name: 'Master Lady Shizuru', title: 'Master of Perception', masterEncounter: true, opening: 'Look beyond the brightest answer.', pressured: 'You are beginning to see.', counter: 'A decoy only needs one careless glance.' },
    complete: 'Ren earned the Fire Crest at the Foxfire Inn.',
    indices: [110, 111, 112, 113, 114, 115, 116, 117, 118, 119],
  },
  {
    id: 'lordless-village', number: 6, title: 'The Village Without a Lord', japaneseTitle: '主なき里',
    description: 'Ren learns that mastery means protecting people who cannot reward him.',
    parts: [
      {
        id: 'empty-granary', number: 1, title: 'The Empty Granary', description: 'Ren and Hana meet Farmer Gen and help save a village’s damaged winter grain.',
        intro: [
          { speaker: 'NARRATOR', text: 'North of the inn, they found a farming village with no castle above it and almost no grain left below.' },
          { speaker: 'GENZOU', text: 'Name’s Gen. If you came looking for a lord, ours fled before the roof did.' },
          { speaker: 'REN', text: 'We came looking for a Master. But your granary looks more urgent.' },
          { speaker: 'HANA', text: 'Those support beams are improperly placed. Provincial storehouses require cross-bracing at every corner— I read it in an old household scroll.' },
          { speaker: 'GENZOU', text: 'A household scroll with a government seal, apparently.' },
          { speaker: 'REN', text: 'Tell us what to carry. We can search after everyone’s food is safe.' },
          { speaker: 'GENZOU', text: 'Strong answer. Let us see if your hands agree.' },
        ],
        epilogue: [
          { speaker: 'NARRATOR', text: 'By sunset, the grain stood beneath a sound roof. Ren’s shoulders ached more than they had after Jūbei’s trial.' },
          { speaker: 'REN', text: 'That was harder than sword practice.' },
          { speaker: 'GENZOU', text: 'A sack of rice never steps aside for your dramatic finishing pose.' },
          { speaker: 'HANA', text: 'His pose was excellent. His stacking was less excellent.' },
          { speaker: 'GENZOU', text: 'Rest while you can. The men who emptied this granary will return.' },
        ],
        opponent: { id: 'genzo-masatsugu', name: 'Farmer Gen', title: 'Keeper of the Granary', opening: 'Strength is useful. Care is what keeps the grain unbroken.', pressured: 'Good. You noticed what needed saving first.', counter: 'Slow hands waste less than hurried pride.' },
        complete: 'Ren and Hana repaired the granary and learned that armed collectors had taken most of the village’s food.',
        indices: [120, 121, 122, 123, 124, 125, 126, 127, 128, 129],
      },
      {
        id: 'unjust-tithe', number: 2, title: 'The Unjust Tithe', description: 'Hana challenges false taxes while Ren shields the villagers from armed collectors.',
        intro: [
          { speaker: 'NARRATOR', text: 'The collectors arrived at dawn wearing a lord’s crest that had been scraped from older armour.' },
          { speaker: 'FALSE COLLECTOR', text: 'Emergency tithe. Half the remaining grain, by authority of the provincial court.' },
          { speaker: 'HANA', text: 'That levy is unlawful. A harvest edict requires a sealed order—and a failed village is owed relief, not another burden.' },
          { speaker: 'REN', text: 'Your household scroll covered tax law too?' },
          { speaker: 'HANA', text: 'It was a remarkably comprehensive scroll.' },
          { speaker: 'FALSE COLLECTOR', text: 'Stand aside, girl. Farmers do not lecture soldiers on law.' },
          { speaker: 'REN', text: 'She just did, and she sounded convincing. Leave the grain.' },
          { speaker: 'GENZOU', text: 'Protect the people, Ren. Winning means nothing if the village pays for it.' },
        ],
        epilogue: [
          { speaker: 'NARRATOR', text: 'Ren broke the collectors’ formation without letting a single torch reach the granary.' },
          { speaker: 'FALSE COLLECTOR', text: 'This village is not worth the trouble!' },
          { speaker: 'HANA', text: 'It was always worth the trouble. That is precisely why you chose it.' },
          { speaker: 'REN', text: 'They’re gone. Is everyone all right?' },
          { speaker: 'GENZOU', text: 'You checked the villagers before your victory. Now I know what I needed to know.' },
        ],
        opponent: { id: 'false-collector', name: 'False Collector', title: 'The Unjust Tithe', opening: 'Move aside or share the village’s punishment!', pressured: 'Keep him away from the grain!', counter: 'His attention slipped—take the storehouse!' },
        complete: 'Ren protected the villagers and their food while Hana exposed the collectors’ false authority.',
        indices: [130, 131, 132, 133, 134, 135, 136, 137, 138, 139],
      },
      {
        id: 'compassion-crest', number: 3, title: 'The Earth Crest', description: 'Farmer Gen reveals the Third Master’s trial: stand firm without abandoning anyone.',
        intro: [
          { speaker: 'GENZOU', text: 'Genzou Masatsugu. Third of the Five Masters, keeper of the Earth Crest.' },
          { speaker: 'REN', text: 'You’re a Master too? Do all Masters pretend to have normal jobs?' },
          { speaker: 'GENZOU', text: 'Farming is a normal job. Being called Master is the strange one.' },
          { speaker: 'HANA', text: 'A refreshingly responsible philosophy. Certain lords should take notes.' },
          { speaker: 'GENZOU', text: 'My trial is simple: hold your ground without forgetting who stands behind you.' },
          { speaker: 'REN', text: 'That isn’t simple. But it’s the kind of swordsman I want to become.' },
          { speaker: 'GENZOU', text: 'Then protect every opening, not only your own.' },
        ],
        epilogue: [
          { speaker: 'NARRATOR', text: 'Ren’s last cut turned the final threat aside. Behind him, every basket of grain remained untouched.' },
          { speaker: 'GENZOU', text: 'Compassion is not softness. It is carrying another person’s danger as if it were your own.' },
          { speaker: 'REN', text: 'Then I’ll get strong enough to carry more.' },
          { speaker: 'GENZOU', text: 'Ren, you have earned the Earth Crest. Settle your footing, and even a battlefield can be brought to stillness.' },
          { speaker: 'HANA', text: 'Three crests! At this rate I shall require a larger royal—entirely common pouch.' },
          { speaker: 'GENZOU', text: 'The Crimson Traveller waits at the mountain pass. She will test whether that kindness survives fear.' },
          { speaker: 'NARRATOR', text: 'The village sent them onward with rice, repaired sandals, and a promise that Ren would always have a place at their fire.' },
        ],
        opponent: { id: 'genzo-masatsugu', name: 'Master Genzou Masatsugu', title: 'Master of Compassion', masterEncounter: true, opening: 'A guardian watches more than the enemy.', pressured: 'Good. Nothing behind you was forgotten.', counter: 'Recover. One mistake need not become someone else’s burden.' },
        complete: 'Ren earned the Earth Crest and learned Daichi Shizume by standing firm for the village.',
        indices: [140, 141, 142, 143, 144, 145, 146, 147, 148, 149],
      },
    ],
    intro: [{ speaker: 'NARRATOR', text: 'Ren and Hana reached a village whose missing lord had left ordinary people to face extraordinary hardship.' }],
    epilogue: [{ speaker: 'NARRATOR', text: 'Ren left carrying the Earth Crest and the village’s hope toward the Crimson Pass.' }],
    opponent: { id: 'genzo-masatsugu', name: 'Master Genzou Masatsugu', title: 'Master of Compassion', masterEncounter: true, opening: 'Protect what matters.', pressured: 'Keep everyone in your sight.', counter: 'Recover and guard the opening.' },
    complete: 'Ren earned the Earth Crest in the village without a lord.',
    indices: [140, 141, 142, 143, 144, 145, 146, 147, 148, 149],
  },
  {
    id: 'crimson-pass', number: 7, title: 'The Crimson Pass', japaneseTitle: '紅葉峠',
    description: 'Ren learns that courage means choosing what matters while fear is still speaking.',
    parts: [
      {
        id: 'road-of-storms', number: 1, title: 'The Road of Storms', description: 'A broken bridge forces Ren and Hana onto the dangerous mountain path.',
        intro: [
          { speaker: 'NARRATOR', text: 'Beyond the village, the safe road ended at a bridge split cleanly by the storm. Only a steep trail through the Crimson Pass remained.' },
          { speaker: 'HANA', text: 'As ranking member of this expedition, I officially declare that mountain extremely suspicious.' },
          { speaker: 'REN', text: 'It is only a mountain! A tall, windy mountain with falling rocks. We can handle that.' },
          { speaker: 'HANA', text: 'Your reassurance became less reassuring with every word.' },
          { speaker: 'REN', text: 'Then stay close. We take it one step at a time, and neither of us gets left behind.' },
          { speaker: 'NARRATOR', text: 'A crimson ribbon snapped in the wind above them. Its owner watched from the ridge without announcing herself.' },
        ],
        epilogue: [
          { speaker: 'NARRATOR', text: 'Ren cut loose branches away from the trail and caught Hana just before her brave leap became a very long fall.' },
          { speaker: 'HANA', text: 'I had the landing completely planned.' },
          { speaker: 'REN', text: 'Good plan! Next time, include the ground.' },
          { speaker: 'AKANE', text: 'You joke while the mountain tries to throw you off it. Brave—or foolish.' },
          { speaker: 'REN', text: 'Probably both! Are you the Crimson Traveller?' },
        ],
        opponent: { id: 'akane-tomoe', name: 'Crimson Pass', title: 'The Storm Trail', hidden: true, opening: '', pressured: '', counter: '' },
        complete: 'Ren and Hana survived the storm trail and found the Crimson Traveller waiting above them.',
      },
      {
        id: 'crimson-traveller', number: 2, title: 'The Crimson Traveller', description: 'Akane tests whether Ren’s confidence survives real danger.',
        intro: [
          { speaker: 'AKANE', text: 'Akane Tomoe. Some call me the Crimson Traveller. Genzou sent word that a loud dreamer was climbing my pass.' },
          { speaker: 'REN', text: 'That’s me! Three crests down, two to go. Are you the next Master?' },
          { speaker: 'AKANE', text: 'You ask for titles before proving you can reach the summit.' },
          { speaker: 'HANA', text: 'He is very efficient. Subtlety requires patience, and patience delays lunch.' },
          { speaker: 'AKANE', text: 'The lower trail is collapsing. Turn back now and no one will call you a coward.' },
          { speaker: 'REN', text: 'I might be scared, but Hana is counting on me. Turning back because I’m afraid would feel worse.' },
          { speaker: 'AKANE', text: 'Good. Fear has spoken. Now show me who answers it.' },
        ],
        epilogue: [
          { speaker: 'AKANE', text: 'You kept moving when the wind stole your footing. But courage is easy when only your pride is at risk.' },
          { speaker: 'REN', text: 'Then make the next test harder.' },
          { speaker: 'HANA', text: 'Ren, perhaps do not invite the mountain swordswoman to make things harder.' },
          { speaker: 'AKANE', text: 'Too late. At the fork ahead, you will choose between the crest and your companion.' },
        ],
        opponent: { id: 'akane-tomoe', name: 'Akane Tomoe', title: 'The Crimson Traveller', opening: 'Fear is honest. Let me hear your answer.', pressured: 'Good. You move before doubt can root your feet.', counter: 'Feel the fear. Do not let it choose for you.' },
        complete: 'Akane accepted Ren’s challenge and led the pair toward a final choice at the summit.',
      },
      {
        id: 'courage-crest', number: 3, title: 'The Water Crest', description: 'Ren must move through fear without abandoning the friend beside him.',
        intro: [
          { speaker: 'NARRATOR', text: 'At the summit fork, one path led safely to Akane’s crest. The other crossed a crumbling ledge where Hana stood stranded above the clouds.' },
          { speaker: 'AKANE', text: 'The crest is within reach. Go to it now, and your journey continues.' },
          { speaker: 'HANA', text: 'Ren, do not worry about me! I am perfectly capa—' },
          { speaker: 'NARRATOR', text: 'The stone beneath Hana’s sandal cracked. Her confidence cracked a moment later.' },
          { speaker: 'HANA', text: 'A small amount of worry may be appropriate.' },
          { speaker: 'REN', text: 'Keep the crest! My dream means nothing if I have to abandon my friend to reach it.' },
          { speaker: 'AKANE', text: 'Then come through me. Protect that choice when the whole mountain pushes back.' },
          { speaker: 'REN', text: 'Gladly. Hana, hold on—I’m coming!' },
        ],
        epilogue: [
          { speaker: 'NARRATOR', text: 'Ren broke through Akane’s final stance, crossed the ledge, and pulled Hana to solid ground. Only then did he notice the crest in Akane’s hand.' },
          { speaker: 'AKANE', text: 'Akane Tomoe, Fourth of the Five Masters. You passed when you stopped chasing the reward.' },
          { speaker: 'REN', text: 'Wait—that was the trial? I thought I gave up my chance!' },
          { speaker: 'AKANE', text: 'That is why you earned the Water Crest. Courage is not reaching the reward first. It is choosing what you refuse to lose.' },
          { speaker: 'HANA', text: 'A magnificent ruling. As prin—your travelling companion, I approve completely.' },
          { speaker: 'AKANE', text: 'Princess?' },
          { speaker: 'HANA', text: 'Principled! I said principled. The wind is doing terrible things to everyone’s hearing.' },
          { speaker: 'REN', text: 'Four crests! One Master left. Hana, we’re really going to make it!' },
          { speaker: 'AKANE', text: 'The last Master waits at White Heron Castle. Do not expect the truth there to be as simple as this mountain.' },
          { speaker: 'NARRATOR', text: 'With the Water Crest tied beside the others, Ren and Hana descended toward the castle—and the secret Hana could no longer outrun.' },
        ],
        opponent: { id: 'akane-tomoe', name: 'Master Akane Tomoe', title: 'Master of Courage', masterEncounter: true, opening: 'Protect your choice. I will not make it easy.', pressured: 'Yes! Advance while fear still has a voice.', counter: 'Stand again. Courage begins after the stumble.' },
        complete: 'Ren earned the Water Crest and learned Seisui no Toki by choosing Hana over the quickest path to his dream.',
      },
    ],
    intro: [{ speaker: 'NARRATOR', text: 'Ren and Hana climbed into the Crimson Pass, where the Fourth Master waited behind a storm.' }],
    epilogue: [{ speaker: 'NARRATOR', text: 'Ren left the pass carrying the Water Crest and followed Hana toward the truth waiting at White Heron Castle.' }],
    opponent: { id: 'akane-tomoe', name: 'Master Akane Tomoe', title: 'Master of Courage', masterEncounter: true, opening: 'Move while fear is speaking.', pressured: 'Protect the choice you made.', counter: 'Stand again. The trial is not over.' },
    complete: 'Ren earned the Water Crest at the Crimson Pass.',
    indices: [20, 21, 22, 23, 24, 25, 26, 27, 28, 29],
  },
  {
    id: 'white-heron-castle', number: 8, title: 'White Heron Castle', japaneseTitle: '白鷺城',
    description: 'At the final Master’s castle, Hana’s secret and Ren’s idea of wisdom are tested together.',
    parts: [
      {
        id: 'castle-of-questions', number: 1, title: 'A Castle of Questions', description: 'Haru welcomes the travellers, but the castle already seems to know Hana.',
        intro: [
          { speaker: 'NARRATOR', text: 'White Heron Castle rose from the mist like a folded paper bird. At its gate, every guard bowed to Hana before remembering not to.' },
          { speaker: 'REN', text: 'They must think you look important.' },
          { speaker: 'HANA', text: 'A common mistake. I possess an unusually commanding… posture.' },
          { speaker: 'HARU', text: 'Your posture has kept half the province searching for you, Hanae.' },
          { speaker: 'HANA', text: 'Haru! What a completely ordinary surprise.' },
          { speaker: 'REN', text: 'You know the traveller from Shizuru’s inn? Great! Maybe he can tell us where the Fifth Master is.' },
          { speaker: 'HARU', text: 'I can. First, show me how much of this castle you can read without drawing your blade.' },
        ],
        epilogue: [
          { speaker: 'HARU', text: 'You noticed the false guards, the unlocked gate, and the empty arrow slits. Better than before.' },
          { speaker: 'REN', text: 'Shizuru taught me to look twice. Hana taught me to check where the snacks are hidden.' },
          { speaker: 'HANA', text: 'Both are essential disciplines.' },
          { speaker: 'HARU', text: 'Then look once more, Ren. Ask why every soldier here knows her face.' },
        ],
        opponent: { id: 'takamine-harunobu', name: 'Haru', title: 'Castle Retainer', opening: 'A wise blade is not always drawn.', pressured: 'Good. You are reading the room before changing it.', counter: 'Do not let impatience answer for you.' },
        complete: 'Ren entered White Heron Castle and realized that Hana’s past was waiting behind every door.',
      },
      {
        id: 'princess-hanae', number: 2, title: 'Princess Hanae', description: 'Hana finally tells Ren who she is—and why she ran.',
        intro: [
          { speaker: 'HARUNOBU', text: 'My name is Takamine Harunobu, heir of this house—and the man Princess Hanae was ordered to marry.' },
          { speaker: 'REN', text: 'Princess… Hanae?' },
          { speaker: 'HANA', text: 'Hana is still fine. I wanted to tell you. Then every day I waited made the next day harder.' },
          { speaker: 'REN', text: 'So the royal decrees were real? I thought you were just very enthusiastic about breakfast.' },
          { speaker: 'HANA', text: 'Both things can be true.' },
          { speaker: 'HARUNOBU', text: 'She fled after discovering that Lord Nobumasa manufactured the unrest outside these walls. The proof is hidden in her pouch.' },
          { speaker: 'HANA', text: 'I ran because nobody at court would listen. I stayed because, with you, I could finally choose where I was going.' },
          { speaker: 'REN', text: 'I wish you trusted me sooner. But you’re still Hana, and we’re still finishing this together.' },
        ],
        epilogue: [
          { speaker: 'HARUNOBU', text: 'You accepted the truth quickly.' },
          { speaker: 'REN', text: 'Not all of it. I’m still upset. I just don’t need to stop being her friend while I figure that out.' },
          { speaker: 'HANA', text: 'That may be the kindest angry thing anyone has ever said to me.' },
          { speaker: 'HARUNOBU', text: 'Then perhaps you are ready for the Fifth Master.' },
        ],
        opponent: { id: 'takamine-harunobu', name: 'Takamine Harunobu', title: 'Heir of White Heron', opening: 'Truth changes the field. Keep your balance.', pressured: 'You can hold anger without letting it command you.', counter: 'A wounded heart still needs a steady hand.' },
        complete: 'Hana revealed that she was Princess Hanae and carried proof of Nobumasa’s manufactured unrest.',
      },
      {
        id: 'empty-blade', number: 3, title: 'The Empty Blade', description: 'The Fifth Master tests whether Ren knows when victory requires restraint.',
        intro: [
          { speaker: 'HARUNOBU', text: 'I am the Fifth Master, keeper of the Void Crest. My trial ends when you recognize the strike you must not make.' },
          { speaker: 'REN', text: 'A sword trial where I am supposed not to swing? Jūbei would enjoy this far too much.' },
          { speaker: 'HARUNOBU', text: 'Attack carelessly and the alarm reaches Nobumasa. Refuse every opening and Hana’s evidence is taken. Choose.' },
          { speaker: 'HANA', text: 'No pressure. Merely my future, the province, and your lifelong dream.' },
          { speaker: 'REN', text: 'Then I won’t chase the first opening. I’ll wait for the one that protects all three.' },
          { speaker: 'HARUNOBU', text: 'Show me an empty blade with a full purpose.' },
        ],
        epilogue: [
          { speaker: 'NARRATOR', text: 'Ren let the tempting strike pass, turned Harunobu’s blade aside, and stopped with both swords unharmed.' },
          { speaker: 'HARUNOBU', text: 'Wisdom is not hesitation. It is seeing the cost before the cut. Ren, the Void Crest—and its Kūgan technique—are yours.' },
          { speaker: 'REN', text: 'Five crests! Hana—we can finally enter the Golden Dojo!' },
          { speaker: 'HANA', text: 'After we survive the conspiracy, repair our trust, and prevent a provincial coup, yes. Very exciting!' },
          { speaker: 'HARUNOBU', text: 'Masanori commands Nobumasa’s field forces. He already knows you are here. Leave before the castle closes around you.' },
        ],
        opponent: { id: 'takamine-harunobu', name: 'Master Harunobu', title: 'Master of Wisdom', masterEncounter: true, opening: 'Not every opening deserves your blade.', pressured: 'Good. You see beyond the easy victory.', counter: 'Impatience is another kind of blindness.' },
        complete: 'Ren earned the Void Crest and learned Kūgan by refusing the reckless strike.',
      },
    ],
    intro: [{ speaker: 'NARRATOR', text: 'White Heron Castle held the Fifth Master, Hana’s true name, and the first truth Ren was not ready to hear.' }],
    epilogue: [{ speaker: 'NARRATOR', text: 'With all five crests earned, Ren and Hana fled the castle carrying a truth powerful enough to break an alliance.' }],
    opponent: { id: 'takamine-harunobu', name: 'Master Harunobu', title: 'Master of Wisdom', masterEncounter: true, opening: 'See the cost before the cut.', pressured: 'Wait for the true opening.', counter: 'Do not let urgency make you blind.' },
    complete: 'Ren earned the fifth crest and learned Princess Hanae’s secret.',
    indices: [50, 51, 52, 53, 54, 55, 56, 57, 58, 59],
  },
  {
    id: 'broken-alliance', number: 9, title: 'The Broken Alliance', japaneseTitle: '破れた盟約',
    description: 'Ren and Hana rebuild their trust while Masanori hunts the evidence in her pouch.',
    parts: [
      {
        id: 'words-left-unsaid', number: 1, title: 'Words Left Unsaid', description: 'Away from the castle, Ren and Hana finally argue honestly.',
        intro: [
          { speaker: 'NARRATOR', text: 'Rain found them at an abandoned shrine. For once, Hana had no royal slip to fill the silence.' },
          { speaker: 'REN', text: 'I meant what I said—I’m still your friend. But I kept defending you without knowing what I was defending you from.' },
          { speaker: 'HANA', text: 'I was afraid the princess would swallow Hana whole. You were the first person who liked me before bowing.' },
          { speaker: 'REN', text: 'I would probably bow wrong anyway.' },
          { speaker: 'HANA', text: 'You absolutely would.' },
          { speaker: 'REN', text: 'Next time the truth is dangerous, tell me while it’s still small enough for us to carry together.' },
          { speaker: 'HANA', text: 'Agreed. By solemn royal—by Hana’s promise.' },
        ],
        epilogue: [
          { speaker: 'NARRATOR', text: 'The rain eased. Hana opened the pouch and placed its sealed records between them.' },
          { speaker: 'HANA', text: 'Tax orders, hired-bandit payments, and Nobumasa’s plan to make the Golden Dojo endorse emergency rule.' },
          { speaker: 'REN', text: 'Then we bring this to the Dojo and make everyone listen.' },
          { speaker: 'MASANORI', text: 'You will bring it nowhere.' },
        ],
        opponent: { id: 'masanori', name: 'The Rain Shrine', title: 'Guard the Evidence', hidden: true, opening: '', pressured: '', counter: '' },
        complete: 'Ren and Hana repaired their trust and finally examined the evidence together.',
      },
      {
        id: 'masanoris-order', number: 2, title: 'Masanori’s Order', description: 'Nobumasa’s commander moves to seize Hana and destroy the records.',
        intro: [
          { speaker: 'MASANORI', text: 'General Masanori. By order of Lord Nobumasa, the princess returns to the castle and the forged papers are burned.' },
          { speaker: 'HANA', text: 'They bear his seal, his cipher, and his appalling handwriting.' },
          { speaker: 'REN', text: 'Also, she said no. We have learned that royal orders still count when they are inconvenient, right?' },
          { speaker: 'MASANORI', text: 'You mistake noise for authority, boy.' },
          { speaker: 'REN', text: 'Maybe. But people keep hearing me.' },
          { speaker: 'MASANORI', text: 'Then I will teach you the value of silence.' },
        ],
        epilogue: [
          { speaker: 'MASANORI', text: 'You guard her well. Can you guard paper from fire?' },
          { speaker: 'NARRATOR', text: 'A burning arrow struck the shrine roof. As Ren turned, Masanori seized the pouch and vanished into the rain.' },
          { speaker: 'HANA', text: 'The evidence!' },
          { speaker: 'REN', text: 'We saved each other first. Now we get it back—together.' },
        ],
        opponent: { id: 'masanori', name: 'General Masanori', title: 'Nobumasa’s Commander', opening: 'The alliance ends here.', pressured: 'Persistent. Nobumasa warned me about that.', counter: 'Your attention divides too easily.' },
        complete: 'Masanori failed to capture Hana but escaped with the evidence pouch.',
      },
      {
        id: 'trust-reforged', number: 3, title: 'Trust Reforged', description: 'Ren and Hana combine instinct and court knowledge to recover the evidence.',
        intro: [
          { speaker: 'HANA', text: 'Masanori will take the northern fork. Court messengers always choose the road with fresh relay horses.' },
          { speaker: 'REN', text: 'And fighters carrying something precious avoid the muddy slope. We cut across the stream.' },
          { speaker: 'HANA', text: 'Look at us—strategy without a single concealed identity.' },
          { speaker: 'REN', text: 'It is faster this way!' },
          { speaker: 'MASANORI', text: 'You should have stayed divided.' },
          { speaker: 'REN', text: 'We tried that. Didn’t suit us.' },
        ],
        epilogue: [
          { speaker: 'NARRATOR', text: 'Hana predicted Masanori’s retreat; Ren closed it. The pouch returned to its owner without another page lost.' },
          { speaker: 'MASANORI', text: 'Nobumasa already controls the Golden Dojo. Evidence will not matter if its masters kneel.' },
          { speaker: 'HANA', text: 'Then we shall remind them how standing works.' },
          { speaker: 'REN', text: 'And if they forgot, I have five crests and a very loud explanation.' },
        ],
        opponent: { id: 'masanori', name: 'General Masanori', title: 'The Broken Alliance', masterEncounter: true, opening: 'Trust makes you predictable.', pressured: 'No—they are covering each other’s openings.', counter: 'One doubt is all I need.' },
        complete: 'Ren and Hana recovered the evidence and reforged their partnership through complete honesty.',
      },
    ],
    intro: [{ speaker: 'NARRATOR', text: 'The truth strained Ren and Hana’s friendship just as Nobumasa’s commander arrived to break it completely.' }],
    epilogue: [{ speaker: 'NARRATOR', text: 'Trust restored and evidence recovered, the pair turned toward the Golden Dojo.' }],
    opponent: { id: 'masanori', name: 'General Masanori', title: 'Nobumasa’s Commander', masterEncounter: true, opening: 'Your alliance ends here.', pressured: 'You move as one now.', counter: 'Doubt will divide you again.' },
    complete: 'Ren and Hana defeated Masanori and recovered Nobumasa’s records.',
    indices: [80, 81, 82, 83, 84, 85, 86, 87, 88, 89],
  },
  {
    id: 'golden-dojo', number: 10, title: 'The Golden Dojo', japaneseTitle: '黄金道場',
    description: 'Ren reaches his dream’s destination and rejects the false mastery waiting inside.',
    parts: [
      {
        id: 'gate-of-gold', number: 1, title: 'The Gate of Gold', description: 'Nobumasa’s soldiers bar the road to the assembled masters.',
        intro: [
          { speaker: 'NARRATOR', text: 'The Golden Dojo gleamed above a courtyard filled with soldiers. Its doors were open; its welcome was not.' },
          { speaker: 'ASHIGARU', text: 'By emergency decree, only servants of Lord Nobumasa may enter.' },
          { speaker: 'HANA', text: 'As Princess Hanae, I revoke that decree.' },
          { speaker: 'ASHIGARU', text: 'Lord Nobumasa anticipated the princess might say that.' },
          { speaker: 'REN', text: 'Did he anticipate me having all five crests?' },
          { speaker: 'ASHIGARU', text: 'He mentioned an irritatingly cheerful swordsman.' },
          { speaker: 'REN', text: 'Perfect. Tell him I’m here!' },
        ],
        epilogue: [
          { speaker: 'NARRATOR', text: 'Ren crossed the courtyard without cutting a single soldier. The five crests opened the dojo doors.' },
          { speaker: 'HANA', text: 'That entrance was suitably heroic.' },
          { speaker: 'REN', text: 'I practiced it in my head for the entire climb.' },
          { speaker: 'NOBUMASA', text: 'Then enter, Ren. Let us see what your dream is worth.' },
        ],
        opponent: { id: 'ashigaru-foot-soldier', name: 'Golden Guard', title: 'Dojo Courtyard', opening: 'Seal the gate!', pressured: 'Five crests? He truly has all five!', counter: 'Hold the line for Lord Nobumasa!' },
        complete: 'Ren used the five crests to enter the Golden Dojo while sparing its frightened guards.',
      },
      {
        id: 'false-title', number: 2, title: 'The False Title', description: 'Nobumasa offers Ren everything he wanted in exchange for obedience.',
        intro: [
          { speaker: 'NOBUMASA', text: 'You crossed five provinces, defeated five Masters, and brought the princess home. Kneel, and I will name you kensei before sunset.' },
          { speaker: 'REN', text: 'That’s it? No final test?' },
          { speaker: 'NOBUMASA', text: 'One test. Give me the pouch and swear your blade to order.' },
          { speaker: 'HANA', text: 'He means silence. Mine, the villages’, and everyone harmed by his manufactured war.' },
          { speaker: 'NOBUMASA', text: 'Peace requires a story people can obey.' },
          { speaker: 'REN', text: 'Then keep your title. A master who ignores the truth is just someone standing on a taller lie.' },
          { speaker: 'NOBUMASA', text: 'Bold words. Let us remove the Masters who taught them.' },
        ],
        epilogue: [
          { speaker: 'NARRATOR', text: 'The gathered Masters rose one by one. Nobumasa’s promise of order could not survive five witnesses and Hana’s records.' },
          { speaker: 'NOBUMASA', text: 'You would trade stability for a runaway princess and a boy’s idealism?' },
          { speaker: 'HANA', text: 'No. We trade your fear for the truth.' },
          { speaker: 'REN', text: 'And my idealism has a sword now.' },
        ],
        opponent: { id: 'takamine-nobumasa', name: 'Lord Nobumasa', title: 'Regent of White Heron', opening: 'Kneel, and your dream is fulfilled.', pressured: 'Why will you not take what you wanted?', counter: 'Idealism bends when the cost becomes real.' },
        complete: 'Ren rejected Nobumasa’s false title and convinced the Five Masters to hear Hana’s evidence.',
      },
      {
        id: 'own-blade', number: 3, title: 'Master of His Own Blade', description: 'Ren faces Nobumasa without surrendering the values each Master taught him.',
        intro: [
          { speaker: 'NOBUMASA', text: 'Discipline, perception, compassion, courage, wisdom—pretty words that fracture under power.' },
          { speaker: 'REN', text: 'They brought me here. More importantly, they taught me why I came.' },
          { speaker: 'HANA', text: 'Ren, the records are ready. Win us enough time to read them aloud.' },
          { speaker: 'REN', text: 'Take all the time you need. I have five Masters’ worth of lessons to show him.' },
          { speaker: 'NOBUMASA', text: 'Then draw, dreamer.' },
        ],
        epilogue: [
          { speaker: 'NARRATOR', text: 'As Ren broke Nobumasa’s final stance, Hana read the last sealed order. The dojo heard the conspiracy in its author’s own words.' },
          { speaker: 'NOBUMASA', text: 'Without my rule, this province will descend into uncertainty.' },
          { speaker: 'HANA', text: 'Then we shall govern honestly through uncertainty. That is what courage looks like from a throne.' },
          { speaker: 'HARUNOBU', text: 'The Five Masters withdraw their recognition of Lord Nobumasa.' },
          { speaker: 'REN', text: 'So… am I a kensei now?' },
          { speaker: 'JŪBEI', text: 'Still impatient. Ask again after one final lesson.' },
          { speaker: 'REN', text: 'Jūbei! I knew you’d make this difficult.' },
          { speaker: 'JŪBEI', text: 'You would be disappointed if I did not.' },
        ],
        opponent: { id: 'takamine-nobumasa', name: 'Lord Nobumasa', title: 'The False Master', masterEncounter: true, opening: 'Power is the only lesson that survives.', pressured: 'Those crests should not make him this strong.', counter: 'Your principles cannot shield everyone.' },
        complete: 'Ren defeated Nobumasa and helped Hana expose the conspiracy before the assembled Masters.',
      },
    ],
    intro: [{ speaker: 'NARRATOR', text: 'Five crests opened the Golden Dojo, where Nobumasa offered Ren the dream he had already outgrown.' }],
    epilogue: [{ speaker: 'NARRATOR', text: 'Nobumasa fell, the conspiracy was exposed, and one last lesson waited on the road home.' }],
    opponent: { id: 'takamine-nobumasa', name: 'Lord Nobumasa', title: 'The False Master', masterEncounter: true, opening: 'Kneel or be broken.', pressured: 'Why do you still stand?', counter: 'Every ideal has a price.' },
    complete: 'Ren rejected a false title and exposed Nobumasa at the Golden Dojo.',
    indices: [110, 111, 112, 113, 114, 115, 116, 117, 118, 119],
  },
  {
    id: 'road-home', number: 11, title: 'The Road Home', japaneseTitle: '帰り道',
    description: 'Ren returns to where the journey began and discovers what mastery now means to him.',
    parts: [
      {
        id: 'after-the-gold', number: 1, title: 'After the Gold', description: 'With the province safe, Ren and Hana face the strange quiet after victory.',
        intro: [
          { speaker: 'NARRATOR', text: 'The road away from the Golden Dojo felt suspiciously peaceful. No soldiers, no collapsing ledges, not even Saburō in a bush.' },
          { speaker: 'REN', text: 'I thought winning would feel louder.' },
          { speaker: 'HANA', text: 'I could arrange trumpets. Royal trumpeters are remarkably portable.' },
          { speaker: 'REN', text: 'No, this is good. I just keep thinking about everyone we met.' },
          { speaker: 'HANA', text: 'That may be because half of them threatened you and the other half fed you.' },
          { speaker: 'REN', text: 'Sometimes both! Those were usually the best ones.' },
        ],
        epilogue: [
          { speaker: 'NARRATOR', text: 'They practiced beside the road until sunset, turning old words into easy movements.' },
          { speaker: 'HANA', text: 'You are different from the boy who shouted his dream at every cedar tree.' },
          { speaker: 'REN', text: 'I still have the dream. I just know it is bigger than beating people now.' },
          { speaker: 'JŪBEI', text: 'A promising answer. Let us see whether it survives one more duel.' },
        ],
        opponent: { id: 'iwao-jubei', name: 'The Road Home', title: 'Dawn Practice', hidden: true, opening: '', pressured: '', counter: '' },
        complete: 'Ren reflected on the journey until an old teacher interrupted the peace.',
      },
      {
        id: 'old-ronins-rematch', number: 2, title: 'The Old Ronin’s Rematch', description: 'Jūbei asks Ren to show what the five crests changed.',
        intro: [
          { speaker: 'REN', text: 'Jūbei! You disappeared before I could demand that rematch.' },
          { speaker: 'JŪBEI', text: 'You demanded it loudly enough. I heard you from two provinces away.' },
          { speaker: 'HANA', text: 'He has become slightly quieter.' },
          { speaker: 'JŪBEI', text: 'A troubling development. Ren, show me the road between your first cut and your last.' },
          { speaker: 'REN', text: 'Gladly. But this time, tell me when I do something good before walking away.' },
          { speaker: 'JŪBEI', text: 'No promises.' },
        ],
        epilogue: [
          { speaker: 'JŪBEI', text: 'Your blade no longer rushes ahead of the person holding it.' },
          { speaker: 'REN', text: 'That sounds like praise. Hana, write it down!' },
          { speaker: 'HANA', text: 'Already recorded by royal scribe—me.' },
          { speaker: 'JŪBEI', text: 'One question remains. What is a master for?' },
        ],
        opponent: { id: 'iwao-jubei', name: 'Iwao Jūbei', title: 'First Master', opening: 'Show me everything the road taught you.', pressured: 'Good. The dreamer learned to listen.', counter: 'Do not perform the lesson. Live it.' },
        complete: 'Ren matched Jūbei’s rhythm and earned the right to answer one final question.',
      },
      {
        id: 'meaning-of-mastery', number: 3, title: 'The Meaning of Mastery', description: 'Ren completes his journey with a final friendly duel and his own answer.',
        intro: [
          { speaker: 'JŪBEI', text: 'What is a master for, Ren?' },
          { speaker: 'REN', text: 'To keep learning when people start calling you finished.' },
          { speaker: 'JŪBEI', text: 'And the sword?' },
          { speaker: 'REN', text: 'To protect someone’s chance to choose their own road. Including mine.' },
          { speaker: 'HANA', text: 'That answer receives the full approval of the crown.' },
          { speaker: 'REN', text: 'Then come on, Jūbei! Let’s finish where we started.' },
        ],
        epilogue: [
          { speaker: 'NARRATOR', text: 'Their final blades stopped together. Neither man had won the road; both had understood it.' },
          { speaker: 'JŪBEI', text: 'Ren, the Golden Dojo recognizes you as kensei—not because you defeated five Masters, but because you learned what their strength was for.' },
          { speaker: 'REN', text: 'I did it! Hana, I really did it!' },
          { speaker: 'HANA', text: 'You did. And as your princess, companion, strategist, and occasional falling hazard, I am extremely proud.' },
          { speaker: 'REN', text: 'What happens now?' },
          { speaker: 'HANA', text: 'Now we help rebuild the province. Then we travel somewhere with fewer cliffs.' },
          { speaker: 'JŪBEI', text: 'A wise ambition.' },
          { speaker: 'REN', text: 'And after that, I start training for the next dream.' },
          { speaker: 'NARRATOR', text: 'Morning opened across the road. Ren stepped forward—not at the end of his journey, but at the beginning of one he finally understood.' },
        ],
        opponent: { id: 'iwao-jubei', name: 'Master Iwao Jūbei', title: 'The Final Lesson', masterEncounter: true, opening: 'One last time, dreamer.', pressured: 'That is your own blade at last.', counter: 'The road continues. So do you.' },
        complete: 'Ren became kensei and chose to use mastery as a responsibility rather than a destination.',
      },
    ],
    intro: [{ speaker: 'NARRATOR', text: 'Ren returned to the eastern road with five crests, one princess, and a dream transformed by everyone who shared it.' }],
    epilogue: [{ speaker: 'NARRATOR', text: 'The journey ended where it began—and a wiser one began with the next step.' }],
    opponent: { id: 'iwao-jubei', name: 'Master Iwao Jūbei', title: 'The Final Lesson', masterEncounter: true, opening: 'Show me your answer.', pressured: 'That blade belongs to you now.', counter: 'Continue.' },
    complete: 'Ren became kensei and began the next journey beside Hana.',
    indices: [140, 141, 142, 143, 144, 145, 146, 147, 148, 149],
  },
]

export const getChapters = (level: JlptLevel): Chapter[] => {
  const vocabulary = JLPT_VOCABULARY[level]
  const selectWords = (indices: number[]) => indices.map((index) => vocabulary[index % vocabulary.length])
  const curated = (indices?: number[]) => (level === 'N5' ? indices : undefined)
  const stages = chapterTemplate.flatMap((chapter) => chapter.parts ?? [])
  const usedIndices = new Set(stages.flatMap((part) => curated(part.indices) ?? []))
  const remainingIndices = vocabulary.map((_, index) => index).filter((index) => !usedIndices.has(index))
  const sampledStageCount = stages.filter((part) => !curated(part.indices)).length
  const sampleSize = Math.min(remainingIndices.length, sampledStageCount * 10)
  const sampledIndices = Array.from(
    { length: sampleSize },
    (_, position) => remainingIndices[Math.floor(position * remainingIndices.length / sampleSize)],
  )
  let sampledCursor = 0

  return chapterTemplate.map(({ indices, ...chapter }) => {
    const parts = chapter.parts?.map(({ indices: partIndices, ...part }) => {
      const curatedIndices = curated(partIndices)
      const words = curatedIndices ? selectWords(curatedIndices) : selectWords(sampledIndices.slice(sampledCursor, sampledCursor + 10))
      if (!curatedIndices) sampledCursor += 10
      return {
        ...part,
        id: `${level.toLowerCase()}-${chapter.id}-${part.id}`,
        words,
      }
    })

    return {
      ...chapter,
      id: `${level.toLowerCase()}-${chapter.id}`,
      words: level === 'N5' ? selectWords(indices) : (parts?.at(-1)?.words ?? []),
      parts,
    }
  })
}

export const CHAPTERS = getChapters('N5')
