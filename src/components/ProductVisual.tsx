import React, { useState } from 'react';
import { VisualArtType } from '../data/products';

interface ProductVisualProps {
  artType: VisualArtType;
  image?: string;
  alt: string;
  className?: string;
}

export const ProductVisual: React.FC<ProductVisualProps> = ({
  artType,
  image,
  alt,
  className = '',
}) => {
  const [imgError, setImgError] = useState(false);

  if (image && !imgError) {
    return (
      <div className={`relative h-full w-full overflow-hidden bg-[#EEF1F6] ${className}`}>
        <img
          src={image}
          alt={alt}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgError(true)}
          className="product-card-img h-full w-full object-cover"
        />
      </div>
    );
  }

  // Bespoke studio-lit SVG compositions matching the exact lavender-slate & travertine aesthetic
  return (
    <div
      className={`product-card-img relative flex h-full w-full items-center justify-center overflow-hidden ${className}`}
      style={{
        background:
          'linear-gradient(155deg, #F0EFF5 0%, #E3E7F0 48%, #D2DAE8 100%)',
      }}
      role="img"
      aria-label={alt}
    >
      <StudioSvgArt type={artType} />
    </div>
  );
};

const StudioSvgArt: React.FC<{ type: VisualArtType }> = ({ type }) => {
  // Subtle ambient shadow ellipse + stone plinth shared across studio illustrations
  const Plinth = () => (
    <>
      <ellipse cx="200" cy="242" rx="112" ry="14" fill="#1C2438" opacity="0.08" />
      <path d="M88 232 L312 232 L302 264 L98 264 Z" fill="#DDE2EB" />
      <path d="M88 232 L312 232 L296 220 L104 220 Z" fill="#ECEFF5" />
    </>
  );

  switch (type) {
    case 'art-necklace':
      return (
        <svg viewBox="0 0 400 300" className="h-full w-full">
          <Plinth />
          <path d="M135 55 C135 135, 265 135, 265 55" fill="none" stroke="#8C9AB3" strokeWidth="2.5" />
          <rect x="188" y="122" width="24" height="84" rx="12" fill="url(#brassGrad)" />
          <rect x="193" y="126" width="5" height="72" rx="2.5" fill="#F8EBD2" opacity="0.55" />
          <circle cx="200" cy="119" r="5" fill="#9E8255" />
          <ellipse cx="200" cy="202" rx="8" ry="2.5" fill="#1C2438" opacity="0.45" />
          <defs>
            <linearGradient id="brassGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#9B8053" />
              <stop offset="45%" stopColor="#D6BC8C" />
              <stop offset="100%" stopColor="#7C643C" />
            </linearGradient>
          </defs>
        </svg>
      );

    case 'art-cushion':
      return (
        <svg viewBox="0 0 400 300" className="h-full w-full">
          <ellipse cx="200" cy="226" rx="118" ry="22" fill="#1C2438" opacity="0.1" />
          <path d="M98 182 C98 145, 302 145, 302 182 L302 206 C302 238, 98 238, 98 206 Z" fill="#5A7296" />
          <ellipse cx="200" cy="176" rx="102" ry="38" fill="#7D95B8" />
          <ellipse cx="200" cy="176" rx="74" ry="26" fill="none" stroke="#DDE6F4" strokeWidth="1.2" opacity="0.5" strokeDasharray="3 4" />
          <ellipse cx="200" cy="176" rx="18" ry="7" fill="#3C5275" opacity="0.55" />
          {/* Side handle */}
          <path d="M300 184 C316 184, 316 202, 300 202" fill="none" stroke="#345986" strokeWidth="5" strokeLinecap="round" />
        </svg>
      );

    case 'art-journal':
      return (
        <svg viewBox="0 0 400 300" className="h-full w-full">
          <ellipse cx="200" cy="236" rx="106" ry="14" fill="#1C2438" opacity="0.1" />
          <g transform="rotate(-7 200 150)">
            {/* Page block */}
            <rect x="132" y="72" width="144" height="166" rx="6" fill="#F8F7F4" stroke="#CFD5E2" />
            {/* Spine & cover */}
            <rect x="122" y="64" width="146" height="168" rx="8" fill="#2A3E63" />
            <rect x="132" y="64" width="4" height="168" fill="#1C2438" opacity="0.4" />
            {/* Blind embossed geometric wave */}
            <path d="M158 148 Q178 134, 198 148 T238 148" fill="none" stroke="#8BA7D5" strokeWidth="1.8" opacity="0.65" />
            <path d="M158 162 Q178 148, 198 162 T238 162" fill="none" stroke="#8BA7D5" strokeWidth="1.2" opacity="0.45" />
            {/* Silk ribbon */}
            <path d="M214 232 L214 258 L206 250 L198 258 L198 232 Z" fill="#A9B8D4" />
          </g>
        </svg>
      );

    case 'art-sandtimer':
      return (
        <svg viewBox="0 0 400 300" className="h-full w-full">
          <Plinth />
          <rect x="158" y="62" width="84" height="8" rx="4" fill="#1C2438" />
          <rect x="158" y="216" width="84" height="8" rx="4" fill="#1C2438" />
          {/* Glass bulbs */}
          <path d="M166 70 C166 118, 194 134, 194 143 C194 152, 166 168, 166 216 L234 216 C234 168, 206 152, 206 143 C206 134, 234 118, 234 70 Z" fill="rgba(255,255,255,0.55)" stroke="#93A6C4" strokeWidth="2" />
          {/* Sand top */}
          <path d="M174 106 L226 106 C220 124, 204 134, 200 139 C196 134, 180 124, 174 106 Z" fill="#345986" />
          {/* Falling stream */}
          <line x1="200" y1="140" x2="200" y2="205" stroke="#345986" strokeWidth="2" strokeDasharray="2 3" />
          {/* Sand bottom */}
          <path d="M170 214 Q200 176, 230 214 Z" fill="#1C2438" />
        </svg>
      );

    case 'art-earbuds':
      return (
        <svg viewBox="0 0 400 300" className="h-full w-full">
          <Plinth />
          {/* Open metallic tin */}
          <ellipse cx="200" cy="182" rx="68" ry="30" fill="#8998B2" />
          <ellipse cx="200" cy="176" rx="68" ry="26" fill="#C9D3E4" />
          <ellipse cx="200" cy="176" rx="54" ry="19" fill="#EEF2F8" />
          {/* Two soft silicone sleep loops */}
          <g transform="translate(174, 176) rotate(-18)">
            <circle cx="0" cy="0" r="17" fill="none" stroke="#345986" strokeWidth="6" />
            <circle cx="14" cy="-5" r="7" fill="#5470A4" />
          </g>
          <g transform="translate(226, 174) rotate(22)">
            <circle cx="0" cy="0" r="17" fill="none" stroke="#345986" strokeWidth="6" />
            <circle cx="-14" cy="-5" r="7" fill="#5470A4" />
          </g>
          {/* Floating lid behind */}
          <ellipse cx="200" cy="112" rx="52" ry="12" fill="#B5C1D6" />
        </svg>
      );

    case 'art-chime':
      return (
        <svg viewBox="0 0 400 300" className="h-full w-full">
          <Plinth />
          <ellipse cx="200" cy="166" rx="76" ry="52" fill="url(#bowlGrad)" />
          <ellipse cx="200" cy="134" rx="72" ry="18" fill="#1C2438" opacity="0.22" />
          <ellipse cx="200" cy="132" rx="66" ry="14" fill="#D5BC8C" />
          <ellipse cx="200" cy="134" rx="56" ry="11" fill="#8E7246" opacity="0.65" />
          {/* Wooden striker */}
          <rect x="242" y="190" width="96" height="14" rx="7" transform="rotate(-14 242 190)" fill="#5C4D42" />
          <defs>
            <linearGradient id="bowlGrad" x1="0" y1="0" x2="1" y2="0.4">
              <stop offset="0%" stopColor="#8A6E40" />
              <stop offset="40%" stopColor="#E1C896" />
              <stop offset="85%" stopColor="#A68854" />
              <stop offset="100%" stopColor="#6D542E" />
            </linearGradient>
          </defs>
        </svg>
      );

    case 'art-lamp':
      return (
        <svg viewBox="0 0 400 300" className="h-full w-full">
          <Plinth />
          {/* Warm twilight halo */}
          <circle cx="200" cy="136" r="88" fill="#F2D7B6" opacity="0.32" />
          <circle cx="200" cy="136" r="64" fill="#F5DFC2" opacity="0.4" />
          {/* Frosted dome glass */}
          <circle cx="200" cy="138" r="54" fill="url(#lampOrb)" />
          {/* Anodized slate base */}
          <path d="M158 184 L242 184 L250 220 L150 220 Z" fill="#2A3752" />
          <ellipse cx="200" cy="184" rx="42" ry="6" fill="#465A80" />
          <defs>
            <radialGradient id="lampOrb" cx="50%" cy="42%" r="55%">
              <stop offset="0%" stopColor="#FFF9EF" />
              <stop offset="55%" stopColor="#F4D8B5" />
              <stop offset="100%" stopColor="#D7B28E" />
            </radialGradient>
          </defs>
        </svg>
      );

    case 'art-oil':
      return (
        <svg viewBox="0 0 400 300" className="h-full w-full">
          <Plinth />
          {/* Dropper bottle */}
          <rect x="166" y="114" width="68" height="106" rx="16" fill="#1C2438" />
          <rect x="176" y="124" width="12" height="86" rx="6" fill="#FFFFFF" opacity="0.16" />
          <rect x="166" y="146" width="68" height="42" fill="#ECEFF5" />
          <line x1="180" y1="162" x2="220" y2="162" stroke="#1C2438" strokeWidth="1.5" opacity="0.55" />
          <line x1="188" y1="172" x2="212" y2="172" stroke="#345986" strokeWidth="1.5" opacity="0.65" />
          {/* Collar & bulb */}
          <rect x="184" y="96" width="32" height="20" rx="4" fill="#9AA9C2" />
          <rect x="190" y="66" width="20" height="32" rx="10" fill="#1C2438" />
        </svg>
      );

    case 'art-incense':
      return (
        <svg viewBox="0 0 400 300" className="h-full w-full">
          <Plinth />
          {/* Stone tray */}
          <rect x="122" y="208" width="156" height="14" rx="7" fill="#BEC7D6" />
          <ellipse cx="170" cy="208" rx="18" ry="6" fill="#9AA7BE" />
          {/* Delicate incense stick */}
          <line x1="170" y1="206" x2="262" y2="122" stroke="#3E4A62" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="263" cy="121" r="3" fill="#D4845B" />
          {/* Smoke ribbons */}
          <path d="M263 116 C252 94, 276 80, 260 58 C246 38, 268 32, 256 20" fill="none" stroke="#FFFFFF" strokeWidth="3" opacity="0.65" strokeLinecap="round" />
          <path d="M266 116 C276 92, 250 74, 270 54" fill="none" stroke="#8BA7D5" strokeWidth="2" opacity="0.45" strokeLinecap="round" />
        </svg>
      );

    default:
      // art-throw (weighted knit blanket)
      return (
        <svg viewBox="0 0 400 300" className="h-full w-full">
          <ellipse cx="200" cy="236" rx="124" ry="18" fill="#1C2438" opacity="0.09" />
          {/* Stacked folded knit layers */}
          <rect x="100" y="182" width="200" height="44" rx="22" fill="#415A80" />
          <rect x="108" y="142" width="184" height="46" rx="23" fill="#637EA6" />
          <rect x="118" y="102" width="164" height="46" rx="23" fill="#89A1C4" />
          {/* Cable knit loops */}
          {[140, 170, 200, 230, 260].map((x) => (
            <path
              key={x}
              d={`M${x - 10} 102 Q${x} 125, ${x - 10} 148`}
              fill="none"
              stroke="#DCE6F5"
              strokeWidth="4"
              opacity="0.45"
            />
          ))}
          {[126, 156, 186, 216, 246, 276].map((x) => (
            <path
              key={x}
              d={`M${x - 10} 142 Q${x} 165, ${x - 10} 188`}
              fill="none"
              stroke="#1C2438"
              strokeWidth="3.5"
              opacity="0.16"
            />
          ))}
        </svg>
      );
  }
};
