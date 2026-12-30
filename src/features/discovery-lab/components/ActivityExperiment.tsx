"use client";

import { useState, type FormEvent } from "react";
import { checkNumber, checkShape, describeOperation, runSequence, testExamples } from "../lib/evaluate";
import type { Activity, Feedback } from "../types";
import type { Locale } from "../i18n/locale";
import { t } from "../i18n/strings";
import s from "../lab.module.css";

function Choices({ legend, name, options, prefix = "", multiple = false }: {
  legend: string;
  name: string;
  options: readonly (string | number)[];
  prefix?: string;
  multiple?: boolean;
}) {
  return (
    <fieldset className={s.choices}>
      <legend>{legend}</legend>
      <div>
        {options.map(option => (
          <label key={option}>
            <input type={multiple ? "checkbox" : "radio"} name={name} value={option} required={!multiple} />
            {prefix}{option}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Representation({ activity, locale }: { activity: Activity; locale: Locale }) {
  const copy = t(locale);
  if (activity.id === "explore") {
    return (
      <figure className={s.representation}>
        <figcaption className={s.srOnly}>
          {copy.numberLineCaption(activity.numbers.join(", "))}
        </figcaption>
        <div className={s.numberLine} aria-hidden="true">
          {activity.numbers.map((n) => (
            <span key={n} className={s.numberTick}>{n}</span>
          ))}
          <span className={`${s.numberTick} ${s.numberTickAsk}`}>?</span>
        </div>
      </figure>
    );
  }
  if (activity.id === "build") {
    const [a, b] = activity.operations.map((operation) => describeOperation(operation, locale));
    const steps = [a, b].map((step) => step.charAt(0).toLowerCase() + step.slice(1)).join(", ");
    return (
      <figure className={s.representation}>
        <figcaption className={s.srOnly}>
          {copy.numberMachineCaption(activity.start, steps, activity.target)}
        </figcaption>
        <div className={s.machine} aria-hidden="true">
          <span className={s.machineBox}>{activity.start}</span>
          <span className={s.machineArrow}>→</span>
          <span className={s.machineBox}>{a}</span>
          <span className={s.machineArrow}>→</span>
          <span className={s.machineBox}>{b}</span>
          <span className={s.machineArrow}>→</span>
          <span className={`${s.machineBox} ${s.machineTarget}`}>{activity.target}</span>
        </div>
      </figure>
    );
  }
  return null;
}

function ActivityControls({ activity, locale }: { activity: Activity; locale: Locale }) {
  const copy = t(locale);
  switch (activity.id) {
    case "discover":
      return (
        <>
          <div className={s.trail} aria-label={copy.shapePatternGroup} role="group">
            {activity.pattern.map((shape, i) => (
              <span key={i}><i aria-hidden="true" className={shape === "Circle" ? s.circle : s.triangle} />{shape}</span>
            ))}
          </div>
          <Choices legend={copy.whichShapeNext} name="answer" options={activity.choices} />
        </>
      );
    case "explore":
      return (
        <>
          <p className={s.displayLine}>{activity.numbers.join(" · ")} · ?</p>
          <Choices legend={copy.nextNumber} name="answer" options={activity.choices} />
          <Choices legend={copy.ruleForJump} name="step" prefix={copy.addPrefix} options={activity.steps} />
        </>
      );
    case "build": {
      const [a, b] = activity.operations.map((operation) => describeOperation(operation, locale));
      return (
        <>
          <p className={s.displayLine}>{copy.startLabel}{activity.start} <span aria-hidden="true">→</span> {copy.targetLabel}{activity.target}</p>
          <fieldset className={s.choices}>
            <legend>{copy.instructionOrder}</legend>
            <div>
              {[`${a}${copy.thenJoin}${b.toLowerCase()}`, `${b}${copy.thenJoin}${a.toLowerCase()}`].map((label, i) => (
                <label key={label}><input type="radio" name="order" required value={i} />{label}</label>
              ))}
            </div>
          </fieldset>
        </>
      );
    }
    case "create":
      return (
        <>
          <p><strong>{copy.testApples}</strong> · {activity.testApples.join(", ")}</p>
          <Choices legend={copy.examplesInBasket} name="example" options={activity.examples.map(e => e.label)} multiple />
          <p className={s.note}>{copy.fixedRuleNote}</p>
        </>
      );
  }
}

export default function ActivityExperiment({ activity, hintPolicy = "always", locale = "en", onResult }: { activity: Activity; hintPolicy?: "always" | "on-request" | "off"; locale?: Locale; onResult?: (correct: boolean) => void }) {
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [hintsShown, setHintsShown] = useState(0);
  const [attemptedOnce, setAttemptedOnce] = useState(false);
  const copy = t(locale);
  const hints = activity.hints;
  const nextHint = hintsShown < hints.length ? hints[hintsShown] : null;
  const hintButtonVisible = hintPolicy === "always" || (hintPolicy === "on-request" && attemptedOnce);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAttemptedOnce(true);
    const form = new FormData(event.currentTarget);
    let result: Feedback | null = null;
    switch (activity.id) {
      case "discover":
        result = checkShape(activity, String(form.get("answer")), locale);
        break;
      case "explore":
        result = checkNumber(activity, Number(form.get("answer")), Number(form.get("step")), locale);
        break;
      case "build":
        result = runSequence(activity, form.get("order") === "0" ? 0 : 1, locale);
        break;
      case "create":
        result = testExamples(activity, form.getAll("example").map(String), locale);
        break;
    }
    setFeedback(result);
    if (result) onResult?.(result.correct);
  }

  return (
    <form className={s.experiment} aria-describedby={`${activity.id}-instruction`} onSubmit={submit} onReset={() => { setFeedback(null); setHintsShown(0); setAttemptedOnce(false); }} onChange={() => setFeedback(null)}>
      <Representation activity={activity} locale={locale} />
      <ActivityControls activity={activity} locale={locale} />
      <div className={s.actions}>
        <button className={s.button} type="submit">
          {activity.id === "build" ? copy.runMachine : activity.id === "create" ? copy.testBasket : copy.checkAnswer}
        </button>
        <button className={s.reset} type="reset">{copy.startAgain}</button>
      </div>
      <p className={s.feedback} role="status" aria-atomic="true">
        {feedback && <><strong>{feedback.correct ? copy.foundIt : copy.tryThis}</strong>{feedback.message}</>}
      </p>
      <div className={s.hints}>
        {hintsShown > 0 && (
          <ol className={s.hintList}>
            {hints.slice(0, hintsShown).map((hint, i) => (
              <li key={i}><span className={s.hintLabel}>{copy.hintLabel(i + 1)}</span> {hint}</li>
            ))}
          </ol>
        )}
        {nextHint && hintButtonVisible && (
          <button
            type="button"
            className={s.hintButton}
            onClick={() => setHintsShown((n) => n + 1)}
          >
            {hintsShown === 0 ? copy.needHint : copy.showHint(hintsShown + 1)}
          </button>
        )}
      </div>
    </form>
  );
}
