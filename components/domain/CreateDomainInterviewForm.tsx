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
import { createDomainInterview } from "@/lib/actions/domainInterview.action";
import { createPortal } from "react-dom";

const DOMAINS = ["Data Science", "Cybersecurity", "Finance", "Web Development", "Machine Learning", "Cloud Computing", "DevOps", "Mobile Development"];

const formSchema = z.object({
  domain: z.string().min(1, "Domain is required"),
  role: z.string().min(1, "Role is required"),
  level: z.enum(["Junior", "Mid", "Senior"]),
  amount: z.coerce.number().min(1, "At least 1 question required").max(20),
});

type FormValues = z.infer<typeof formSchema>;

export default function CreateDomainInterviewForm({ userId }: { userId: string }) {
  const router = useRouter();
  const [isCustomDomain, setIsCustomDomain] = useState(false);
  const [dialogErrors, setDialogErrors] = useState<string[]>([]);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { domain: "", role: "", level: "Junior", amount: 5 },
  });

  const onSubmit = async (data: FormValues) => {
    try {
      const result = await createDomainInterview({
        domain: data.domain,
        role: data.role,
        level: data.level,
        amount: data.amount,
        userId,
      });

      if (!result.success || !result.interviewId) {
        toast.error("Failed to create interview. Please try again.");
        return;
      }

      toast.success("Interview created! Starting now...");
      router.push(`/domain-interview/${result.interviewId}`);
    } catch (error) {
      console.error(error);
      toast.error("Something went wrong. Please try again.");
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
              onSubmit={form.handleSubmit(onSubmit, (errors) => {
                const messages = Object.values(errors).map((e) => e?.message).filter(Boolean) as string[];
                setDialogErrors(messages);
              })}
              className="w-full space-y-6 form"
            >
              <div className="flex flex-col gap-2">
                <label className="label">Domain</label>
                {!isCustomDomain ? (
                  <select
                    className="input"
                    onChange={(e) => {
                      if (e.target.value === "__other__") {
                        setIsCustomDomain(true);
                        form.setValue("domain", "");
                      } else {
                        form.setValue("domain", e.target.value);
                      }
                    }}
                    defaultValue=""
                  >
                    <option value="">Select a domain</option>
                    {DOMAINS.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                    <option value="__other__">Other (type your own)</option>
                  </select>
                ) : (
                  <div className="flex flex-row gap-2">
                    <input
                      className="input flex-1"
                      placeholder="e.g. Blockchain, Robotics, AR/VR..."
                      {...form.register("domain")}
                      autoFocus
                    />
                    <button
                      type="button"
                      className="text-sm text-primary-200 underline whitespace-nowrap"
                      onClick={() => {
                        setIsCustomDomain(false);
                        form.setValue("domain", "");
                      }}
                    >
                      Use list
                    </button>
                  </div>
                )}
                {form.formState.errors.domain && (
                  <p className="text-red-400 text-sm">{form.formState.errors.domain.message}</p>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <label className="label">Experience Level</label>
                <select className="input" {...form.register("level")}>
                  <option value="Junior">Junior</option>
                  <option value="Mid">Mid</option>
                  <option value="Senior">Senior</option>
                </select>
              </div>

              <FormField
                control={form.control}
                name="role"
                label="Job Role"
                placeholder="e.g. Data Analyst, ML Engineer"
              />

              <FormField
                control={form.control}
                name="amount"
                label="Number of Questions"
                placeholder="e.g. 5"
                type="text"
              />

              <Button className="btn w-full" type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? "Generating questions..." : "Start Domain Interview"}
              </Button>
            </form>
          </Form>
        </div>
      </div>
    </>
  );
}
