import dayjs from "dayjs";
import Link from "next/link";
import Image from "next/image";

import { Button } from "@/components/ui/button";
import { getRandomInterviewCover } from "@/lib/utils";
import { getDomainFeedbackByInterviewId } from "@/lib/actions/domainInterview.action";

const DomainInterviewCard = async ({
  interviewId,
  userId,
  domain,
  role,
  level,
  createdAt,
}: DomainInterviewCardProps) => {
  const feedback =
    userId && interviewId
      ? await getDomainFeedbackByInterviewId({ interviewId, userId })
      : null;

  const formattedDate = dayjs(feedback?.createdAt || createdAt || Date.now()).format("MMM D, YYYY");

  return (
    <div className="card-border w-[360px] max-sm:w-full min-h-96">
      <div className="card-interview">
        <div>
          <div className="absolute top-0 right-0 w-fit px-4 py-2 rounded-bl-lg bg-light-600">
            <p className="badge-text">{level}</p>
          </div>

          <Image
            src={getRandomInterviewCover()}
            alt="cover-image"
            width={90}
            height={90}
            className="rounded-full object-cover size-[90px]"
          />

          <h3 className="mt-5 capitalize text-2xl font-bold">{domain}</h3>
          <p className="text-sm text-primary-200 mt-1 capitalize">{role}</p>

          <div className="flex flex-row gap-5 mt-3">
            <div className="flex flex-row gap-2">
              <Image src="/calendar.svg" width={22} height={22} alt="calendar" />
              <p>{formattedDate}</p>
            </div>
            {feedback && (
              <div className="flex flex-row gap-2 items-center">
                <Image src="/star.svg" width={22} height={22} alt="star" />
                <p>{feedback.totalScore}/100</p>
              </div>
            )}
          </div>

          <p className="line-clamp-2 mt-5 text-sm">
            {feedback?.finalAssessment || "You haven't taken this interview yet. Take it now to improve your skills."}
          </p>
        </div>

        <div className="flex flex-row justify-end mt-5">
          <Button className="btn-primary">
            <Link
              href={feedback ? `/domain-interview/${interviewId}/feedback` : `/domain-interview/${interviewId}`}
              className="flex w-full justify-center"
            >
              {feedback ? "Check Feedback" : "View Interview"}
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default DomainInterviewCard;
