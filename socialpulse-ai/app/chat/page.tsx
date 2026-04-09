"use client";

import { FormEvent, KeyboardEvent, useEffect, useMemo, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AppShell } from "@/components/layout/AppShell";
import { ChatWindow } from "@/components/chat/ChatWindow";
import { SuggestedPrompts } from "@/components/chat/SuggestedPrompts";
import { StreamingMessage } from "@/components/chat/StreamingMessage";
import { Button } from "@/components/ui/Button";
import { DemoModeBanner } from "@/components/ui/DemoModeBanner";
import { ErrorState } from "@/components/ui/ErrorState";
import { Skeleton } from "@/components/ui/Skeleton";
import { apiClient } from "@/lib/client/apiClient";

type ChatMessage = { role: "user" | "assistant"; content: string };

export default function ChatPage() {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const queryClient = useQueryClient();
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [composerError, setComposerError] = useState<string | null>(null);
  const [dataMode, setDataMode] = useState<"mock" | "live">("mock");
  const sessionId = useMemo(() => crypto.randomUUID(), []);
  const historyQuery = useQuery({
    queryKey: ["chat-history"],
    queryFn: () => apiClient<{ messages: ChatMessage[]; dataMode: "mock" | "live" }>("/api/ai/chat/history")
  });
  const messages = useMemo(() => historyQuery.data?.messages ?? [], [historyQuery.data?.messages]);

  useEffect(() => {
    if (historyQuery.data?.dataMode) {
      setDataMode(historyQuery.data.dataMode);
    }
  }, [historyQuery.data?.dataMode]);

  useEffect(() => {
    viewportRef.current?.scrollTo({ top: viewportRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, streaming]);

  async function sendMessage(nextMessage: string): Promise<void> {
    if (!nextMessage.trim()) {
      return;
    }

    const nextMessages = [...messages, { role: "user" as const, content: nextMessage }];
    setInput("");
    setStreaming("");
    setIsSending(true);
    setComposerError(null);

    queryClient.setQueryData(["chat-history"], {
      messages: nextMessages,
      dataMode
    });

    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          sessionId,
          messages: nextMessages
        })
      });

      if (!response.ok) {
        throw new Error("Chat request failed.");
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let assistantText = "";

      while (reader) {
        const { done, value } = await reader.read();
        if (done) {
          break;
        }
        const chunk = decoder.decode(value);
        const matches = chunk
          .split("\n")
          .filter((line) => line.startsWith("data: "))
          .map((line) => line.replace("data: ", "").trim())
          .filter((line) => line !== "[DONE]")
          .map((line) => JSON.parse(line) as { chunk: string });
        if (matches.length) {
          assistantText += matches.map((match) => match.chunk).join("");
          setStreaming(assistantText);
        }
      }

      queryClient.setQueryData(["chat-history"], {
        messages: [...nextMessages, { role: "assistant", content: assistantText.trim() }],
        dataMode
      });
      setStreaming("");
    } catch (error) {
      setComposerError(error instanceof Error ? error.message : "Chat request failed.");
    } finally {
      setIsSending(false);
    }
  }

  function handleSubmit(event: FormEvent): void {
    event.preventDefault();
    void sendMessage(input);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>): void {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void sendMessage(input);
    }
  }

  return (
    <AppShell title="AI Chat">
      {dataMode === "mock" ? <DemoModeBanner storageKey="demo-banner-chat" /> : null}
      <div className="flex h-[calc(100vh-10rem)] flex-col">
        {!messages.length ? <SuggestedPrompts onPick={(value) => setInput(value)} /> : null}
        {historyQuery.isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-24 w-2/3" />
            <Skeleton className="ml-auto h-24 w-1/2" />
          </div>
        ) : historyQuery.isError ? (
          <ErrorState message={historyQuery.error.message} onRetry={() => historyQuery.refetch()} />
        ) : (
          <div ref={viewportRef} className="flex-1 overflow-hidden">
            <ChatWindow messages={messages} />
          </div>
        )}
        {streaming ? (
          <div className="mt-4">
            <StreamingMessage content={streaming} />
          </div>
        ) : null}
        {isSending && !streaming ? <StreamingMessage content="..." /> : null}
        {composerError ? <div className="mt-3"><ErrorState message={composerError} /></div> : null}
        <form className="mt-4 flex gap-3" onSubmit={handleSubmit}>
          <textarea
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask SocialPulse AI anything about your content performance..."
            className="min-h-[56px] flex-1 rounded-md border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-brand dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
          <Button type="submit" disabled={isSending}>
            {isSending ? "Sending..." : "Send"}
          </Button>
        </form>
      </div>
    </AppShell>
  );
}
