"use client";

import { LoaderCircle, Sparkles } from "lucide-react";

export default function WebsiteAiFieldAction({
  label,
  isGenerating,
  disabled,
  onClick,
}: {
  label: string;
  isGenerating: boolean;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      aria-label={`Generate ${label} with Google Gemini; website and page context is sent to Google`}
      className="website-ai-field-action"
      disabled={disabled || isGenerating}
      onClick={onClick}
      title={`Generate ${label} with Google Gemini; website and page context is sent to Google`}
      type="button"
    >
      {isGenerating
        ? <LoaderCircle className="website-creation-spinner" size={12} />
        : <Sparkles size={12} />}
      {isGenerating ? "Generating" : "AI"}
    </button>
  );
}
