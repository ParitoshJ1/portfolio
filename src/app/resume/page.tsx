import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Download, ExternalLink, FileText } from "lucide-react";
import { DeepSpaceBackgroundClient } from "@/components/DeepSpaceBackgroundClient";
import { portfolioData } from "@/data/portfolio";

export const metadata: Metadata = {
  title: `Resume — ${portfolioData.personal.name}`,
  description: `One-page resume for ${portfolioData.personal.name} — ${portfolioData.personal.degree} at ${portfolioData.personal.institution}.`,
};

export default function ResumePage() {
  const { personal } = portfolioData;

  return (
    <div className="relative min-h-screen bg-background text-primary">
      {/* Subtle Deep-Field Background Matching Portfolio */}
      <DeepSpaceBackgroundClient />

      <div className="relative z-10">
        {/* Top Action Bar */}
        <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-[#020308]/80 backdrop-blur-md">
          <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-4 px-6 py-4">
            <div className="flex flex-col gap-1">
              <Link
                href="/"
                className="group inline-flex w-fit items-center gap-1.5 font-mono text-xs text-secondary transition-colors hover:text-primary"
              >
                <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-0.5" />
                <span>Back to Portfolio</span>
              </Link>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="font-display text-xl font-bold tracking-tight text-primary sm:text-2xl">
                  Resume — {personal.name}
                </h1>
                <span className="rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-accent">
                  One-Page PDF
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href={personal.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-1.5 rounded-xl border border-white/[0.1] bg-white/[0.03] px-4 py-2.5 font-mono text-xs font-medium text-primary transition-all duration-200 hover:-translate-y-0.5 hover:border-white/25 hover:bg-white/[0.06]"
              >
                <span>Open in New Tab</span>
                <ExternalLink className="h-3.5 w-3.5 text-accent transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>

              <a
                href={personal.resumeUrl}
                download={personal.resumeDownloadName}
                className="group inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 font-mono text-xs font-semibold text-[#020308] transition-all duration-200 hover:-translate-y-0.5 hover:bg-white"
              >
                <Download className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-y-0.5" />
                <span>Download PDF</span>
              </a>
            </div>
          </div>
        </header>

        {/* Embedded PDF Viewer */}
        <main className="mx-auto max-w-4xl px-6 py-8 sm:py-10">
          <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#080A10]/70 shadow-2xl shadow-black/60 backdrop-blur-md">
            <iframe
              src={`${personal.resumeUrl}#view=FitH`}
              title={`${personal.name} Resume`}
              className="hidden h-[82vh] min-h-[620px] w-full sm:block"
            />

            {/* Clean Mobile Fallback (many mobile browsers block/truncate inline PDF iframes) */}
            <div className="flex flex-col items-center justify-center px-6 py-14 text-center sm:hidden">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-accent/35 bg-accent/10">
                <FileText className="h-6 w-6 text-accent" />
              </div>
              <h2 className="mt-4 font-display text-xl font-bold text-primary">
                {personal.name} — Resume
              </h2>
              <p className="mt-2 max-w-[34ch] text-sm leading-relaxed text-secondary">
                Mobile browsers render PDFs best natively. Open it in a new tab
                or download the PDF directly.
              </p>
              <div className="mt-6 flex flex-col gap-3 w-full max-w-xs">
                <a
                  href={personal.resumeUrl}
                  download={personal.resumeDownloadName}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-[#020308]"
                >
                  <Download className="h-4 w-4" />
                  <span>Download PDF</span>
                </a>
                <a
                  href={personal.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/[0.1] bg-white/[0.03] px-5 py-3 text-sm font-medium text-primary"
                >
                  <ExternalLink className="h-4 w-4 text-accent" />
                  <span>Open in New Tab</span>
                </a>
              </div>
            </div>
          </div>

          <p className="mt-4 text-center font-mono text-[11px] text-secondary/75">
            Trouble viewing inline?{" "}
            <a
              href={personal.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent underline decoration-accent/40 underline-offset-2 hover:text-primary"
            >
              Open the PDF directly
            </a>{" "}
            or{" "}
            <a
              href={personal.resumeUrl}
              download={personal.resumeDownloadName}
              className="text-accent underline decoration-accent/40 underline-offset-2 hover:text-primary"
            >
              download {personal.resumeDownloadName}
            </a>
            .
          </p>
        </main>
      </div>
    </div>
  );
}
