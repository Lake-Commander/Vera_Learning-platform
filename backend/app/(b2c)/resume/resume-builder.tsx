"use client";

import { useEffect, useState } from "react";
import { useSupabaseAccessToken } from "@/components/use-supabase-access-token";
import styles from "./resume-builder.module.css";

type Experience = {
  role: string;
  company: string;
  period: string;
  details: string;
};

type Education = {
  degree: string;
  institution: string;
  year: string;
};

type ResumeContent = {
  personal: {
    fullName: string;
    email: string;
    phone: string;
    location: string;
    linkedin: string;
  };
  summary: string;
  skills: string[];
  experience: Experience[];
  education: Education[];
};

type ResumeRecord = {
  id: string;
  title: string;
  templateSlug: string;
  contentJson: unknown;
  atsScore: number | null;
};

const emptyContent: ResumeContent = {
  personal: {
    fullName: "",
    email: "",
    phone: "",
    location: "",
    linkedin: "",
  },
  summary: "",
  skills: [],
  experience: [],
  education: [],
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function stringValue(value: unknown) {
  return typeof value === "string" ? value : "";
}

function resumeContent(value: unknown): ResumeContent {
  if (!isRecord(value)) return emptyContent;
  const personal = isRecord(value.personal) ? value.personal : {};
  const experience = Array.isArray(value.experience)
    ? value.experience.filter(isRecord).map((entry) => ({
        role: stringValue(entry.role),
        company: stringValue(entry.company),
        period: stringValue(entry.period),
        details: stringValue(entry.details),
      }))
    : [];
  const education = Array.isArray(value.education)
    ? value.education.filter(isRecord).map((entry) => ({
        degree: stringValue(entry.degree),
        institution: stringValue(entry.institution),
        year: stringValue(entry.year),
      }))
    : [];

  return {
    personal: {
      fullName: stringValue(personal.fullName),
      email: stringValue(personal.email),
      phone: stringValue(personal.phone),
      location: stringValue(personal.location),
      linkedin: stringValue(personal.linkedin),
    },
    summary: stringValue(value.summary),
    skills: Array.isArray(value.skills)
      ? value.skills.filter((skill): skill is string => typeof skill === "string")
      : [],
    experience,
    education,
  };
}

function serializeResume(content: ResumeContent) {
  return [
    content.personal.fullName,
    [content.personal.email, content.personal.phone, content.personal.location, content.personal.linkedin]
      .filter(Boolean)
      .join(" | "),
    "PROFESSIONAL SUMMARY",
    content.summary,
    "SKILLS",
    content.skills.join(", "),
    "EXPERIENCE",
    ...content.experience.map((entry) =>
      [entry.role, entry.company, entry.period, entry.details].filter(Boolean).join("\n")
    ),
    "EDUCATION",
    ...content.education.map((entry) =>
      [entry.degree, entry.institution, entry.year].filter(Boolean).join(" | ")
    ),
  ]
    .filter(Boolean)
    .join("\n\n");
}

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

export default function ResumeBuilder() {
  const { accessToken, loading: authLoading, error: authError } =
    useSupabaseAccessToken();
  const [resumeId, setResumeId] = useState<string | null>(null);
  const [resumeOptions, setResumeOptions] = useState<ResumeRecord[]>([]);
  const [title, setTitle] = useState("My Resume");
  const [content, setContent] = useState<ResumeContent>(emptyContent);
  const [atsScore, setAtsScore] = useState<number | null>(null);
  const [atsFeedback, setAtsFeedback] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!accessToken) return;
    let active = true;
    void fetch("/api/resumes", {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    })
      .then(responseJson<{ resumes: ResumeRecord[] }>)
      .then(({ resumes }) => {
        if (!active || resumes.length === 0) return;
        const first = resumes[0];
        setResumeOptions(resumes);
        setResumeId(first.id);
        setTitle(first.title);
        setContent(resumeContent(first.contentJson));
        setAtsScore(first.atsScore);
      })
      .catch((error: unknown) => {
        if (active) {
          setNotice(error instanceof Error ? error.message : "Could not load resumes.");
        }
      });
    return () => {
      active = false;
    };
  }, [accessToken]);

  const markChanged = (next: ResumeContent) => {
    setContent(next);
    setAtsScore(null);
    setAtsFeedback(null);
    setDirty(true);
  };

  const saveResume = async () => {
    if (!accessToken) {
      setNotice("Sign in with Supabase in this browser to save your resume.");
      return null;
    }
    if (resumeId && !dirty) return resumeId;

    const response = await fetch("/api/resumes", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        id: resumeId ?? undefined,
        title,
        templateSlug: "clean-professional",
        contentJson: content,
      }),
    });
    const result = await responseJson<{ resume: ResumeRecord }>(response);
    setResumeId(result.resume.id);
    setAtsScore(result.resume.atsScore);
    setResumeOptions((current) => [
      result.resume,
      ...current.filter((resume) => resume.id !== result.resume.id),
    ]);
    setDirty(false);
    setNotice("Resume saved.");
    return result.resume.id;
  };

  const handleSave = async () => {
    setBusy(true);
    try {
      await saveResume();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not save your resume.");
    } finally {
      setBusy(false);
    }
  };

  const runAtsReview = async () => {
    if (!accessToken) {
      setNotice("Sign in with Supabase in this browser to run an ATS review.");
      return;
    }
    setBusy(true);
    setAtsFeedback(null);
    try {
      const savedId = await saveResume();
      if (!savedId) return;
      const response = await fetch("/api/resumes/ats", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          resumeId: savedId,
          resumeText: serializeResume(content),
        }),
      });
      const result = await responseJson<{
        atsScore: number;
        feedback: string | null;
        cached: boolean;
      }>(response);
      setAtsScore(result.atsScore);
      setAtsFeedback(result.feedback);
      setNotice(result.cached ? "Showing the cached ATS score." : "ATS review complete.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not review this resume.");
    } finally {
      setBusy(false);
    }
  };

  const updateExperience = (index: number, patch: Partial<Experience>) => {
    markChanged({
      ...content,
      experience: content.experience.map((entry, entryIndex) =>
        entryIndex === index ? { ...entry, ...patch } : entry
      ),
    });
  };

  const updateEducation = (index: number, patch: Partial<Education>) => {
    markChanged({
      ...content,
      education: content.education.map((entry, entryIndex) =>
        entryIndex === index ? { ...entry, ...patch } : entry
      ),
    });
  };

  const selectResume = (id: string) => {
    const resume = resumeOptions.find((entry) => entry.id === id);
    if (!resume) return;
    setResumeId(resume.id);
    setTitle(resume.title);
    setContent(resumeContent(resume.contentJson));
    setAtsScore(resume.atsScore);
    setAtsFeedback(null);
    setDirty(false);
    setNotice("");
  };

  if (authLoading) return <p style={{ padding: 32 }}>Loading your account…</p>;
  if (authError) return <p role="alert" style={{ padding: 32 }}>{authError}</p>;
  if (!accessToken) {
    return <p style={{ padding: 32 }}>Sign in with Supabase in this browser to use the Resume Builder.</p>;
  }

  return (
    <main className={styles.layout}>
      <section className={styles.formPanel} aria-label="Resume form">
        <header>
          <h1>Resume Builder</h1>
          <p>Complete each section and review the preview as you go.</p>
        </header>

        {resumeOptions.length > 0 && (
          <label className={styles.field}>
            Open saved resume
            <select value={resumeId ?? ""} onChange={(event) => selectResume(event.target.value)}>
              {resumeOptions.map((resume) => (
                <option key={resume.id} value={resume.id}>{resume.title}</option>
              ))}
            </select>
          </label>
        )}

        <label className={styles.field}>
          Resume title
          <input value={title} onChange={(event) => { setTitle(event.target.value); setDirty(true); }} />
        </label>

        <section>
          <h2>Contact information</h2>
          {(
            [
              ["fullName", "Full name"],
              ["email", "Email"],
              ["phone", "Phone"],
              ["location", "Location"],
              ["linkedin", "LinkedIn URL"],
            ] as const
          ).map(([key, label]) => (
            <label className={styles.field} key={key}>
              {label}
              <input
                value={content.personal[key]}
                onChange={(event) =>
                  markChanged({
                    ...content,
                    personal: { ...content.personal, [key]: event.target.value },
                  })
                }
              />
            </label>
          ))}
        </section>

        <label className={styles.field}>
          Professional summary
          <textarea
            rows={5}
            value={content.summary}
            onChange={(event) => markChanged({ ...content, summary: event.target.value })}
          />
        </label>

        <label className={styles.field}>
          Skills (comma-separated)
          <textarea
            rows={3}
            value={content.skills.join(", ")}
            onChange={(event) =>
              markChanged({
                ...content,
                skills: event.target.value.split(",").map((skill) => skill.trim()).filter(Boolean),
              })
            }
          />
        </label>

        <section>
          <h2>Experience</h2>
          {content.experience.map((entry, index) => (
            <fieldset className={styles.entry} key={index}>
              <legend>Position {index + 1}</legend>
              <input
                aria-label="Job title"
                placeholder="Job title"
                value={entry.role}
                onChange={(event) => updateExperience(index, { role: event.target.value })}
              />
              <input
                aria-label="Company"
                placeholder="Company"
                value={entry.company}
                onChange={(event) => updateExperience(index, { company: event.target.value })}
              />
              <input
                aria-label="Employment dates"
                placeholder="Dates"
                value={entry.period}
                onChange={(event) => updateExperience(index, { period: event.target.value })}
              />
              <textarea
                aria-label="Responsibilities and results"
                placeholder="Responsibilities and measurable results"
                rows={4}
                value={entry.details}
                onChange={(event) => updateExperience(index, { details: event.target.value })}
              />
              <button
                type="button"
                onClick={() =>
                  markChanged({
                    ...content,
                    experience: content.experience.filter((_, entryIndex) => entryIndex !== index),
                  })
                }
              >
                Remove position
              </button>
            </fieldset>
          ))}
          <button
            type="button"
            onClick={() => markChanged({
              ...content,
              experience: [...content.experience, { role: "", company: "", period: "", details: "" }],
            })}
          >
            Add experience
          </button>
        </section>

        <section>
          <h2>Education</h2>
          {content.education.map((entry, index) => (
            <fieldset className={styles.entry} key={index}>
              <legend>Education {index + 1}</legend>
              <input
                aria-label="Degree or certificate"
                placeholder="Degree or certificate"
                value={entry.degree}
                onChange={(event) => updateEducation(index, { degree: event.target.value })}
              />
              <input
                aria-label="Institution"
                placeholder="Institution"
                value={entry.institution}
                onChange={(event) => updateEducation(index, { institution: event.target.value })}
              />
              <input
                aria-label="Graduation year"
                placeholder="Year"
                value={entry.year}
                onChange={(event) => updateEducation(index, { year: event.target.value })}
              />
              <button
                type="button"
                onClick={() =>
                  markChanged({
                    ...content,
                    education: content.education.filter((_, entryIndex) => entryIndex !== index),
                  })
                }
              >
                Remove education
              </button>
            </fieldset>
          ))}
          <button
            type="button"
            onClick={() => markChanged({
              ...content,
              education: [...content.education, { degree: "", institution: "", year: "" }],
            })}
          >
            Add education
          </button>
        </section>

        <div className={styles.actions}>
          <button type="button" onClick={handleSave} disabled={busy}>
            {busy ? "Working…" : "Save resume"}
          </button>
          <button type="button" onClick={() => window.print()} disabled={busy}>
            Export PDF
          </button>
          <button type="button" onClick={runAtsReview} disabled={busy}>
            Run AI ATS Review
          </button>
        </div>
        <p className={styles.notice} aria-live="polite">
          {notice}
          {atsScore !== null && ` ATS score: ${atsScore}/100.`}
          {atsFeedback && ` ${atsFeedback}`}
        </p>
      </section>

      <article className={styles.preview} aria-label="Live resume preview">
        <header>
          <h1>{content.personal.fullName || "Your Name"}</h1>
          <p>
            {[
              content.personal.email,
              content.personal.phone,
              content.personal.location,
              content.personal.linkedin,
            ].filter(Boolean).join(" · ") || "Email · Phone · Location"}
          </p>
        </header>
        {content.summary && (
          <section>
            <h2>Professional Summary</h2>
            <p>{content.summary}</p>
          </section>
        )}
        {content.skills.length > 0 && (
          <section>
            <h2>Skills</h2>
            <p>{content.skills.join(" · ")}</p>
          </section>
        )}
        {content.experience.length > 0 && (
          <section>
            <h2>Experience</h2>
            {content.experience.map((entry, index) => (
              <div key={index}>
                <h3>{entry.role || "Position"}{entry.company ? ` · ${entry.company}` : ""}</h3>
                {entry.period && <p>{entry.period}</p>}
                {entry.details && <pre>{entry.details}</pre>}
              </div>
            ))}
          </section>
        )}
        {content.education.length > 0 && (
          <section>
            <h2>Education</h2>
            {content.education.map((entry, index) => (
              <div key={index}>
                <h3>{entry.degree || "Degree"}{entry.institution ? ` · ${entry.institution}` : ""}</h3>
                {entry.year && <p>{entry.year}</p>}
              </div>
            ))}
          </section>
        )}
      </article>
    </main>
  );
}
