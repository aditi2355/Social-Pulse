import { MessageBubble } from "@/components/chat/MessageBubble";

export function ChatWindow({
  messages
}: {
  messages: Array<{ role: string; content: string }>;
}) {
  return (
    <div className="flex flex-1 flex-col gap-4 overflow-y-auto rounded-xl bg-slate-50 p-4 dark:bg-slate-900/40">
      {messages.map((message, index) => (
        <MessageBubble key={`${message.role}-${index}`} role={message.role} content={message.content} />
      ))}
    </div>
  );
}
