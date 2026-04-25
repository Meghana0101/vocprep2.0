"use client";

import { z } from "zod";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import { Form } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import FormField from "@/components/FormField";
import { createCompanyInterview } from "@/lib/actions/companyInterview.action";
import { createPortal } from "react-dom";

const formSchema = z.object({
  companyName: z.string().min(1, "Company name is required"),
  role: z.string().min(1, "Role is required"),
  level: z.enum(["Junior", "Mid", "Senior"]),
  type: z.enum(["Technical", "Behavioral", "Mixed"]),
  amount: z.coerce.number().min(1, "At least 1 question required").max(20),
});

type FormValues = z.infer<typeof formSchema>;

interface Props {
  userId: string;
}

export default function CreateCompanyInterviewForm({ userId }: Props) {
  const router = useRouter();
  const [dialogErrors, setDialogErrors] = useState<string[]>([]);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      companyName: "",
      role: "",
      level: "Junior",
      type: "Technical",
      amount: 5,
    },
  });

  const onSubmit = async (data: FormValues) => {
    try {
      const result = await createCompanyInterview({
        companyName: data.companyName,
        role: data.role,
        level: data.level,
        type: data.type,
        amount: data.amount,
        userId,
      });

      if (!result.success || !result.interviewId) {
        toast.error("Failed to create interview. Please try again.");
        return;
      }

      toast.success("Interview created! Starting now...");
      router.push(`/company-interview/${result.interviewId}`);
    } catch (error) {
      console.error("Create company interview error:", error);
      toast.error("Something went wrong. Please try again.");
    }
  };

  const handleSubmitWithValidation = () => {
    const errors = form.formState.errors;
    const messages = Object.values(errors).map((e) => e?.message).filter(Boolean) as string[];
    if (messages.length > 0) {
      setDialogErrors(messages);
    }
  };

  return (
    <>
      {/* Validation Dialog — rendered at body level via portal */}
      {dialogErrors.length > 0 && typeof document !== "undefined" && createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/70">
          <div className="bg-dark-200 border border-dark-300 rounded-2xl p-8 max-w-md w-full mx-4 flex flex-col gap-5 shadow-2xl">
            <h3 className="text-xl font-semibold text-white">Please fill in the required fields</h3>
            <ul className="flex flex-col gap-2">
              {dialogErrors.map((msg, i) => (
                <li key={i} className="flex items-start gap-2 text-red-400 text-sm list-none">
                  <span className="mt-0.5">⚠</span>
                  <span>{msg}</span>
                </li>
              ))}
            </ul>
            <Button className="btn-primary w-full" onClick={() => setDialogErrors([])}>
              Got it
            </Button>
          </div>
        </div>,
        document.body
      )}

      <div className="card-border">
        <div className="card py-10 px-8">
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit, () => {
                const errors = form.formState.errors;
                const messages = Object.values(errors).map((e) => e?.message).filter(Boolean) as string[];
                setDialogErrors(messages);
              })}
              className="w-full space-y-6 form"
            >
              <FormField
                control={form.control}
                name="companyName"
                label="Company Name"
                placeholder="e.g. Google"
              />

              <FormField
                control={form.control}
                name="role"
                label="Job Role"
                placeholder="e.g. Frontend Developer"
              />

              <div className="flex flex-col gap-2">
                <label className="label">Experience Level</label>
                <select className="input" {...form.register("level")}>
                  <option value="Junior">Junior</option>
                  <option value="Mid">Mid</option>
                  <option value="Senior">Senior</option>
                </select>
              </div>

              <div className="flex flex-col gap-2">
                <label className="label">Interview Type</label>
                <select className="input" {...form.register("type")}>
                  <option value="Technical">Technical</option>
                  <option value="Behavioral">Behavioral</option>
                  <option value="Mixed">Mixed</option>
                </select>
              </div>

              <FormField
                control={form.control}
                name="amount"
                label="Number of Questions"
                placeholder="e.g. 5"
                type="text"
              />

              <Button
                className="btn w-full"
                type="submit"
                disabled={form.formState.isSubmitting}
                onClick={handleSubmitWithValidation}
              >
                {form.formState.isSubmitting
                  ? "Generating questions..."
                  : "Start Company Interview"}
              </Button>
            </form>
          </Form>
        </div>
      </div>
    </>
  );
}
