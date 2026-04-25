interface Feedback {
  id: string;
  interviewId: string;
  totalScore: number;
  categoryScores: Array<{
    name: string;
    score: number;
    comment: string;
  }>;
  strengths: string[];
  areasForImprovement: string[];
  finalAssessment: string;
  createdAt: string;
}

interface Interview {
  id: string;
  role: string;
  level: string;
  questions: string[];
  techstack: string[];
  createdAt: string;
  userid: string;
  type: string;
  finalized: boolean;
}

interface CreateFeedbackParams {
  interviewId: string;
  userId: string;
  transcript: { role: string; content: string }[];
  feedbackId?: string;
}

interface User {
  name: string;
  email: string;
  id: string;
}

interface InterviewCardProps {
  interviewId?: string;
  userId?: string;
  role: string;
  type: string;
  techstack: string[];
  createdAt?: string;
}

interface AgentProps {
  userName: string;
  userId?: string;
  interviewId?: string;
  feedbackId?: string;
  type: "generate" | "interview";
  questions?: string[];
}

interface RouteParams {
  params: Promise<Record<string, string>>;
  searchParams: Promise<Record<string, string>>;
}

interface GetFeedbackByInterviewIdParams {
  interviewId: string;
  userId: string;
}

interface GetLatestInterviewsParams {
  userId: string;
  limit?: number;
}

interface SignInParams {
  email: string;
  idToken: string;
}

interface SignUpParams {
  uid: string;
  name: string;
  email: string;
  password: string;
}

type FormType = "sign-in" | "sign-up";

interface InterviewFormProps {
  interviewId: string;
  role: string;
  level: string;
  type: string;
  techstack: string[];
  amount: number;
}

interface TechIconProps {
  techStack: string[];
}

interface CompanyFeedback {
  id: string;
  interviewId: string;
  totalScore: number;
  categoryScores: Array<{
    name: string;
    score: number;
    comment: string;
  }>;
  strengths: string[];
  areasForImprovement: string[];
  finalAssessment: string;
  companyFitScore: number;
  companyFitSummary: string;
  hiringLikelihood: "Very Likely" | "Likely" | "Neutral" | "Unlikely" | "Very Unlikely";
  createdAt: string;
}



// Company Interview types need to be added
interface CreateCompanyInterviewParams {
  companyName: string;
  role: string;
  level: string;
  type: string;
  amount: number;
  userId: string;
}

interface CompanyInterview {
  id: string;
  companyName: string;
  role: string;
  level: string;
  type: string;
  questions: string[];
  userId: string;
  finalized: boolean;
  coverImage: string;
  createdAt: string;
}

interface CompanyInterviewCardProps {
  interviewId?: string;
  userId?: string;
  companyName: string;
  role: string;
  type: string;
  createdAt?: string;
}

interface GetCompanyInterviewsByUserIdParams {
  userId: string;
}

interface GetCompanyFeedbackByInterviewIdParams {
  interviewId: string;
  userId: string;
}

interface CreateCompanyFeedbackParams {
  interviewId: string;
  userId: string;
  transcript: { role: string; content: string }[];
  feedbackId?: string;
  companyName?: string;
  role?: string;
}

interface DomainInterview {
  id: string;
  domain: string;
  role: string;
  level: string;
  questions: string[];
  userId: string;
  finalized: boolean;
  coverImage: string;
  createdAt: string;
}

interface DomainFeedback {
  id: string;
  interviewId: string;
  totalScore: number;
  domainScore: number;
  communicationScore: number;
  categoryScores: Array<{ name: string; score: number; comment: string }>;
  strengths: string[];
  areasForImprovement: string[];
  finalAssessment: string;
  createdAt: string;
}

interface CreateDomainInterviewParams {
  domain: string;
  role: string;
  level: string;
  amount: number;
  userId: string;
}

interface CreateDomainFeedbackParams {
  interviewId: string;
  userId: string;
  transcript: { role: string; content: string }[];
  feedbackId?: string;
  domain?: string;
  role?: string;
  level?: string;
}

interface GetDomainFeedbackByInterviewIdParams {
  interviewId: string;
  userId: string;
}

interface DomainInterviewCardProps {
  interviewId?: string;
  userId?: string;
  domain: string;
  role: string;
  level: string;
  createdAt?: string;
}

// ─── Tech Interview Types ──────────────────────────────────────────────────

interface TechInterview {
  id: string;
  technology: string;
  role: string;
  level: string;
  questions: string[];
  userId: string;
  finalized: boolean;
  coverImage: string;
  createdAt: string;
}

interface TechFeedback {
  id: string;
  interviewId: string;
  totalScore: number;
  techDepthScore: number;
  categoryScores: Array<{ name: string; score: number; comment: string }>;
  strengths: string[];
  areasForImprovement: string[];
  finalAssessment: string;
  createdAt: string;
}

interface CreateTechInterviewParams {
  technology: string;
  role: string;
  level: string;
  amount: number;
  userId: string;
}

interface CreateTechFeedbackParams {
  interviewId: string;
  userId: string;
  transcript: { role: string; content: string }[];
  feedbackId?: string;
  technology?: string;
  role?: string;
  level?: string;
}

interface GetTechFeedbackByInterviewIdParams {
  interviewId: string;
  userId: string;
}

interface TechInterviewCardProps {
  interviewId?: string;
  userId?: string;
  technology: string;
  role: string;
  level: string;
  createdAt?: string;
}
