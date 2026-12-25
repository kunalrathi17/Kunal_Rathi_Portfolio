import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  CONTACT_CHANNELS_ROW_1,
  CONTACT_CHANNELS_ROW_2,
  RADIO_WAVEFORM_BARS,
  type ContactChannel,
} from '../data/portfolioData';
import {
  TELEMETRY_EASE,
  TelemetryReveal,
  TelemetryText,
  useOffscreenPause,
} from './MotionPrimitives';

function ContactCard({
  channel,
  index,
  onCardHover,
  onCopySuccess,
}: {
  channel: ContactChannel;
  index: number;
  onCardHover: (hovered: boolean) => void;
  onCopySuccess: (msg: string) => void;
}) {
  const handleCopy = (e: React.MouseEvent) => {
    if (!channel.copyValue) return;
    e.stopPropagation();
    navigator.clipboard?.writeText(channel.copyValue).then(() => {
      onCopySuccess(`Copied ${channel.name.toLowerCase()}: ${channel.copyValue}`);
    });
  };

  return (
    <motion.a
      href={channel.href}
      target={channel.external ? '_blank' : undefined}
      rel={channel.external ? 'noreferrer' : undefined}
      onMouseEnter={() => onCardHover(true)}
      onMouseLeave={() => onCardHover(false)}
      onClick={handleCopy}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: 0.45,
        delay: index * 0.055,
        ease: TELEMETRY_EASE,
      }}
      className={`contact-card telemetry-btn group relative flex min-h-[152px] flex-col justify-between gap-[10px] rounded-[12px] bg-[#faf7f2] px-[18px] py-[16px] ${
        channel.isFeatured
          ? 'border-[1.35px] border-[#222838] drop-shadow-[0_6px_8px_rgba(51,40,31,0.13)]'
          : 'border border-[#d9d0c5]'
      }`}
    >
      {/* Top-right corner registration mark */}
      <img
        alt=""
        aria-hidden="true"
        decoding="async"
        className="corner-mark-icon pointer-events-none absolute right-[9.3px] top-[10px] size-[14px] opacity-80"
        src="/assets/contact-corner-mark.svg"
      />

      {/* Channel Identifier */}
      <div className="flex w-full items-center gap-[12px]">
        <div
          className={`relative size-[32px] shrink-0 overflow-hidden ${
            channel.isGithubCrop ? 'rounded-[16px]' : 'rounded-[7px]'
          }`}
          style={{ background: channel.iconBg }}
        >
          <img
            alt=""
            decoding="async"
            className={
              channel.isGithubCrop
                ? 'absolute left-[-5.28px] top-[-5.28px] size-[42.56px] max-w-none'
                : 'size-full object-contain'
            }
            src={channel.iconSrc}
          />
        </div>
        <p className="font-mono text-[11px] font-normal leading-[16px] tracking-[0.12px] text-[#c8102e] sm:text-[12.5px]">
          {channel.category}
        </p>
      </div>

      {/* Channel Details */}
      <div className="flex w-full flex-col gap-[4px]">
        <p className="font-syne text-[20px] font-bold leading-[26px] tracking-[-0.32px] text-[#111116] sm:text-[22px]">
          {channel.name}
        </p>
        <div className="h-px w-full bg-[#d9d0c5] transition-colors duration-200 group-hover:bg-[#c8102e]/35" />
        <div className="flex w-full items-center justify-between gap-[8px] pt-0.5">
          <p className="truncate font-mono text-[13px] font-normal leading-[20px] text-[#111116] sm:text-[14.25px]">
            {channel.address}
          </p>
          <img
            alt=""
            aria-hidden="true"
            decoding="async"
            className="outbound-arrow-icon size-[16px] shrink-0"
            src={channel.arrowSrc}
          />
        </div>
      </div>
    </motion.a>
  );
}

