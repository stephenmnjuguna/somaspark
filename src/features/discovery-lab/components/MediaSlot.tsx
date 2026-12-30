"use client";

import { useState } from "react";
import Image from "next/image";
import { resolveRenderer } from "../media/renderer";
import type { MediaSlot as MediaSlotData } from "../media/types";
import type { Locale } from "../i18n/locale";
import { t } from "../i18n/strings";
import s from "../lab.module.css";

function Transcript({ text, summary }: { text: string; summary: string }) {
  return (
    <details className={s.mediaTranscript}>
      <summary>{summary}</summary>
      <p>{text}</p>
    </details>
  );
}

/**
 * Click-to-play media slot. Poster first, one Play button, native controls
 * only, captions and transcript always available, never autoplays.
 */
export default function MediaSlot({ slot, mediaEnabled = true, locale = "en" }: { slot: MediaSlotData; mediaEnabled?: boolean; locale?: Locale }) {
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const copy = t(locale);

  if (!mediaEnabled) {
    return (
      <div className={s.mediaSlot}>
        <p className={s.mediaFallback}>{copy.mediaTurnedOff}</p>
        <Transcript text={slot.transcript} summary={copy.readTranscript} />
      </div>
    );
  }

  const resolved = playing && !failed ? resolveRenderer(slot) : null;
  const unavailable = playing && (failed || resolved === null);
  const playable = slot.kind !== "poster";

  return (
    <div className={s.mediaSlot}>
      {!playing && (
        <Image
          src={slot.posterSrc}
          alt={slot.posterAlt}
          width={slot.width}
          height={slot.height}
          className={s.mediaPoster}
          loading="lazy"
        />
      )}

      {playable && !playing && (
        <button type="button" className={s.mediaPlay} onClick={() => setPlaying(true)}>
          {copy.play}
        </button>
      )}

      {resolved && slot.kind === "video" && (
        <video
          controls
          preload="metadata"
          width={slot.width}
          height={slot.height}
          className={s.mediaPoster}
          onError={() => setFailed(true)}
        >
          <source src={resolved.url} />
          <track kind="captions" src={slot.captionsSrc} srcLang="en" label={copy.captionsLabel} default />
        </video>
      )}

      {resolved && slot.kind === "audio" && (
        <audio controls preload="metadata" onError={() => setFailed(true)}>
          <source src={resolved.url} />
          <track kind="captions" src={slot.captionsSrc} srcLang="en" label={copy.captionsLabel} default />
        </audio>
      )}

      {unavailable && (
        <div className={s.mediaFallback}>
          <p>{copy.mediaUnavailable}</p>
        </div>
      )}

      <Transcript text={slot.transcript} summary={copy.readTranscript} />
    </div>
  );
}
