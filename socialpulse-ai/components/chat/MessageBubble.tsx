export function MessageBubble({ role, content }: { role: string; content: string }) {
  const user = role === "user";
  return (
    <div className={`flex ${user ? "justify-end" : "justify-start"}`}>
      <div className={`max-w-[80%] rounded-2xl px-4 py-3 ${user ? "bg-brand text-white" : "bg-white text-slate-800 shadow-card dark:bg-slatecard dark:text-white"}`}>
        {content}
      </div>
    </div>
  );
}
