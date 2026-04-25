import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/actions/auth.action";
import CreateCompanyInterviewForm from "@/components/company/CreateCompanyInterviewForm";

const CreateCompanyInterviewPage = async () => {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");

  return (
    <div className="flex flex-col gap-6 max-w-xl mx-auto mt-8">
      <h3>Create Company Interview</h3>
      <CreateCompanyInterviewForm userId={user.id} />
    </div>
  );
};

export default CreateCompanyInterviewPage;
