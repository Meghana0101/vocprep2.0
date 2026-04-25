"use server";

import { generateObject, generateText } from "ai";
import { google } from "@ai-sdk/google";

import { db } from "@/firebase/admin";
import { companyFeedbackSchema } from "@/constants";
import { getRandomInterviewCover } from "@/lib/utils";

// ─── Read Actions ──────────────────────────────────────────────────────────

export async function getCompanyInterviewsByUserId(
  userId: string
): Promise<CompanyInterview[] | null> {
  if (!userId) return [];

  const snapshot = await db
    .collection("company_interviews")
    .where("userId", "==", userId)
    .get();

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as CompanyInterview[];
}

export async function getCompanyInterviewById(
  id: string
): Promise<CompanyInterview | null> {
  const doc = await db.collection("company_interviews").doc(id).get();
  if (!doc.exists) return null;
  return { id: doc.id, ...doc.data() } as CompanyInterview;
}

export async function getLatestCompanyInterviews(
  userId: string,
  limit = 20
): Promise<CompanyInterview[] | null> {
  if (!userId) return [];

  const snapshot = await db
    .collection("company_interviews")
    .orderBy("createdAt", "desc")
    .where("finalized", "==", true)
    .where("userId", "!=", userId)
    .limit(limit)
    .get();

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as CompanyInterview[];
}

// ─── Feedback Actions ──────────────────────────────────────────────────────

export async function getCompanyFeedbackByInterviewId(
  params: GetCompanyFeedbackByInterviewIdParams
): Promise<CompanyFeedback | null> {
  const { interviewId, userId } = params;

  const snapshot = await db
    .collection("company_feedback")
    .where("interviewId", "==", interviewId)
    .where("userId", "==", userId)
    .limit(1)
    .get();

  if (snapshot.empty) return null;

  const doc = snapshot.docs[0];
  return { id: doc.id, ...doc.data() } as CompanyFeedback;
}

export async function createCompanyFeedback(params: CreateCompanyFeedbackParams) {
  const { interviewId, userId, transcript, feedbackId, companyName, role } = params;

  console.log("=== createCompanyFeedback called ===");
  console.log("interviewId:", interviewId, "userId:", userId);
  console.log("transcript length:", transcript.length);

  try {
    const formattedTranscript = transcript
      .map((s) => `- ${s.role}: ${s.content}\n`)
      .join("");

    const { object } = await generateObject({
      model: google("gemini-2.5-flash", { structuredOutputs: false }),
      schema: companyFeedbackSchema,
      prompt: `
        You are a senior hiring manager at ${companyName ?? "a top tech company"} evaluating a candidate for a ${role ?? "software"} position.

        Analyze the following mock interview transcript and provide detailed, company-specific feedback.

        Transcript:
        ${formattedTranscript}

        Score the candidate from 0 to 100 in these 5 areas:
        - **Communication Skills**: Clarity, articulation, structured responses.
        - **Technical Knowledge**: Depth of knowledge relevant to ${role} at ${companyName}.
        - **Problem Solving**: Analytical thinking and approach to challenges.
        - **Cultural Fit**: Alignment with ${companyName ?? "the company"}'s known values, work style, and engineering culture.
        - **Confidence and Clarity**: Confidence in delivery and clarity of thought.

        Also provide:
        - companyFitScore (0-100): How well this candidate fits ${companyName ?? "the company"}'s specific culture, values, and expectations based on what is publicly known about them.
        - companyFitSummary: A 2-3 sentence paragraph explaining WHY this candidate does or does not fit ${companyName ?? "the company"} specifically — reference the company's known interview style, values, or culture.
        - hiringLikelihood: Based on the interview performance, how likely is ${companyName ?? "the company"} to hire this candidate? Choose one of: "Very Likely", "Likely", "Neutral", "Unlikely", "Very Unlikely".
      `,
      system: `You are a professional hiring manager at ${companyName ?? "a top tech company"}. You know the company's interview culture, values, and what they look for in candidates. Evaluate strictly and honestly.`,
    });

    const feedback = {
      interviewId,
      userId,
      totalScore: object.totalScore,
      categoryScores: object.categoryScores,
      strengths: object.strengths,
      areasForImprovement: object.areasForImprovement,
      finalAssessment: object.finalAssessment,
      companyFitScore: object.companyFitScore,
      companyFitSummary: object.companyFitSummary,
      hiringLikelihood: object.hiringLikelihood,
      createdAt: new Date().toISOString(),
    };

    const ref = feedbackId
      ? db.collection("company_feedback").doc(feedbackId)
      : db.collection("company_feedback").doc();

    await ref.set(feedback);

    return { success: true, feedbackId: ref.id };
  } catch (error) {
    console.error("=== createCompanyFeedback ERROR ===", error);
    return { success: false };
  }
}

// ─── Create Action ─────────────────────────────────────────────────────────

export async function createCompanyInterview(
  params: CreateCompanyInterviewParams
): Promise<{ success: boolean; interviewId?: string }> {
  const { companyName, role, level, type, amount, userId } = params;

  try {
    const { text: questionsRaw } = await generateText({
      model: google("gemini-2.5-flash"),
      prompt: `Generate ${amount} realistic interview questions frequently asked by ${companyName} for a ${level} ${role} role. The interview type is ${type}. Include questions that reflect ${companyName}'s known interview style, culture, and what they look for in a ${role}. Questions will be read by a voice assistant so avoid special characters like / or *. Return ONLY a JSON array of strings.`,
    });

    console.log("Raw questions from Gemini:", questionsRaw);

    let questions: string[];
    try {
      questions = JSON.parse(questionsRaw);
    } catch {
      const cleaned = questionsRaw.match(/\[[\s\S]*\]/)?.[0];
      questions = JSON.parse(cleaned || "[]");
    }

    if (!Array.isArray(questions) || questions.length === 0) {
      throw new Error("Failed to generate questions");
    }

    const interview = {
      companyName,
      role,
      level,
      type,
      questions,
      userId,
      finalized: true,
      coverImage: getRandomInterviewCover(),
      createdAt: new Date().toISOString(),
    };

    const docRef = await db.collection("company_interviews").add(interview);

    return { success: true, interviewId: docRef.id };
  } catch (error) {
    console.error("=== createCompanyInterview ERROR ===", error);
    return { success: false };
  }
}

