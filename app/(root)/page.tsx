import Link from "next/link";
import Image from "next/image";

import { Button } from "@/components/ui/button";
import InterviewCard from "@/components/InterviewCard";
import CompanyInterviewCard from "@/components/company/CompanyInterviewCard";
import DomainInterviewCard from "@/components/domain/DomainInterviewCard";
import TechInterviewCard from "@/components/tech/TechInterviewCard";

import { getCurrentUser } from "@/lib/actions/auth.action";
import {
  getInterviewsByUserId,
  getLatestInterviews,
} from "@/lib/actions/general.action";
import { getCompanyInterviewsByUserId } from "@/lib/actions/companyInterview.action";
import { getDomainInterviewsByUserId } from "@/lib/actions/domainInterview.action";
import { getTechInterviewsByUserId } from "@/lib/actions/techInterview.action";

async function Home() {
  const user = await getCurrentUser();

  // Only fetch interviews if user is logged in
  const [userInterviews, allInterview, companyInterviews, domainInterviews, techInterviews] = user?.id
    ? await Promise.all([
        getInterviewsByUserId(user.id),
        getLatestInterviews({ userId: user.id }),
        getCompanyInterviewsByUserId(user.id),
        getDomainInterviewsByUserId(user.id),
        getTechInterviewsByUserId(user.id),
      ])
    : [[], [], [], [], []];

  const hasPastInterviews = userInterviews?.length! > 0;
  const hasUpcomingInterviews = allInterview?.length! > 0;
  const hasCompanyInterviews = companyInterviews?.length! > 0;
  const hasDomainInterviews = domainInterviews?.length! > 0;
  const hasTechInterviews = techInterviews?.length! > 0;

  return (
    <>
      <section className="card-cta">
        <div className="flex flex-col gap-6 max-w-lg">
          <h2>Get Interview-Ready with AI-Powered Practice & Feedback</h2>
          <p className="text-lg">
            Practice real interview questions & get instant feedback
          </p>

          <Button asChild className="btn-primary max-sm:w-full">
            <Link href="/interview">Start an Interview</Link>
          </Button>
        </div>

        <Image
          src="/robot.png"
          alt="robo-dude"
          width={400}
          height={400}
          className="max-sm:hidden"
        />
      </section>

      <section className="flex flex-col gap-6 mt-8">
        <h2>Your Interviews</h2>

        <div className="interviews-section">
          {hasPastInterviews ? (
            userInterviews?.map((interview) => (
              <InterviewCard
                key={interview.id}
                userId={user?.id}
                interviewId={interview.id}
                role={interview.role}
                type={interview.type}
                techstack={interview.techstack}
                createdAt={interview.createdAt}
              />
            ))
          ) : (
            <p>You haven&apos;t taken any interviews yet</p>
          )}
        </div>
      </section>

      <section className="flex flex-col gap-6 mt-8">
        <h2>Take Interviews</h2>

        <div className="interviews-section">
          {hasUpcomingInterviews ? (
            allInterview?.map((interview) => (
              <InterviewCard
                key={interview.id}
                userId={user?.id}
                interviewId={interview.id}
                role={interview.role}
                type={interview.type}
                techstack={interview.techstack}
                createdAt={interview.createdAt}
              />
            ))
          ) : (
            <p>There are no interviews available</p>
          )}
        </div>
      </section>

      {/* ── Company Based Interviews ── */}
      <section className="flex flex-col gap-2 mt-8">
        <div className="flex flex-row items-center justify-between">
          <h2>Company Based Interviews</h2>
          <Button asChild className="btn-primary">
            <Link href="/company-interview/create">Create Company Interview</Link>
          </Button>
        </div>

        <div className="interviews-section mt-4">
          {hasCompanyInterviews ? (
            companyInterviews?.map((interview) => (
              <CompanyInterviewCard
                key={interview.id}
                userId={user?.id}
                interviewId={interview.id}
                companyName={interview.companyName}
                role={interview.role}
                type={interview.type}
                createdAt={interview.createdAt}
              />
            ))
          ) : (
            <p>You haven&apos;t taken any company-based interviews yet</p>
          )}
        </div>
      </section>

      {/* ── Domain Based Interviews ── */}
      <section className="flex flex-col gap-2 mt-8">
        <div className="flex flex-row items-center justify-between">
          <h2>Domain Based Interviews</h2>
          <Button asChild className="btn-primary">
            <Link href="/domain-interview/create">Create Domain Interview</Link>
          </Button>
        </div>

        <div className="interviews-section mt-4">
          {hasDomainInterviews ? (
            domainInterviews?.map((interview) => (
              <DomainInterviewCard
                key={interview.id}
                userId={user?.id}
                interviewId={interview.id}
                domain={interview.domain}
                role={interview.role}
                level={interview.level}
                createdAt={interview.createdAt}
              />
            ))
          ) : (
            <p>You haven&apos;t taken any domain-based interviews yet</p>
          )}
        </div>
      </section>

      {/* ── Technology Specific Interviews ── */}
      <section className="flex flex-col gap-2 mt-8">
        <div className="flex flex-row items-center justify-between">
          <h2>Technology-Specific Interviews</h2>
          <Button asChild className="btn-primary">
            <Link href="/tech-interview/create">Create Tech Interview</Link>
          </Button>
        </div>

        <div className="interviews-section mt-4">
          {hasTechInterviews ? (
            techInterviews?.map((interview) => (
              <TechInterviewCard
                key={interview.id}
                userId={user?.id}
                interviewId={interview.id}
                technology={interview.technology}
                role={interview.role}
                level={interview.level}
                createdAt={interview.createdAt}
              />
            ))
          ) : (
            <p>You haven&apos;t taken any tech-specific interviews yet</p>
          )}
        </div>
      </section>
    </>
  );
}

export default Home;
