import type { Locale } from "./locale";

type ChromeStrings = {
  // Player
  tablistLabel: string;
  tryIt: string;
  locked: string;
  notTried: string;
  solvedAfter: (tries: number) => string;
  triesLabel: (tries: number) => string;
  sessionPrefix: string;
  forGrownUps: string;
  announcementLocked: (title: string) => string;
  announcementPreview: (title: string) => string;
  emptyNote: string;
  sessionElapsed: (minutes: number) => string;
  dismiss: string;
  storyBriefPrefix: string;
  missionLabel: string;
  goalLabel: string;
  underThreeNote: string;
  tryAway: string;
  caregiverNoteSummary: string;
  // Language toggle
  langToggleToOther: string;
  langToggleAria: string;
  // ActivityExperiment
  shapePatternGroup: string;
  whichShapeNext: string;
  nextNumber: string;
  ruleForJump: string;
  addPrefix: string;
  startLabel: string;
  targetLabel: string;
  instructionOrder: string;
  thenJoin: string;
  testApples: string;
  examplesInBasket: string;
  fixedRuleNote: string;
  runMachine: string;
  testBasket: string;
  checkAnswer: string;
  startAgain: string;
  foundIt: string;
  tryThis: string;
  hintLabel: (n: number) => string;
  needHint: string;
  showHint: (n: number) => string;
  numberLineCaption: (numbers: string) => string;
  numberMachineCaption: (start: number, steps: string, target: number) => string;
  // MediaSlot
  readTranscript: string;
  play: string;
  mediaTurnedOff: string;
  mediaUnavailable: string;
  captionsLabel: string;
  // Operations (chips + captions)
  describeOperation: (kind: "add" | "multiply", amount: number) => string;
};

const en: ChromeStrings = {
  tablistLabel: "Discovery Lab activities",
  tryIt: "Try it ↓",
  locked: "Locked",
  notTried: "not tried",
  solvedAfter: (tries) => `solved after ${tries} ${tries === 1 ? "try" : "tries"}`,
  triesLabel: (tries) => `${tries} ${tries === 1 ? "try" : "tries"}`,
  sessionPrefix: "This session: ",
  forGrownUps: "For grown-ups",
  announcementLocked: (title) => `${title} is locked. Click its card again to browse the others.`,
  announcementPreview: (title) => `Previewing ${title}. Click to keep it.`,
  emptyNote: "Saved settings show no activities — showing all four.",
  sessionElapsed: (minutes) =>
    `You have been exploring for ${minutes} minutes. This is a suggestion, not a limit — take a break whenever it suits you.`,
  dismiss: "Dismiss",
  storyBriefPrefix: "Story brief: ",
  missionLabel: "Mission:",
  goalLabel: "Goal:",
  underThreeNote:
    "For children under three, a caregiver can lead the paper-and-pointing game below, away from the screen.",
  tryAway: "Try it away from the screen",
  caregiverNoteSummary: "For grown-ups: what the tricky answers mean",
  langToggleToOther: "Kiswahili",
  langToggleAria: "Switch language to Kiswahili",
  shapePatternGroup: "Shape pattern",
  whichShapeNext: "Which shape comes next?",
  nextNumber: "Next number",
  ruleForJump: "Rule for each jump",
  addPrefix: "Add ",
  startLabel: "Start ",
  targetLabel: "Target ",
  instructionOrder: "Instruction order",
  thenJoin: ", then ",
  testApples: "Test apples",
  examplesInBasket: "Examples in your basket",
  fixedRuleNote: "This demonstration follows a fixed colour rule. It does not train an AI model.",
  runMachine: "Run machine",
  testBasket: "Test basket",
  checkAnswer: "Check answer",
  startAgain: "Start again",
  foundIt: "You found it! ",
  tryThis: "Try this. ",
  hintLabel: (n) => `Hint ${n}`,
  needHint: "Need a hint?",
  showHint: (n) => `Show hint ${n}`,
  numberLineCaption: (numbers) => `A number line: ${numbers}, then an unknown next number.`,
  numberMachineCaption: (start, steps, target) =>
    `A number machine: start at ${start}, then ${steps}, target ${target}.`,
  readTranscript: "Read the transcript",
  play: "Play",
  mediaTurnedOff: "Media is turned off.",
  mediaUnavailable: "Media is not available here.",
  captionsLabel: "Captions",
  describeOperation: (kind, amount) => (kind === "add" ? `Add ${amount}` : `Multiply by ${amount}`),
};

