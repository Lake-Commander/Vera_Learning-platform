"use client";

import { useEffect, useState } from "react";
import { useSupabaseAccessToken } from "@/components/use-supabase-access-token";

type InterviewItem = {
  id: string;
  prompt: string;
  topic: string;
};

type GradeResult = {
  score: number;
  feedback: string;
  rubricJson: unknown;
  cached: boolean;
};

async function responseJson<T>(response: Response): Promise<T> {
  const payload: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      payload &&
      typeof payload === "object" &&
      "message" in payload &&
      typeof payload.message === "string"
        ? payload.message
        : `Request failed (${response.status}).`;
    throw new Error(message);
  }
  return payload as T;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

export default function MockInterview() {
  const { accessToken, loading: authLoading, error: authError } =
    useSupabaseAccessToken();
  const [items, setItems] = useState<InterviewItem[]>([]);
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [grade, setGrade] = useState<GradeResult | null>(null);
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!accessToken) return;
    let active = true;
    setLoadingQuestions(true);
    void fetch("/api/burst?type=INTERVIEW", {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    })
      .then(responseJson<{ items: Array<{ id: string; prompt: string; topic: string }> }>)
      .then(({ items: burstItems }) => {
        if (active) {
          setItems(burstItems);
          setIndex(0);
        }
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Could not load interview questions."
          );
        }
      })
      .finally(() => {
        if (active) setLoadingQuestions(false);
      });

    return () => {
      active = false;
    };
  }, [accessToken]);

  const currentItem = items[index];

  const submitAnswer = async () => {
    if (!accessToken || !currentItem) return;
    if (answer.trim().length < 5) {
      setError("Write at least a few sentences before requesting feedback.");
      return;
    }

    setSubmitting(true);
    setError("");
    setGrade(null);
    try {
      const response = await fetch("/api/ai/grade", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ itemId: currentItem.id, answerText: answer }),
      });
      setGrade(await responseJson<GradeResult>(response));
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not grade your answer."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const nextQuestion = () => {
    setIndex((current) => (current + 1) % items.length);
    setAnswer("");
    setGrade(null);
    setError("");
  };

  if (authLoading) return <p style={{ padding: 32 }}>Loading your account…</p>;
  if (authError) return <p role="alert" style={{ padding: 32 }}>{authError}</p>;
  if (!accessToken) {
    return <p style={{ padding: 32 }}>Sign in with Supabase in this browser to practice interviews.</p>;
  }

  return (
    <main style={{ margin: "0 auto", maxWidth: 840, padding: "40px 24px" }}>
      <header>
        <p>Interview preparation</p>
        <h1>Mock interview practice</h1>
        <p>
          Structure each answer around Situation, Task, Action, and Result.
          Your answer receives rubric feedback against the STAR framework.
        </p>
      </header>

      {loadingQuestions ? (
        <p>Loading interview questions…</p>
      ) : !currentItem ? (
        <p>No interview practice questions are available yet.</p>
      ) : (
        <section>
          <p>Question {index + 1} of {items.length} · {currentItem.topic}</p>
          <h2>{currentItem.prompt}</h2>
          <label style={{ display: "grid", gap: 8 }}>
            Your answer
            <textarea
              rows={12}
              value={answer}
              onChange={(event) => setAnswer(event.target.value)}
              placeholder="Describe the situation, your task, the actions you took, and the result."
            />
          </label>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 16 }}>
            <button type="button" onClick={submitAnswer} disabled={submitting}>
              {submitting ? "Reviewing…" : "Get STAR feedback"}
            </button>
            {items.length > 1 && (
              <button type="button" onClick={nextQuestion}>
                Next question
              </button>
            )}
          </div>
          {error && <p role="alert">{error}</p>}

          {grade && (
            <section aria-live="polite" style={{ border: "1px solid #dfe3e8", borderRadius: 10, marginTop: 24, padding: 20 }}>
              <h2>STAR review · {grade.score}/100</h2>
              <p>{grade.feedback}</p>
              {grade.rubricJson !== null && grade.rubricJson !== undefined && (
                <RubricDetails rubric={grade.rubricJson} />
              )}
              {grade.cached && <p>This review was retrieved from your saved evaluation.</p>}
            </section>
          )}
        </section>
      )}
    </main>
  );
}

function RubricDetails({ rubric }: { rubric: unknown }) {
  if (!isRecord(rubric)) {
    return <pre>{JSON.stringify(rubric, null, 2)}</pre>;
  }

  const starSections = ["Situation", "Task", "Action", "Result"];
  const entries = starSections
    .map((section) => [section, rubric[section] ?? rubric[section.toLowerCase()]] as const)
    .filter((entry) => entry[1] !== undefined);
  if (entries.length === 0) {
    return <pre>{JSON.stringify(rubric, null, 2)}</pre>;
  }

  return (
    <dl>
      {entries.map(([section, details]) => (
        <div key={section} style={{ marginTop: 12 }}>
          <dt><strong>{section}</strong></dt>
          <dd>
            {isRecord(details)
              ? [
                  typeof details.score === "number" ? `Score: ${details.score}` : null,
                  typeof details.feedback === "string" ? details.feedback : null,
                ]
                  .filter(Boolean)
                  .join(" · ")
              : String(details)}
          </dd>
        </div>
      ))}
    </dl>
  );
}
