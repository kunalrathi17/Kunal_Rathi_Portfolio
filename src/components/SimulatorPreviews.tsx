import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { TELEMETRY_EASE } from './MotionPrimitives';

interface PreviewProps {
  isActive: boolean;
}

function BrowserChromeHeader({
  width,
  title,
  url,
  compactUrl = false,
}: {
  width: number;
  title: string;
  url: string;
  compactUrl?: boolean;
}) {
  const addressWidth = Math.max(120, width - 67);
  const menuLeft = width - 10;

  return (
    <>
      <div
        className="absolute left-0 top-0 h-[14px] bg-[#242529]"
        style={{ width }}
      />
      <div className="absolute left-[28px] top-px h-[12px] w-[74px] rounded-[3px] bg-[#303136]" />
      <div className="absolute left-[6px] top-[4px] size-[4px]">
        <img alt="" decoding="async" loading="eager" className="block size-full" src="/assets/simulator/close-window.svg" />
      </div>
      <div className="absolute left-[13px] top-[4px] size-[4px]">
        <img alt="" decoding="async" loading="eager" className="block size-full" src="/assets/simulator/minimize-window.svg" />
      </div>
      <div className="absolute left-[20px] top-[4px] size-[4px]">
        <img alt="" decoding="async" loading="eager" className="block size-full" src="/assets/simulator/maximize-window.svg" />
      </div>
      <p className="absolute left-[34px] top-[3px] whitespace-nowrap font-sans text-[6.7px] font-semibold not-italic leading-normal text-[#e0e0e6]">
        {title}
      </p>
      <p className="absolute left-[108px] top-px whitespace-nowrap font-mono text-[9px] font-normal leading-normal text-[#a0a0a8]">
        +
      </p>
      <div
        className="absolute left-0 top-[14px] h-[13px] bg-[#282a30]"
        style={{ width }}
      />
      <p className="absolute left-[5px] top-[15px] whitespace-pre font-mono text-[8px] font-normal leading-normal text-[#b4b6bf]">
        {`‹   ›   ↻`}
      </p>
      <div
        className={`absolute left-[40px] top-[16px] h-[9px] rounded-[4px] bg-[#1a1b20] ${
          compactUrl ? 'truncate' : ''
        }`}
        style={{ width: addressWidth }}
      />
      <p className="absolute left-[46px] top-[16px] whitespace-nowrap font-mono text-[6.1px] font-normal leading-normal text-[#b8bbc5]">
        {url}
      </p>
      <p
        className="absolute top-[13px] whitespace-nowrap font-sans text-[10px] font-normal leading-normal text-[#b4b6bf]"
        style={{ left: menuLeft }}
      >
        ⋮
      </p>
    </>
  );
}

