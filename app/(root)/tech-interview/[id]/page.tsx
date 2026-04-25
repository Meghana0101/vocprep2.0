import { redirect } from "next/navigation";

import TechAgent from "@/components/tech/TechAgent";
import { getCurrentUser } from "@/lib/actions/auth.action";
import {
  getTechInterviewById,
  getTechFeedbackByInterviewId,
} from "@/lib/actions/techInterview.action";

const TechInterviewDetails = async ({ params }: RouteParams) => {
  const { id } = await params;

  const user = await getCurrentUser();
  const interview = await getTechInterviewById(id);
  if (!interview) redirect("/");

  const feedback = await getTechFeedbackByInterviewId({
    interviewId: id,
    userId: user?.id!,
  });

  return (
    <>
      <div className="flex flex-row gap-4 justify-between">
        <div className="flex flex-col gap-1">
          <h3>{interview.technology} Interview</h3>
          <p className="text-sm text-primary-200">{interview.level} Level · {interview.questions.length} Questions</p>
        </div>
      </div>

      <TechAgent
        userName={user?.name!}
        userId={user?.id}
        interviewId={id}
        questions={interview.questions}
        feedbackId={feedback?.id}
        technology={interview.technology}
        level={interview.level}
      />
    </>
  );
};

export default TechInterviewDetails;
