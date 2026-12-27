"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type VideoCheckpoint = {
  atSecond: number;
  action: "PAUSE_AND_QUIZ" | "SHOW_HINT" | "END_CLIP";
  itemId?: string;
  text?: string;
};

export type CheckpointYouTubePlayerProps = {
  videoId: string;
  lessonId: string;
  accessToken: string;
  checkpoints: VideoCheckpoint[];
  initialProgress?: {
    lastPositionSec: number;
    maxUnlockedSec: number;
    totalWatchedSec: number;
    completed: boolean;
  };
  organizationId?: string;
  onCheckpoint?: (checkpoint: VideoCheckpoint) => void;
  syncUrl?: string;
};

type YouTubePlayer = {
  destroy(): void;
  getCurrentTime(): number;
  getDuration(): number;
  getPlayerState(): number;
  pauseVideo(): void;
  playVideo(): void;
  seekTo(seconds: number, allowSeekAhead: boolean): void;
};

type YouTubeNamespace = {
  Player: new (
    element: HTMLElement,
    options: {
      videoId: string;
      playerVars: Record<string, number>;
      events: {
        onReady: (event: { target: YouTubePlayer }) => void;
        onStateChange: (event: { data: number; target: YouTubePlayer }) => void;
      };
    }
  ) => YouTubePlayer;
  PlayerState: { ENDED: number; PLAYING: number; PAUSED: number };
};

declare global {
  interface Window {
    YT?: YouTubeNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

type QueuedActivity = {
  lessonId: string;
  organizationId: string | null;
  type: "VIDEO_CHECKPOINT";
  eventName: string;
  videoTimestamp: number;
  metadataJson: Record<string, unknown>;
};

let youtubeApiPromise: Promise<YouTubeNamespace> | undefined;

function loadYouTubeApi(): Promise<YouTubeNamespace> {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (youtubeApiPromise) return youtubeApiPromise;

  youtubeApiPromise = new Promise((resolve, reject) => {
    const previousCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previousCallback?.();
      if (window.YT?.Player) resolve(window.YT);
      else reject(new Error("YouTube player API did not initialize."));
    };

    if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
      const script = document.createElement("script");
      script.src = "https://www.youtube.com/iframe_api";
      script.async = true;
      script.onerror = () => reject(new Error("Could not load the YouTube player API."));
      document.head.appendChild(script);
    }
  });
  return youtubeApiPromise;
}

const SYNC_INTERVAL_MS = 20_000;

