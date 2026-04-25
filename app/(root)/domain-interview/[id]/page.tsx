import Image from "next/image";
import { redirect } from "next/navigation";

import DomainAgent from "@/components/domain/DomainAgent";
import DisplayTechIcons from "@/components/DisplayTechIcons";
import { getRandomInterviewCover } from "@/lib/utils";
import { getCurrentUser } from "@/lib/actions/auth.action";
import {
  getDomainInterviewById,
  getDomainFeedbackByInterviewId,
} from "@/lib/actions/domainInterview.action";

const DomainInterviewDetails = async ({ params }: RouteParams) => {
  const { id } = await params;

  const user = await getCurrentUser();
  const interview = await getDomainInterviewById(id);
  if (!interview) redirect("/");

  const feedback = await getDomainFeedbackByInterviewId({
    interviewId: id,
    userId: user?.id!,
  });

  return (
    <>
      <div className="flex flex-row gap-4 justify-between">
        <div className="flex flex-row gap-4 items-center max-sm:flex-col">
          <div className="flex flex-row gap-4 items-center">
            <Image
              src={getRandomInterviewCover()}
              alt="cover-image"
              width={40}
              height={40}
              className="rounded-full object-cover size-[40px]"
            />
            <div>
              <h3 className="capitalize">{interview.domain} Interview</h3>
              <p className="text-sm text-primary-200">{interview.level} Level</p>
            </div>
          </div>
          <DisplayTechIcons techStack={interview.techstack} />
        </div>
      </div>

      <DomainAgent
        userName={user?.name!}
        userId={user?.id}
        interviewId={id}
        questions={interview.questions}
        feedbackId={feedback?.id}
        domain={interview.domain}
        level={interview.level}
      />
    </>
  );
};

export default DomainInterviewDetails;
