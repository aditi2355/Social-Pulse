"use client";

import { FormEvent, KeyboardEvent, useEffect, useRef, useState } from "react";
import { DemoShell } from "@/components/demo/DemoShell";
import { ChatWindow } from "@/components/chat/ChatWindow";
import { SuggestedPrompts } from "@/components/chat/SuggestedPrompts";
import { StreamingMessage } from "@/components/chat/StreamingMessage";
import { Button } from "@/components/ui/Button";
import { DemoModeBanner } from "@/components/ui/DemoModeBanner";
import { demoChatSeedMessages, demoPromptReplies } from "@/lib/demo-data";

type DemoChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export default function DemoChatPage() {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [messages, setMessages] = useState<DemoChatMessage[]>([...demoChatSeedMessages]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState("");
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    viewportRef.current?.scrollTo({ top: viewportRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, streaming]);

  function buildReply(prompt: string): string {
    if (demoPromptReplies[prompt]) {
      return demoPromptReplies[prompt];
    }

    return "In the public demo, I can still help you think through content strategy: focus on the metric that matters most for the goal of the post, repurpose what already performs, and test one change at a time.";
  }

  function sendMessage(nextMessage: string) {
    if (!nextMessage.trim() || isSending) {
      return;
    }

    const trimmed = nextMessage.trim();
    setMessages((current) => [...current, { role: "user", content: trimmed }]);
    setInput("");
    setStreaming("Thinking through your demo analytics...");
    setIsSending(true);

    window.setTimeout(() => {
      const reply = buildReply(trimmed);
      setStreaming("");
      setMessages((current) => [...current, { role: "assistant", content: reply }]);
      setIsSending(false);
    }, 700);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    sendMessage(input);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendMessage(input);
    }
  }

  return (
    <DemoShell title="AI Chat Demo">
      <div className="flex h-[calc(100vh-10rem)] flex-col">
        <DemoModeBanner storageKey="public-demo-banner-chat" />
        {messages.length <= 1 ? <SuggestedPrompts onPick={(value) => setInput(value)} /> : null}
        <div ref={viewportRef} className="flex-1 overflow-hidden">
          <ChatWindow messages={messages} />
        </div>
        {streaming ? (
          <div className="mt-4">
            <StreamingMessage content={streaming} />
          </div>
        ) : null}
        <form className="mt-4 flex gap-3" onSubmit={handleSubmit}>
          <textarea
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask the demo assistant about growth, ideas, or content strategy..."
            className="min-h-[56px] flex-1 rounded-md border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-brand dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
          <Button type="submit" disabled={isSending}>
            {isSending ? "Sending..." : "Send"}
          </Button>
        </form>
      </div>
    </DemoShell>
  );
}