export function Chapter06TeamRadio() {
  const { ref: loopRef, inView } = useOffscreenPause<HTMLElement>();
  const shouldReduce = useReducedMotion();
  const [radioHot, setRadioHot] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const handleCopyToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 2400);
  };

  return (
    <section
      id="team-radio"
      ref={loopRef}
      data-offscreen={!inView ? 'true' : 'false'}
      className="relative w-full overflow-hidden bg-[#f4efe6]"
      data-node-id="5:105"
    >
      <div className="mx-auto flex max-w-[1440px] flex-col gap-[26px] px-5 pt-14 pb-10 sm:px-10 lg:px-[112px] lg:pt-[76px] lg:pb-[38px]">
        {/* Race Control Introduction */}
        <div className="flex w-full flex-col gap-[32px] lg:gap-[45px]" data-node-id="55:77">
          <div className="flex flex-col items-start gap-[8px]" data-node-id="55:78">
            <TelemetryReveal yOffset={10}>
              <p
                className="font-mono text-[13px] font-extrabold leading-normal text-[#c8102e] sm:text-[14px]"
                data-node-id="5:106"
              >
                {`TEAM RADIO & PIT WALL`}
              </p>
            </TelemetryReveal>

            <TelemetryText
              text="Box Box — Let’s connect."
              className="font-syne text-[36px] font-bold leading-[1.08] tracking-[-1.2px] text-[#111116] sm:text-[48px] lg:text-[58px] lg:leading-[62px]"
            />

            <TelemetryReveal delay={0.14} yOffset={8}>
              <p
                className="font-mono text-[13.5px] font-normal leading-[22px] tracking-[0.12px] text-[#645d54] sm:text-[16px]"
                data-node-id="55:79"
              >
                {`RACE CONTROL // CONNECT WITH KUNAL RATHI`}
              </p>
            </TelemetryReveal>
          </div>

          {/* Pit-to-car Animated Radio Waveform (65 Bars) */}
          <div
            className="flex items-center justify-between gap-4"
            data-node-id="55:80"
          >
            <div
              className="flex h-[44px] w-full max-w-[373px] items-center gap-[2px] sm:gap-[3px]"
              data-node-id="55:81"
            >
              {RADIO_WAVEFORM_BARS.map((bar, idx) => (
                <span
                  key={idx}
                  className={`loop-anim block w-[2.5px] shrink-0 rounded-[1.4px] transition-colors duration-200 sm:w-[2.75px] ${
                    bar.bright
                      ? radioHot
                        ? 'bg-[#c8102e]'
                        : 'bg-[#e36274a3]'
                      : 'bg-[#e3627470]'
                  }`}
                  style={{
                    height: `${bar.h}px`,
                    animation:
                      shouldReduce || !inView
                        ? undefined
                        : `radioBarWave ${
                            radioHot ? 0.75 + (idx % 5) * 0.12 : 1.55 + (idx % 6) * 0.18
                          }s ease-in-out ${(idx % 11) * 0.09}s infinite`,
                  }}
                />
              ))}
            </div>

            {toastMsg && (
              <motion.span
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                className="hidden rounded-full bg-[#111116] px-3 py-1 font-mono text-[11px] text-[#f4efe6] sm:inline-block"
              >
                {toastMsg}
              </motion.span>
            )}
          </div>
        </div>

        {/* Contact Channel Grid with Blueprint & Circuit Accents */}
        <div
          className="relative w-full"
          data-node-id="55:148"
        >
          {/* Blueprint Grid */}
          <img
            alt=""
            aria-hidden="true"
            decoding="async"
            className="pointer-events-none absolute inset-0 size-full object-cover"
            src="/assets/contact-blueprint-grid.svg"
          />

          {/* Upper Circuit Accent */}
          <motion.img
            alt=""
            aria-hidden="true"
            decoding="async"
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, ease: TELEMETRY_EASE }}
            className="pointer-events-none absolute right-0 top-[-20px] hidden h-[10px] w-[254px] md:block"
            src="/assets/contact-upper-circuit.svg"
          />

          {/* Lower Circuit Accent */}
          <motion.img
            alt=""
            aria-hidden="true"
            decoding="async"
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, delay: 0.15, ease: TELEMETRY_EASE }}
            className="pointer-events-none absolute bottom-[-2px] left-[-10px] hidden h-[114px] w-[263px] md:block"
            src="/assets/contact-lower-circuit.svg"
          />

          <div className="relative z-10 flex flex-col gap-[18px]">
            <div className="grid grid-cols-1 gap-[18px] md:grid-cols-3" data-node-id="55:157">
              {CONTACT_CHANNELS_ROW_1.map((ch, idx) => (
                <ContactCard
                  key={ch.id}
                  channel={ch}
                  index={idx}
                  onCardHover={setRadioHot}
                  onCopySuccess={handleCopyToast}
                />
              ))}
            </div>

            <div className="grid grid-cols-1 gap-[18px] md:grid-cols-3" data-node-id="55:208">
              {CONTACT_CHANNELS_ROW_2.map((ch, idx) => (
                <ContactCard
                  key={ch.id}
                  channel={ch}
                  index={idx + 3}
                  onCardHover={setRadioHot}
                  onCopySuccess={handleCopyToast}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
