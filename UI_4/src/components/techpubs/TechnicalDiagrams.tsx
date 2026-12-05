import React, { useState } from 'react';
import type { ModuleVisualKind, TechnicalDiagramSpec } from '../../types/techPubs';

/* =========================================================
   MODULE CARD CLEAN ENGINEERING THUMBNAIL (NO BLOAT)
========================================================= */

export const ModuleVisualThumbnail: React.FC<{ kind: ModuleVisualKind; className?: string }> = ({
  kind,
  className = 'w-full h-24',
}) => {
  return (
    <svg
      viewBox="0 0 240 88"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Blueprint sub-grid */}
      <path d="M0 22H240 M0 44H240 M0 66H240 M60 0V88 M120 0V88 M180 0V88" stroke="currentColor" strokeOpacity="0.08" strokeWidth="1" />

      {kind.startsWith('ti-') ? (
        /* Isometric / Exploded CAD Engineering Motif */
        <g stroke="currentColor" strokeWidth="1.5">
          {/* Housing block */}
          <path d="M46 42 L78 24 L110 42 L78 60 Z" stroke="#7C3AED" fill="#7C3AED" fillOpacity="0.08" />
          <path d="M46 42 V60 L78 78 V60" stroke="#7C3AED" />
          <path d="M110 42 V60 L78 78" stroke="#7C3AED" />
          {/* Exploded axis */}
          <line x1="98" y1="33" x2="178" y2="33" stroke="#7C3AED" strokeDasharray="4 3" />
          {/* Separated gasket ring */}
          <ellipse cx="144" cy="33" rx="7" ry="13" stroke="#059669" />
          {/* Fastener + Balloon */}
          <rect x="166" y="28" width="16" height="10" rx="2" stroke="currentColor" />
          <circle cx="196" cy="20" r="8" stroke="#7C3AED" fill="#7C3AED" fillOpacity="0.14" />
          <text x="196" y="23" textAnchor="middle" fontSize="8" fontWeight="700" fill="#7C3AED">01</text>
          <line x1="189" y1="25" x2="176" y2="31" stroke="#7C3AED" strokeWidth="1.2" />
        </g>
      ) : kind.startsWith('ta-') ? (
        /* Structured XML / Manual Page Layout Motif */
        <g>
          <rect x="44" y="12" width="152" height="64" rx="4" stroke="currentColor" strokeOpacity="0.3" />
          <rect x="54" y="20" width="44" height="6" rx="2" fill="#7C3AED" fillOpacity="0.7" />
          <rect x="54" y="31" width="132" height="3" rx="1.5" fill="currentColor" fillOpacity="0.25" />
          <rect x="54" y="38" width="112" height="3" rx="1.5" fill="currentColor" fillOpacity="0.25" />
          <rect x="54" y="47" width="60" height="20" rx="2" stroke="#D97706" strokeWidth="1.2" fill="#D97706" fillOpacity="0.1" />
          <text x="61" y="59" fontSize="7.5" fontWeight="700" fill="#D97706">! WARNING</text>
          <rect x="122" y="47" width="64" height="20" rx="2" stroke="currentColor" strokeOpacity="0.25" />
          <line x1="128" y1="54" x2="178" y2="54" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.5" />
          <line x1="128" y1="60" x2="165" y2="60" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.5" />
        </g>
      ) : kind === 'safety' ? (
        <g>
          <path d="M120 14 L152 70 H88 Z" stroke="#D97706" strokeWidth="2" fill="#D97706" fillOpacity="0.12" />
          <line x1="120" y1="34" x2="120" y2="52" stroke="#D97706" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="120" cy="60" r="2" fill="#D97706" />
        </g>
      ) : (
        /* Shared Foundation Systems Motif */
        <g>
          <rect x="32" y="30" width="42" height="28" rx="4" stroke="currentColor" strokeOpacity="0.4" />
          <text x="53" y="47" textAnchor="middle" fontSize="8" fontWeight="700" fill="currentColor">CAD/BOM</text>
          <line x1="74" y1="44" x2="96" y2="44" stroke="#7C3AED" strokeWidth="1.5" />
          <rect x="96" y="24" width="48" height="40" rx="4" stroke="#7C3AED" strokeWidth="1.6" fill="#7C3AED" fillOpacity="0.1" />
          <text x="120" y="47" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#7C3AED">X2-iDOC</text>
          <line x1="144" y1="44" x2="166" y2="44" stroke="#7C3AED" strokeWidth="1.5" />
          <rect x="166" y="30" width="42" height="28" rx="4" stroke="#059669" fill="#059669" fillOpacity="0.08" />
          <text x="187" y="47" textAnchor="middle" fontSize="8" fontWeight="700" fill="#059669">MANUAL</text>
        </g>
      )}
    </svg>
  );
};

/* =========================================================
   INTERACTIVE ENGINEERING DIAGRAMS FOR STAGE 01 TOPICS
========================================================= */

