"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { Apple, Footprints, Lock, Shapes, Workflow } from "lucide-react";
import ActivityExperiment from "./ActivityExperiment";
import MediaSlot from "./MediaSlot";
import GuardrailSettings from "./GuardrailSettings";
import type { Activity } from "../types";
import type { Locale } from "../i18n/locale";
import { t } from "../i18n/strings";
import { activitiesSw } from "../content/activities.sw";
import {
  DEFAULT_GUARDRAIL_PROFILE,
  effectiveActivityIds,
  type GuardrailProfile,
} from "../guardrails/schema";
import { clearProfile, getProfile, setProfile } from "../guardrails/storage";
import s from "../lab.module.css";

const icons = { discover: Shapes, explore: Footprints, build: Workflow, create: Apple } as const;
type ActivityId = Activity["id"];

function isActivityId(value: string): value is ActivityId {
  return value === "discover" || value === "explore" || value === "build" || value === "create";
}

/**
 * Tabbed Discovery Lab player. Hovering a card previews its activity
 * in a panel below; click or tap locks it, and the panel hides when idle.
 */
export default function DiscoveryLabPlayer({ activities, guardrails }: { activities: readonly Activity[]; guardrails?: GuardrailProfile }) {
  const [hoverId, setHoverId] = useState<ActivityId | null>(null);
  const [lockedId, setLockedId] = useState<ActivityId | null>(null);
  const [sessionNoteDismissed, setSessionNoteDismissed] = useState(false);
  const [sessionElapsed, setSessionElapsed] = useState(false);
  const [profile, setProfileState] = useState<GuardrailProfile | null>(guardrails ?? null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [session, setSession] = useState<Partial<Record<ActivityId, { tries: number; solved: boolean }>>>({});
  const [locale, setLocale] = useState<Locale>("en");
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const copy = t(locale);
  const languageActivities = locale === "sw" ? activitiesSw : activities;

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      try {
        const stored = window.sessionStorage.getItem("somaspark:locale:v1");
        if (stored === "en" || stored === "sw") setLocale(stored);
      } catch {
        // Storage unavailable: stay on the default locale.
      }
    });
    return () => { cancelled = true; };
  }, []);

  function changeLocale(next: Locale) {
    setLocale(next);
    try {
      window.sessionStorage.setItem("somaspark:locale:v1", next);
    } catch {
      // Storage unavailable: the toggle still works for this visit.
    }
  }

  const allowedIds = profile ? effectiveActivityIds(profile) : null;
  const effectiveIds = allowedIds && allowedIds.length > 0 ? allowedIds : null;
  const visibleActivities = effectiveIds
    ? languageActivities.filter((activity) => effectiveIds.includes(activity.id))
    : languageActivities;
  const emptyNote = allowedIds !== null && allowedIds.length === 0;

  const shownId = lockedId ?? hoverId;
  const shown = shownId ? visibleActivities.find((activity) => activity.id === shownId) : undefined;

  // Load a stored profile only when no prop was given, and only on the client
  // so the first render matches the server. No stored profile means today's
  // behaviour: hintPolicy "always", all four tabs, no session note.
  useEffect(() => {
    if (guardrails) return;
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      const stored = getProfile();
      if (stored) setProfileState(stored);
    });
    return () => { cancelled = true; };
  }, [guardrails]);

  useEffect(() => {
    if (!profile) return;
    const timer = window.setTimeout(() => setSessionElapsed(true), profile.sessionMinutes * 60_000);
    return () => window.clearTimeout(timer);
  }, [profile]);

  useEffect(() => {
    function selectFromHash() {
      const hash = window.location.hash.slice(1);
      if (!isActivityId(hash)) return;
      setLockedId(hash);
      setHoverId(null);
      document.getElementById("lab-preview")?.scrollIntoView();
    }
    selectFromHash();
    window.addEventListener("hashchange", selectFromHash);
    return () => window.removeEventListener("hashchange", selectFromHash);
  }, []);

  function changeProfile(next: GuardrailProfile) {
    setProfileState(next);
    setProfile(next);
  }

  function resetProfile() {
    setProfileState(DEFAULT_GUARDRAIL_PROFILE);
    clearProfile();
  }

  function clearSavedProfile() {
    clearProfile();
    setProfileState(null);
  }

  function recordResult(id: ActivityId, correct: boolean) {
    setSession((prev) => {
      const entry = prev[id] ?? { tries: 0, solved: false };
      return { ...prev, [id]: { tries: entry.tries + 1, solved: entry.solved || correct } };
    });
  }

  function toggleLock(id: ActivityId) {
    if (lockedId === id) {
      setLockedId(null);
      setHoverId(null);
    } else {
      setLockedId(id);
      setHoverId(null);
    }
  }

  function previewFromPointer(event: PointerEvent<HTMLButtonElement>, id: ActivityId) {
    if (event.pointerType === "mouse" && !lockedId) setHoverId(id);
  }

  function leaveZone(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && !lockedId) setHoverId(null);
  }

  function moveTab(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next: number | null = null;
    if (event.key === "ArrowRight") next = (index + 1) % visibleActivities.length;
    if (event.key === "ArrowLeft") next = (index - 1 + visibleActivities.length) % visibleActivities.length;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = visibleActivities.length - 1;
    if (next === null) return;
    event.preventDefault();
    tabRefs.current[next]?.focus();
  }

  const sessionEntries = visibleActivities.map((activity) => {
    const entry = session[activity.id];
    const label = !entry
      ? copy.notTried
      : entry.solved
        ? copy.solvedAfter(entry.tries)
        : copy.triesLabel(entry.tries);
    return `${activity.title} — ${label}`;
  });
  const anyTried = visibleActivities.some((activity) => session[activity.id]);

  const announcement = shown && lockedId
    ? copy.announcementLocked(shown.title)
    : shown
      ? copy.announcementPreview(shown.title)
      : "";

  return (
    <div className={s.playerZone} onPointerLeave={leaveZone}>
      <div role="tablist" aria-label={copy.tablistLabel} className={s.previewGrid}>
        {visibleActivities.map((activity, index) => {
          const Icon = icons[activity.id];
          const locked = lockedId === activity.id;
          return (
            <button
              key={activity.id}
              ref={(el) => { tabRefs.current[index] = el; }}
              type="button"
              role="tab"
              id={`tab-${activity.id}`}
              aria-selected={shown?.id === activity.id}
              aria-controls={shown ? "lab-panel" : undefined}
              data-path={activity.id}
              data-locked={locked}
              className={s.previewCard}
              onPointerEnter={(event) => previewFromPointer(event, activity.id)}
              onClick={() => toggleLock(activity.id)}
              onKeyDown={(event) => moveTab(event, index)}
            >
              <span className={s.tile}><Icon aria-hidden="true" size={26} /></span>
              <span className={s.pathName}>{activity.id}</span>
              <span className={s.previewTitle}>{activity.title}</span>
              <span className={s.previewBody}>{activity.objective}</span>
              <span className={s.cardAction} aria-hidden="true">{copy.tryIt}</span>
              {locked && (
                <span className={s.lockedBadge}><Lock aria-hidden="true" size={14} /> {copy.locked}</span>
              )}
            </button>
          );
        })}
      </div>
      {anyTried && (
        <p className={s.sessionLine}>{copy.sessionPrefix}{sessionEntries.join(" · ")}</p>
      )}
      <div className={s.playerControls}>
        <button
          type="button"
          className={s.grownUpsToggle}
          aria-expanded={settingsOpen}
          aria-controls="guardrail-settings"
          onClick={() => setSettingsOpen((open) => !open)}
        >
          {copy.forGrownUps}
        </button>
        <button
          type="button"
          className={s.langToggle}
          aria-pressed={locale === "sw"}
          aria-label={copy.langToggleAria}
          onClick={() => changeLocale(locale === "en" ? "sw" : "en")}
        >
          {copy.langToggleToOther}
        </button>
      </div>

      {settingsOpen && (
        <div id="guardrail-settings" className={s.guardrailPanel}>
          <GuardrailSettings
            profile={profile ?? DEFAULT_GUARDRAIL_PROFILE}
            onChange={changeProfile}
            onClear={clearSavedProfile}
            onReset={resetProfile}
          />
        </div>
      )}

      <p className={s.srOnly} aria-live="polite">{announcement}</p>

      {emptyNote && (
        <p role="status" className={s.note}>{copy.emptyNote}</p>
      )}

      {profile && sessionElapsed && !sessionNoteDismissed && (
        <p role="status" className={s.note}>
          {copy.sessionElapsed(profile.sessionMinutes)}{" "}
          <button type="button" className={s.reset} onClick={() => setSessionNoteDismissed(true)}>{copy.dismiss}</button>
        </p>
      )}

      {shown && (
        <div
          role="tabpanel"
          id="lab-panel"
          aria-labelledby={`tab-${shown.id}`}
          tabIndex={0}
          data-path={shown.id}
          className={s.labPanel}
        >
          <div className={s.labPanelGrid} key={shown.id}>
            <div className={s.brief}>
              {shown.narrative && (
                <details className={s.briefStory}>
                  <summary>{copy.storyBriefPrefix}{shown.narrative.mission}</summary>
                  <p><strong>{copy.missionLabel}</strong> {shown.narrative.mission}</p>
                  <p><strong>{copy.goalLabel}</strong> {shown.narrative.goal}</p>
                  <p>{shown.narrative.context}</p>
                </details>
              )}
              <p id={`${shown.id}-instruction`}>{shown.instruction}</p>
              {shown.id === "discover" && <p>{copy.underThreeNote}</p>}
              {shown.talkAbout && <p className={s.talkAbout}>{shown.talkAbout}</p>}
              {shown.media && (
                <MediaSlot slot={shown.media} mediaEnabled={profile?.mediaEnabled ?? true} locale={locale} />
              )}
              <details><summary>{copy.tryAway}</summary><p>{shown.extension}</p></details>
              {shown.caregiverNote && (
                <details className={s.caregiverNote}>
                  <summary>{copy.caregiverNoteSummary}</summary>
                  <ul>
                    {shown.caregiverNote.watchFor.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                  <p>{shown.caregiverNote.tryThis}</p>
                </details>
              )}
            </div>
            <ActivityExperiment key={shown.id} activity={shown} hintPolicy={profile?.hintPolicy} locale={locale} onResult={(correct) => recordResult(shown.id, correct)} />
          </div>
        </div>
      )}
    </div>
  );
}
