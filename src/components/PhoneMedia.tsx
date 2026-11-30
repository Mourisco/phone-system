import { useState } from 'react';
import { Smartphone } from 'lucide-react';
import type { SvgHardwarePreset } from '../types/phone';

interface PhoneMediaProps {
  name: string;
  brand: string;
  imageUrl?: string;
  svgPreset?: SvgHardwarePreset;
  className?: string;
}

function SvgHardwareRender({ preset }: { preset: SvgHardwarePreset }) {
  switch (preset) {
    case 'iphone-pro':
      return (
        <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
          <rect x="0" y="0" width="320" height="240" fill="#F1F1EE" />
          <ellipse cx="160" cy="206" rx="74" ry="8" fill="#D6D5CE" />
          {/* Rear Titanium Chassis */}
          <rect x="78" y="26" width="94" height="174" rx="18" fill="#B6ABA0" stroke="#78716C" strokeWidth="2" />
          <rect x="83" y="31" width="84" height="164" rx="15" fill="#C9BEB3" />
          {/* Triple Pro Camera Plateau */}
          <rect x="90" y="38" width="42" height="42" rx="11" fill="#A89D92" stroke="#78716C" strokeWidth="1.2" />
          <circle cx="101" cy="49" r="7.5" fill="#18181B" stroke="#71717A" strokeWidth="1.5" />
          <circle cx="101" cy="69" r="7.5" fill="#18181B" stroke="#71716C" strokeWidth="1.5" />
          <circle cx="120" cy="59" r="7.5" fill="#18181B" stroke="#71717A" strokeWidth="1.5" />
          <circle cx="120" cy="46" r="2.8" fill="#FDE68A" />
          <circle cx="120" cy="72" r="3" fill="#27272A" />
          {/* Front Dynamic Island Display */}
          <rect x="148" y="26" width="94" height="174" rx="18" fill="#18181B" stroke="#52525B" strokeWidth="2" />
          <rect x="153" y="31" width="84" height="164" rx="14" fill="#0F172A" />
          <rect x="180" y="38" width="30" height="7" rx="3.5" fill="#09090B" />
          <path d="M164 150 Q195 110 226 146 L226 184 L164 184 Z" fill="#1E293B" opacity="0.65" />
        </svg>
      );
    case 'iphone-standard':
      return (
        <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
          <rect x="0" y="0" width="320" height="240" fill="#F1F1EE" />
          <ellipse cx="160" cy="206" rx="70" ry="8" fill="#D6D5CE" />
          {/* Rear Ultramarine/Slate Glass */}
          <rect x="84" y="28" width="90" height="170" rx="17" fill="#3B5BDB" stroke="#1E40AF" strokeWidth="2" />
          <rect x="92" y="38" width="24" height="44" rx="12" fill="#2F49B8" stroke="#1E3A8A" strokeWidth="1.2" />
          <circle cx="104" cy="49" r="7.5" fill="#0F172A" stroke="#93C5FD" strokeWidth="1.2" />
          <circle cx="104" cy="70" r="7.5" fill="#0F172A" stroke="#93C5FD" strokeWidth="1.2" />
          <circle cx="124" cy="59" r="3" fill="#FEF3C7" />
          {/* Front Dynamic Island */}
          <rect x="148" y="28" width="90" height="170" rx="17" fill="#18181B" stroke="#3F3F46" strokeWidth="2" />
          <rect x="153" y="33" width="80" height="160" rx="13" fill="#1E293B" />
          <rect x="179" y="40" width="28" height="6.5" rx="3.25" fill="#09090B" />
          <circle cx="193" cy="116" r="24" fill="#3B82F6" opacity="0.2" />
        </svg>
      );
    case 'camera-pro':
      return (
        <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
          <rect x="0" y="0" width="320" height="240" fill="#F1F1EE" />
          <ellipse cx="160" cy="206" rx="74" ry="8" fill="#D6D5CE" />
          <rect x="108" y="24" width="104" height="178" rx="18" fill="#1E1E22" stroke="#52525B" strokeWidth="2" />
          <rect x="114" y="30" width="92" height="166" rx="14" fill="#27272C" />
          <circle cx="160" cy="82" r="34" fill="#141417" stroke="#71717A" strokeWidth="2.5" />
          <circle cx="160" cy="82" r="24" fill="#09090B" stroke="#3F3F46" strokeWidth="1.5" />
          <circle cx="160" cy="82" r="13" fill="#1E293B" />
          <circle cx="155" cy="77" r="4" fill="#93C5FD" opacity="0.55" />
          <circle cx="198" cy="54" r="5" fill="#FDE68A" opacity="0.8" />
          <line x1="128" y1="146" x2="192" y2="146" stroke="#3F3F46" strokeWidth="1.5" />
          <rect x="136" y="156" width="48" height="4" rx="2" fill="#52525B" />
        </svg>
      );
    case 'flip-clamshell':
      return (
        <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
          <rect x="0" y="0" width="320" height="240" fill="#F1F1EE" />
          <ellipse cx="160" cy="205" rx="72" ry="7" fill="#D6D5CE" />
          <path d="M110 42 L198 30 L212 114 L124 126 Z" fill="#27272A" stroke="#71717A" strokeWidth="2" />
          <rect x="112" y="122" width="102" height="78" rx="12" fill="#18181B" stroke="#71717A" strokeWidth="2" />
          <rect x="122" y="132" width="66" height="58" rx="8" fill="#0F172A" stroke="#3B82F6" strokeWidth="1.2" />
          <circle cx="198" cy="146" r="6" fill="#09090B" stroke="#71717A" strokeWidth="1.5" />
          <circle cx="198" cy="166" r="6" fill="#09090B" stroke="#71717A" strokeWidth="1.5" />
          <rect x="118" y="116" width="90" height="8" rx="3" fill="#A1A1AA" />
        </svg>
      );
    case 'satellite-rugged':
      return (
        <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
          <rect x="0" y="0" width="320" height="240" fill="#F1F1EE" />
          <ellipse cx="160" cy="208" rx="76" ry="8" fill="#D6D5CE" />
          <rect x="186" y="18" width="12" height="36" rx="4" fill="#B45309" stroke="#78350F" strokeWidth="1.5" />
          <path d="M112 36 L208 36 L216 48 L216 190 L208 202 L112 202 L104 190 L104 48 Z" fill="#27272A" stroke="#52525B" strokeWidth="2.5" />
          <rect x="116" y="52" width="88" height="134" rx="6" fill="#111827" stroke="#3F3F46" strokeWidth="1.5" />
          <path d="M134 114 A26 26 0 0 1 186 114" fill="none" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" />
          <path d="M144 122 A16 16 0 0 1 176 122" fill="none" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" />
          <circle cx="160" cy="132" r="4" fill="#F59E0B" />
          <rect x="128" y="156" width="64" height="12" rx="3" fill="#B45309" />
        </svg>
      );
    case 'gaming-trigger':
      return (
        <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
          <rect x="0" y="0" width="320" height="240" fill="#F1F1EE" />
          <ellipse cx="160" cy="204" rx="108" ry="8" fill="#D6D5CE" />
          <rect x="54" y="72" width="212" height="106" rx="16" fill="#18181B" stroke="#52525B" strokeWidth="2" />
          <rect x="64" y="80" width="192" height="90" rx="10" fill="#0F172A" />
          <rect x="78" y="68" width="26" height="5" rx="2" fill="#D97706" />
          <rect x="216" y="68" width="26" height="5" rx="2" fill="#D97706" />
          <path d="M84 125 L124 102 L164 125 L204 102 L236 125" fill="none" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" />
          <rect x="124" y="144" width="72" height="6" rx="3" fill="#334155" />
        </svg>
      );
    case 'eink-minimal':
      return (
        <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
          <rect x="0" y="0" width="320" height="240" fill="#F1F1EE" />
          <ellipse cx="160" cy="206" rx="64" ry="7" fill="#D6D5CE" />
          <rect x="112" y="26" width="96" height="174" rx="14" fill="#E7E5E0" stroke="#A1A1AA" strokeWidth="2" />
          <rect x="120" y="38" width="80" height="148" rx="6" fill="#F7F6F2" stroke="#D4D4D8" strokeWidth="1" />
          <line x1="132" y1="62" x2="188" y2="62" stroke="#18181B" strokeWidth="2.5" />
          <line x1="132" y1="78" x2="182" y2="78" stroke="#71717A" strokeWidth="1.5" />
          <line x1="132" y1="90" x2="188" y2="90" stroke="#71717A" strokeWidth="1.5" />
          <line x1="132" y1="102" x2="174" y2="102" stroke="#71717A" strokeWidth="1.5" />
          <line x1="132" y1="114" x2="186" y2="114" stroke="#71717A" strokeWidth="1.5" />
          <line x1="132" y1="126" x2="168" y2="126" stroke="#71717A" strokeWidth="1.5" />
          <rect x="132" y="152" width="56" height="18" rx="4" fill="#18181B" />
        </svg>
      );
    case 'keypad-classic':
      return (
        <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
          <rect x="0" y="0" width="320" height="240" fill="#F1F1EE" />
          <ellipse cx="160" cy="206" rx="54" ry="7" fill="#D6D5CE" />
          <rect x="122" y="24" width="76" height="176" rx="16" fill="#27272A" stroke="#52525B" strokeWidth="2" />
          <rect x="132" y="40" width="56" height="58" rx="6" fill="#1E293B" stroke="#475569" strokeWidth="1.5" />
          <rect x="148" y="108" width="24" height="16" rx="5" fill="#3F3F46" stroke="#71717A" strokeWidth="1.5" />
          <circle cx="136" cy="116" r="4" fill="#10B981" />
          <circle cx="184" cy="116" r="4" fill="#EF4444" />
          {[0, 1, 2, 3].map((row) =>
            [0, 1, 2].map((col) => (
              <rect
                key={`${row}-${col}`}
                x={133 + col * 20}
                y={134 + row * 14}
                width="14"
                height="9"
                rx="3"
                fill="#52525B"
              />
            ))
          )}
        </svg>
      );
    case 'refurbished-pro':
    default:
      return (
        <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
          <rect x="0" y="0" width="320" height="240" fill="#F1F1EE" />
          <ellipse cx="160" cy="206" rx="68" ry="8" fill="#D6D5CE" />
          <rect x="110" y="26" width="100" height="174" rx="18" fill="#334155" stroke="#94A3B8" strokeWidth="2" />
          <rect x="120" y="36" width="38" height="38" rx="10" fill="#1E293B" stroke="#64748B" strokeWidth="1.2" />
          <circle cx="131" cy="47" r="6" fill="#0F172A" stroke="#94A3B8" strokeWidth="1.2" />
          <circle cx="131" cy="63" r="6" fill="#0F172A" stroke="#94A3B8" strokeWidth="1.2" />
          <circle cx="147" cy="55" r="6" fill="#0F172A" stroke="#94A3B8" strokeWidth="1.2" />
          <line x1="126" y1="168" x2="194" y2="168" stroke="#64748B" strokeWidth="1.5" />
        </svg>
      );
  }
}

export function PhoneMedia({
  name,
  brand,
  imageUrl,
  svgPreset,
  className = '',
}: PhoneMediaProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (imageUrl && !imgFailed) {
    return (
      <div className={`relative overflow-hidden bg-[#F1F1EE] ${className}`}>
        <img
          src={imageUrl}
          alt={`${brand} ${name}`}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  if (svgPreset) {
    return (
      <div className={`relative overflow-hidden bg-[#F1F1EE] ${className}`}>
        <SvgHardwareRender preset={svgPreset} />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden bg-[#F1F1EE] flex flex-col items-center justify-center gap-2 text-zinc-500 ${className}`}
    >
      <Smartphone className="w-8 h-8 stroke-[1.5]" />
      <span className="text-xs font-medium">{brand} {name}</span>
    </div>
  );
}