const sw: ChromeStrings = {
  tablistLabel: "Shughuli za Maabara ya Ugunduzi",
  tryIt: "Jaribu ↓",
  locked: "Imefungwa",
  notTried: "haijajaribiwa",
  solvedAfter: (tries) => `imefumbuliwa baada ya majaribio ${tries}`,
  triesLabel: (tries) => `majaribio ${tries}`,
  sessionPrefix: "Kipindi hiki: ",
  forGrownUps: "Kwa wakubwa",
  announcementLocked: (title) => `${title} imefungwa. Bonyeza kadi yake tena kuona zingine.`,
  announcementPreview: (title) => `Inaonyesha ${title}. Bonyeza kuiweka.`,
  emptyNote: "Mipangilio iliyohifadhiwa haionyeshi shughuli — zinaonyeshwa zote nne.",
  sessionElapsed: (minutes) =>
    `Umechunguza kwa dakika ${minutes}. Hii ni pendekezo, si kikomo — pumzika wakati wowote unapotaka.`,
  dismiss: "Funga",
  storyBriefPrefix: "Mukhtasari wa hadithi: ",
  missionLabel: "Dhamira:",
  goalLabel: "Lengo:",
  underThreeNote:
    "Kwa watoto walio chini ya miaka mitatu, mlezi anaweza kuongoza mchezo wa karatasi na kuelekeza hapa chini, mbali na kioo.",
  tryAway: "Jaribu mbali na kioo",
  caregiverNoteSummary: "Kwa wakubwa: maana ya majibu yenye changamoto",
  langToggleToOther: "English",
  langToggleAria: "Badilisha lugha kuwa Kiingereza",
  shapePatternGroup: "Mchoro wa maumbo",
  whichShapeNext: "Umbo lipi linalofuata?",
  nextNumber: "Nambari inayofuata",
  ruleForJump: "Kanuni ya kila hatua",
  addPrefix: "Ongeza ",
  startLabel: "Anza ",
  targetLabel: "Lengwa ",
  instructionOrder: "Mpangilio wa maelekezo",
  thenJoin: ", kisha ",
  testApples: "Maapulo ya kujaribu",
  examplesInBasket: "Mifano katika kikapu chako",
  fixedRuleNote: "Onyesho hili linafuata kanuni maalum ya rangi. Halifundishi modeli ya AI.",
  runMachine: "Washa mashine",
  testBasket: "Jaribu kikapu",
  checkAnswer: "Angalia jibu",
  startAgain: "Anza tena",
  foundIt: "Umepata! ",
  tryThis: "Jaribu hivi. ",
  hintLabel: (n) => `Kidokezo ${n}`,
  needHint: "Unahitaji kidokezo?",
  showHint: (n) => `Onyesha kidokezo ${n}`,
  numberLineCaption: (numbers) => `Mstari wa nambari: ${numbers}, kisha nambari inayofuata isiyojulikana.`,
  numberMachineCaption: (start, steps, target) =>
    `Mashine ya nambari: anza na ${start}, kisha ${steps}, lengwa ${target}.`,
  readTranscript: "Soma kumbukumbu ya maneno",
  play: "Cheza",
  mediaTurnedOff: "Midia imezimwa.",
  mediaUnavailable: "Midia haipatikani hapa.",
  captionsLabel: "Maelezo",
  describeOperation: (kind, amount) => (kind === "add" ? `Ongeza ${amount}` : `Zidisha kwa ${amount}`),
};

export const strings: Record<Locale, ChromeStrings> = { en, sw };

export function t(locale: Locale): ChromeStrings {
  return strings[locale];
}
