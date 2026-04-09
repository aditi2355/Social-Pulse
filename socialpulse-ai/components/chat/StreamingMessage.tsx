export function StreamingMessage({ content }: { content: string }) {
  return <div className="rounded-2xl bg-white px-4 py-3 shadow-card dark:bg-slatecard">{content || "..."}</div>;
}
