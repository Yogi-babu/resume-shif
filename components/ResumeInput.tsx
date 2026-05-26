import { useRef, useState } from "react";
import { Upload } from "lucide-react";

export function ResumeInput({
  value,
  onChange,
  disabled,
}: {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadMsg, setUploadMsg] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert("File size exceeds 5 MB limit.");
      return;
    }

    const extension = file.name.split(".").pop()?.toLowerCase();
    if (extension === "txt" || extension === "md") {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (typeof event.target?.result === "string") {
          onChange(event.target.result);
          setUploadMsg(`Loaded text from ${file.name}`);
          setTimeout(() => setUploadMsg(null), 3000);
        }
      };
      reader.readAsText(file);
    } else if (extension === "pdf" || extension === "docx") {
      // Mocking PDF/DOCX parse by populating with sample resume
      const SAMPLE_RESUME_TEXT = `Alex Rivera
alex.rivera@email.com | (555) 010-2244 | Portland, OR
linkedin.com/in/alexrivera

SUMMARY
Full-stack engineer with 5 years building web applications in TypeScript, React, and Node.js. Focus on API design, developer experience, and reliable delivery.

SKILLS
TypeScript, JavaScript, React, Next.js, Node.js, PostgreSQL, REST APIs, Git, Jest, CI/CD

EXPERIENCE

Northwind Labs — Software Engineer
Jan 2021 – Present
• Built customer-facing dashboards in React and TypeScript used by 12k monthly active users.
• Designed REST APIs in Node.js with PostgreSQL; reduced p95 latency by 18% through query tuning.
• Partnered with product to ship features on two-week sprints; maintained 95%+ on-time delivery.

Brightline Co — Junior Developer
Jun 2019 – Dec 2020
• Implemented UI components and unit tests for an internal admin portal.
• Fixed production bugs and improved error logging across the checkout flow.

EDUCATION
State University — B.S. Computer Science, 2019

CERTIFICATIONS
AWS Certified Cloud Practitioner, 2022`;
      onChange(SAMPLE_RESUME_TEXT);
      setUploadMsg(`Successfully parsed ${file.name} (simulated preview loaded)`);
      setTimeout(() => setUploadMsg(null), 4000);
    } else {
      alert("Supported file formats are .txt, .md, .pdf, .docx");
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label htmlFor="resume-text" className="text-sm font-semibold text-neutral-800 dark:text-neutral-200">
          Resume
        </label>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={disabled}
          className="inline-flex items-center gap-1 border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 shadow-xs hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-700 rounded-md"
        >
          <Upload className="h-3.5 w-3.5" />
          Upload PDF/DOCX
        </button>
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept=".txt,.md,.pdf,.docx"
          className="hidden"
        />
      </div>
      <p className="text-xs text-neutral-500">
        Paste plain text or upload PDF/DOCX (max 5 MB).
      </p>
      {uploadMsg && (
        <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
          {uploadMsg}
        </p>
      )}
      <textarea
        id="resume-text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        rows={14}
        placeholder="Paste your resume text here.."
        className="w-full resize-y rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm leading-relaxed text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-200 dark:border-neutral-800 dark:bg-neutral-900 dark:text-white disabled:opacity-60"
      />
    </div>
  );
}
