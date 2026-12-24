"use client";

import { useState } from "react";
import {
  ACTIVITY_IDS,
  GuardrailProfileSchema,
  type ActivityId,
  type GuardrailProfile,
} from "../guardrails/schema";
import s from "../lab.module.css";

const HINT_POLICIES: readonly { value: GuardrailProfile["hintPolicy"]; label: string }[] = [
  { value: "always", label: "Always" },
  { value: "on-request", label: "After first try" },
  { value: "off", label: "Off" },
];

const PATHWAYS: readonly { value: GuardrailProfile["pathway"]; label: string }[] = [
  { value: "all", label: "All" },
  { value: "discover", label: "Discover" },
  { value: "explore", label: "Explore" },
  { value: "build", label: "Build" },
  { value: "create", label: "Create" },
];

const RETENTIONS: readonly { value: GuardrailProfile["retention"]; label: string }[] = [
  { value: "session", label: "This tab only (session)" },
  { value: "none", label: "Do not store (none)" },
];

/**
 * Guardrail preferences drawer. Open to anyone: these are preferences, not
 * security controls. Every change is validated against the schema before it
 * is passed up; an invalid candidate is rejected with a short inline message.
 */
export default function GuardrailSettings({
  profile,
  onChange,
  onClear,
  onReset,
}: {
  profile: GuardrailProfile;
  onChange: (next: GuardrailProfile) => void;
  onClear: () => void;
  onReset: () => void;
}) {
  const [error, setError] = useState<string | null>(null);
  const [minutesDraft, setMinutesDraft] = useState(String(profile.sessionMinutes));
  const [minutesBase, setMinutesBase] = useState(profile.sessionMinutes);

  // Keep the draft in step when the profile changes from outside (e.g. Reset).
  if (profile.sessionMinutes !== minutesBase) {
    setMinutesBase(profile.sessionMinutes);
    setMinutesDraft(String(profile.sessionMinutes));
  }

  function parseMinutes(raw: string): number | null {
    if (!/^\d+$/.test(raw.trim())) return null;
    const value = Number(raw.trim());
    return Number.isInteger(value) && value >= 5 && value <= 30 ? value : null;
  }

  function commitMinutes(raw: string) {
    const value = parseMinutes(raw);
    if (value === null) return;
    if (value === profile.sessionMinutes) return;
    commit({ ...profile, sessionMinutes: value });
  }

  function commit(candidate: GuardrailProfile) {
    const result = GuardrailProfileSchema.safeParse(candidate);
    if (!result.success) {
      setError("That value is not allowed. Nothing was changed.");
      return;
    }
    setError(null);
    onChange(result.data);
  }

  function toggleKind(id: ActivityId, checked: boolean) {
    const next = checked
      ? [...profile.allowedActivityKinds.filter((kind) => kind !== id), id]
      : profile.allowedActivityKinds.filter((kind) => kind !== id);
    commit({ ...profile, allowedActivityKinds: next });
  }

  return (
    <div className={s.guardrailDrawer}>
      <p className={s.guardrailNote}>These are preferences, not security controls.</p>

      <fieldset className={s.guardrailGroup}>
        <legend>Hints</legend>
        <div className={s.guardrailOptions}>
          {HINT_POLICIES.map((option) => (
            <label key={option.value} className={s.guardrailOption}>
              <input
                type="radio"
                name="guardrail-hint-policy"
                value={option.value}
                checked={profile.hintPolicy === option.value}
                onChange={() => commit({ ...profile, hintPolicy: option.value })}
              />
              {option.label}
            </label>
          ))}
        </div>
      </fieldset>

      <div className={s.guardrailField}>
        <label htmlFor="guardrail-session-minutes">Gentle break reminder after (minutes)</label>
        <input
          id="guardrail-session-minutes"
          type="number"
          min={5}
          max={30}
          step={1}
          value={minutesDraft}
          onChange={(event) => {
            const raw = event.target.value;
            setMinutesDraft(raw);
            if (parseMinutes(raw) !== null) {
              setError(null);
              commitMinutes(raw);
            }
          }}
          onBlur={() => {
            if (parseMinutes(minutesDraft) === null) {
              setMinutesDraft(String(profile.sessionMinutes));
              setError("Enter a whole number of minutes between 5 and 30. Nothing was changed.");
              return;
            }
            commitMinutes(minutesDraft);
            setMinutesDraft(String(parseMinutes(minutesDraft)));
          }}
        />
      </div>

      <div className={s.guardrailOptions}>
        <label className={s.guardrailOption}>
          <input
            type="checkbox"
            checked={profile.mediaEnabled}
            onChange={(event) => commit({ ...profile, mediaEnabled: event.target.checked })}
          />
          Show pictures and video
        </label>
        <label className={s.guardrailOption}>
          <input
            type="checkbox"
            checked={profile.audioEnabled}
            onChange={(event) => commit({ ...profile, audioEnabled: event.target.checked })}
          />
          Allow sound
        </label>
      </div>

      <div className={s.guardrailField}>
        <label htmlFor="guardrail-pathway">Pathway</label>
        <select
          id="guardrail-pathway"
          value={profile.pathway}
          onChange={(event) =>
            commit({ ...profile, pathway: event.target.value as GuardrailProfile["pathway"] })
          }
        >
          {PATHWAYS.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
      </div>

      <fieldset className={s.guardrailGroup}>
        <legend>Activities to show</legend>
        <div className={s.guardrailOptions}>
          {ACTIVITY_IDS.map((id) => (
            <label key={id} className={s.guardrailOption}>
              <input
                type="checkbox"
                checked={profile.allowedActivityKinds.includes(id)}
                onChange={(event) => toggleKind(id, event.target.checked)}
              />
              {id}
            </label>
          ))}
        </div>
        <p className={s.guardrailHelper}>Leave all unchecked to allow every activity.</p>
      </fieldset>

      <div className={s.guardrailField}>
        <label htmlFor="guardrail-retention">Remember these settings</label>
        <select
          id="guardrail-retention"
          value={profile.retention}
          onChange={(event) =>
            commit({ ...profile, retention: event.target.value as GuardrailProfile["retention"] })
          }
        >
          {RETENTIONS.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
      </div>

      {error && <p role="alert" className={s.guardrailError}>{error}</p>}

      <div className={s.guardrailActions}>
        <button type="button" className={s.guardrailButton} onClick={onReset}>Reset to defaults</button>
        <button type="button" className={s.guardrailButton} onClick={onClear}>Clear saved settings</button>
      </div>
    </div>
  );
}
