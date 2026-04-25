"use client";

import Image from "next/image";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

import { cn } from "@/lib/utils";
import { vapi } from "@/lib/vapi.sdk";
import { interviewer } from "@/constants";
import { createCompanyFeedback } from "@/lib/actions/companyInterview.action";

enum CallStatus {
  INACTIVE = "INACTIVE",
  CONNECTING = "CONNECTING",
  ACTIVE = "ACTIVE",
  FINISHED = "FINISHED",
}

interface SavedMessage {
  role: "user" | "system" | "assistant";
  content: string;
}

interface CompanyAgentProps {
  userName: string;
  userId?: string;
  interviewId?: string;
  feedbackId?: string;
  questions?: string[];
  companyName?: string;
  role?: string;
}

const CompanyAgent = ({
  userName,
  userId,
  interviewId,
  feedbackId,
  questions,
  companyName,
  role,
}: CompanyAgentProps) => {
  const router = useRouter();
  const [callStatus, setCallStatus] = useState<CallStatus>(CallStatus.INACTIVE);
  const [messages, setMessages] = useState<SavedMessage[]>([]);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [lastMessage, setLastMessage] = useState<string>("");

  // Always-current transcript — not subject to stale closure
  const messagesRef = useRef<SavedMessage[]>([]);
  // Prevent double feedback generation
  const feedbackTriggeredRef = useRef(false);

  useEffect(() => {
    const onCallStart = () => setCallStatus(CallStatus.ACTIVE);

    const onCallEnd = () => {
      // Give Vapi a tick to flush any final transcript events before we read the ref
      setTimeout(() => {
        setCallStatus(CallStatus.FINISHED);
      }, 500);
    };

    const onMessage = (message: Message) => {
      if (message.type === "transcript" && message.transcriptType === "final") {
        const newMessage = { role: message.role, content: message.transcript };
        // Update ref synchronously so it's always current
        messagesRef.current = [...messagesRef.current, newMessage];
        setMessages((prev) => [...prev, newMessage]);
      }
    };

    const onSpeechStart = () => setIsSpeaking(true);
    const onSpeechEnd = () => setIsSpeaking(false);
    const onError = (error: Error) => console.log("Vapi error:", error);

    vapi.on("call-start", onCallStart);
    vapi.on("call-end", onCallEnd);
    vapi.on("message", onMessage);
    vapi.on("speech-start", onSpeechStart);
    vapi.on("speech-end", onSpeechEnd);
    vapi.on("error", onError);

    return () => {
      vapi.off("call-start", onCallStart);
      vapi.off("call-end", onCallEnd);
      vapi.off("message", onMessage);
      vapi.off("speech-start", onSpeechStart);
      vapi.off("speech-end", onSpeechEnd);
      vapi.off("error", onError);
    };
  }, []);

  useEffect(() => {
    if (messages.length > 0) {
      setLastMessage(messages[messages.length - 1].content);
    }
  }, [messages]);

  // Trigger feedback generation when call finishes
  useEffect(() => {
    if (callStatus !== CallStatus.FINISHED) return;
    if (feedbackTriggeredRef.current) return;
    feedbackTriggeredRef.current = true;

    const generate = async () => {
      console.log("Generating company feedback, transcript length:", messagesRef.current.length);

      const { success, feedbackId: id } = await createCompanyFeedback({
        interviewId: interviewId!,
        userId: userId!,
        transcript: messagesRef.current,
        feedbackId,
        companyName,
        role,
      });

      if (success && id) {
        router.push(`/company-interview/${interviewId}/feedback`);
      } else {
        console.error("Failed to generate company feedback");
        router.push("/");
      }
    };

    generate();
  }, [callStatus]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleCall = async () => {
    setCallStatus(CallStatus.CONNECTING);
    feedbackTriggeredRef.current = false;
    messagesRef.current = [];

    const formattedQuestions = questions
      ? questions.map((q) => `- ${q}`).join("\n")
      : "";

    await vapi.start(interviewer, {
      variableValues: { questions: formattedQuestions },
    });
  };

  const handleDisconnect = () => {
    vapi.stop(); // fires call-end → onCallEnd → sets FINISHED after 500ms
  };

  return (
    <>
      <div className="call-view">
        <div className="card-interviewer">
          <div className="avatar">
            <Image
              src="/ai-avatar.png"
              alt="profile-image"
              width={65}
              height={54}
              className="object-cover"
            />
            {isSpeaking && <span className="animate-speak" />}
          </div>
          <h3>VocPrep Interviewer</h3>
        </div>

        <div className="card-border">
          <div className="card-content">
            <Image
              src="/user-avatar.png"
              alt="profile-image"
              width={539}
              height={539}
              className="rounded-full object-cover size-[120px]"
            />
            <h3>{userName}</h3>
          </div>
        </div>
      </div>

      {messages.length > 0 && (
        <div className="transcript-border">
          <div className="transcript">
            <p
              key={lastMessage}
              className={cn(
                "transition-opacity duration-500 opacity-0",
                "animate-fadeIn opacity-100"
              )}
            >
              {lastMessage}
            </p>
          </div>
        </div>
      )}

      <div className="w-full flex justify-center">
        {callStatus !== CallStatus.ACTIVE ? (
          <button className="relative btn-call" onClick={handleCall}>
            <span
              className={cn(
                "absolute animate-ping rounded-full opacity-75",
                callStatus !== CallStatus.CONNECTING && "hidden"
              )}
            />
            <span className="relative">
              {callStatus === CallStatus.INACTIVE || callStatus === CallStatus.FINISHED
                ? "Start Interview"
                : ". . ."}
            </span>
          </button>
        ) : (
          <button className="btn-disconnect" onClick={handleDisconnect}>
            End
          </button>
        )}
      </div>
    </>
  );
};

export default CompanyAgent;
