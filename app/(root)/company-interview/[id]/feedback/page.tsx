import dayjs from "dayjs";
import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";

import { Button } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/actions/auth.action";
import {
  getCompanyInterviewById,
  getCompanyFeedbackByInterviewId,
} from "@/lib/actions/companyInterview.action";

const hiringLikelihoodColor: Record<string, string> = {
  "Very Likely": "text-green-400",
  "Likely": "text-green-300",
  "Neutral": "text-yellow-400",
  "Unlikely": "text-orange-400",
  "Very Unlikely": "text-red-400",
};

const CompanyFeedback = async ({ params }: RouteParams) => {
  const { id } = await params;
  const user = await getCurrentUser();

  const interview = await getCompanyInterviewById(id);
  if (!interview) redirect("/");

  const feedback = await getCompanyFeedbackByInterviewId({
    interviewId: id,
    userId: user?.id!,
  });

  return (
    <section className="section-feedback">
      {/* Header */}
      <div className="flex flex-row justify-center">
        <h1 className="text-4xl font-semibold text-center">
          <span className="capitalize">{interview.role}</span> Interview Feedback
          {interview.companyName && (
            <span className="text-primary-200"> @ {interview.companyName}</span>
          )}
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

      {/* Company Fit Section */}
      {(feedback?.companyFitScore !== undefined || feedback?.hiringLikelihood) && (
        <div className="flex flex-col gap-4 bg-dark-200 rounded-xl p-6">
          <h2 className="text-xl font-semibold">
            {interview.companyName} Fit Analysis
          </h2>

          <div className="flex flex-row gap-6 flex-wrap">
            {feedback?.companyFitScore !== undefined && (
              <div className="flex flex-col gap-1">
                <p className="text-sm text-gray-400">Company Fit Score</p>
                <p className="text-3xl font-bold text-primary-200">
                  {feedback.companyFitScore}<span className="text-lg text-gray-400">/100</span>
                </p>
              </div>
            )}

            {feedback?.hiringLikelihood && (
              <div className="flex flex-col gap-1">
                <p className="text-sm text-gray-400">
                  Hiring Likelihood at {interview.companyName}
                </p>
                <p className={`text-2xl font-bold ${hiringLikelihoodColor[feedback.hiringLikelihood] ?? "text-primary-200"}`}>
                  {feedback.hiringLikelihood}
                </p>
              </div>
            )}
          </div>

          {feedback?.companyFitSummary && (
            <p className="text-gray-300 leading-relaxed">{feedback.companyFitSummary}</p>
          )}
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
          {feedback?.strengths?.map((strength, index) => (
            <li key={index}>{strength}</li>
          ))}
        </ul>
      </div>

      {/* Areas for Improvement */}
      <div className="flex flex-col gap-3">
        <h3>Areas for Improvement</h3>
        <ul>
          {feedback?.areasForImprovement?.map((area, index) => (
            <li key={index}>{area}</li>
          ))}
        </ul>
      </div>

      {/* Buttons */}
      <div className="buttons">
        <Button className="btn-secondary flex-1">
          <Link href="/" className="flex w-full justify-center">
            <p className="text-sm font-semibold text-primary-200 text-center">
              Back to dashboard
            </p>
          </Link>
        </Button>

        <Button className="btn-primary flex-1">
          <Link href={`/company-interview/${id}`} className="flex w-full justify-center">
            <p className="text-sm font-semibold text-black text-center">
              Retake Interview
            </p>
          </Link>
        </Button>
      </div>
    </section>
  );
};

export default CompanyFeedback;
