"use server";

import { generateObject, generateText } from "ai";
import { google } from "@ai-sdk/google";
import { z } from "zod";

import { db } from "@/firebase/admin";
import { getRandomInterviewCover } from "@/lib/utils";

const domainFeedbackSchema = z.object({
  totalScore: z.number(),
  domainScore: z.number(),
  communicationScore: z.number(),
  categoryScores: z.tuple([
    z.object({ name: z.literal("Domain Knowledge Depth"), score: z.number(), comment: z.string() }),
    z.object({ name: z.literal("Technical Accuracy"), score: z.number(), comment: z.string() }),
    z.object({ name: z.literal("Problem Solving"), score: z.number(), comment: z.string() }),
    z.object({ name: z.literal("Concept Clarity"), score: z.number(), comment: z.string() }),
    z.object({ name: z.literal("Practical Understanding"), score: z.number(), comment: z.string() }),
  ]),
  strengths: z.array(z.string()),
  areasForImprovement: z.array(z.string()),
  finalAssessment: z.string(),
});

// ─── Read Actions ──────────────────────────────────────────────────────────

export async function getDomainInterviewsByUserId(
  userId: string
): Promise<DomainInterview[] | null> {
  if (!userId) return [];

  const snapshot = await db
    .collection("domain_interviews")
    .where("userId", "==", userId)
    .get();

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as DomainInterview[];
}

export async function getDomainInterviewById(
  id: string
): Promise<DomainInterview | null> {
  const doc = await db.collection("domain_interviews").doc(id).get();
  if (!doc.exists) return null;
  return { id: doc.id, ...doc.data() } as DomainInterview;
}

export async function getDomainFeedbackByInterviewId(
  params: GetDomainFeedbackByInterviewIdParams
): Promise<DomainFeedback | null> {
  const { interviewId, userId } = params;

  const snapshot = await db
    .collection("domain_feedback")
    .where("interviewId", "==", interviewId)
    .where("userId", "==", userId)
    .limit(1)
    .get();

  if (snapshot.empty) return null;

  const doc = snapshot.docs[0];
  return { id: doc.id, ...doc.data() } as DomainFeedback;
}

// ─── Create Actions ────────────────────────────────────────────────────────

export async function createDomainInterview(
  params: CreateDomainInterviewParams
): Promise<{ success: boolean; interviewId?: string }> {
  const { domain, role, level, amount, userId } = params;

  try {
    const { text: questionsRaw } = await generateText({
      model: google("gemini-2.5-flash"),
      prompt: `Generate ${amount} highly relevant and realistic interview questions for a ${level} level ${role} in the domain of ${domain}. Questions must strictly belong to the domain of ${domain}, test practical and conceptual knowledge relevant to a ${role}, and avoid general behavioral questions. Questions will be read by a voice assistant so avoid special characters like / or *. Return ONLY a JSON array of strings.`,
    });

    console.log("Raw domain questions:", questionsRaw);

    let questions: string[];
    try {
      questions = JSON.parse(questionsRaw);
    } catch {
      const cleaned = questionsRaw.match(/\[[\s\S]*\]/)?.[0];
      questions = JSON.parse(cleaned || "[]");
    }

    if (!Array.isArray(questions) || questions.length === 0) {
      throw new Error("Failed to generate domain questions");
    }

    const interview = {
      domain,
      role,
      level,
      questions,
      userId,
      finalized: false,
      coverImage: getRandomInterviewCover(),
      createdAt: new Date().toISOString(),
    };

    const docRef = await db.collection("domain_interviews").add(interview);
    return { success: true, interviewId: docRef.id };
  } catch (error) {
    console.error("=== createDomainInterview ERROR ===", error);
    return { success: false };
  }
}

export async function createDomainFeedback(
  params: CreateDomainFeedbackParams
): Promise<{ success: boolean; feedbackId?: string }> {
  const { interviewId, userId, transcript, feedbackId, domain, level } = params;

  console.log("=== createDomainFeedback called ===", { interviewId, userId, domain, level });

  try {
    const formattedTranscript = transcript
      .map((s) => `- ${s.role}: ${s.content}`)
      .join("\n");

    const { object } = await generateObject({
      model: google("gemini-2.5-flash", { structuredOutputs: false }),
      schema: domainFeedbackSchema,
      prompt: `
        You are a domain expert evaluating a ${level ?? ""} level candidate in the domain of ${domain ?? "technology"}.

        Analyze the following interview transcript and evaluate the candidate's domain expertise strictly.

        Transcript:
        ${formattedTranscript}

        Score the candidate from 0 to 100 in these 5 domain-specific areas:
        - **Domain Knowledge Depth**: How deep is their understanding of ${domain} concepts?
        - **Technical Accuracy**: Are their answers technically correct and precise?
        - **Problem Solving**: Can they apply domain knowledge to solve real problems?
        - **Concept Clarity**: Can they explain complex ${domain} concepts clearly?
        - **Practical Understanding**: Do they understand real-world applications in ${domain}?

        Also provide:
        - domainScore (0-100): An overall score purely for their ${domain} domain expertise, separate from communication.
        - communicationScore (0-100): A general interview score covering how well they communicated, structured answers, and engaged — regardless of domain knowledge.

        Be strict and honest. Point out any gaps in domain knowledge.
      `,
      system: `You are a senior ${domain ?? "technology"} expert conducting a technical evaluation. Focus exclusively on domain expertise.`,
    });

    const feedback = {
      interviewId,
      userId,
      totalScore: object.totalScore,
      domainScore: object.domainScore,
      communicationScore: object.communicationScore,
      categoryScores: object.categoryScores,
      strengths: object.strengths,
      areasForImprovement: object.areasForImprovement,
      finalAssessment: object.finalAssessment,
      createdAt: new Date().toISOString(),
    };

    const ref = feedbackId
      ? db.collection("domain_feedback").doc(feedbackId)
      : db.collection("domain_feedback").doc();

    await ref.set(feedback);

    // Mark interview as finalized
    await db.collection("domain_interviews").doc(interviewId).update({ finalized: true });

    return { success: true, feedbackId: ref.id };
  } catch (error) {
    console.error("=== createDomainFeedback ERROR ===", error);
    return { success: false };
  }
}
