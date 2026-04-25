import dayjs from "dayjs";
import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";

import { Button } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/actions/auth.action";
import {
  getDomainInterviewById,
  getDomainFeedbackByInterviewId,
} from "@/lib/actions/domainInterview.action";

const DomainFeedback = async ({ params }: RouteParams) => {
  const { id } = await params;
  const user = await getCurrentUser();

  const interview = await getDomainInterviewById(id);
  if (!interview) redirect("/");

  const feedback = await getDomainFeedbackByInterviewId({
    interviewId: id,
    userId: user?.id!,
  });

  return (
    <section className="section-feedback">
      {/* Header */}
      <div className="flex flex-row justify-center">
        <h1 className="text-4xl font-semibold text-center">
          <span className="capitalize">{interview.role}</span> Interview Feedback
          <span className="text-primary-200"> — {interview.domain}</span>
        </h1>
      </div>

      {/* Score + Date */}
      <div className="flex flex-row justify-center">
        <div className="flex flex-row gap-5">
          <div className="flex flex-row gap-2 items-center">
            <Image src="/star.svg" width={22} height={22} alt="star" />
            <p>
              Overall Score:{" "}
              <span className="text-primary-200 font-bold">{feedback?.totalScore}</span>
              /100
            </p>
          </div>
          <div className="flex flex-row gap-2 items-center">
            <Image src="/calendar.svg" width={22} height={22} alt="calendar" />
            <p>
              {feedback?.createdAt
                ? dayjs(feedback.createdAt).format("MMM D, YYYY h:mm A")
                : "N/A"}
            </p>
          </div>
        </div>
      </div>

      <hr />

      {/* Domain Metrics */}
      {(feedback?.domainScore !== undefined || feedback?.communicationScore !== undefined) && (
        <div className="flex flex-col gap-4 bg-dark-200 rounded-xl p-6">
          <h2 className="text-xl font-semibold capitalize">
            {interview.domain} Domain Analysis
          </h2>
          <div className="flex flex-row gap-6 flex-wrap">
            {feedback?.domainScore !== undefined && (
              <div className="flex flex-col gap-1">
                <p className="text-sm text-gray-400">Domain Expertise Score</p>
                <p className="text-3xl font-bold text-green-400">
                  {feedback.domainScore}
                  <span className="text-lg text-gray-400">/100</span>
                </p>
              </div>
            )}
            {feedback?.communicationScore !== undefined && (
              <div className="flex flex-col gap-1">
                <p className="text-sm text-gray-400">Communication Score</p>
                <p className="text-3xl font-bold text-blue-400">
                  {feedback.communicationScore}
                  <span className="text-lg text-gray-400">/100</span>
                </p>
              </div>
            )}
            <div className="flex flex-col gap-1">
              <p className="text-sm text-gray-400">Level</p>
              <p className="text-2xl font-bold text-primary-200">{interview.level}</p>
            </div>
          </div>
        </div>
      )}

      {/* Final Assessment */}
      <p>{feedback?.finalAssessment}</p>

      {/* Category Breakdown */}
      <div className="flex flex-col gap-4">
        <h2>Breakdown of the Interview:</h2>
        {feedback?.categoryScores?.map((category, index) => (
          <div key={index}>
            <p className="font-bold">
              {index + 1}. {category.name} ({category.score}/100)
            </p>
            <p>{category.comment}</p>
          </div>
        ))}
      </div>

      {/* Strengths */}
      <div className="flex flex-col gap-3">
        <h3>Strengths</h3>
        <ul>
          {feedback?.strengths?.map((s, i) => <li key={i}>{s}</li>)}
        </ul>
      </div>

      {/* Areas for Improvement */}
      <div className="flex flex-col gap-3">
        <h3>Areas for Improvement</h3>
        <ul>
          {feedback?.areasForImprovement?.map((a, i) => <li key={i}>{a}</li>)}
        </ul>
      </div>

      {/* Buttons */}
      <div className="buttons">
        <Button className="btn-secondary flex-1">
          <Link href="/" className="flex w-full justify-center">
            <p className="text-sm font-semibold text-primary-200 text-center">Back to dashboard</p>
          </Link>
        </Button>
        <Button className="btn-primary flex-1">
          <Link href={`/domain-interview/${id}`} className="flex w-full justify-center">
            <p className="text-sm font-semibold text-black text-center">Retake Interview</p>
          </Link>
        </Button>
      </div>
    </section>
  );
};

export default DomainFeedback;