export function CampusVoicePreview({ isActive }: PreviewProps) {
  const [selectedNav, setSelectedNav] = useState(0);
  const [upvotes, setUpvotes] = useState([24, 19, 12]);
  const shouldReduce = useReducedMotion();

  const navItems = [
    { label: 'Dashboard', icon: '/assets/simulator/dashboard-icon.svg' },
    { label: 'Submissions', icon: '/assets/simulator/submissions-icon.svg' },
    { label: 'My Reports', icon: '/assets/simulator/submissions-icon.svg' },
    { label: 'Upvotes', icon: '/assets/simulator/submissions-icon.svg' },
    { label: 'Resources', icon: '/assets/simulator/submissions-icon.svg' },
  ];

  const feedCards = [
    {
      title: 'Campus Wi-Fi coverage',
      subtitle: 'Study hall connectivity',
      body: 'Students report unreliable connectivity near the main study hall.',
      badge: '/assets/simulator/category-badge-wifi.svg',
    },
    {
      title: 'Library study hours',
      subtitle: 'Extended access requested',
      body: 'Students have proposed extending evening access during exams.',
      badge: '/assets/simulator/category-badge-library.svg',
    },
    {
      title: 'Hostel maintenance',
      subtitle: 'Resolved ticket',
      body: 'Facilities confirmed completion of the repair.',
      badge: '/assets/simulator/category-badge-hostel.svg',
    },
  ];

  const handleUpvote = (idx: number, e: React.MouseEvent) => {
    if (!isActive) return;
    e.stopPropagation();
    setUpvotes((prev) => prev.map((v, i) => (i === idx ? v + 1 : v)));
  };

  return (
    <div
      className="relative h-[241px] w-[344px] overflow-hidden rounded-[6px] border border-[#34343d] bg-[#101115] shadow-[0px_5px_14px_0px_#00000066]"
      data-node-id="70:371"
    >
      <BrowserChromeHeader
        width={342}
        title="CampusVoice"
        url="campusvoice / grievance dashboard"
      />

      {/* App Toolbar */}
      <div className="absolute left-[-1px] top-[27px] h-[23px] w-[344px] bg-[#181920]" />
      <div className="absolute left-[7px] top-[34px] size-[10px]">
        <img alt="" decoding="async" loading="eager" className="block size-full" src="/assets/simulator/campusvoice-emblem.svg" />
      </div>
      <p className="absolute left-[22px] top-[33px] whitespace-nowrap font-sans text-[7.3px] font-semibold leading-normal text-[#eeeef2]">
        CampusVoice
      </p>
      <p className="absolute left-[83px] top-[34px] whitespace-nowrap font-sans text-[8.2px] font-semibold leading-normal text-[#eeeef2]">
        Grievance Dashboard
      </p>

      {/* Left Sidebar Navigation */}
      <div className="absolute left-[-1px] top-[50px] h-[180px] w-[70px] overflow-hidden bg-[#17181f]">
        <div
          className="absolute left-[4px] h-[13px] w-[61px] rounded-[2px] bg-[#262737] transition-transform duration-200"
          style={{ transform: `translate3d(0, ${5 + selectedNav * 15}px, 0)` }}
        />
        {navItems.map((item, idx) => (
          <button
            key={item.label}
            type="button"
            tabIndex={isActive ? 0 : -1}
            onClick={(e) => {
              if (!isActive) return;
              e.stopPropagation();
              setSelectedNav(idx);
            }}
            className="absolute left-0 flex h-[15px] w-full cursor-pointer items-center text-left"
            style={{ top: 5 + idx * 15 }}
          >
            <img
              alt=""
              decoding="async"
              loading="eager"
              className="absolute left-[8px] top-[5px] size-[4px]"
              src={item.icon}
            />
            <span
              className={`absolute left-[16px] top-[2px] whitespace-nowrap font-sans text-[6.5px] leading-normal ${
                selectedNav === idx ? 'font-medium text-[#f4efe6]' : 'font-normal text-[#c5c6d1]'
              }`}
            >
              {item.label}
            </span>
          </button>
        ))}
      </div>

      {/* Grievance Feed */}
      <div className="absolute left-[74px] top-[54px] h-[165px] w-[178px] overflow-hidden bg-[#111217]">
        {feedCards.map((item, idx) => (
          <div
            key={item.title}
            className="absolute left-px h-[49px] w-[176px] overflow-hidden rounded-[4px] border border-[#282a34] bg-[#1b1c24]"
            style={{ top: idx * 53 }}
          >
            <div className="absolute left-[4px] top-[5px] size-[8px]">
              <img alt="" decoding="async" loading="eager" className="block size-full" src={item.badge} />
            </div>
            <p className="absolute left-[16px] top-[4px] whitespace-nowrap font-sans text-[7.4px] font-semibold leading-normal text-[#ebeaf2]">
              {item.title}
            </p>
            <p className="absolute left-[16px] top-[15px] whitespace-nowrap font-sans text-[6.5px] font-normal leading-normal text-[#babcce]">
              {item.subtitle}
            </p>
            <p className="absolute left-[5px] top-[26px] whitespace-nowrap font-sans text-[5.1px] font-normal leading-normal text-[#a6a8b4]">
              {item.body}
            </p>
            <button
              type="button"
              tabIndex={isActive ? 0 : -1}
              onClick={(e) => handleUpvote(idx, e)}
              className="absolute left-[5px] top-[36px] cursor-pointer whitespace-pre font-mono text-[5.6px] font-normal leading-normal text-[#b8bac7] transition-colors duration-150 hover:text-[#ff5068]"
            >
              {`↑ Upvote (${upvotes[idx]})   View details`}
            </button>
          </div>
        ))}
      </div>

      {/* AI Insights Panel */}
      <div className="absolute left-[256px] top-[54px] h-[74px] w-[81px] overflow-hidden rounded-[4px] border border-[#272b37] bg-[#1a1d25] whitespace-nowrap">
        <p className="absolute left-[4px] top-[4px] font-sans text-[7.6px] font-semibold leading-normal text-[#edeef3]">
          AI Insights
        </p>
        <motion.div
          animate={
            isActive && !shouldReduce ? { opacity: [0.85, 1, 0.85] } : { opacity: 1 }
          }
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute left-[4px] top-[18px] h-[25px] w-[70px] overflow-hidden rounded-[3px] bg-[#19332e]"
        >
          <p className="absolute left-[4px] top-[4px] font-sans text-[6.3px] font-semibold leading-normal text-[#7ce8ac]">
            Duplicate check
          </p>
          <p className="absolute left-[4px] top-[13px] font-mono text-[6px] font-normal leading-normal text-[#9ad6b4]">
            98.4% match
          </p>
        </motion.div>
        <p className="absolute left-[4px] top-[52px] font-sans text-[6.3px] font-normal leading-normal text-[#b0b2c0]">
          Related reports
        </p>
      </div>

      {/* Review Queue */}
      <div className="absolute left-[256px] top-[133px] h-[50px] w-[81px] overflow-hidden rounded-[4px] border border-[#272b37] bg-[#1a1d25]">
        <p className="absolute left-[4px] top-[4px] whitespace-nowrap font-sans text-[7.4px] font-semibold leading-normal text-[#edeef3]">
          Review queue
        </p>
        <div className="absolute left-[4px] top-[26px] flex h-[13px] w-[70px] items-center justify-center rounded-[3px] bg-[#b91c3a]">
          <span className="whitespace-nowrap font-mono text-[6.4px] font-normal leading-[1] text-white">
            VIEW QUEUE
          </span>
        </div>
      </div>
    </div>
  );
}

export function PulseGridPreview({ isActive }: PreviewProps) {
  const [selectedNav, setSelectedNav] = useState(1);
  const [selectedRow, setSelectedRow] = useState<number | null>(0);
  const shouldReduce = useReducedMotion();

  const navRows = [
    { label: 'Overview', icon: '/assets/simulator/overview-icon.svg' },
    { label: 'Issues', icon: '/assets/simulator/issues-icon.svg' },
    { label: 'Deployments', icon: '/assets/simulator/overview-icon.svg' },
    { label: 'Analytics', icon: '/assets/simulator/overview-icon.svg' },
    { label: 'Projects', icon: '/assets/simulator/overview-icon.svg' },
    { label: 'Reports', icon: '/assets/simulator/overview-icon.svg' },
    { label: 'Settings', icon: '/assets/simulator/overview-icon.svg' },
  ];

  const recentIssues = [
    { issue: 'Drainage request', status: 'Verified', color: 'text-[#73d3ad]', owner: 'Field team', updated: '2 min ago' },
    { issue: 'Streetlight outage', status: 'Assigned', color: 'text-[#e4b56f]', owner: 'Civic ops', updated: '12 min ago' },
    { issue: 'Pavement repair', status: 'Reported', color: 'text-[#a1afff]', owner: 'Service desk', updated: '1 hr ago' },
    { issue: 'Waste pickup', status: 'Closed', color: 'text-[#ed8496]', owner: 'Zone lead', updated: '2 hr ago' },
  ];

  const crossStreets = [
    { top: 22, h: 39, rot: 'rotate-[20.38deg]', w: 'w-[112.009px]', src: '/assets/simulator/cross-street-1.svg' },
    { top: 36, h: 38, rot: 'rotate-[19.9deg]', w: 'w-[111.665px]', src: '/assets/simulator/cross-street-2.svg' },
    { top: 50, h: 37, rot: 'rotate-[19.41deg]', w: 'w-[111.328px]', src: '/assets/simulator/cross-street-3.svg' },
    { top: 64, h: 36, rot: 'rotate-[18.92deg]', w: 'w-[111px]', src: '/assets/simulator/cross-street-4.svg' },
    { top: 78, h: 35, rot: 'rotate-[18.43deg]', w: 'w-[110.68px]', src: '/assets/simulator/cross-street-5.svg' },
    { top: 92, h: 34, rot: 'rotate-[17.94deg]', w: 'w-[110.368px]', src: '/assets/simulator/cross-street-6.svg' },
    { top: 106, h: 33, rot: 'rotate-[17.45deg]', w: 'w-[110.064px]', src: '/assets/simulator/cross-street-7.svg' },
  ];

  return (
    <div
      className="relative h-[252px] w-[428px] overflow-hidden rounded-[6px] border border-[#34343d] bg-[#101115] shadow-[0px_5px_14px_0px_#00000066]"
      data-node-id="70:237"
    >
      <BrowserChromeHeader
        width={426}
        title="PulseGrid"
        url="pulsegrid-umber.vercel.app"
      />

      {/* App Toolbar */}
      <div className="absolute left-0 top-[27px] h-[24px] w-[426px] bg-[#14151b]" />
      <div className="absolute left-[9px] top-[36px] size-[6px]">
        <img alt="" decoding="async" loading="eager" className="block size-full" src="/assets/simulator/pulsegrid-brand.svg" />
      </div>
      <p className="absolute left-[21px] top-[32px] whitespace-nowrap font-sans text-[9px] font-semibold leading-normal text-[#f2f2f4]">
        PulseGrid
      </p>
      <div className="absolute left-[314px] top-[32px] h-[13px] w-[73.5px] overflow-hidden rounded-[3px] bg-[#252631]">
        <p className="absolute left-[5px] top-[2px] whitespace-nowrap font-mono text-[6.8px] font-normal leading-normal text-[#c5c5cf]">
          CIVIC DASHBOARD
        </p>
      </div>
      <div className="absolute left-[410px] top-[33px] size-[10px]">
        <img alt="" decoding="async" loading="eager" className="block size-full" src="/assets/simulator/pulsegrid-profile.svg" />
      </div>
      <div className="absolute left-0 top-[50px] h-px w-[426px] bg-[#2b2d35]" />

      {/* Left Sidebar Navigation */}
      <div className="absolute left-0 top-[51px] h-[199px] w-[75px] overflow-hidden bg-[#16171d]">
        <div
          className="absolute left-[4px] h-[13px] w-[66px] rounded-[2px] bg-[#301c24] transition-transform duration-200"
          style={{ transform: `translate3d(0, ${9 + selectedNav * 15}px, 0)` }}
        />
        <div
          className="absolute left-[4px] h-[13px] w-px bg-[#ed3452] transition-transform duration-200"
          style={{ transform: `translate3d(0, ${9 + selectedNav * 15}px, 0)` }}
        />
        {navRows.map((row, idx) => {
          const active = selectedNav === idx;
          return (
            <button
              key={row.label}
              type="button"
              tabIndex={isActive ? 0 : -1}
              onClick={(e) => {
                if (!isActive) return;
                e.stopPropagation();
                setSelectedNav(idx);
              }}
              className="absolute left-0 flex h-[15px] w-full cursor-pointer items-center text-left"
              style={{ top: 9 + idx * 15 }}
            >
              <img
                alt=""
                decoding="async"
                loading="eager"
                className="absolute left-[8px] top-[4px] size-[4px]"
                src={row.icon}
              />
              <span
                className={`absolute left-[16px] top-[1px] whitespace-nowrap font-sans text-[6.8px] leading-normal ${
                  active ? 'text-[#fd6075]' : 'text-[#9396a4]'
                }`}
              >
                {row.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Response Telemetry Chart */}
      <div className="absolute left-[82px] top-[58px] h-[61px] w-[227px] overflow-hidden rounded-[4px] border border-[#272932] bg-[#18191f]">
        <p className="absolute left-[6px] top-[4px] whitespace-nowrap font-sans text-[8.5px] font-semibold leading-normal text-[#ecedf2]">
          Telemetry
        </p>
        {[
          { y: 18, val: '300', top: 15 },
          { y: 27, val: '200', top: 24 },
          { y: 36, val: '100', top: 33 },
          { y: 45, val: '0', top: 42 },
        ].map((g) => (
          <div key={g.val}>
            <div className="absolute left-[25px] h-px w-[193px] bg-[#252733]" style={{ top: g.y }} />
            <p
              className="absolute left-[5px] whitespace-nowrap font-mono text-[5.2px] leading-normal text-[#9092a0]"
              style={{ top: g.top }}
            >
              {g.val}
            </p>
          </div>
        ))}
        {Array.from({ length: 10 }, (_, i) => (
          <div
            key={i}
            className="absolute top-[17px] h-[30px] w-px bg-[#22242d]"
            style={{ left: 28 + i * 20 }}
          />
        ))}
        <div className="absolute left-[24px] top-[16px] h-[35px] w-[211px]">
          <img alt="" decoding="async" loading="eager" className="block size-full" src="/assets/simulator/response-area.svg" />
        </div>
        <motion.div
          initial={false}
          animate={
            isActive && !shouldReduce
              ? { opacity: [0.78, 1, 0.78] }
              : { opacity: 1 }
          }
          transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute left-[24px] top-[16px] h-[34px] w-[211px]"
        >
          <img alt="" decoding="async" loading="eager" className="block size-full" src="/assets/simulator/response-curve.svg" />
        </motion.div>
        <p className="absolute left-[28px] top-[48px] whitespace-pre font-mono text-[5.6px] leading-normal text-[#a0a2ac]">
          {`12:00     12:20     12:40     13:00     13:20`}
        </p>
      </div>

      {/* Issue States Legend */}
      <div className="absolute left-[82px] top-[124px] h-[25px] w-[227px] overflow-hidden rounded-[4px] border border-[#272932] bg-[#18191f]">
        <p className="absolute left-[5px] top-[2px] whitespace-nowrap font-sans text-[7.2px] font-semibold leading-normal text-[#ececf1]">
          Issue States
        </p>
        {[
          { left: 6, labelLeft: 13, label: 'Reported', src: '/assets/simulator/swatch-reported.svg' },
          { left: 61, labelLeft: 68, label: 'Verified', src: '/assets/simulator/swatch-verified.svg' },
          { left: 116, labelLeft: 123, label: 'Assigned', src: '/assets/simulator/swatch-assigned.svg' },
          { left: 171, labelLeft: 178, label: 'Closed', src: '/assets/simulator/swatch-closed.svg' },
        ].map((item) => (
          <div key={item.label}>
            <div className="absolute top-[14px] size-[4px]" style={{ left: item.left }}>
              <img alt="" decoding="async" loading="eager" className="block size-full" src={item.src} />
            </div>
            <p
              className="absolute top-[11px] whitespace-nowrap font-sans text-[5.9px] leading-normal text-[#b5b7c1]"
              style={{ left: item.labelLeft }}
            >
              {item.label}
            </p>
          </div>
        ))}
      </div>

      {/* Recent Issue Table */}
      <div className="absolute left-[82px] top-[154px] h-[88px] w-[227px] overflow-hidden rounded-[4px] border border-[#272932] bg-[#18191f]">
        <p className="absolute left-[6px] top-[4px] whitespace-nowrap font-sans text-[8.2px] font-semibold leading-normal text-[#e9e9ee]">
          Recent Issues
        </p>
        <p className="absolute left-[169px] top-[4px] whitespace-nowrap font-mono text-[6px] leading-normal text-[#f3637a]">
          + NEW ISSUE
        </p>
        <div className="absolute left-0 top-[16px] h-[13px] w-[225px] bg-[#20222a]" />
        <p className="absolute left-[6px] top-[19px] font-sans text-[6.3px] text-[#aeb0bc]">Issue</p>
        <p className="absolute left-[81px] top-[19px] font-sans text-[6.3px] text-[#aeb0bc]">Status</p>
        <p className="absolute left-[132px] top-[19px] font-sans text-[6.3px] text-[#aeb0bc]">Owner</p>
        <p className="absolute left-[179px] top-[19px] font-sans text-[6.3px] text-[#aeb0bc]">Updated</p>

        {recentIssues.map((row, idx) => {
          const topBase = 31 + idx * 13;
          const highlighted = selectedRow === idx;
          return (
            <button
              key={row.issue}
              type="button"
              tabIndex={isActive ? 0 : -1}
              onClick={(e) => {
                if (!isActive) return;
                e.stopPropagation();
                setSelectedRow(idx);
              }}
              className={`absolute left-0 h-[13px] w-full cursor-pointer text-left transition-colors duration-150 ${
                highlighted ? 'bg-[#ffffff08]' : ''
              }`}
              style={{ top: topBase - 2 }}
            >
              <p className="absolute left-[6px] top-[2px] whitespace-nowrap font-sans text-[6.1px] text-[#aeb1bf]">
                {row.issue}
              </p>
              <p className={`absolute left-[81px] top-[2px] whitespace-nowrap font-sans text-[6.1px] ${row.color}`}>
                {row.status}
              </p>
              <p className="absolute left-[132px] top-[2px] whitespace-nowrap font-sans text-[6.1px] text-[#aeb1bf]">
                {row.owner}
              </p>
              <p className="absolute left-[179px] top-[2px] whitespace-nowrap font-sans text-[6.1px] text-[#aeb1bf]">
                {row.updated}
              </p>
              <div className="absolute bottom-0 left-[2px] h-px w-[220px] bg-[#282a35]" />
            </button>
          );
        })}
      </div>

      {/* Live Issue Map */}
      <div className="absolute left-[314px] top-[58px] h-[106px] w-[105px] overflow-hidden rounded-[4px] border border-[#30343d] bg-[#1d242d]">
        <div className="absolute left-0 top-0 h-[15px] w-[103px] bg-[#191a21]" />
        <p className="absolute left-[4px] top-[3px] whitespace-nowrap font-sans text-[8px] font-semibold leading-normal text-[#f1f1f4]">
          Live Map
        </p>
        <p className="absolute left-[81px] top-[4px] whitespace-nowrap font-mono text-[5.7px] leading-normal text-[#f55c73]">
          LIVE
        </p>
        {Array.from({ length: 10 }, (_, idx) => (
          <div
            key={idx}
            className="absolute top-[16px] flex h-[84px] w-[43px] items-center justify-center"
            style={{ left: -27 + idx * 15 }}
          >
            <div className="-rotate-[62.89deg] flex-none">
              <div className="relative h-0 w-[94.366px]">
                <img
                  alt=""
                  decoding="async"
                  loading="eager"
                  className="absolute inset-[-1px_0_0_0] block max-w-none"
                  src="/assets/simulator/northbound-street.svg"
                />
              </div>
            </div>
          </div>
        ))}
        {crossStreets.map((street, idx) => (
          <div
            key={idx}
            className="absolute left-[-1px] flex w-[105px] items-center justify-center"
            style={{ top: street.top, height: street.h }}
          >
            <div className={`flex-none ${street.rot}`}>
              <div className={`relative h-0 ${street.w}`}>
                <img
                  alt=""
                  decoding="async"
                  loading="eager"
                  className="absolute inset-[-1px_0_0_0] block max-w-none"
                  src={street.src}
                />
              </div>
            </div>
          </div>
        ))}
        <motion.div
          animate={
            isActive && !shouldReduce ? { scale: [1, 1.35, 1], opacity: [0.85, 1, 0.85] } : undefined
          }
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute left-[46px] top-[54px] size-[8px]"
        >
          <img alt="" decoding="async" loading="eager" className="absolute inset-[-100%] block max-w-none" src="/assets/simulator/issue-loc-1.svg" />
        </motion.div>
        <div className="absolute left-[49px] top-[57px] size-[2px]">
          <img alt="" decoding="async" loading="eager" className="block size-full" src="/assets/simulator/pin-center.svg" />
        </div>
        <div className="absolute left-[70px] top-[36px] size-[5px]">
          <img alt="" decoding="async" loading="eager" className="absolute inset-[-160%] block max-w-none" src="/assets/simulator/issue-loc-2.svg" />
        </div>
        <div className="absolute left-[89px] top-[47px] size-[5px]">
          <img alt="" decoding="async" loading="eager" className="absolute inset-[-160%] block max-w-none" src="/assets/simulator/issue-loc-3.svg" />
        </div>
        <div className="absolute left-[22px] top-[82px] size-[5px]">
          <img alt="" decoding="async" loading="eager" className="absolute inset-[-160%] block max-w-none" src="/assets/simulator/issue-loc-4.svg" />
        </div>
      </div>

      {/* Deployment Activity */}
      <div className="absolute left-[314px] top-[170px] h-[68px] w-[105px] overflow-hidden rounded-[4px] border border-[#272932] bg-[#18191f]">
        <p className="absolute left-[5px] top-[4px] whitespace-nowrap font-sans text-[7.2px] font-semibold leading-normal text-[#dedee7]">
          Deployment activity
        </p>
        <div className="absolute left-[5px] top-[21px] size-[4px]">
          <img alt="" decoding="async" loading="eager" className="block size-full" src="/assets/simulator/signal-service.svg" />
        </div>
        <p className="absolute left-[13px] top-[18px] whitespace-nowrap font-sans text-[6.6px] text-[#aeb0bb]">
          Issue service
        </p>
        <div className="absolute left-[5px] top-[34px] size-[4px]">
          <img alt="" decoding="async" loading="eager" className="block size-full" src="/assets/simulator/signal-service.svg" />
        </div>
        <p className="absolute left-[13px] top-[31px] whitespace-nowrap font-sans text-[6.6px] text-[#aeb0bb]">
          Web dashboard
        </p>
        <div className="absolute left-[5px] top-[47px] size-[4px]">
          <img alt="" decoding="async" loading="eager" className="block size-full" src="/assets/simulator/signal-worker.svg" />
        </div>
        <p className="absolute left-[13px] top-[44px] whitespace-nowrap font-sans text-[6.6px] text-[#aeb0bb]">
          Worker queue
        </p>
      </div>
    </div>
  );
}

export function LinkVaultPreview({ isActive }: PreviewProps) {
  const [activeRow, setActiveRow] = useState(0);
  const rows = [
    { title: 'Design references', tag: 'DESIGN', dot: '/assets/simulator/saved-dot-1.svg' },
    { title: 'Developer resources', tag: 'TOOLS', dot: '/assets/simulator/saved-dot-2.svg' },
    { title: 'Reading list', tag: 'READING', dot: '/assets/simulator/saved-dot-3.svg' },
  ];

  return (
    <div className="relative h-[186px] w-[365px]">
      {/* Laptop Display Shell */}
      <div className="absolute left-[32px] top-0 h-[181px] w-[301px] overflow-hidden rounded-[11px] border border-[#424856] bg-[#090a10] shadow-[0px_5px_13px_0px_#00000091]">
        <div className="absolute left-[148px] top-[2px] size-[3px]">
          <img alt="" decoding="async" loading="eager" className="block size-full" src="/assets/simulator/webcam.svg" />
        </div>
        <div className="absolute left-[6px] top-[9px] h-[161px] w-[287px] overflow-hidden rounded-[6px] border border-[#34343d] bg-[#101115] shadow-[0px_5px_14px_0px_#00000066]">
          <BrowserChromeHeader
            width={285}
            title="LinkVault"
            url="linkvault / personal resource vault"
          />
          <div className="absolute left-0 top-[27px] h-[132px] w-[285px] overflow-hidden bg-[#111a29]">
            {Array.from({ length: 16 }, (_, c) => (
              <div
                key={`c-${c}`}
                className="absolute top-0 h-[132px] w-px bg-[#182237]"
                style={{ left: c * 18 }}
              />
            ))}
            {Array.from({ length: 8 }, (_, r) => (
              <div
                key={`r-${r}`}
                className="absolute left-0 h-px w-[285px] bg-[#182237]"
                style={{ top: r * 18 }}
              />
            ))}
            <p className="absolute left-[104px] top-[9px] whitespace-nowrap font-sans text-[14px] font-semibold text-[#eff2fb]">
              LINKVAULT
            </p>
            <div className="absolute left-[61px] top-[32px] h-[19px] w-[164px] overflow-hidden rounded-[5px] border border-[#e63856] bg-[#111a2a] shadow-[0px_0px_11px_0px_#e7234861]">
              <div className="absolute left-[7px] top-[6px] size-[5px]">
                <img alt="" decoding="async" loading="eager" className="block size-full" src="/assets/simulator/search-lens.svg" />
              </div>
              <p className="absolute left-[17px] top-[3px] whitespace-nowrap font-sans text-[8px] text-[#c5d4e7]">
                Search your vault…
              </p>
              <p className="absolute left-[141px] top-[3px] whitespace-nowrap font-mono text-[7px] text-[#a3b4ca]">
                ⌘ K
              </p>
            </div>
            {rows.map((item, idx) => (
              <button
                key={item.title}
                type="button"
                tabIndex={isActive ? 0 : -1}
                onClick={(e) => {
                  if (!isActive) return;
                  e.stopPropagation();
                  setActiveRow(idx);
                }}
                className={`absolute left-[61px] h-[16px] w-[164px] cursor-pointer overflow-hidden rounded-[3px] border text-left transition-colors duration-150 ${
                  activeRow === idx
                    ? 'border-[#e63856]/75 bg-[#222f49]'
                    : 'border-[#26344b] bg-[#182337]'
                }`}
                style={{ top: 58 + idx * 20 }}
              >
                <div className="absolute left-[5px] top-[5px] size-[4px]">
                  <img alt="" decoding="async" loading="eager" className="block size-full" src={item.dot} />
                </div>
                <p className="absolute left-[14px] top-[2px] whitespace-nowrap font-sans text-[7.3px] text-[#dde6f2]">
                  {item.title}
                </p>
                <p className="absolute left-[122px] top-[2px] whitespace-nowrap font-mono text-[5.8px] text-[#9cadc6]">
                  {item.tag}
                </p>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Laptop Aluminum Base */}
      <div className="absolute left-0 top-[179px] h-[7px] w-[365px] rounded-[3px] bg-gradient-to-b from-[#323742] to-[#a0a4ab]" />
      <div className="absolute left-[155px] top-[179px] h-[3px] w-[54px] rounded-[2px] bg-[#252b35]" />
    </div>
  );
}

export function F1PaddockPreview({ isActive }: PreviewProps) {
  const [selectedSector, setSelectedSector] = useState(1);
  const sectors = [
    { num: '01', title: 'Selected work' },
    { num: '02', title: 'Race telemetry' },
    { num: '03', title: 'About the driver' },
  ];

  return (
    <div className="relative h-[219px] w-[352px] overflow-hidden rounded-[6px] border border-[#34343d] bg-[#101115] shadow-[0px_5px_14px_0px_#00000066]">
      <BrowserChromeHeader width={350} title="F1 Paddock" url="f1-paddock" />
      <div className="absolute left-0 top-[27px] h-[171px] w-[350px] overflow-hidden bg-gradient-to-b from-[#281421] to-[#10131d] whitespace-nowrap">
        <p className="absolute left-[19px] top-[16px] font-mono text-[8px] text-[#f95b73]">
          {`04 // RACE ENGINEER PORTFOLIO`}
        </p>
        <p className="absolute left-[19px] top-[37px] font-sans text-[24px] font-semibold leading-normal text-[#f2f3f8]">
          ENTER THE PADDOCK
        </p>
        <p className="absolute left-[20px] top-[72px] font-sans text-[9px] text-[#aeb2c2]">
          A Formula 1–themed portfolio.
        </p>
        {sectors.map((sec, idx) => (
          <button
            key={sec.num}
            type="button"
            tabIndex={isActive ? 0 : -1}
            onClick={(e) => {
              if (!isActive) return;
              e.stopPropagation();
              setSelectedSector(idx);
            }}
            className={`absolute top-[103px] h-[42px] w-[101px] cursor-pointer overflow-hidden rounded-[4px] border text-left transition-colors duration-150 ${
              selectedSector === idx
                ? 'border-[#f95b73] bg-[#2a1929]'
                : 'border-[#353645] bg-[#1e202c]'
            }`}
            style={{ left: 19 + idx * 109 }}
          >
            <p className="absolute left-[5px] top-[5px] font-mono text-[9px] text-[#f86980]">
              {sec.num}
            </p>
            <p className="absolute left-[5px] top-[22px] font-sans text-[8.4px] font-semibold text-[#dce0ea]">
              {sec.title}
            </p>
          </button>
        ))}
      </div>
    </div>
  );
}

export function ESummitPreview({ isActive }: PreviewProps) {
  const [selectedStage, setSelectedStage] = useState(1);
  const stages = [
    { num: '01', title: 'Build timeline' },
    { num: '02', title: 'Deployment stages' },
    { num: '03', title: 'Migration status' },
  ];

  return (
    <div className="relative h-[219px] w-[352px] overflow-hidden rounded-[6px] border border-[#34343d] bg-[#101115] shadow-[0px_5px_14px_0px_#00000066]">
      <BrowserChromeHeader width={350} title="E-Summit" url="e-summit" />
      <div className="absolute left-0 top-[27px] h-[171px] w-[350px] overflow-hidden bg-gradient-to-b from-[#281421] to-[#10131d] whitespace-nowrap">
        <p className="absolute left-[19px] top-[16px] font-mono text-[8px] text-[#f95b73]">
          {`05 // E-SUMMIT WEBSITE`}
        </p>
        <p className="absolute left-[19px] top-[37px] font-sans text-[24px] font-semibold leading-normal text-[#f2f3f8]">
          E-SUMMIT
        </p>
        <p className="absolute left-[20px] top-[72px] font-sans text-[9px] text-[#aeb2c2]">
          Release and migration overview.
        </p>
        {stages.map((st, idx) => (
          <motion.button
            key={st.num}
            type="button"
            tabIndex={isActive ? 0 : -1}
            onClick={(e) => {
              if (!isActive) return;
              e.stopPropagation();
              setSelectedStage(idx);
            }}
            transition={{ duration: 0.2, ease: TELEMETRY_EASE }}
            className={`absolute top-[103px] h-[42px] w-[101px] cursor-pointer overflow-hidden rounded-[4px] border text-left transition-colors duration-150 ${
              selectedStage === idx
                ? 'border-[#f95b73] bg-[#2a1929]'
                : 'border-[#353645] bg-[#1e202c]'
            }`}
            style={{ left: 19 + idx * 109 }}
          >
            <p className="absolute left-[5px] top-[5px] font-mono text-[9px] text-[#f86980]">
              {st.num}
            </p>
            <p className="absolute left-[5px] top-[22px] font-sans text-[8.4px] font-semibold text-[#dce0ea]">
              {st.title}
            </p>
          </motion.button>
        ))}
      </div>
    </div>
  );
}
