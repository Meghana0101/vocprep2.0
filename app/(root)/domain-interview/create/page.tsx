import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/actions/auth.action";
import CreateDomainInterviewForm from "@/components/domain/CreateDomainInterviewForm";

const CreateDomainInterviewPage = async () => {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");

  return (
    <div className="flex flex-col gap-6 max-w-xl mx-auto mt-8">
      <h3>Create Domain Interview</h3>
      <CreateDomainInterviewForm userId={user.id} />
    </div>
  );
};

export default CreateDomainInterviewPage;
