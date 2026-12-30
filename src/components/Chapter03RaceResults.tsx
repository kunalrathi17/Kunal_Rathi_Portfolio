import { motion } from 'motion/react';
import { PROJECTS, type ProjectItem } from '../data/portfolioData';
import {
  SpotlightSurface,
  TELEMETRY_EASE,
  TelemetryReveal,
  TelemetryText,
} from './MotionPrimitives';

interface Chapter03RaceResultsProps {
  onInspectProject: (project: ProjectItem) => void;
}

export function Chapter03RaceResults({
  onInspectProject,
}: Chapter03RaceResultsProps) {
  return (
    <section
      id="race-cars"
      className="relative w-full bg-[#09090b]"
      data-node-id="5:11"
    >
      <div className="mx-auto flex max-w-[1440px] flex-col gap-3 px-4 py-9 sm:gap-[15px] sm:px-10 sm:py-14 lg:px-16 lg:py-[80px] xl:px-[112px]">
        <TelemetryReveal yOffset={10}>
          <p
            className="font-mono text-[13px] font-extrabold leading-normal text-[#ff666b] sm:text-[14px]"
            data-node-id="5:12"
          >
            SELECTED WORK
          </p>
        </TelemetryReveal>

        <TelemetryText
          text="Race Cars // Projects"
          className="font-syne text-[32px] font-bold leading-[1.125] text-[#f4efe6] sm:text-[40px] sm:leading-[1.14] lg:text-[44px] lg:leading-[50px]"
        />

        <TelemetryReveal delay={0.12} yOffset={8}>
          <p
            className="font-mono text-[13px] font-normal leading-[21px] text-[#a6b1c0] sm:text-[14.6px]"
            data-node-id="47:301"
          >
            {`ENGINEERING SPEC SHEET `}
          </p>
        </TelemetryReveal>

        {/* Timing Tower */}
        <TelemetryReveal delay={0.16} className="mt-1 w-full">
          <div
            className="flex w-full flex-col overflow-hidden rounded-[16px] border border-[#f2ede514] bg-[#121216]"
            data-node-id="5:14"
          >
            {PROJECTS.map((project, idx) => (
              <motion.div
                key={project.pos}
                onClick={(event) => {
                  if ((event.target as Element).closest('a, button')) return;
                  onInspectProject(project);
                }}
                initial={{ opacity: 0, x: -18 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{
                  duration: 0.45,
                  delay: idx * 0.06,
                  ease: TELEMETRY_EASE,
                }}
                className="w-full cursor-pointer text-left"
              >
                <SpotlightSurface
                  className="group flex w-full flex-col justify-between gap-2.5 border-b border-[#f2ede514] bg-[#121216] px-3.5 py-3.5 transition-colors duration-200 last:border-b-0 hover:bg-[#17171d] sm:min-h-[112px] sm:flex-row sm:items-center sm:gap-4 sm:px-[24px] sm:py-[20px]"
                  glowColor="rgba(200, 16, 46, 0.13)"
                >
                  {/* Left Red Timing Line Sweep on Hover */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-0 w-[3px] origin-center scale-y-0 bg-[#c8102e] transition-transform duration-200 group-hover:scale-y-100"
                  />

                  <div className="relative z-10 flex items-start gap-3 sm:items-center sm:gap-[16px]">
                    <motion.div
                      whileHover={{ scale: 1.08 }}
                      transition={{ duration: 0.15 }}
                      className="flex size-[30px] shrink-0 items-center justify-center rounded-[7px] bg-[#c8102e] shadow-[0_0_0_rgba(200,16,46,0)] transition-shadow duration-200 group-hover:shadow-[0_0_16px_rgba(200,16,46,0.55)] sm:size-[36px] sm:rounded-[8px]"
                    >
                      <span className="font-mono text-[12.5px] font-medium leading-normal text-[#f4efe6] sm:text-[14px]">
                        {project.pos}
                      </span>
                    </motion.div>

                    <div className="flex min-w-0 flex-col gap-0.5 sm:gap-[4px]">
                      <p className="font-syne text-[17px] font-bold leading-snug text-[#f4efe6] transition-colors duration-150 group-hover:text-white sm:text-[22px] sm:leading-normal">
                        {project.title}
                      </p>
                      <p className="max-w-[680px] font-sans text-[12.5px] font-normal leading-snug text-[#beb6a8] sm:text-[14px] sm:leading-relaxed">
                        {project.summary}
                      </p>
                    </div>
                  </div>

                  <div className="relative z-10 flex shrink-0 flex-wrap items-center justify-between gap-2.5 pl-[42px] sm:flex-col sm:items-end sm:gap-[4px] sm:pl-0">
                    <p className="font-mono text-[11.5px] font-medium text-[#ff666b] sm:text-[14px]">
                      {project.status}
                    </p>
                    <button
                      type="button"
                      onClick={() => onInspectProject(project)}
                      aria-label={`Inspect ${project.title}`}
                      className="inline-flex cursor-pointer items-center gap-1 whitespace-nowrap font-mono text-[11.5px] font-normal text-[#beb6a8] transition-colors duration-150 hover:text-[#f4efe6] sm:text-[12px]"
                    >
                      <span>Inspect</span>
                      <span className="inline-block transition-transform duration-200 group-hover:translate-x-1">
                        -&gt;
                      </span>
                    </button>
                    <div className="flex flex-wrap gap-2">
                      {project.liveUrl && (
                        <a href={project.liveUrl} target="_blank" rel="noreferrer" aria-label={`Open ${project.title} live website`} className="telemetry-btn inline-flex items-center whitespace-nowrap rounded border border-[#77363b] px-2.5 py-1.5 font-mono text-[11px] text-[#f4efe6] hover:border-[#ff474c]">Live ↗</a>
                      )}
                      {project.repoUrl && (
                        <a href={project.repoUrl} target="_blank" rel="noreferrer" aria-label={`View ${project.title} GitHub repository`} className="telemetry-btn inline-flex items-center whitespace-nowrap rounded border border-[#77363b] px-2.5 py-1.5 font-mono text-[11px] text-[#f4efe6] hover:border-[#ff474c]">GitHub ↗</a>
                      )}
                    </div>
                  </div>
                </SpotlightSurface>
              </motion.div>
            ))}
          </div>
        </TelemetryReveal>
      </div>
    </section>
  );
}
