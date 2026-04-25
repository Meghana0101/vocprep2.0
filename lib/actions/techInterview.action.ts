"use server";

import { generateObject, generateText } from "ai";
import { google } from "@ai-sdk/google";
import { z } from "zod";

import { db } from "@/firebase/admin";
import { getRandomInterviewCover } from "@/lib/utils";

const techFeedbackSchema = z.object({
  totalScore: z.number(),
  techDepthScore: z.number(),
  categoryScores: z.tuple([
    z.object({ name: z.literal("Core Concepts"), score: z.number(), comment: z.string() }),
    z.object({ name: z.literal("Practical Implementation"), score: z.number(), comment: z.string() }),
    z.object({ name: z.literal("Debugging & Problem Solving"), score: z.number(), comment: z.string() }),
    z.object({ name: z.literal("Architecture & Design"), score: z.number(), comment: z.string() }),
    z.object({ name: z.literal("Communication Clarity"), score: z.number(), comment: z.string() }),
  ]),
  strengths: z.array(z.string()),
  areasForImprovement: z.array(z.string()),
  finalAssessment: z.string(),
});

// ─── Read Actions ──────────────────────────────────────────────────────────

export async function getTechInterviewsByUserId(
  userId: string
): Promise<TechInterview[] | null> {
  if (!userId) return [];

  const snapshot = await db
    .collection("tech_interviews")
    .where("userId", "==", userId)
    .get();

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as TechInterview[];
}

export async function getTechInterviewById(
  id: string
): Promise<TechInterview | null> {
  const doc = await db.collection("tech_interviews").doc(id).get();
  if (!doc.exists) return null;
  return { id: doc.id, ...doc.data() } as TechInterview;
}

export async function getTechFeedbackByInterviewId(
  params: GetTechFeedbackByInterviewIdParams
): Promise<TechFeedback | null> {
  const { interviewId, userId } = params;

  const snapshot = await db
    .collection("tech_feedback")
    .where("interviewId", "==", interviewId)
    .where("userId", "==", userId)
    .limit(1)
    .get();

  if (snapshot.empty) return null;

  const doc = snapshot.docs[0];
  return { id: doc.id, ...doc.data() } as TechFeedback;
}

// ─── Create Actions ────────────────────────────────────────────────────────

export async function createTechInterview(
  params: CreateTechInterviewParams
): Promise<{ success: boolean; interviewId?: string }> {
  const { technology, role, level, amount, userId } = params;

  try {
    const { text: questionsRaw } = await generateText({
      model: google("gemini-2.5-flash"),
      prompt: `Generate ${amount} highly relevant interview questions for a ${level} level ${role} specializing in ${technology}. Questions must deeply test knowledge of ${technology}, include real-world scenarios and practical usage, cover concepts, debugging, and architecture. Avoid general or unrelated topics. Questions will be read by a voice assistant so avoid special characters like / or *. Return ONLY a JSON array of strings.`,
    });

    console.log("Raw tech questions:", questionsRaw);

    let questions: string[];
    try {
      questions = JSON.parse(questionsRaw);
    } catch {
      const cleaned = questionsRaw.match(/\[[\s\S]*\]/)?.[0];
      questions = JSON.parse(cleaned || "[]");
    }

    if (!Array.isArray(questions) || questions.length === 0) {
      throw new Error("Failed to generate tech questions");
    }

    const interview = {
      technology,
      role,
      level,
      questions,
      userId,
      finalized: false,
      coverImage: getRandomInterviewCover(),
      createdAt: new Date().toISOString(),
    };

    const docRef = await db.collection("tech_interviews").add(interview);
    return { success: true, interviewId: docRef.id };
  } catch (error) {
    console.error("=== createTechInterview ERROR ===", error);
    return { success: false };
  }
}

export async function createTechFeedback(
  params: CreateTechFeedbackParams
): Promise<{ success: boolean; feedbackId?: string }> {
  const { interviewId, userId, transcript, feedbackId, technology, level } = params;

  console.log("=== createTechFeedback called ===", { interviewId, userId, technology, level });

  try {
    const formattedTranscript = transcript
      .map((s) => `- ${s.role}: ${s.content}`)
      .join("\n");

    const { object } = await generateObject({
      model: google("gemini-2.5-flash", { structuredOutputs: false }),
      schema: techFeedbackSchema,
      prompt: `
        You are a senior ${technology ?? "software"} engineer evaluating a ${level ?? ""} level candidate.

        Analyze the following interview transcript and evaluate the candidate's technical depth in ${technology}.

        Transcript:
        ${formattedTranscript}

        Score the candidate from 0 to 100 in these 5 areas:
        - **Core Concepts**: How well do they understand the fundamentals of ${technology}?
        - **Practical Implementation**: Can they apply ${technology} to build real solutions?
        - **Debugging & Problem Solving**: Can they identify and fix issues in ${technology} code?
        - **Architecture & Design**: Do they understand how to design systems using ${technology}?
        - **Communication Clarity**: How clearly do they explain technical concepts?

        Also provide:
        - techDepthScore (0-100): An overall score purely for their depth of knowledge in ${technology}.

        Be strict and specific. Reference actual answers from the transcript.
      `,
      system: `You are a senior ${technology ?? "software"} expert. Evaluate strictly based on technical depth.`,
    });

    const feedback = {
      interviewId,
      userId,
      totalScore: object.totalScore,
      techDepthScore: object.techDepthScore,
      categoryScores: object.categoryScores,
      strengths: object.strengths,
      areasForImprovement: object.areasForImprovement,
      finalAssessment: object.finalAssessment,
      createdAt: new Date().toISOString(),
    };

    const ref = feedbackId
      ? db.collection("tech_feedback").doc(feedbackId)
      : db.collection("tech_feedback").doc();

    await ref.set(feedback);

    // Mark interview as finalized
    await db.collection("tech_interviews").doc(interviewId).update({ finalized: true });

    return { success: true, feedbackId: ref.id };
  } catch (error) {
    console.error("=== createTechFeedback ERROR ===", error);
    return { success: false };
  }
}
