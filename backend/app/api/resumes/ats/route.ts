import { requireAuthUser } from "@/lib/auth";
import {
  errorResponse,
  HttpError,
  json,
  optionsResponse,
  readJson,
  requireString,
  uuid,
} from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { releaseAiQuota, reserveAiQuota } from "@/lib/ai-quota";
import type { NextRequest } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuthUser(request);
    const body = await readJson(request);
    const resumeId = uuid(body.resumeId, "Resume ID");
    const resumeText = requireString(body.resumeText, "Resume text", 30000);
    if (resumeText.length < 50) {
      throw new HttpError(400, "Add more resume details before running an ATS review.");
    }

    const resume = await prisma.resume.findFirst({
      where: { id: resumeId, userId: user.id },
      select: { id: true, atsScore: true, updatedAt: true },
    });
    if (!resume) throw new HttpError(404, "Resume was not found.");
    if (resume.atsScore !== null) {
      return json(
        { atsScore: resume.atsScore, feedback: null, cached: true },
        200,
        request
      );
    }

    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
      throw new HttpError(503, "OpenRouter AI grading is not configured on the server.");
    }

    const dayStart = await reserveAiQuota(user.id);
    let keepReservation = false;
    try {
      let response: Response;
      try {
        response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "openrouter/auto",
            cost_tier: "low",
            provider: { sort: "price" },
            temperature: 0,
            response_format: { type: "json_object" },
            messages: [
              {
                role: "system",
                content:
                  'Review the resume for ATS readability, relevant skills, and measurable outcomes. Return only JSON with integer "score" from 0 to 100 and concise string "feedback" with the most useful improvements.',
              },
              { role: "user", content: resumeText },
            ],
          }),
          cache: "no-store",
        });
      } catch (error) {
        console.error("Could not reach OpenRouter for ATS review:", error);
        throw new HttpError(502, "ATS review service could not be reached.");
      }

      const providerResult = (await response.json().catch(() => null)) as
        | { choices?: Array<{ message?: { content?: string } }> }
        | null;
      if (!response.ok) {
        console.error("OpenRouter returned status", response.status);
        throw new HttpError(502, "ATS review service could not review this resume.");
      }

      let result: { score?: unknown; feedback?: unknown };
      try {
        result = JSON.parse(providerResult?.choices?.[0]?.message?.content ?? "");
      } catch {
        throw new HttpError(502, "ATS review service returned invalid JSON.");
      }
      if (
        typeof result.score !== "number" ||
        !Number.isInteger(result.score) ||
        result.score < 0 ||
        result.score > 100 ||
        typeof result.feedback !== "string"
      ) {
        throw new HttpError(502, "ATS review service returned an invalid score.");
      }

      const updated = await prisma.resume.updateMany({
        where: {
          id: resume.id,
          userId: user.id,
          updatedAt: resume.updatedAt,
          atsScore: null,
        },
        data: { atsScore: result.score },
      });
      if (updated.count === 0) {
        const cached = await prisma.resume.findFirst({
          where: { id: resume.id, userId: user.id },
          select: { atsScore: true },
        });
        if (cached?.atsScore === null || cached?.atsScore === undefined) {
          throw new HttpError(409, "Resume changed while the ATS review was running.");
        }
        keepReservation = true;
        await releaseAiQuota(user.id, dayStart);
        return json(
          { atsScore: cached.atsScore, feedback: null, cached: true },
          200,
          request
        );
      }

      keepReservation = true;
      return json(
        { atsScore: result.score, feedback: result.feedback, cached: false },
        200,
        request
      );
    } catch (error) {
      if (!keepReservation) await releaseAiQuota(user.id, dayStart);
      throw error;
    }
  } catch (error) {
    return errorResponse(error, request);
  }
}

export function OPTIONS(request: Request) {
  return optionsResponse(request);
}
