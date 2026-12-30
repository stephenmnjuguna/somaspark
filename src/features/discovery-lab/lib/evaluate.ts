import type { ExampleActivity, Feedback, NumberActivity, Operation, SequenceActivity, ShapeActivity } from "../types";
import type { Locale } from "../i18n/locale";

export function checkShape(activity: ShapeActivity, choice: string, locale: Locale = "en"): Feedback {
  const [first, second] = activity.pattern;
  if (choice === first) {
    if (locale === "sw") {
      return { correct: true, message: `Jozi inajirudia: ${first.toLowerCase()}, kisha ${second.toLowerCase()}. ${first.toLowerCase()} inaanza jozi inayofuata.` };
    }
    return { correct: true, message: `The pair repeats: ${first.toLowerCase()}, then ${second.toLowerCase()}. A ${first.toLowerCase()} starts the next pair.` };
  }
  if (choice === "Square") {
    if (locale === "sw") {
      return { correct: false, message: "Mraba haujaonekana bado. Maumbo manne ni jozi inayojirudia, si orodha iliyokamilika. Angalia maumbo mawili ya kwanza tena: lipi linaanza jozi?" };
    }
    return { correct: false, message: "A square hasn't appeared yet. The four shapes are a pair that repeats, not a finished list. Look at the first two shapes again: which one starts the pair?" };
  }
  if (choice === second) {
    if (locale === "sw") {
      return { correct: false, message: `${second.toLowerCase()} ni umbo la pili la jozi. Mchoro unaanza upya baada yake, hivyo umbo linalofuata ni lile linaloanza kila jozi.` };
    }
    return { correct: false, message: `A ${second.toLowerCase()} is the second shape of the pair. The pattern starts again after it, so the next shape is the one that begins each pair.` };
  }
  if (locale === "sw") {
    return { correct: false, message: "Chora maumbo mawili ya kwanza, kisha mawili yajayo. Umbo lipi linaanza kila jozi?" };
  }
  return { correct: false, message: "Trace the first two shapes, then the next two. Which shape starts each pair?" };
}

export function checkNumber(activity: NumberActivity, choice: number, step: number, locale: Locale = "en"): Feedback {
  const jump = activity.numbers[1] - activity.numbers[0];
  const last = activity.numbers[activity.numbers.length - 1];
  if (step !== jump) {
    if (locale === "sw") {
      return { correct: false, message: `Hesabu kutoka ${activity.numbers[0]} hadi ${activity.numbers[1]}. Ulichukua hatua ngapi? Angalia kiruka hicho na jozi inayofuata.` };
    }
    return { correct: false, message: `Count from ${activity.numbers[0]} to ${activity.numbers[1]}. How many steps did you take? Check that jump with the next pair.` };
  }
  if (choice !== last + jump) {
    if (locale === "sw") {
      return { correct: false, message: `Umepata kanuni. Anza na ${last} na uhesabu ${jump} zaidi.` };
    }
    return { correct: false, message: `You've found the rule. Start at ${last} and count on ${jump} more.` };
  }
  if (locale === "sw") {
    return { correct: true, message: `Ongeza ${jump} kila mara. Kutoka ${last}, kuruka moja zaidi ya ${jump} kunafika ${choice}.` };
  }
  return { correct: true, message: `Add ${jump} each time. From ${last}, one more jump of ${jump} lands on ${choice}.` };
}

export function describeOperation(operation: Operation, locale: Locale = "en") {
  if (locale === "sw") {
    return operation.kind === "add" ? `Ongeza ${operation.amount}` : `Zidisha kwa ${operation.amount}`;
  }
  return operation.kind === "add" ? `Add ${operation.amount}` : `Multiply by ${operation.amount}`;
}

export function runSequence(activity: SequenceActivity, first: 0 | 1, locale: Locale = "en"): Feedback {
  let value = activity.start;
  const steps = [activity.operations[first], activity.operations[1 - first]].map((operation) => {
    const before = value;
    const add = operation.kind === "add";
    value = add ? before + operation.amount : before * operation.amount;
    return `${before} ${add ? "+" : "×"} ${operation.amount} = ${value}.`;
  });
  const correct = value === activity.target;
  const explanation = locale === "sw"
    ? correct
      ? "Umefikia lengwa. Maelekezo ya pili hutumia matokeo ya ya kwanza. Geuka ili uone kinachobadilika."
      : "Maelekezo ya pili yalitumia nambari tofauti ya kuanzia. Mpangilio ni muhimu: kuzidisha kabla ya kuongeza kunatoa matokeo tofauti. Jaribu kugeuza maelekezo ili ufikie lengwa."
    : correct
      ? "You reached the target. The second instruction uses the result of the first. Swap them to see what changes."
      : "The second instruction used a different starting value. Order matters: multiplying before adding gives a different result. Try swapping the instructions to reach the target.";
  return { correct, message: `${steps.join(" ")} ${explanation}` };
}

export function testExamples(activity: ExampleActivity, selected: readonly string[], locale: Locale = "en"): Feedback {
  const colours = new Set(activity.examples.filter(example => selected.includes(example.label)).map(example => example.colour));
  const missing = activity.testApples.filter(colour => !colours.has(colour));
  if (missing.length) {
    const matched = activity.testApples.length - missing.length;
    const redundant = selected.length > colours.size;
    if (locale === "sw") {
      const hint = redundant
        ? "Mifano mingi ya rangi moja haisaidii: kanuni inaweza kutambua tu rangi ambazo kikapu chako kinafunika. "
        : "";
      return { correct: false, message: `Maapulo ${matched} kati ya ${activity.testApples.length} ya kujaribu yalingana. ${hint}Jaribu kuongeza mfano kwa kila rangi inayokosekana: ${missing.join(", ")}.` };
    }
    const hint = redundant
      ? "More examples of the same colour don't help: a rule can only recognise colours your basket covers. "
      : "";
    return { correct: false, message: `${matched} of ${activity.testApples.length} test apples matched. ${hint}Try adding an example for each missing colour: ${missing.join(", ")}.` };
  }
  if (locale === "sw") {
    return { correct: true, message: "Kila apulo la kujaribu lalingana. Kikapu chako kilifunika kila rangi ya jaribio. Apulo la pili jekundu peke yake lingeacha rangi zingine nje." };
  }
  return { correct: true, message: "Every test apple matched. Your basket covered each test colour. A second red apple alone would still leave other colours out." };
}
