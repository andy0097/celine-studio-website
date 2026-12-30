"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { FILE_ACCEPT, fileType, MAX_FILE_BYTES, MAX_FILES } from "@/lib/leads/files";

const size = (bytes: number) => (bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`);

/** Choose or drop PDFs and photos: a dashed field, then the chosen files, each removable. Says why a file was left out. */
export default function FilePicker({ files, onChange, disabled = false }: { files: File[]; onChange: (files: File[]) => void; disabled?: boolean }) {
  const t = useTranslations("Form");
  const [problem, setProblem] = useState<string | null>(null);
  const [over, setOver] = useState(false);

  const add = (list: FileList | null) => {
    if (disabled || !list) return;
    const next = [...files];
    let why: string | null = null;
    for (const file of list) {
      if (!fileType(file.name)) why = t("filesWrongType", { file: file.name });
      else if (file.size > MAX_FILE_BYTES) why = t("filesTooBig", { file: file.name });
      else if (next.length >= MAX_FILES) why = t("filesTooMany", { count: MAX_FILES });
      else if (!next.some((f) => f.name === file.name && f.size === file.size)) next.push(file);
    }
    setProblem(why);
    onChange(next);
  };

  return (
    <div className="flex flex-col gap-space-sm">
      <label
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          add(e.dataTransfer.files);
        }}
        className={`flex cursor-pointer flex-col items-center gap-space-2xs border border-dashed border-ink/50 px-space-md py-space-lg text-center transition-colors duration-300 focus-within:outline focus-within:outline-offset-2 hover:bg-ink/5 ${over ? "bg-ink/5" : ""}`}
      >
        <span className="type-link">{t("filesAdd")}</span>
        <span className="type-label text-ink-muted">{t("filesHint")}</span>
        <input
          type="file"
          multiple
          accept={FILE_ACCEPT}
          disabled={disabled}
          className="sr-only"
          onChange={(e) => {
            add(e.target.files);
            e.target.value = "";
          }}
        />
      </label>

      {files.length > 0 && (
        <ul className="flex flex-col">
          {files.map((file, i) => (
            <li key={`${file.name}-${file.size}`} className="flex items-baseline gap-space-md border-b border-dashed border-ink/20 py-space-xs">
              <span className="type-link-list min-w-0 flex-1 truncate normal-case">{file.name}</span>
              <span className="type-label shrink-0 text-ink-muted">{size(file.size)}</span>
              <button
                type="button"
                disabled={disabled}
                aria-label={`${t("filesRemove")}: ${file.name}`}
                onClick={() => onChange(files.filter((_, n) => n !== i))}
                className="type-label shrink-0 text-ink-muted underline-offset-4 hover:text-ink hover:underline"
              >
                {t("filesRemove")}
              </button>
            </li>
          ))}
        </ul>
      )}

      {problem && (
        <p role="alert" className="type-body text-ink">
          {problem}
        </p>
      )}
    </div>
  );
}
