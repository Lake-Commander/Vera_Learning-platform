"use client";

import { useCallback, useEffect, useState } from "react";
import { useSupabaseAccessToken } from "@/components/use-supabase-access-token";
import { tenantApi, tenantAuthMessage } from "@/components/tenant/tenant-api";

type StudentProgress = {
  userId: string;
  lessonId: string;
  lastPositionSec: number;
  totalWatchedSec: number;
  completed: boolean;
  lesson: { title: string; course: { title: string; organizationId: string } };
};
type Student = {
  id: string;
  name: string;
  email: string;
  currentStreak: number;
  longestStreak: number;
  quizCompletions: number;
  mediaProgress: StudentProgress[];
};

export default function TenantParent({ orgSlug }: { orgSlug: string }) {
  const { accessToken, loading, error: authError } = useSupabaseAccessToken();
  const [students, setStudents] = useState<Student[]>([]);
  const [message, setMessage] = useState("");

  const loadStudents = useCallback(async () => {
    if (!accessToken) return;
    try {
      const result = await tenantApi<{ students: Student[] }>(
        orgSlug,
        "parent",
        accessToken
      );
      setStudents(result.students);
      setMessage("");
    } catch (requestError) {
      setMessage(
        requestError instanceof Error ? requestError.message : "Could not load linked students."
      );
    }
  }, [accessToken, orgSlug]);

  useEffect(() => {
    void loadStudents();
  }, [loadStudents]);

  const authMessage = tenantAuthMessage(loading, accessToken, authError);
  if (authMessage) return <p style={{ padding: 32 }}>{authMessage}</p>;

  return (
    <main style={{ margin: "0 auto", maxWidth: 1000, padding: 32 }}>
      <header>
        <p>Family learning dashboard · {orgSlug}</p>
        <h1>Linked students</h1>
        <p>This view only includes students linked to your parent account in this organization.</p>
      </header>
      {students.length === 0 ? (
        <p>No linked student accounts are available.</p>
      ) : (
        students.map((student) => (
          <section key={student.id} style={{ border: "1px solid #dfe3e8", borderRadius: 10, marginTop: 20, padding: 20 }}>
            <h2>{student.name}</h2>
            <p>{student.email}</p>
            <p>
              Current streak: {student.currentStreak} days · Longest streak: {student.longestStreak} days
              · Quiz completions: {student.quizCompletions}
            </p>
            <h3>Lesson progress</h3>
            {student.mediaProgress.length === 0 ? (
              <p>No lesson progress recorded yet.</p>
            ) : (
              <table>
                <thead><tr><th>Course</th><th>Lesson</th><th>Watched</th><th>Status</th></tr></thead>
                <tbody>
                  {student.mediaProgress.map((progress) => (
                    <tr key={progress.lessonId}>
                      <td>{progress.lesson.course.title}</td>
                      <td>{progress.lesson.title}</td>
                      <td>{Math.floor(progress.totalWatchedSec / 60)} min</td>
                      <td>{progress.completed ? "Completed" : "In progress"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        ))
      )}
      {message && <p role="alert">{message}</p>}
    </main>
  );
}
