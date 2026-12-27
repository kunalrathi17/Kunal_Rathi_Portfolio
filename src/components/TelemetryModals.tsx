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
          className="fixed inset-0 z-[80] flex items-center justify-center bg-[#09090b]/80 p-4 backdrop-blur-sm"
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
            className="relative w-full max-w-[580px] overflow-hidden rounded-[16px] border border-[#c8102e]/60 bg-[#121216] p-6 shadow-[0_24px_60px_rgba(0,0,0,0.75)]"
          >
            <div className="mb-4 flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="flex size-9 items-center justify-center rounded-[8px] bg-[#c8102e] font-mono text-[14px] font-bold text-[#f4efe6]">
                  {project.pos}
                </span>
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[#c8102e]">
                    RACE CAR TELEMETRY // {project.status}
                  </p>
                  <h3 className="font-syne text-[24px] font-bold text-[#f4efe6]">
                    {project.title}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="telemetry-btn cursor-pointer rounded-full border border-[#f2ede526] bg-[#1a1a20] px-3 py-1 font-mono text-[11px] text-[#beb6a8] hover:border-[#c8102e] hover:text-[#f4efe6]"
              >
                ESC ✕
              </button>
            </div>

            <p className="mb-4 font-sans text-[14px] leading-relaxed text-[#f4efe6]">
              {project.summary}
            </p>

            <div className="mb-5 rounded-[10px] border border-[#2c2a31] bg-[#0d0d11] p-4">
              <p className="mb-1.5 font-mono text-[10px] uppercase tracking-wider text-[#ff666b]">
                // ENGINEERING TELEMETRY NOTE
              </p>
              <p className="font-sans text-[13px] leading-relaxed text-[#beb6a8]">
                {project.telemetryNote}
              </p>
            </div>

            <div className="mb-6 flex flex-wrap gap-2">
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
                  className="telemetry-btn inline-flex items-center justify-center rounded-full bg-[#f4efe6] px-5 py-2 font-sans text-[13px] font-medium text-[#09090b] hover:shadow-[0_0_16px_rgba(244,239,230,0.3)]"
                >
                  Launch Live Build ↗
                </a>
              )}
              {project.repoUrl && (
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="telemetry-btn inline-flex items-center justify-center rounded-full border border-[#77363b] bg-[#1a1a20] px-5 py-2 font-sans text-[13px] font-medium text-[#f4efe6] hover:border-[#c8102e]"
                >
                  View GitHub Garage ↗
                </a>
              )}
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
          className="fixed inset-0 z-[80] flex items-center justify-center bg-[#09090b]/80 p-4 backdrop-blur-sm"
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
            className="w-full max-w-[620px] rounded-[16px] bg-[#f4efe6] p-6 text-[#09090b] shadow-[0_24px_60px_rgba(0,0,0,0.75)] sm:p-8"
          >
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-[11px] font-medium text-[#c8102e]">
                  SUPER LICENSE #17 // ENGINEERING DOSSIER
                </p>
                <h3 className="font-syne text-[28px] font-bold text-[#09090b]">
                  Kunal Rathi
                </h3>
                <p className="font-sans text-[13px] text-[#645d54]">
                  Computer Science Undergrad · IIIT Nagpur (2026 – 2030)
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="telemetry-btn cursor-pointer rounded-full border border-[#09090b]/20 px-3 py-1 font-mono text-[11px] text-[#09090b] hover:bg-[#09090b] hover:text-[#f4efe6]"
              >
                ESC ✕
              </button>
            </div>

            <div className="mb-6 flex flex-col gap-2.5">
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

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href="/Kunal_Rathi_Resume.pdf"
                  download="Kunal_Rathi_Resume.pdf"
                  className="telemetry-btn inline-flex cursor-pointer items-center justify-center rounded-full bg-[#09090b] px-5 py-2.5 font-sans text-[13px] font-medium text-[#f4efe6] hover:bg-[#c8102e]"
                >
                  Download Resume (PDF)
                </a>
                <a
                  href="/Kunal_Rathi_Resume.html"
                  target="_blank"
                  rel="noreferrer"
                  className="telemetry-btn inline-flex cursor-pointer items-center justify-center rounded-full border border-[#09090b]/25 px-4 py-2.5 font-sans text-[13px] font-medium text-[#09090b] hover:border-[#c8102e] hover:text-[#c8102e]"
                >
                  Preview ↗
                </a>
              </div>
              <a
                href="mailto:kunalrathi0143@gmail.com?subject=Engineering%20Opportunity%20%E2%80%94%20Kunal%20Rathi"
                className="telemetry-btn rounded-full border border-[#09090b]/25 px-5 py-2.5 font-sans text-[13px] font-medium text-[#09090b] hover:border-[#c8102e] hover:text-[#c8102e]"
              >
                Email Direct ↗
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