export default function CheckpointYouTubePlayer({
  videoId,
  lessonId,
  accessToken,
  checkpoints,
  initialProgress,
  organizationId,
  onCheckpoint,
  syncUrl = "/api/activity/sync",
}: CheckpointYouTubePlayerProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YouTubePlayer | null>(null);
  const maxUnlockedRef = useRef(initialProgress?.maxUnlockedSec ?? 0);
  const watchedRef = useRef(initialProgress?.totalWatchedSec ?? 0);
  const previousTimeRef = useRef(0);
  const lastSyncAtRef = useRef(Date.now());
  const syncingRef = useRef(false);
  const syncRequestedRef = useRef(false);
  const completedRef = useRef(initialProgress?.completed ?? false);
  const queuedEventsRef = useRef<QueuedActivity[]>([]);
  const firedCheckpointsRef = useRef(new Set<number>());
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(initialProgress?.lastPositionSec ?? 0);
  const [duration, setDuration] = useState(0);
  const [maxUnlockedSec, setMaxUnlockedSec] = useState(
    initialProgress?.maxUnlockedSec ?? 0
  );
  const [activeCheckpoint, setActiveCheckpoint] = useState<VideoCheckpoint | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);

  const syncProgress = useCallback(
    async (completed = false) => {
      if (syncingRef.current) {
        syncRequestedRef.current = true;
        return;
      }
      if (!playerRef.current || !accessToken) return;
      syncingRef.current = true;
      lastSyncAtRef.current = Date.now();
      completedRef.current ||= completed;
      const pendingCount = queuedEventsRef.current.length;
      const events = queuedEventsRef.current.slice(0, pendingCount);
      const unlocked = Math.floor(maxUnlockedRef.current);
      const position = Math.min(
        Math.floor(playerRef.current.getCurrentTime()),
        unlocked
      );

      try {
        const response = await fetch(syncUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            events,
            progress: {
              lessonId,
              lastPositionSec: Math.min(position, unlocked),
              maxUnlockedSec: unlocked,
              totalWatchedSec: Math.floor(watchedRef.current),
              completed: completedRef.current,
            },
          }),
        });
        if (!response.ok) {
          const payload: unknown = await response.json().catch(() => null);
          const message =
            payload &&
            typeof payload === "object" &&
            "message" in payload &&
            typeof payload.message === "string"
              ? payload.message
              : `Progress sync failed (${response.status}).`;
          throw new Error(message);
        }
        queuedEventsRef.current.splice(0, pendingCount);
        setSyncError(null);
      } catch (error) {
        setSyncError(
          error instanceof Error ? error.message : "Could not sync video progress."
        );
        console.error("Could not sync video progress:", error);
      } finally {
        syncingRef.current = false;
        if (syncRequestedRef.current) {
          syncRequestedRef.current = false;
          void syncProgress();
        }
      }
    },
    [accessToken, lessonId, syncUrl]
  );

  useEffect(() => {
    let disposed = false;
    let player: YouTubePlayer | undefined;

    loadYouTubeApi()
      .then((youtube) => {
        if (disposed || !hostRef.current) return;
        player = new youtube.Player(hostRef.current, {
          videoId,
          playerVars: { controls: 0, disablekb: 1, rel: 0, playsinline: 1 },
          events: {
            onReady: ({ target }) => {
              if (disposed) return;
              playerRef.current = target;
              setDuration(target.getDuration());
              const startAt = Math.min(
                initialProgress?.lastPositionSec ?? 0,
                maxUnlockedRef.current
              );
              target.seekTo(startAt, true);
              previousTimeRef.current = startAt;
              setReady(true);
            },
            onStateChange: ({ data, target }) => {
              if (disposed) return;
              if (data === youtube.PlayerState.PLAYING) {
                const time = target.getCurrentTime();
                if (time > maxUnlockedRef.current + 1.5) {
                  target.seekTo(maxUnlockedRef.current, true);
                }
                setPlaying(true);
              } else {
                setPlaying(false);
                if (data === youtube.PlayerState.PAUSED) void syncProgress();
                if (data === youtube.PlayerState.ENDED) void syncProgress(true);
              }
            },
          },
        });
      })
      .catch((error: unknown) => {
        if (!disposed) {
          setSyncError(
            error instanceof Error ? error.message : "Could not load the YouTube player."
          );
        }
      });

    return () => {
      disposed = true;
      playerRef.current = null;
      player?.destroy();
    };
  }, [videoId, initialProgress?.lastPositionSec, syncProgress]);

  useEffect(() => {
    if (!ready) return;
    const timer = window.setInterval(() => {
      const player = playerRef.current;
      if (!player) return;

      const time = player.getCurrentTime();
      const state = player.getPlayerState();
      const previousTime = previousTimeRef.current;
      if (state === window.YT?.PlayerState.PLAYING) {
        if (time > maxUnlockedRef.current + 1.5) {
          player.seekTo(maxUnlockedRef.current, true);
          previousTimeRef.current = maxUnlockedRef.current;
          return;
        }
        if (time >= previousTime && time - previousTime <= 2) {
          watchedRef.current += time - previousTime;
        }
        if (time > maxUnlockedRef.current) {
          maxUnlockedRef.current = time;
          setMaxUnlockedSec(Math.floor(time));
        }

        for (const [index, checkpoint] of checkpoints.entries()) {
          if (
            !firedCheckpointsRef.current.has(index) &&
            previousTime < checkpoint.atSecond &&
            time >= checkpoint.atSecond
          ) {
            firedCheckpointsRef.current.add(index);
            queuedEventsRef.current.push({
              lessonId,
              organizationId: organizationId ?? null,
              type: "VIDEO_CHECKPOINT",
              eventName: `checkpoint:${checkpoint.action}`,
              videoTimestamp: checkpoint.atSecond,
              metadataJson: {
                action: checkpoint.action,
                itemId: checkpoint.itemId ?? null,
                text: checkpoint.text ?? null,
              },
            });
            setActiveCheckpoint(checkpoint);
            onCheckpoint?.(checkpoint);
            player.pauseVideo();
            void syncProgress(checkpoint.action === "END_CLIP");
            break;
          }
        }

        if (Date.now() - lastSyncAtRef.current >= SYNC_INTERVAL_MS) {
          void syncProgress();
        }
      }

      previousTimeRef.current = time;
      setCurrentTime(time);
      if (!duration && player.getDuration()) setDuration(player.getDuration());
    }, 500);

    return () => window.clearInterval(timer);
  }, [
    checkpoints,
    duration,
    lessonId,
    onCheckpoint,
    organizationId,
    ready,
    syncProgress,
  ]);

  const seekWithinUnlocked = (requestedTime: number) => {
    const allowedTime = Math.min(Math.max(0, requestedTime), maxUnlockedRef.current);
    playerRef.current?.seekTo(allowedTime, true);
    previousTimeRef.current = allowedTime;
    setCurrentTime(allowedTime);
  };

  const togglePlayback = () => {
    const player = playerRef.current;
    if (!player) return;
    if (playing) {
      player.pauseVideo();
      void syncProgress();
    } else {
      player.playVideo();
    }
  };

  const dismissCheckpoint = () => {
    setActiveCheckpoint(null);
    if (activeCheckpoint?.action !== "END_CLIP") playerRef.current?.playVideo();
  };

  return (
    <section aria-label="Checkpoint video player">
      <div
        ref={hostRef}
        style={{ aspectRatio: "16 / 9", background: "#111", width: "100%" }}
      />
      <div style={{ alignItems: "center", display: "flex", gap: 12, marginTop: 12 }}>
        <button type="button" onClick={togglePlayback} disabled={!ready}>
          {playing ? "Pause" : "Play"}
        </button>
        <label style={{ flex: 1 }}>
          <span
            style={{
              clip: "rect(0, 0, 0, 0)",
              height: 1,
              overflow: "hidden",
              position: "absolute",
              whiteSpace: "nowrap",
              width: 1,
            }}
          >
            Video progress
          </span>
          <input
            type="range"
            min={0}
            max={Math.max(duration, 1)}
            value={Math.min(currentTime, maxUnlockedSec)}
            onChange={(event) => seekWithinUnlocked(Number(event.target.value))}
            aria-label="Video progress"
          />
        </label>
        <output>
          {Math.floor(currentTime)} / {Math.floor(duration)} sec
        </output>
      </div>
      <div aria-live="polite">
        {activeCheckpoint && (
          <div role="dialog" aria-modal="true" aria-label="Video checkpoint">
            <p>{activeCheckpoint.text ?? activeCheckpoint.action}</p>
            {activeCheckpoint.itemId && <p>Question: {activeCheckpoint.itemId}</p>}
            <button type="button" onClick={dismissCheckpoint}>
              Continue
            </button>
          </div>
        )}
        {syncError && <p role="alert">{syncError}</p>}
      </div>
    </section>
  );
}
