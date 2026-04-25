import { redirect } from "next/navigation";

import CompanyAgent from "@/components/company/CompanyAgent";
import { getCurrentUser } from "@/lib/actions/auth.action";
import {
  getCompanyInterviewById,
  getCompanyFeedbackByInterviewId,
} from "@/lib/actions/companyInterview.action";

const CompanyInterviewDetails = async ({ params }: RouteParams) => {
  const { id } = await params;

  const user = await getCurrentUser();
  const interview = await getCompanyInterviewById(id);
  if (!interview) redirect("/");

  const feedback = await getCompanyFeedbackByInterviewId({
    interviewId: id,
    userId: user?.id!,
  });

  return (
    <>
      <div className="flex flex-row gap-4 justify-between">
        <div className="flex flex-col gap-1">
          <h3 className="capitalize">{interview.role} Interview</h3>
          <p className="text-sm text-primary-200">{interview.companyName}</p>
        </div>
        <p className="bg-dark-200 px-4 py-2 rounded-lg h-fit">{interview.type}</p>
      </div>

      <CompanyAgent
        userName={user?.name!}
        userId={user?.id}
        interviewId={id}
        questions={interview.questions}
        feedbackId={feedback?.id}
        companyName={interview.companyName}
        role={interview.role}
      />
    </>
  );
};

export default CompanyInterviewDetails;