export const TechnicalDiagramRenderer: React.FC<{ spec: TechnicalDiagramSpec }> = ({ spec }) => {
  const [selectedView, setSelectedView] = useState<'iso' | 'exp' | 'sec' | 'ort'>('exp');
  const [selectedPwpPage, setSelectedPwpPage] = useState<1 | 2 | 3 | 4>(1);
  const [selectedBomItem, setSelectedBomItem] = useState<'01' | '02' | '03'>('01');

  const isMod04Topic = spec.id.startsWith('mod-04-t') && spec.id !== 'mod-04-t11-diag';

  return (
    <figure className="tp-tile rounded-xl p-4 sm:p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400">
            Engineering Visual Reference
          </span>
          <h4 className="text-sm sm:text-base font-bold">{spec.title}</h4>
        </div>
        <span className="text-[11px] tp-muted">{spec.intendedVisualNote}</span>
      </div>

      {spec.kind === 'techpubs-pipeline' && (
        <div className="overflow-x-auto py-2">
          <div className="min-w-[640px] grid grid-cols-6 gap-2 items-stretch text-xs">
            {[
              ['01', 'Engineering Info', 'CAD, STEP, BOM, Specs'],
              ['02', 'Product Study', 'Audience & Risk Map'],
              ['03', 'Illustration + Authoring', 'Exploded Art & STE Steps'],
              ['04', 'Technical Review', 'SME & QA Verification'],
              ['05', 'Publication', 'PDF, HTML5, S1000D'],
              ['06', 'End User', 'Safe Field Execution'],
            ].map(([num, label, sub]) => (
              <div key={num} className="tp-surface rounded-lg p-3 flex flex-col justify-between gap-1.5 border-l-2 border-l-purple-600">
                <span className="text-[10px] font-bold text-purple-600 dark:text-purple-400">STEP {num}</span>
                <p className="font-bold leading-snug">{label}</p>
                <p className="text-[11px] tp-muted leading-tight">{sub}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {spec.kind === 'doc-lifecycle' && (
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2 text-xs py-1">
          {[
            '1. Requirement Collection',
            '2. Data (CAD, BOM, Images)',
            '3. Planning & Structure',
            '4. Writing Content (STE)',
            '5. Illustration Creation',
            '6. Internal Review',
            '7. Customer Comments',
            '8. Revision Update',
            '9. Formal Approval',
            '10. Publishing (PDF/HTML)',
            '11. Lifecycle Maintenance',
          ].map((step) => (
            <div key={step} className="tp-surface rounded-lg p-2.5 font-semibold text-[11px] leading-snug">
              {step}
            </div>
          ))}
        </div>
      )}

      {spec.kind === 'illustration-views' && (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {(
              [
                ['iso', 'Isometric (30°)'],
                ['exp', 'Exploded View'],
                ['sec', 'Sectional / Cutaway'],
                ['ort', 'Orthographic (2D)'],
              ] as const
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setSelectedView(k)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition ${
                  selectedView === k ? 'tp-badge-purple' : 'tp-surface tp-muted'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
          <div className="tp-surface rounded-lg p-4 grid md:grid-cols-[260px_1fr] gap-4 items-center">
            <svg viewBox="0 0 240 130" className="w-full h-32" fill="none">
              {selectedView === 'iso' && (
                <g stroke="currentColor" strokeWidth="1.6">
                  <path d="M70 50 L120 24 L170 50 L120 76 Z" fill="#7C3AED" fillOpacity="0.1" stroke="#7C3AED" />
                  <path d="M70 50 V90 L120 116 V76" />
                  <path d="M170 50 V90 L120 116" />
                  <circle cx="120" cy="50" r="14" stroke="#7C3AED" />
                </g>
              )}
              {selectedView === 'exp' && (
                <g stroke="currentColor" strokeWidth="1.5">
                  <rect x="26" y="42" width="44" height="46" rx="4" stroke="#7C3AED" fill="#7C3AED" fillOpacity="0.08" />
                  <line x1="70" y1="65" x2="195" y2="65" stroke="#7C3AED" strokeDasharray="4 3" />
                  <ellipse cx="105" cy="65" rx="7" ry="18" stroke="#059669" strokeWidth="2" />
                  <rect x="132" y="46" width="14" height="38" rx="2" />
                  <rect x="168" y="57" width="24" height="16" rx="2" stroke="#7C3AED" />
                  <circle cx="105" cy="22" r="9" stroke="#7C3AED" />
                  <text x="105" y="25" textAnchor="middle" fontSize="9" fontWeight="700" fill="#7C3AED">2</text>
                  <line x1="105" y1="31" x2="105" y2="47" stroke="#7C3AED" />
                </g>
              )}
              {selectedView === 'sec' && (
                <g stroke="currentColor" strokeWidth="1.6">
                  <rect x="45" y="25" width="150" height="80" rx="4" />
                  <path d="M45 45 H195 M45 85 H195" stroke="#7C3AED" />
                  {/* Hatching */}
                  <path d="M55 25 L45 35 M70 25 L50 45 M85 25 L65 45 M100 25 L80 45" stroke="currentColor" strokeOpacity="0.45" />
                  <path d="M55 85 L45 95 M70 85 L50 105 M85 85 L65 105 M100 85 L80 105" stroke="currentColor" strokeOpacity="0.45" />
                  <circle cx="120" cy="65" r="16" stroke="#059669" fill="#059669" fillOpacity="0.12" />
                </g>
              )}
              {selectedView === 'ort' && (
                <g stroke="currentColor" strokeWidth="1.5">
                  <rect x="30" y="30" width="70" height="70" />
                  <circle cx="65" cy="65" r="18" stroke="#7C3AED" />
                  <line x1="38" y1="65" x2="92" y2="65" strokeDasharray="6 2 2 2" stroke="#7C3AED" />
                  <rect x="125" y="30" width="80" height="70" />
                  <line x1="125" y1="47" x2="205" y2="47" strokeDasharray="4 3" />
                  <line x1="125" y1="83" x2="205" y2="83" strokeDasharray="4 3" />
                </g>
              )}
            </svg>
            <div className="space-y-1.5 text-xs">
              <p className="font-bold text-sm">
                {selectedView === 'iso' && 'Isometric View — 30° Proportional 3D Projection'}
                {selectedView === 'exp' && 'Exploded View — Axis-Aligned Component Separation'}
                {selectedView === 'sec' && 'Sectional / Cutaway View — Internal Bore & Seal Exposure'}
                {selectedView === 'ort' && 'Orthographic View — Front & Side True Dimensions'}
              </p>
              <p className="tp-muted leading-relaxed">
                {selectedView === 'iso' && 'Ideal for overall product recognition in User Manuals and Installation cover sheets.'}
                {selectedView === 'exp' && 'Shows exact assembly sequence and item balloon separation for Spare Parts Catalogues (SPC/IPC).'}
                {selectedView === 'sec' && 'Uses hatched cut planes to expose bearings, O-rings, and shafts inside closed housings.'}
                {selectedView === 'ort' && 'Communicates exact tolerances, hidden internal edges (dashed), and centerlines without perspective distortion.'}
              </p>
            </div>
          </div>
        </div>
      )}

      {spec.kind === 'balloons-linetypes' && (
        <div className="tp-surface rounded-lg p-4 grid sm:grid-cols-2 gap-4 text-xs">
          <div className="space-y-2">
            <p className="font-bold">Standard Engineering Line Types</p>
            <svg viewBox="0 0 260 110" className="w-full h-28" fill="none">
              <line x1="10" y1="18" x2="120" y2="18" stroke="currentColor" strokeWidth="2.4" />
              <text x="132" y="21" fontSize="9.5" fill="currentColor">Visible Edge (Solid Thick)</text>

              <line x1="10" y1="40" x2="120" y2="40" stroke="currentColor" strokeWidth="1.4" strokeDasharray="5 3" />
              <text x="132" y="43" fontSize="9.5" fill="currentColor">Hidden Feature (Dashed)</text>

              <line x1="10" y1="62" x2="120" y2="62" stroke="#7C3AED" strokeWidth="1.4" strokeDasharray="12 3 2 3" />
              <text x="132" y="65" fontSize="9.5" fill="currentColor">Center / Axis (Chain Dot)</text>

              <line x1="10" y1="84" x2="120" y2="84" stroke="#059669" strokeWidth="1.8" strokeDasharray="10 4 2 4 2 4" />
              <text x="132" y="87" fontSize="9.5" fill="currentColor">Section Plane (Cut Line)</text>
            </svg>
          </div>
          <div className="space-y-2">
            <p className="font-bold">Balloon & Leader Best Practices</p>
            <ul className="space-y-1.5 tp-muted list-disc pl-4">
              <li>Arrange numbered balloons cleanly around the perimeter in reading order.</li>
              <li>Leader lines never cross one another and avoid strictly horizontal/vertical overlap with part edges.</li>
              <li>Terminate each leader with an arrowhead on an edge or a solid dot inside a surface.</li>
            </ul>
          </div>
        </div>
      )}

      {spec.kind === 'safety-hierarchy' && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
          {[
            ['DANGER', 'border-red-600 bg-red-500/10 text-red-700 dark:text-red-400', 'Immediate hazard — WILL cause death or serious injury.'],
            ['WARNING', 'border-amber-600 bg-amber-500/10 text-amber-700 dark:text-amber-400', 'Potential hazard — COULD cause death or serious injury.'],
            ['CAUTION', 'border-yellow-500 bg-yellow-500/10 text-yellow-700 dark:text-yellow-300', 'Potential hazard — MAY cause minor or moderate injury.'],
            ['NOTICE', 'border-purple-600 bg-purple-500/10 text-purple-700 dark:text-purple-300', 'Equipment protection message (no personal injury risk).'],
          ].map(([word, cls, desc]) => (
            <div key={word} className={`rounded-lg border-l-4 p-3 ${cls}`}>
              <p className="font-extrabold tracking-wide">{word}</p>
              <p className="mt-1 opacity-90">{desc}</p>
            </div>
          ))}
        </div>
      )}

      {spec.kind === 'ste-comparison' && (
        <div className="grid md:grid-cols-2 gap-3 text-xs">
          <div className="tp-surface rounded-lg p-3.5 border-l-4 border-l-red-500">
            <span className="text-[10px] font-bold uppercase text-red-600 dark:text-red-400">Non-STE / Passive Draft</span>
            <p className="mt-1 font-medium">
              "Prior to commencing operation, it is recommended that the operator verify whether all fastening devices have been securely tightened."
            </p>
          </div>
          <div className="tp-surface rounded-lg p-3.5 border-l-4 border-l-emerald-600">
            <span className="text-[10px] font-bold uppercase text-emerald-600 dark:text-emerald-400">STE Active Imperative</span>
            <p className="mt-1 font-semibold">
              "Before you operate the machine, make sure that all bolts are tight."
            </p>
          </div>
        </div>
      )}

      {isMod04Topic && (
        <div className="tp-surface rounded-xl p-3 border" style={{ borderColor: 'var(--tp-border)' }}>
          <svg viewBox="0 0 720 210" className="w-full h-44 sm:h-52" aria-label={spec.title}>
            <defs>
              <pattern id={`grid-${spec.id}`} width="24" height="24" patternUnits="userSpaceOnUse">
                <path d="M 24 0 L 0 0 0 24" fill="none" stroke="currentColor" strokeOpacity="0.07" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="720" height="210" rx="8" fill={`url(#grid-${spec.id})`} />

            {spec.id === 'mod-04-t2-diag' ? (
              <g stroke="currentColor" fill="none">
                <line x1="60" y1="105" x2="660" y2="105" stroke="#7C3AED" strokeDasharray="10 4 2 4" strokeWidth="1.5" />
                <rect x="110" y="75" width="380" height="60" rx="4" strokeWidth="2" fill="#7C3AED" fillOpacity="0.06" />
                <rect x="210" y="65" width="52" height="14" rx="2" stroke="#06B6D4" strokeWidth="2" fill="#06B6D4" fillOpacity="0.18" />
                <text x="236" y="54" textAnchor="middle" fontSize="11" fontWeight="700" fill="#06B6D4">KEY</text>
                <circle cx="350" cy="75" r="9" stroke="#D97706" strokeWidth="2" fill="#D97706" fillOpacity="0.2" />
                <circle cx="350" cy="135" r="9" stroke="#D97706" strokeWidth="2" fill="#D97706" fillOpacity="0.2" />
                <text x="350" y="164" textAnchor="middle" fontSize="11" fontWeight="700" fill="#D97706">O-RING SEAL</text>
                <rect x="520" y="55" width="90" height="100" rx="8" strokeWidth="2" />
                <text x="565" y="110" textAnchor="middle" fontSize="11" fontWeight="700" fill="currentColor">HOUSING</text>
              </g>
            ) : spec.id === 'mod-04-t3-diag' ? (
              <g stroke="currentColor" fill="none">
                <rect x="70" y="65" width="34" height="80" rx="4" stroke="#7C3AED" strokeWidth="2" fill="#7C3AED" fillOpacity="0.12" />
                <rect x="104" y="88" width="120" height="34" strokeWidth="2" />
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <line key={i} x1={165 + i * 9} y1="88" x2={160 + i * 9} y2="122" strokeWidth="1.4" />
                ))}
                <text x="145" y="170" textAnchor="middle" fontSize="11" fontWeight="700" fill="currentColor">HEX BOLT M8 × 20</text>
                <ellipse cx="320" cy="105" rx="14" ry="38" stroke="#06B6D4" strokeWidth="2.4" />
                <ellipse cx="320" cy="105" rx="6" ry="18" stroke="#06B6D4" strokeWidth="1.5" />
                <text x="320" y="170" textAnchor="middle" fontSize="11" fontWeight="700" fill="#06B6D4">FLAT WASHER</text>
                <polygon points="455,68 495,68 515,105 495,142 455,142 435,105" stroke="#059669" strokeWidth="2.2" fill="#059669" fillOpacity="0.1" />
                <circle cx="475" cy="105" r="14" stroke="#059669" strokeWidth="1.8" />
                <text x="475" y="170" textAnchor="middle" fontSize="11" fontWeight="700" fill="#059669">HEX NUT M8</text>
                <text x="615" y="102" textAnchor="middle" fontSize="12" fontWeight="700" fill="#D97706">Mmax = 25 Nm</text>
                <text x="615" y="122" textAnchor="middle" fontSize="10" fill="currentColor">Torque Spec</text>
              </g>
            ) : spec.id === 'mod-04-t4-diag' ? (
              <g stroke="currentColor" fill="none">
                <circle cx="170" cy="102" r="56" stroke="#7C3AED" strokeWidth="2.4" />
                <circle cx="170" cy="102" r="24" stroke="#7C3AED" strokeWidth="2" />
                {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
                  const rad = (deg * Math.PI) / 180;
                  return (
                    <circle
                      key={deg}
                      cx={170 + Math.cos(rad) * 40}
                      cy={102 + Math.sin(rad) * 40}
                      r="8"
                      fill="#06B6D4"
                      fillOpacity="0.25"
                      stroke="#06B6D4"
                      strokeWidth="1.8"
                    />
                  );
                })}
                <text x="170" y="182" textAnchor="middle" fontSize="11" fontWeight="700" fill="currentColor">DEEP GROOVE BALL BEARING</text>
                <circle cx="460" cy="102" r="46" stroke="#059669" strokeWidth="2.2" strokeDasharray="10 6" />
                <circle cx="460" cy="102" r="18" stroke="#059669" strokeWidth="2" />
                <circle cx="565" cy="102" r="30" stroke="#D97706" strokeWidth="2.2" strokeDasharray="8 5" />
                <circle cx="565" cy="102" r="10" stroke="#D97706" strokeWidth="1.8" />
                <text x="512" y="182" textAnchor="middle" fontSize="11" fontWeight="700" fill="currentColor">MESHED SPUR GEARS (i = z₂ / z₁)</text>
              </g>
            ) : spec.id === 'mod-04-t5-diag' ? (
              <g stroke="currentColor" fill="none">
                {[
                  ['MOTOR', 50, '#7C3AED'],
                  ['COUPLING', 210, '#06B6D4'],
                  ['GEARBOX', 370, '#D97706'],
                  ['PUMP', 530, '#059669'],
                ].map(([label, x, color], idx) => (
                  <g key={String(label)}>
                    <rect x={Number(x)} y="65" width="120" height="72" rx="10" stroke={String(color)} strokeWidth="2.2" fill={String(color)} fillOpacity="0.1" />
                    <text x={Number(x) + 60} y="106" textAnchor="middle" fontSize="12" fontWeight="700" fill="currentColor">{label}</text>
                    {idx < 3 && (
                      <line x1={Number(x) + 120} y1="101" x2={Number(x) + 160} y2="101" stroke="currentColor" strokeWidth="2.4" strokeDasharray="5 3" />
                    )}
                  </g>
                ))}
                <text x="360" y="176" textAnchor="middle" fontSize="11" fontWeight="700" fill="#7C3AED">ROTATIONAL POWER TRANSMISSION TRAIN (kW → Nm → RPM)</text>
              </g>
            ) : spec.id === 'mod-04-t6-diag' ? (
              <g stroke="currentColor" fill="none">
                <rect x="75" y="45" width="250" height="120" rx="10" stroke="#7C3AED" strokeWidth="2" />
                <circle cx="75" cy="105" r="18" fill="var(--tp-surface)" stroke="#D97706" strokeWidth="2" />
                <text x="75" y="109" textAnchor="middle" fontSize="11" fontWeight="700" fill="#D97706">230V</text>
                <rect x="165" y="33" width="70" height="24" rx="4" fill="var(--tp-surface)" stroke="#06B6D4" strokeWidth="2" />
                <text x="200" y="49" textAnchor="middle" fontSize="10" fontWeight="700" fill="#06B6D4">FUSE 10A</text>
                <rect x="305" y="80" width="40" height="50" rx="4" fill="var(--tp-surface)" stroke="#059669" strokeWidth="2" />
                <text x="325" y="109" textAnchor="middle" fontSize="10" fontWeight="700" fill="#059669">R Ω</text>
                <rect x="415" y="48" width="245" height="114" rx="10" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.6" />
                <text x="537" y="76" textAnchor="middle" fontSize="11" fontWeight="700" fill="#7C3AED">MOTOR NAMEPLATE SPEC</text>
                <text x="537" y="102" textAnchor="middle" fontSize="11" fill="currentColor">U = 400 V (3~ 50 Hz) | I = 4.2 A</text>
                <text x="537" y="124" textAnchor="middle" fontSize="11" fill="currentColor">P = 2.2 kW | IP55 | V = I × R</text>
              </g>
            ) : spec.id === 'mod-04-t7-diag' || spec.id === 'mod-04-t8-diag' ? (
              <g stroke="currentColor" fill="none">
                <rect x="55" y="72" width="110" height="64" rx="8" stroke="#06B6D4" strokeWidth="2" fill="#06B6D4" fillOpacity="0.1" />
                <text x="110" y="108" textAnchor="middle" fontSize="11" fontWeight="700" fill="currentColor">
                  {spec.id === 'mod-04-t7-diag' ? 'HYD. PUMP' : 'FRL UNIT'}
                </text>
                <line x1="165" y1="104" x2="255" y2="104" stroke="#7C3AED" strokeWidth="2.2" />
                <rect x="255" y="72" width="130" height="64" rx="8" stroke="#7C3AED" strokeWidth="2" fill="#7C3AED" fillOpacity="0.1" />
                <text x="320" y="108" textAnchor="middle" fontSize="11" fontWeight="700" fill="currentColor">CONTROL VALVE</text>
                <line x1="385" y1="104" x2="475" y2="104" stroke="#059669" strokeWidth="2.2" />
                <rect x="475" y="72" width="175" height="64" rx="8" stroke="#059669" strokeWidth="2" fill="#059669" fillOpacity="0.1" />
                <line x1="650" y1="104" x2="685" y2="104" stroke="#059669" strokeWidth="5" />
                <text x="562" y="108" textAnchor="middle" fontSize="11" fontWeight="700" fill="currentColor">ACTUATOR CYLINDER</text>
                <text x="360" y="176" textAnchor="middle" fontSize="11" fontWeight="700" fill="#D97706">
                  {spec.id === 'mod-04-t7-diag' ? 'HYDRAULIC CIRCUIT (Max Pressure: 160 bar)' : 'PNEUMATIC CIRCUIT (Supply: 6 bar Compressed Air)'}
                </text>
              </g>
            ) : (
              <g stroke="currentColor" fill="none">
                <rect x="50" y="42" width="150" height="110" rx="10" stroke="#7C3AED" strokeWidth="2" fill="#7C3AED" fillOpacity="0.08" />
                <text x="125" y="88" textAnchor="middle" fontSize="11" fontWeight="700" fill="#7C3AED">CAD / 3D MODEL</text>
                <text x="125" y="110" textAnchor="middle" fontSize="10" fill="currentColor">Geometry &amp; Fits (Ø, ±)</text>
                <line x1="200" y1="97" x2="275" y2="97" stroke="#7C3AED" strokeWidth="2" strokeDasharray="5 3" />
                <rect x="275" y="42" width="170" height="110" rx="10" stroke="#06B6D4" strokeWidth="2" fill="#06B6D4" fillOpacity="0.08" />
                <text x="360" y="88" textAnchor="middle" fontSize="11" fontWeight="700" fill="#06B6D4">BOM &amp; SPECS</text>
                <text x="360" y="110" textAnchor="middle" fontSize="10" fill="currentColor">Qty, Nm, bar, V / kW</text>
                <line x1="445" y1="97" x2="520" y2="97" stroke="#059669" strokeWidth="2" strokeDasharray="5 3" />
                <rect x="520" y="42" width="150" height="110" rx="10" stroke="#059669" strokeWidth="2" fill="#059669" fillOpacity="0.08" />
                <text x="595" y="88" textAnchor="middle" fontSize="11" fontWeight="700" fill="#059669">TECHNICAL MANUAL</text>
                <text x="595" y="110" textAnchor="middle" fontSize="10" fill="currentColor">Exploded Art &amp; Steps</text>
                <text x="360" y="182" textAnchor="middle" fontSize="11" fontWeight="700" fill="currentColor">{spec.title}</text>
              </g>
            )}
          </svg>
        </div>
      )}

      {!isMod04Topic && (spec.kind === 'cad-formats' || spec.kind === 'bom-structure') && (
        <div className="space-y-3">
          {spec.kind === 'bom-structure' ? (
            <div className="tp-surface rounded-xl p-3 border" style={{ borderColor: 'var(--tp-border)' }}>
              <svg viewBox="0 0 720 190" className="w-full h-40" aria-label="Exploded BOM Callout Diagram">
                <line x1="90" y1="95" x2="610" y2="95" stroke="#7C3AED" strokeWidth="1.5" strokeDasharray="8 4 2 4" />
                <path d="M120 55 L195 55 L195 135 L120 135 Z" fill="#7C3AED" fillOpacity="0.1" stroke="currentColor" strokeWidth="2" />
                <ellipse cx="320" cy="95" rx="12" ry="34" fill="none" stroke="#06B6D4" strokeWidth="2.4" />
                <rect x="440" y="79" width="52" height="32" rx="4" fill="#D97706" fillOpacity="0.15" stroke="#D97706" strokeWidth="2" />
                {([
                  ['01', 466, 38, 466, 79],
                  ['02', 320, 38, 320, 61],
                  ['03', 158, 38, 158, 55],
                ] as const).map(([num, cx, cy, tx, ty]) => {
                  const active = selectedBomItem === num;
                  return (
                    <g key={num} className="cursor-pointer" onClick={() => setSelectedBomItem(num)}>
                      <line x1={cx} y1={cy + 14} x2={tx} y2={ty} stroke="#7C3AED" strokeWidth="1.6" />
                      <circle cx={cx} cy={cy} r="14" fill={active ? '#7C3AED' : 'var(--tp-surface)'} stroke="#7C3AED" strokeWidth="2" />
                      <text x={cx} y={cy + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill={active ? '#fff' : '#7C3AED'}>{num}</text>
                    </g>
                  );
                })}
              </svg>
            </div>
          ) : (
            <div className="tp-surface rounded-xl p-3 border" style={{ borderColor: 'var(--tp-border)' }}>
              <svg viewBox="0 0 720 140" className="w-full h-32" aria-label="CAD to Documentation Pipeline">
                <rect x="40" y="34" width="180" height="72" rx="8" fill="#7C3AED" fillOpacity="0.1" stroke="#7C3AED" strokeWidth="1.8" />
                <text x="130" y="65" textAnchor="middle" fontSize="11" fontWeight="700" fill="#7C3AED">NATIVE CAD</text>
                <text x="130" y="85" textAnchor="middle" fontSize="10" fill="currentColor">SolidWorks / Creo / NX</text>
                <line x1="220" y1="70" x2="270" y2="70" stroke="currentColor" strokeWidth="2" strokeDasharray="4 3" />
                <rect x="270" y="34" width="180" height="72" rx="8" fill="#06B6D4" fillOpacity="0.1" stroke="#06B6D4" strokeWidth="1.8" />
                <text x="360" y="65" textAnchor="middle" fontSize="11" fontWeight="700" fill="#06B6D4">NEUTRAL EXCHANGE</text>
                <text x="360" y="85" textAnchor="middle" fontSize="10" fill="currentColor">STEP (.stp) / IGES / JT</text>
                <line x1="450" y1="70" x2="500" y2="70" stroke="currentColor" strokeWidth="2" strokeDasharray="4 3" />
                <rect x="500" y="34" width="180" height="72" rx="8" fill="#059669" fillOpacity="0.1" stroke="#059669" strokeWidth="1.8" />
                <text x="590" y="65" textAnchor="middle" fontSize="11" fontWeight="700" fill="#059669">TECH PUBS OUTPUT</text>
                <text x="590" y="85" textAnchor="middle" fontSize="10" fill="currentColor">SVG / CGM / GLB / PDF</text>
              </svg>
            </div>
          )}
          <div className="tp-surface rounded-lg overflow-x-auto text-xs">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b" style={{ borderColor: 'var(--tp-border)' }}>
                  <th className="p-2.5 font-bold">Item #</th>
                  <th className="p-2.5 font-bold">Part Number</th>
                  <th className="p-2.5 font-bold">Engineering Description</th>
                  <th className="p-2.5 font-bold">Qty</th>
                  <th className="p-2.5 font-bold">Source / Format</th>
                </tr>
              </thead>
              <tbody className="tp-muted">
                {[
                  ['01', '123456', 'Hexagon Bolt M8 × 20', '8', 'STEP / SolidWorks'],
                  ['02', '654321', 'Flat Washer M8', '8', 'Creo / BOM Table'],
                  ['03', '789456', 'Cast Pump Housing', '1', 'CATIA / STEP'],
                ].map(([num, pn, desc, qty, src]) => (
                  <tr
                    key={num}
                    onClick={() => setSelectedBomItem(num as '01' | '02' | '03')}
                    className={`border-b last:border-b-0 cursor-pointer transition ${
                      selectedBomItem === num ? 'bg-purple-500/10' : ''
                    }`}
                    style={{ borderColor: 'var(--tp-border)' }}
                  >
                    <td className="p-2.5 font-bold text-purple-600">{num}</td>
                    <td className="p-2.5">{pn}</td>
                    <td className="p-2.5">{desc}</td>
                    <td className="p-2.5">{qty}</td>
                    <td className="p-2.5">{src}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {(spec.kind === 'plm-change-flow' || spec.kind === 'ai-human-loop' || spec.kind === 'manual-anatomy') && (
        <div className="space-y-3">
          <div className="tp-surface rounded-xl p-3 border" style={{ borderColor: 'var(--tp-border)' }}>
            <svg viewBox="0 0 720 120" className="w-full h-28" aria-label={spec.title}>
              {spec.kind === 'plm-change-flow' && (
                <g stroke="currentColor" fill="none">
                  <circle cx="80" cy="60" r="22" stroke="#7C3AED" strokeWidth="2" fill="#7C3AED" fillOpacity="0.1" />
                  <text x="80" y="64" textAnchor="middle" fontSize="10" fontWeight="700" fill="#7C3AED">ECR</text>
                  <line x1="102" y1="60" x2="218" y2="60" stroke="#7C3AED" strokeWidth="2" strokeDasharray="4 3" />
                  <circle cx="240" cy="60" r="22" stroke="#06B6D4" strokeWidth="2" fill="#06B6D4" fillOpacity="0.1" />
                  <text x="240" y="64" textAnchor="middle" fontSize="10" fontWeight="700" fill="#06B6D4">ECO</text>
                  <line x1="262" y1="60" x2="378" y2="60" stroke="#06B6D4" strokeWidth="2" strokeDasharray="4 3" />
                  <rect x="378" y="34" width="124" height="52" rx="8" stroke="#D97706" strokeWidth="2" fill="#D97706" fillOpacity="0.1" />
                  <text x="440" y="64" textAnchor="middle" fontSize="10" fontWeight="700" fill="#D97706">CAD + BOM + DOC</text>
                  <line x1="502" y1="60" x2="588" y2="60" stroke="#059669" strokeWidth="2" strokeDasharray="4 3" />
                  <circle cx="614" cy="60" r="24" stroke="#059669" strokeWidth="2.2" fill="#059669" fillOpacity="0.12" />
                  <text x="614" y="64" textAnchor="middle" fontSize="10" fontWeight="700" fill="#059669">REV+1</text>
                </g>
              )}
              {spec.kind === 'ai-human-loop' && (
                <g stroke="currentColor" fill="none">
                  <rect x="45" y="34" width="130" height="52" rx="8" stroke="#7C3AED" strokeWidth="2" fill="#7C3AED" fillOpacity="0.1" />
                  <text x="110" y="64" textAnchor="middle" fontSize="10" fontWeight="700" fill="#7C3AED">CAD / BOM INPUT</text>
                  <line x1="175" y1="60" x2="265" y2="60" stroke="#7C3AED" strokeWidth="2" />
                  <circle cx="320" cy="60" r="34" stroke="#06B6D4" strokeWidth="2.2" fill="#06B6D4" fillOpacity="0.1" />
                  <text x="320" y="57" textAnchor="middle" fontSize="10" fontWeight="700" fill="#06B6D4">AI ASSIST</text>
                  <text x="320" y="72" textAnchor="middle" fontSize="9" fill="currentColor">STE Draft</text>
                  <line x1="354" y1="60" x2="455" y2="60" stroke="#059669" strokeWidth="2" />
                  <rect x="455" y="34" width="210" height="52" rx="8" stroke="#059669" strokeWidth="2" fill="#059669" fillOpacity="0.1" />
                  <text x="560" y="64" textAnchor="middle" fontSize="10" fontWeight="700" fill="#059669">HUMAN SME + QA SIGN-OFF</text>
                </g>
              )}
              {spec.kind === 'manual-anatomy' && (
                <g stroke="currentColor" fill="none">
                  {[
                    ['COVER & REV', 45, '#7C3AED'],
                    ['SAFETY / PPE', 180, '#D97706'],
                    ['VISUAL STEPS', 315, '#06B6D4'],
                    ['TORQUE / SPEC', 450, '#059669'],
                    ['SPARE PARTS', 585, '#7C3AED'],
                  ].map(([lbl, x, clr], i) => (
                    <g key={String(lbl)}>
                      <rect x={Number(x)} y="24" width="96" height="72" rx="6" stroke={String(clr)} strokeWidth="2" fill={String(clr)} fillOpacity="0.08" />
                      <text x={Number(x) + 48} y="56" textAnchor="middle" fontSize="9.5" fontWeight="700" fill={String(clr)}>{lbl}</text>
                      <text x={Number(x) + 48} y="74" textAnchor="middle" fontSize="9" fill="currentColor">Sec 0{i + 1}</text>
                    </g>
                  ))}
                </g>
              )}
            </svg>
          </div>
          <div className="grid sm:grid-cols-5 gap-2 text-xs">
            {(spec.kind === 'plm-change-flow'
              ? ['1. Identify Change', '2. Raise ECR', '3. Approve ECO', '4. Update CAD, BOM & Manuals', '5. QA Release Rev+1']
              : spec.kind === 'ai-human-loop'
              ? ['1. Verified Engineering Input', '2. Controlled AI Assist', '3. CAD/BOM Fact Check', '4. STE & Safety Audit', '5. Human SME Approval']
              : ['1. Cover & Rev History', '2. Safety & PPE Rules', '3. Visual Install Steps', '4. Spec & Torque Tables', '5. Troubleshooting & Parts']
            ).map((node) => (
              <div key={node} className="tp-surface rounded-lg p-2.5 font-semibold border-t-2 border-t-purple-600">
                {node}
              </div>
            ))}
          </div>
        </div>
      )}

      {spec.kind === 'uponor-blueprint' && (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {([1, 2, 3, 4] as const).map((pg) => (
              <button
                key={pg}
                type="button"
                onClick={() => setSelectedPwpPage(pg)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition ${
                  selectedPwpPage === pg ? 'tp-badge-purple' : 'tp-surface tp-muted'
                }`}
              >
                Manual Page {pg}
              </button>
            ))}
          </div>
          <div className="tp-surface rounded-lg p-4 grid md:grid-cols-[260px_1fr] gap-4 items-center text-xs">
            <svg viewBox="0 0 240 130" className="w-full h-32" fill="none">
              {selectedPwpPage === 1 && (
                <g stroke="currentColor" strokeWidth="1.4">
                  {/* Wall cutaway + corrugated pipe + twin ring callouts */}
                  <rect x="20" y="54" width="200" height="22" stroke="#7C3AED" fill="#7C3AED" fillOpacity="0.08" />
                  <ellipse cx="95" cy="65" rx="8" ry="19" stroke="#059669" strokeWidth="2" />
                  <ellipse cx="120" cy="65" rx="8" ry="19" stroke="#059669" strokeWidth="2" />
                  <circle cx="85" cy="24" r="12" />
                  <circle cx="145" cy="24" r="12" />
                  <text x="64" y="27" fontSize="9" fontWeight="700" fill="#7C3AED">A</text>
                  <text x="124" y="27" fontSize="9" fontWeight="700" fill="#7C3AED">B</text>
                  <line x1="95" y1="46" x2="85" y2="36" stroke="#7C3AED" />
                  <line x1="120" y1="46" x2="145" y2="36" stroke="#7C3AED" />
                  <rect x="75" y="96" width="90" height="24" rx="2" stroke="#DC2626" />
                  <line x1="78" y1="98" x2="162" y2="118" stroke="#DC2626" strokeWidth="1.6" />
                  <line x1="162" y1="98" x2="78" y2="118" stroke="#DC2626" strokeWidth="1.6" />
                </g>
              )}
              {selectedPwpPage === 2 && (
                <g stroke="currentColor" strokeWidth="1.4">
                  <rect x="18" y="18" width="92" height="50" rx="3" />
                  <text x="26" y="34" fontSize="8" fontWeight="700" fill="#D97706">! d≤200 → 0.5 bar</text>
                  <text x="26" y="48" fontSize="8" fill="currentColor">1. Seal → 2. Resin → 3. Sleeve</text>
                  <rect x="122" y="18" width="100" height="94" rx="3" />
                  <line x1="122" y1="40" x2="222" y2="40" />
                  <text x="142" y="32" fontSize="8.5" fontWeight="700" fill="#7C3AED">d [mm]   |   di [mm]</text>
                  <text x="142" y="56" fontSize="8" fill="currentColor">140 mm   |   200 mm</text>
                  <text x="142" y="74" fontSize="8" fill="currentColor">175 mm   |   250 mm</text>
                  <text x="142" y="92" fontSize="8" fill="currentColor">200 mm   |   300 mm</text>
                </g>
              )}
              {selectedPwpPage === 3 && (
                <g stroke="currentColor" strokeWidth="1.4">
                  <rect x="18" y="18" width="95" height="94" rx="3" />
                  <text x="26" y="34" fontSize="8" fontWeight="700" fill="#D97706">⚠ PPE: Mask + Glasses</text>
                  <text x="26" y="52" fontSize="8" fill="currentColor">Measure X mm → Clean H₂O</text>
                  <text x="26" y="68" fontSize="8" fill="currentColor">Cut flush → Insert A / B</text>
                  <path d="M36 96 L44 104 L58 84" stroke="#059669" strokeWidth="2.5" />
                  <path d="M76 86 L92 104 M92 86 L76 104" stroke="#DC2626" strokeWidth="2.5" />
                  <rect x="125" y="18" width="98" height="94" rx="3" />
                  <text x="133" y="36" fontSize="8" fontWeight="700" fill="#7C3AED">d  |  do  |  di [mm]</text>
                  <text x="133" y="58" fontSize="8" fill="currentColor">140 | 250 | 200</text>
                  <text x="133" y="76" fontSize="8" fill="currentColor">175 | 300 | 250</text>
                  <text x="133" y="94" fontSize="8" fill="currentColor">200 | 350 | 300</text>
                </g>
              )}
              {selectedPwpPage === 4 && (
                <g stroke="currentColor" strokeWidth="1.4">
                  <rect x="20" y="20" width="84" height="44" rx="3" />
                  <text x="32" y="45" fontSize="10" fontWeight="700" fill="#7C3AED">90° OK?</text>
                  <circle cx="165" cy="65" r="32" stroke="#7C3AED" />
                  <circle cx="165" cy="39" r="3" fill="#7C3AED" />
                  <circle cx="165" cy="91" r="3" fill="#7C3AED" />
                  <circle cx="139" cy="65" r="3" fill="#7C3AED" />
                  <circle cx="191" cy="65" r="3" fill="#7C3AED" />
                  <text x="20" y="84" fontSize="8" fontWeight="700" fill="#D97706">Mmax = 5 Nm (M6)</text>
                  <text x="20" y="98" fontSize="8" fontWeight="700" fill="#D97706">Mmax = 8 Nm (M8)</text>
                  <text x="20" y="114" fontSize="8" fill="currentColor">2–3 passes + 1×M &gt; 0.5 h</text>
                </g>
              )}
            </svg>
            <div className="space-y-1.5">
              <p className="font-bold text-sm">
                {selectedPwpPage === 1 && 'Page 1: Product Identification & Variant Callouts'}
                {selectedPwpPage === 2 && 'Page 2: Context, Pressure Limit & Bore Sizing Table'}
                {selectedPwpPage === 3 && 'Page 3: Cutting Safety, Flush Check (✓/✗) & d/do/di Matrix'}
                {selectedPwpPage === 4 && 'Page 4: 90° Perpendicular Alignment & Mmax Torque Sequence'}
              </p>
              <p className="tp-muted leading-relaxed">
                {selectedPwpPage === 1 &&
                  'Shows assembled pipe seal inside wall cutaway, pairs isolated variants A and B via callouts, and marks incorrect mismatch with a red X.'}
                {selectedPwpPage === 2 &&
                  'Uses international ! gauge icons for bar pressure limits and pairs d vs. di diameters cleanly with numbered prep panels 1-2-3.'}
                {selectedPwpPage === 3 &&
                  'Embeds PPE icons directly at Step 4 cutting, visualizes correct vs. incorrect flush cuts, and presents a 3-column d/do/di dimensional table.'}
                {selectedPwpPage === 4 &&
                  'Communicates 90° pipe entry, star-pattern tightening passes (×2–3), Mmax torque limits for M6/M8 bolts, and > 0.5 h re-torque.'}
              </p>
            </div>
          </div>
        </div>
      )}

      <figcaption className="text-xs tp-muted border-t pt-2.5" style={{ borderColor: 'var(--tp-border)' }}>
        {spec.caption}
      </figcaption>
    </figure>
  );
};
