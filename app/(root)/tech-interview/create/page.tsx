import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/actions/auth.action";
import CreateTechInterviewForm from "@/components/tech/CreateTechInterviewForm";

const CreateTechInterviewPage = async () => {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");

  return (
    <div className="flex flex-col gap-6 max-w-xl mx-auto mt-8">
      <h3>Create Tech Interview</h3>
      <CreateTechInterviewForm userId={user.id} />
    </div>
  );
};

export default CreateTechInterviewPage;
