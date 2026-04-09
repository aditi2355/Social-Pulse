"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";

export function DraftModal({
  open,
  onClose,
  draft,
  suggestedPlatforms,
  suggestedHashtags
}: {
  open: boolean;
  onClose: () => void;
  draft: string;
  suggestedPlatforms: string[];
  suggestedHashtags: string[];
}) {
  const [value, setValue] = useState(draft);

  useEffect(() => {
    setValue(draft);
  }, [draft]);

  return (
    <Modal open={open} onClose={onClose}>
      <h2 className="text-xl font-bold">AI Draft</h2>
      <div className="mt-4 flex flex-wrap gap-2">
        {suggestedPlatforms.map((platform) => (
          <span key={platform} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
            {platform}
          </span>
        ))}
      </div>
      <textarea
        className="mt-4 h-64 w-full rounded-lg border border-slate-200 p-4"
        value={value}
        onChange={(event) => setValue(event.target.value)}
      />
      <div className="mt-4 flex flex-wrap gap-2">
        {suggestedHashtags.map((tag) => (
          <span key={tag} className="rounded-full bg-sky-50 px-3 py-1 text-xs font-medium text-sky-700">
            {tag}
          </span>
        ))}
      </div>
      <div className="mt-4 flex justify-end gap-3">
        <Button className="bg-slate-700 hover:bg-slate-800" onClick={onClose}>
          Close
        </Button>
        <Button onClick={() => navigator.clipboard.writeText(value)}>Copy</Button>
      </div>
    </Modal>
  );
}
