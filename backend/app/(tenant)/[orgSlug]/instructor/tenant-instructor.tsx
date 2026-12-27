"use client";

import { useCallback, useEffect, useState } from "react";
import { useSupabaseAccessToken } from "@/components/use-supabase-access-token";
import { tenantApi, tenantAuthMessage } from "@/components/tenant/tenant-api";

type Course = { id: string; title: string; slug: string; isPublished: boolean };
type Lesson = {
  id: string;
  courseId: string;
  title: string;
  slug: string;
  videoUrl: string | null;
  checkpointsJson: unknown;
  course: { title: string; organizationId: string };
};
type InstructorDashboard = {
  organization: { name: string };
  courses: Course[];
  lessons: Lesson[];
  confusionHeatmap: Array<{ videoTimestamp: number; eventCount: number }>;
};

const initialCheckpoints = JSON.stringify(
  [{ atSecond: 30, action: "PAUSE_AND_QUIZ", itemId: "", text: "" }],
  null,
  2
);

export default function TenantInstructor({ orgSlug }: { orgSlug: string }) {
  const { accessToken, loading, error: authError } = useSupabaseAccessToken();
  const [dashboard, setDashboard] = useState<InstructorDashboard | null>(null);
  const [courseTitle, setCourseTitle] = useState("");
  const [courseSlug, setCourseSlug] = useState("");
  const [courseDescription, setCourseDescription] = useState("");
  const [courseId, setCourseId] = useState("");
  const [lessonId, setLessonId] = useState("");
  const [lessonTitle, setLessonTitle] = useState("");
  const [lessonSlug, setLessonSlug] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [checkpointsJson, setCheckpointsJson] = useState(initialCheckpoints);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const loadDashboard = useCallback(async () => {
    if (!accessToken) return;
    try {
      setDashboard(
        await tenantApi<InstructorDashboard>(orgSlug, "instructor", accessToken)
      );
      setMessage("");
    } catch (requestError) {
      setMessage(
        requestError instanceof Error ? requestError.message : "Could not load instructor data."
      );
    }
  }, [accessToken, orgSlug]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const submit = async (data: Record<string, unknown>) => {
    if (!accessToken) return;
    setBusy(true);
    setMessage("");
    try {
      await tenantApi(orgSlug, "instructor", accessToken, {
        method: "POST",
        body: JSON.stringify(data),
      });
      setMessage("Saved.");
      await loadDashboard();
    } catch (requestError) {
      setMessage(requestError instanceof Error ? requestError.message : "Could not save.");
    } finally {
      setBusy(false);
    }
  };

  const authMessage = tenantAuthMessage(loading, accessToken, authError);
  if (authMessage) return <p style={{ padding: 32 }}>{authMessage}</p>;

  return (
    <main style={{ margin: "0 auto", maxWidth: 1100, padding: 32 }}>
      <header>
        <p>Instructor workspace · {dashboard?.organization.name ?? orgSlug}</p>
        <h1>Private course builder</h1>
      </header>

      <section>
        <h2>Create a private course</h2>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void submit({
              action: "create-course",
              title: courseTitle,
              slug: courseSlug,
              description: courseDescription,
            });
          }}
        >
          <label>Course title <input value={courseTitle} onChange={(event) => setCourseTitle(event.target.value)} required /></label>
          <label>Slug <input value={courseSlug} onChange={(event) => setCourseSlug(event.target.value)} required /></label>
          <label>Description <textarea value={courseDescription} onChange={(event) => setCourseDescription(event.target.value)} /></label>
          <button type="submit" disabled={busy}>Create private course</button>
        </form>
      </section>

      <section>
        <h2>Course and lesson builder</h2>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void submit({
              action: "save-lesson",
              lessonId: lessonId || undefined,
              courseId,
              title: lessonTitle,
              slug: lessonSlug,
              videoUrl,
              checkpointsJson,
            });
          }}
        >
          <label>
            Course
            <select value={courseId} onChange={(event) => setCourseId(event.target.value)} required>
              <option value="">Select a private course</option>
              {dashboard?.courses.map((course) => (
                <option key={course.id} value={course.id}>{course.title}</option>
              ))}
            </select>
          </label>
          <label>
            Existing lesson (optional)
            <select
              value={lessonId}
              onChange={(event) => {
                const id = event.target.value;
                setLessonId(id);
                const lesson = dashboard?.lessons.find((item) => item.id === id);
                if (lesson) {
                  setCourseId(lesson.courseId);
                  setLessonTitle(lesson.title);
                  setLessonSlug(lesson.slug);
                  setVideoUrl(lesson.videoUrl ?? "");
                  setCheckpointsJson(JSON.stringify(lesson.checkpointsJson ?? [], null, 2));
                }
              }}
            >
              <option value="">Create new lesson</option>
              {dashboard?.lessons.map((lesson) => (
                <option key={lesson.id} value={lesson.id}>
                  {lesson.course.title} · {lesson.title}
                </option>
              ))}
            </select>
          </label>
          <label>Lesson title <input value={lessonTitle} onChange={(event) => setLessonTitle(event.target.value)} required /></label>
          <label>Lesson slug <input value={lessonSlug} onChange={(event) => setLessonSlug(event.target.value)} required /></label>
          <label>YouTube URL <input value={videoUrl} onChange={(event) => setVideoUrl(event.target.value)} /></label>
          <label>
            Checkpoint JSON
            <textarea
              rows={12}
              value={checkpointsJson}
              onChange={(event) => setCheckpointsJson(event.target.value)}
              spellCheck={false}
            />
          </label>
          <button type="submit" disabled={busy}>Save lesson</button>
        </form>
      </section>

      <section>
        <h2>Confusion heatmap</h2>
        <p>Checkpoint events grouped into 30-second video intervals.</p>
        {dashboard?.confusionHeatmap.length ? (
          <table>
            <thead><tr><th>Video time</th><th>Checkpoint events</th></tr></thead>
            <tbody>
              {dashboard.confusionHeatmap.map((bin) => (
                <tr key={bin.videoTimestamp}>
                  <td>{Math.floor(bin.videoTimestamp / 60)}:{String(bin.videoTimestamp % 60).padStart(2, "0")}</td>
                  <td>{bin.eventCount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : <p>No checkpoint events recorded yet.</p>}
      </section>
      {message && <p role="status">{message}</p>}
    </main>
  );
}
