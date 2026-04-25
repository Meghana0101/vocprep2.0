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
import { createTechInterview } from "@/lib/actions/techInterview.action";
import { createPortal } from "react-dom";

const TECHNOLOGIES = [
  "MERN Stack", "React", "Next.js", "Node.js", "TypeScript",
  "Java Spring Boot", "Python Django", "Python Flask", "FastAPI",
  "DevOps (Docker & Kubernetes)", "AWS", "GraphQL", "PostgreSQL",
  "MongoDB", "Redis", "Go (Golang)", "Rust", "Flutter",
];

const formSchema = z.object({
  technology: z.string().min(1, "Technology is required"),
  role: z.string().min(1, "Role is required"),
  level: z.enum(["Junior", "Mid", "Senior"]),
  amount: z.coerce.number().min(1, "At least 1 question required").max(20),
});

type FormValues = z.infer<typeof formSchema>;

export default function CreateTechInterviewForm({ userId }: { userId: string }) {
  const router = useRouter();
  const [isCustomTech, setIsCustomTech] = useState(false);
  const [dialogErrors, setDialogErrors] = useState<string[]>([]);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { technology: "", role: "", level: "Junior", amount: 5 },
  });

  const onSubmit = async (data: FormValues) => {
    try {
      const result = await createTechInterview({
        technology: data.technology,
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
      router.push(`/tech-interview/${result.interviewId}`);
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
                <label className="label">Technology / Stack</label>
                {!isCustomTech ? (
                  <select
                    className="input"
                    onChange={(e) => {
                      if (e.target.value === "__other__") {
                        setIsCustomTech(true);
                        form.setValue("technology", "");
                      } else {
                        form.setValue("technology", e.target.value);
                      }
                    }}
                    defaultValue=""
                  >
                    <option value="">Select a technology</option>
                    {TECHNOLOGIES.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                    <option value="__other__">Other (type your own)</option>
                  </select>
                ) : (
                  <div className="flex flex-row gap-2">
                    <input
                      className="input flex-1"
                      placeholder="e.g. Vue.js, Svelte, Elixir..."
                      {...form.register("technology")}
                      autoFocus
                    />
                    <button
                      type="button"
                      className="text-sm text-primary-200 underline whitespace-nowrap"
                      onClick={() => {
                        setIsCustomTech(false);
                        form.setValue("technology", "");
                      }}
                    >
                      Use list
                    </button>
                  </div>
                )}
                {form.formState.errors.technology && (
                  <p className="text-red-400 text-sm">{form.formState.errors.technology.message}</p>
                )}
              </div>

              <FormField
                control={form.control}
                name="role"
                label="Job Role"
                placeholder="e.g. Backend Developer, DevOps Engineer"
              />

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
                name="amount"
                label="Number of Questions"
                placeholder="e.g. 5"
                type="text"
              />

              <Button className="btn w-full" type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? "Generating questions..." : "Start Tech Interview"}
              </Button>
            </form>
          </Form>
        </div>
      </div>
    </>
  );
}
