import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { SPEC_SHEET_ROWS, type ProjectItem } from '../data/portfolioData';
import { TELEMETRY_EASE } from './MotionPrimitives';

interface ProjectInspectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export function ProjectInspectModal({
  project,
  onClose,
}: ProjectInspectModalProps) {
  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-[#09090b]/80 p-3 backdrop-blur-sm sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`${project.title} telemetry inspection`}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.26, ease: TELEMETRY_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[calc(100dvh-1.5rem)] w-full max-w-[580px] flex-col overflow-hidden rounded-[16px] border border-[#c8102e]/60 bg-[#121216] p-4 shadow-[0_24px_60px_rgba(0,0,0,0.75)] sm:max-h-[calc(100dvh-2rem)] sm:p-6"
          >
            <div className="mb-4 flex shrink-0 items-start justify-between gap-3">
              <div className="flex min-w-0 flex-1 items-start gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-[8px] bg-[#c8102e] font-mono text-[14px] font-bold text-[#f4efe6]">
                  {project.pos}
                </span>
                <div className="min-w-0">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[#ff666b]">
                    {project.caseStudy?.award ?? `RACE CAR TELEMETRY // ${project.status}`}
                  </p>
                  <h3 className="break-words font-syne text-[20px] font-bold leading-tight text-[#f4efe6] sm:text-[24px]">
                    {project.title}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="telemetry-btn shrink-0 cursor-pointer whitespace-nowrap rounded-full border border-[#f2ede526] bg-[#1a1a20] px-3 py-1 font-mono text-[11px] text-[#beb6a8] hover:border-[#c8102e] hover:text-[#f4efe6]"
              >
                ESC ✕
              </button>
            </div>

            <div className="flex-1 overflow-y-auto pr-0.5">
              <p className="mb-4 font-sans text-[14px] leading-relaxed text-[#f4efe6]">
                {project.summary}
              </p>

              {project.caseStudy ? (
                <div className="mb-5 flex flex-col gap-3">
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {project.caseStudy.flow.map((item) => (
                      <div
                        key={item.step}
                        className="rounded-[10px] border border-[#2c2a31] bg-[#0d0d11] p-3"
                      >
                        <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#ff666b]">
                          {item.step} {item.label}
                        </p>
                        <p className="mt-1 font-sans text-[12.5px] leading-snug text-[#f4efe6]">
                          {item.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                  <div className="rounded-[10px] border border-[#2c2a31] bg-[#0d0d11] p-3.5">
                    <p className="mb-2 font-mono text-[10px] uppercase tracking-wider text-[#ff666b]">
                      // ENGINEERING DECISIONS &amp; OWNERSHIP
                    </p>
                    <div className="flex flex-col gap-2">
                      {project.caseStudy.specifics.map((spec) => (
                        <p key={spec.label} className="font-sans text-[12.5px] leading-relaxed text-[#beb6a8]">
                          <strong className="font-mono text-[11px] text-[#f4efe6]">{spec.label}: </strong>
                          {spec.detail}
                        </p>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="mb-5 rounded-[10px] border border-[#2c2a31] bg-[#0d0d11] p-4">
                  <p className="mb-1.5 font-mono text-[10px] uppercase tracking-wider text-[#ff666b]">
                    // ENGINEERING TELEMETRY NOTE
                  </p>
                  <p className="font-sans text-[13px] leading-relaxed text-[#beb6a8]">
                    {project.telemetryNote}
                  </p>
                </div>
              )}

              <div className="mb-5 flex flex-wrap gap-2">
                {project.stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-full border border-[#52232c] bg-[#1a1a20] px-3 py-1 font-mono text-[11px] text-[#f4efe6]"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="telemetry-btn inline-flex items-center justify-center whitespace-nowrap rounded-full bg-[#f4efe6] px-5 py-2 font-sans text-[13px] font-medium text-[#09090b] hover:shadow-[0_0_16px_rgba(244,239,230,0.3)]"
                  >
                    Launch Live Build ↗
                  </a>
                )}
                {project.repoUrl && (
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="telemetry-btn inline-flex items-center justify-center whitespace-nowrap rounded-full border border-[#77363b] bg-[#1a1a20] px-5 py-2 font-sans text-[13px] font-medium text-[#f4efe6] hover:border-[#c8102e]"
                  >
                    View GitHub Garage ↗
                  </a>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface CvModalProps {
  open: boolean;
  onClose: () => void;
}

export function CvSuperLicenseModal({ open, onClose }: CvModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-[#09090b]/80 p-3 backdrop-blur-sm sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Kunal Rathi Super License CV"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.26, ease: TELEMETRY_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[calc(100dvh-1.5rem)] w-full max-w-[620px] flex-col overflow-hidden rounded-[16px] bg-[#f4efe6] text-[#09090b] shadow-[0_24px_60px_rgba(0,0,0,0.75)] sm:max-h-[calc(100dvh-2rem)]"
          >
            <div className="flex shrink-0 items-start justify-between gap-3 border-b border-[#09090b]/10 px-4 pt-4 pb-3 sm:px-8 sm:pt-7 sm:pb-4">
              <div className="min-w-0">
                <p className="font-mono text-[11px] font-medium text-[#c8102e]">
                  SUPER LICENSE #17 // ENGINEERING DOSSIER
                </p>
                <h3 className="font-syne text-[24px] font-bold text-[#09090b] sm:text-[28px]">
                  Kunal Rathi
                </h3>
                <p className="font-sans text-[12.5px] text-[#645d54] sm:text-[13px]">
                  Computer Science Undergrad · IIIT Nagpur (2026 – 2030)
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="telemetry-btn shrink-0 cursor-pointer whitespace-nowrap rounded-full border border-[#09090b]/20 px-3 py-1 font-mono text-[11px] text-[#09090b] hover:bg-[#09090b] hover:text-[#f4efe6]"
              >
                ESC ✕
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 pt-3 pb-4 sm:px-8 sm:pt-4 sm:pb-7">
              <div className="mb-5 flex flex-col gap-2.5">
                {SPEC_SHEET_ROWS.map((row) => (
                  <div
                    key={row.label}
                    className="flex flex-wrap items-center justify-between gap-2 border-b border-[#09090b]/15 pb-2"
                  >
                    <span className="font-mono text-[10px] text-[#645d54]">
                      {row.label}
                    </span>
                    <span
                      className={`font-mono text-[11.5px] font-medium ${
                        row.isRed ? 'text-[#c8102e]' : 'text-[#09090b]'
                      }`}
                    >
                      {row.href ? (
                        <a href={row.href} target="_blank" rel="noreferrer" className="underline underline-offset-4">{row.value} ↗</a>
                      ) : row.value}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href="/Kunal_Rathi_Resume.pdf"
                    download="Kunal_Rathi_Resume.pdf"
                    className="telemetry-btn inline-flex cursor-pointer items-center justify-center whitespace-nowrap rounded-full bg-[#09090b] px-4 py-2 font-sans text-[12.5px] font-medium text-[#f4efe6] hover:bg-[#c8102e] sm:px-5 sm:py-2.5 sm:text-[13px]"
                  >
                    Download Resume (PDF)
                  </a>
                  <a
                    href="/Kunal_Rathi_Resume.html"
                    target="_blank"
                    rel="noreferrer"
                    className="telemetry-btn inline-flex cursor-pointer items-center justify-center whitespace-nowrap rounded-full border border-[#09090b]/25 px-4 py-2 font-sans text-[12.5px] font-medium text-[#09090b] hover:border-[#c8102e] hover:text-[#c8102e] sm:py-2.5 sm:text-[13px]"
                  >
                    Preview ↗
                  </a>
                </div>
                <a
                  href="mailto:kunalrathi0143@gmail.com?subject=Engineering%20Opportunity%20%E2%80%94%20Kunal%20Rathi"
                  className="telemetry-btn inline-flex items-center justify-center whitespace-nowrap rounded-full border border-[#09090b]/25 px-4 py-2 font-sans text-[12.5px] font-medium text-[#09090b] hover:border-[#c8102e] hover:text-[#c8102e] sm:px-5 sm:py-2.5 sm:text-[13px]"
                >
                  Email Direct ↗
                </a>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
