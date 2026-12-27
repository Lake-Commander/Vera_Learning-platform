"use client";

import { useCallback, useEffect, useState } from "react";
import { useSupabaseAccessToken } from "@/components/use-supabase-access-token";
import { tenantApi, tenantAuthMessage } from "@/components/tenant/tenant-api";

type CohortSummary = {
  id: string;
  name: string;
  isActive: boolean;
  studentCount: number;
  averageMastery: number | null;
};

type CourseOption = { id: string; title: string; slug: string; isPublished: boolean };
type StudentOption = { id: string; name: string; email: string };
type Dashboard = {
  organization: { name: string; slug: string };
  seatLimit: number | null;
  seatsUsed: number;
  cohorts: CohortSummary[];
  courses: CourseOption[];
  students: StudentOption[];
};

export default function TenantAdmin({ orgSlug }: { orgSlug: string }) {
  const { accessToken, loading, error: authError } = useSupabaseAccessToken();
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);
  const [cohortName, setCohortName] = useState("");
  const [courseId, setCourseId] = useState("");
  const [studentId, setStudentId] = useState("");
  const [cohortId, setCohortId] = useState("");
  const [csv, setCsv] = useState("");
  const [preparedEmails, setPreparedEmails] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const loadDashboard = useCallback(async () => {
    if (!accessToken) return;
    try {
      setDashboard(
        await tenantApi<Dashboard>(orgSlug, "admin", accessToken)
      );
      setMessage("");
    } catch (requestError) {
      setMessage(
        requestError instanceof Error ? requestError.message : "Could not load tenant data."
      );
    }
  }, [accessToken, orgSlug]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const submitAction = async (data: Record<string, unknown>) => {
    if (!accessToken) return;
    setBusy(true);
    setMessage("");
    try {
      const result = await tenantApi<{ preparedEmails?: string[] }>(
        orgSlug,
        "admin",
        accessToken,
        { method: "POST", body: JSON.stringify(data) }
      );
      if (result.preparedEmails) setPreparedEmails(result.preparedEmails);
      else {
        setMessage("Organization update saved.");
        await loadDashboard();
      }
    } catch (requestError) {
      setMessage(requestError instanceof Error ? requestError.message : "Update failed.");
    } finally {
      setBusy(false);
    }
  };

  const authMessage = tenantAuthMessage(loading, accessToken, authError);
  if (authMessage) return <p style={{ padding: 32 }}>{authMessage}</p>;

  return (
    <main style={{ margin: "0 auto", maxWidth: 1100, padding: 32 }}>
      <header>
        <p>Organization administration</p>
        <h1>{dashboard?.organization.name ?? orgSlug}</h1>
        <p>
          Seats used: {dashboard?.seatsUsed ?? "—"}
          {dashboard?.seatLimit ? ` / ${dashboard.seatLimit}` : " · no seat limit"}
        </p>
      </header>

      <section>
        <h2>CSV invite list</h2>
        <p>Paste a CSV of email addresses to validate the invitation list.</p>
        <textarea
          aria-label="CSV invite emails"
          rows={5}
          value={csv}
          onChange={(event) => setCsv(event.target.value)}
          placeholder={"email\nlearner@example.com"}
        />
        <button
          type="button"
          disabled={busy || !csv.trim()}
          onClick={() => submitAction({ action: "invite-csv", csv })}
        >
          Validate CSV
        </button>
        {preparedEmails.length > 0 && (
          <div>
            <p>{preparedEmails.length} valid unique addresses prepared.</p>
            <ul>{preparedEmails.map((email) => <li key={email}>{email}</li>)}</ul>
            <p>Invitation delivery must be connected to the organization email workflow.</p>
          </div>
        )}
      </section>

      <section>
        <h2>Create cohort</h2>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void submitAction({ action: "create-cohort", name: cohortName });
            setCohortName("");
          }}
        >
          <label>
            Cohort name
            <input value={cohortName} onChange={(event) => setCohortName(event.target.value)} />
          </label>
          <button type="submit" disabled={busy || !cohortName.trim()}>Create cohort</button>
        </form>
      </section>

      <section>
        <h2>Assign course to student</h2>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void submitAction({
              action: "assign-course",
              courseId,
              studentId,
              cohortId: cohortId || null,
            });
          }}
        >
          <label>
            Organization course
            <select value={courseId} onChange={(event) => setCourseId(event.target.value)} required>
              <option value="">Select a course</option>
              {dashboard?.courses.map((course) => (
                <option key={course.id} value={course.id}>{course.title}</option>
              ))}
            </select>
          </label>
          <label>
            Student
            <select value={studentId} onChange={(event) => setStudentId(event.target.value)} required>
              <option value="">Select a student</option>
              {dashboard?.students.map((student) => (
                <option key={student.id} value={student.id}>
                  {student.name} · {student.email}
                </option>
              ))}
            </select>
          </label>
          <label>
            Cohort (optional)
            <select value={cohortId} onChange={(event) => setCohortId(event.target.value)}>
              <option value="">No cohort</option>
              {dashboard?.cohorts.map((cohort) => (
                <option key={cohort.id} value={cohort.id}>{cohort.name}</option>
              ))}
            </select>
          </label>
          <button type="submit" disabled={busy}>Assign course</button>
        </form>
      </section>

      <section>
        <h2>Cohort mastery summary</h2>
        <table>
          <thead>
            <tr><th>Cohort</th><th>Students</th><th>Average mastery</th><th>Status</th></tr>
          </thead>
          <tbody>
            {dashboard?.cohorts.map((cohort) => (
              <tr key={cohort.id}>
                <td>{cohort.name}</td>
                <td>{cohort.studentCount}</td>
                <td>{cohort.averageMastery === null ? "—" : `${cohort.averageMastery}%`}</td>
                <td>{cohort.isActive ? "Active" : "Inactive"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      {message && <p role="status">{message}</p>}
    </main>
  );
}
