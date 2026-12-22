import type { ExampleActivity, Feedback, NumberActivity, Operation, SequenceActivity, ShapeActivity } from "../types";

export function checkShape(activity: ShapeActivity, choice: string): Feedback {
  const [first, second] = activity.pattern;
  if (choice === first) {
    return { correct: true, message: `The pair repeats: ${first.toLowerCase()}, then ${second.toLowerCase()}. A ${first.toLowerCase()} starts the next pair.` };
  }
  if (choice === "Square") {
    return { correct: false, message: "A square hasn't appeared yet. The four shapes are a pair that repeats, not a finished list. Look at the first two shapes again: which one starts the pair?" };
  }
  if (choice === second) {
    return { correct: false, message: `A ${second.toLowerCase()} is the second shape of the pair. The pattern starts again after it, so the next shape is the one that begins each pair.` };
  }
  return { correct: false, message: "Trace the first two shapes, then the next two. Which shape starts each pair?" };
}

export function checkNumber(activity: NumberActivity, choice: number, step: number): Feedback {
  const jump = activity.numbers[1] - activity.numbers[0];
  const last = activity.numbers[activity.numbers.length - 1];
  if (step !== jump) {
    return { correct: false, message: `Count from ${activity.numbers[0]} to ${activity.numbers[1]}. How many steps did you take? Check that jump with the next pair.` };
  }
  if (choice !== last + jump) {
    return { correct: false, message: `You've found the rule. Start at ${last} and count on ${jump} more.` };
  }
  return { correct: true, message: `Add ${jump} each time. From ${last}, one more jump of ${jump} lands on ${choice}.` };
}

export function describeOperation(operation: Operation) {
  return operation.kind === "add" ? `Add ${operation.amount}` : `Multiply by ${operation.amount}`;
}

export function runSequence(activity: SequenceActivity, first: 0 | 1): Feedback {
  let value = activity.start;
  const steps = [activity.operations[first], activity.operations[1 - first]].map((operation) => {
    const before = value;
    const add = operation.kind === "add";
    value = add ? before + operation.amount : before * operation.amount;
    return `${before} ${add ? "+" : "×"} ${operation.amount} = ${value}.`;
  });
  const correct = value === activity.target;
  const explanation = correct
    ? "You reached the target. The second instruction uses the result of the first. Swap them to see what changes."
    : "The second instruction used a different starting value. Order matters: multiplying before adding gives a different result. Try swapping the instructions to reach the target.";
  return { correct, message: `${steps.join(" ")} ${explanation}` };
}

export function testExamples(activity: ExampleActivity, selected: readonly string[]): Feedback {
  const colours = new Set(activity.examples.filter(example => selected.includes(example.label)).map(example => example.colour));
  const missing = activity.testApples.filter(colour => !colours.has(colour));
  if (missing.length) {
    const matched = activity.testApples.length - missing.length;
    const redundant = selected.length > colours.size;
    const hint = redundant
      ? "More examples of the same colour don't help: a rule can only recognise colours your basket covers. "
      : "";
    return { correct: false, message: `${matched} of ${activity.testApples.length} test apples matched. ${hint}Try adding an example for each missing colour: ${missing.join(", ")}.` };
  }
  return { correct: true, message: "Every test apple matched. Your basket covered each test colour. A second red apple alone would still leave other colours out." };
}
