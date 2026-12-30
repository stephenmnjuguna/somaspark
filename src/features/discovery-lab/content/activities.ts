import type { Activity } from "../types";

export const activities = [
  {
    id: "discover",
    title: "Shape trail",
    objective: "Spot the part of a shape pattern that repeats.",
    instruction: "Say or trace each shape. Which one comes next?",
    pattern: ["Circle", "Triangle", "Circle", "Triangle"],
    choices: ["Square", "Circle", "Triangle"],
    extension: "With a caregiver, draw a big circle and triangle on paper. Take turns pointing to them in order. Let your child choose which shape to point to next.",
    // Under-3 caregiver-led tier: short, concrete, voiced to be read aloud.
    hints: [
      "Let's point to each shape together. Circle... triangle... circle... triangle...",
      "Now let's say them again, slowly, and listen for the part that starts over.",
      "Watch: first shape, then second shape, then it starts again. Which shape begins the next pair?",
    ],
    narrative: {
      mission: "Help a little pattern grow.",
      goal: "Notice which shape starts the pattern again.",
      context: "Shapes on a path repeat in the same order, like footsteps in the sand.",
    },
    talkAbout: "Talk about it: find three things in the room that repeat in a pattern.",
    caregiverNote: {
      watchFor: [
        "Picking Square: reading the four shapes as a finished list, not a repeating pair.",
        "Picking Triangle: choosing the second shape of the pair instead of the first.",
      ],
      tryThis:
        "Trace the first two shapes together, then the next two, and ask which shape begins each pair.",
    },
    media: {
      id: "discover-poster",
      kind: "poster",
      posterSrc: "/images/caregiver-kids.jpg",
      posterAlt: "A caregiver and a young child share a laptop and smile together.",
      transcript:
        "A caregiver and a young child sit together with a laptop. For children under three, the caregiver leads the pointing and tracing game, away from the screen.",
      license: "Free-to-use stock photograph",
      checksumSha256: "2586a041fa61761561bdd5f9596e2a0b7e05f5e52a516ef60cc1c728eb7a50aa",
      width: 1124,
      height: 750,
    },
  },
  {
    id: "explore",
    title: "Number steps",
    objective: "Find the jump between numbers and use it to predict the next one.",
    instruction: "Look at each pair of neighbours. Choose the next number and the rule that gets you there.",
    numbers: [2, 4, 6, 8],
    choices: [9, 10, 12],
    steps: [1, 2, 4],
    extension: "Make pairs of footprints on paper. Count the footprints after each new pair. What would the next total be?",
    // Explorer 5-7 tier: pointing-based, concrete short language.
    hints: [
      "Point to each number as you say it: two, four, six, eight.",
      "Count the jumps between neighbours. From two to four, how many steps did you take?",
      "Start at two. Jump two to four. Jump two to six. Jump two to eight. Now take one more jump of two.",
    ],
    narrative: {
      mission: "Follow the number trail.",
      goal: "Find the jump that each number makes, then predict the next one.",
      context: "Number trails hide a steady step, like a frog hopping the same distance each time.",
    },
    caregiverNote: {
      watchFor: [
        "Confusing the jump between numbers with counting the numbers themselves.",
      ],
      tryThis: "Point to each neighbour pair and count the steps from one to the next.",
    },
  },
  {
    id: "build",
    title: "Number machine",
    objective: "Give a machine the same two instructions in different orders.",
    instruction: "Choose which instruction runs first. Run the machine and see whether you reach the target.",
    start: 2,
    target: 10,
    operations: [{ kind: "add", amount: 3 }, { kind: "multiply", amount: 2 }],
    extension: "Write each instruction on a slip of paper. Choose a new starting number, swap the slips and work out both results.",
    // Builder 8-10 tier: connect concrete examples to rules and sequences.
    hints: [
      "Try the first instruction on the starting number, write down what you get, then feed that result into the second instruction.",
      "The machine always uses the result of the first step as the input for the second step. Order changes the result.",
      "Start at 2. If you add 3 first, you get 5. Now apply the other instruction to that 5 and check whether you land on the target.",
    ],
    narrative: {
      mission: "Program a number machine.",
      goal: "Choose the instruction order that reaches the target.",
      context: "A machine reads two instructions in order, and the second one always uses the first one's result.",
    },
    caregiverNote: {
      watchFor: [
        "Believing the order of the two instructions does not change the result.",
      ],
      tryThis: "Swap the two instruction slips and compare the results.",
    },
  },
  {
    id: "create",
    title: "Apple sorter",
    objective: "Choose varied examples so a sorting rule recognises more kinds of apple.",
    instruction: "The sorter matches an apple if its colour appears in your example basket. Pick examples to cover all three test apples.",
    examples: [
      { label: "Large red apple", colour: "red" },
      { label: "Small red apple", colour: "red" },
      { label: "Green apple", colour: "green" },
      { label: "Yellow apple", colour: "yellow" },
    ],
    testApples: ["red", "green", "yellow"],
    extension: "Draw different apples and a green pear. Would a rule that checks only colour accept the pear too? Think of another feature that could help.",
    // Creator 11-14 tier: strategy and reasoning prompts.
    hints: [
      "Consider what the sorter actually checks: is it the apple's size, its label, or its colour?",
      "A rule can only recognise what your examples show it. Think about coverage: which test colours does your basket currently represent?",
      "Suppose your basket holds one red apple. That covers red. Which test colours still have no example, and what would you add to cover them?",
    ],
    narrative: {
      mission: "Train a simple sorting rule.",
      goal: "Choose examples that let the rule recognise every test apple.",
      context: "A rule learns only from the examples you give it, so the examples you pick decide what it can recognise.",
    },
    caregiverNote: {
      watchFor: [
        "Believing more examples always make the rule better, even repeats of one colour.",
      ],
      tryThis: "Ask which test colours the basket has no example for.",
    },
  },
] as const satisfies readonly Activity[];
