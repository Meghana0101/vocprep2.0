import { generateText } from "ai";
import { google } from "@ai-sdk/google";

import { db } from "@/firebase/admin";
import { getRandomInterviewCover } from "@/lib/utils";

export async function POST(request: Request) {
  console.log("=== /api/vapi/generate called ===");

  const requestBody = await request.json();
  console.log("Received webhook data:", JSON.stringify(requestBody, null, 2));

  const userid =
    requestBody.userid ||
    requestBody.userId ||
    requestBody.user?.id ||
    requestBody.variables?.userid ||
    requestBody.variables?.userId;

  const { type, role, level, techstack, amount } = requestBody;

  console.log("Extracted userid:", userid);

  if (!userid) {
    console.error("No userid found in request");
    return Response.json({ success: false, error: "Missing userid" }, { status: 400 });
  }

  try {
    const { text: questions } = await generateText({
      model: google("gemini-2.5-flash"),
      prompt: `Prepare questions for a job interview.
        The job role is ${role}.
        The job experience level is ${level}.
        The tech stack used in the job is: ${techstack}.
        The focus between behavioural and technical questions should lean towards: ${type}.
        The amount of questions required is: ${amount}.
        Please return only the questions, without any additional text.
        The questions are going to be read by a voice assistant so do not use "/" or "*" or any other special characters which might break the voice assistant.
        Return the questions formatted like this:
        ["Question 1", "Question 2", "Question 3"]
        Thank you! <3`,
    });

    // let parsedQuestions: string[];
    // try {
    //   parsedQuestions = JSON.parse(questions);
    // } catch {
    //   const cleaned = questions.match(/\[[\s\S]*\]/)?.[0];
    //   parsedQuestions = JSON.parse(cleaned || "[]");
    // }

    const interview = {
      role,
      type,
      level,
      techstack: techstack.split(","),
      questions: JSON.parse(questions),
      userId: userid,
      finalized: true,
      coverImage: getRandomInterviewCover(),
      createdAt: new Date().toISOString(),
    };

    const docRef = await db.collection("interviews").add(interview);
    console.log("Interview saved to Firebase with ID:", docRef.id);

    return Response.json({ success: true, interviewId: docRef.id }, { status: 200 });
  } catch (error) {
    console.error("Error:", error);
    return Response.json({ success: false, error: String(error) }, { status: 500 });
  }
}

export async function GET() {
  return Response.json({ success: true, data: "Thank you!" }, { status: 200 });
}
