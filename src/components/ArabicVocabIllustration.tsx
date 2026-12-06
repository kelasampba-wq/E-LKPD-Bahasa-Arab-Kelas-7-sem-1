import React from 'react';
import { VocabIllustrationKey } from '../types/elkpd';

interface ArabicVocabIllustrationProps {
  imageKey: VocabIllustrationKey;
  className?: string;
}

export const ALL_VOCAB_ILLUSTRATION_KEYS: VocabIllustrationKey[] = [
  'student_boy',
  'student_girl',
  'teacher',
  'principal',
  'doctor',
  'librarian',
  'security_guard',
  'school_building',
  'house',
  'family',
  'friends',
  'storybook',
  'classroom',
  'library',
  'mosque',
  'canteen',
  'sports_field',
  'science_lab',
  'computer_lab',
  'garden',
  'auditorium',
  'clinic_uks',
  'bathroom',
  'parking_area',
  'backpack',
  'textbook',
  'notebook',
  'fountain_pen',
  'pencil',
  'ruler',
  'eraser',
  'pencil_case',
  'whiteboard',
  'dictionary',
  'wall_clock',
  'compass_math',
  'scissors',
  'sharpener',
  'map_atlas',
];

function renderScene(imageKey: VocabIllustrationKey): React.ReactNode {
  switch (imageKey) {
    /* ==================== DARS 1: AT-TA'ARUF ==================== */
    case 'student_boy':
      return (
        <>
          <rect width="220" height="150" rx="18" fill="#E0F2FE" />
          <circle cx="176" cy="30" r="18" fill="#BAE6FD" />
          {/* Torso / Uniform */}
          <path d="M62 150 C62 112 80 100 110 100 C140 100 158 112 158 150 Z" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2.5" />
          {/* Tie */}
          <polygon points="105,103 115,103 113,128 110,136 107,128" fill="#1D4ED8" />
          {/* Collar */}
          <polygon points="94,102 110,113 102,100" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.5" />
          <polygon points="126,102 110,113 118,100" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.5" />
          {/* Neck & Head */}
          <rect x="102" y="88" width="16" height="15" rx="6" fill="#FDBA8C" />
          <circle cx="110" cy="64" r="27" fill="#FDBA8C" stroke="#9A3412" strokeWidth="2" />
          {/* Peci / Cap */}
          <path d="M84 54 C84 36 136 36 136 54 Z" fill="#1E293B" />
          <rect x="83" y="49" width="54" height="6" rx="3" fill="#0F172A" />
          {/* Face */}
          <circle cx="100" cy="64" r="3" fill="#1E293B" />
          <circle cx="120" cy="64" r="3" fill="#1E293B" />
          <path d="M101 75 Q110 83 119 75" fill="none" stroke="#9A3412" strokeWidth="2.5" strokeLinecap="round" />
          {/* Book held in hand */}
          <rect x="128" y="106" width="38" height="30" rx="5" fill="#10B981" stroke="#065F46" strokeWidth="2" />
          <line x1="135" y1="114" x2="159" y2="114" stroke="#D1FAE5" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="135" y1="122" x2="155" y2="122" stroke="#D1FAE5" strokeWidth="2.5" strokeLinecap="round" />
        </>
      );

    case 'student_girl':
      return (
        <>
          <rect width="220" height="150" rx="18" fill="#FCE7F3" />
          <circle cx="44" cy="32" r="16" fill="#FBCFE8" />
          {/* Uniform Body */}
          <path d="M62 150 C62 112 80 100 110 100 C140 100 158 112 158 150 Z" fill="#FFFFFF" stroke="#DB2777" strokeWidth="2.5" />
          {/* Hijab outer */}
          <path d="M74 64 C74 34 146 34 146 64 L152 126 C134 134 86 134 68 126 Z" fill="#F9FAFB" stroke="#BE185D" strokeWidth="2.5" />
          {/* Face */}
          <circle cx="110" cy="68" r="22" fill="#FDBA8C" stroke="#9A3412" strokeWidth="1.8" />
          <circle cx="102" cy="66" r="2.8" fill="#1E293B" />
          <circle cx="118" cy="66" r="2.8" fill="#1E293B" />
          <circle cx="96" cy="72" r="3" fill="#FDA4AF" opacity="0.7" />
          <circle cx="124" cy="72" r="3" fill="#FDA4AF" opacity="0.7" />
          <path d="M103 77 Q110 83 117 77" fill="none" stroke="#9A3412" strokeWidth="2.2" strokeLinecap="round" />
          {/* Book held */}
          <rect x="52" y="106" width="38" height="30" rx="5" fill="#0284C7" stroke="#075985" strokeWidth="2" />
          <line x1="59" y1="115" x2="83" y2="115" stroke="#E0F2FE" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="59" y1="123" x2="79" y2="123" stroke="#E0F2FE" strokeWidth="2.5" strokeLinecap="round" />
        </>
      );

    case 'teacher':
      return (
        <>
          <rect width="220" height="150" rx="18" fill="#FEF3C7" />
          {/* Classroom board behind */}
          <rect x="82" y="18" width="120" height="74" rx="8" fill="#065F46" stroke="#92400E" strokeWidth="4" />
          <line x1="96" y1="38" x2="186" y2="38" stroke="#A7F3D0" strokeWidth="3" strokeLinecap="round" />
          <line x1="112" y1="54" x2="186" y2="54" stroke="#FEF9C3" strokeWidth="3" strokeLinecap="round" />
          <line x1="128" y1="70" x2="176" y2="70" stroke="#A7F3D0" strokeWidth="3" strokeLinecap="round" />
          {/* Teacher body */}
          <path d="M26 150 C26 112 42 98 66 98 C90 98 106 112 106 150 Z" fill="#1E3A8A" />
          <polygon points="56,98 76,98 66,120" fill="#FFFFFF" />
          <circle cx="66" cy="64" r="22" fill="#FDBA8C" stroke="#9A3412" strokeWidth="2" />
          {/* Glasses */}
          <rect x="52" y="59" width="11" height="8" rx="3" fill="none" stroke="#1E293B" strokeWidth="2" />
          <rect x="69" y="59" width="11" height="8" rx="3" fill="none" stroke="#1E293B" strokeWidth="2" />
          <line x1="63" y1="63" x2="69" y2="63" stroke="#1E293B" strokeWidth="2" />
          <path d="M58 75 Q66 80 74 75" fill="none" stroke="#9A3412" strokeWidth="2" strokeLinecap="round" />
          {/* Pointer stick */}
          <line x1="94" y1="112" x2="136" y2="68" stroke="#B45309" strokeWidth="4" strokeLinecap="round" />
          <circle cx="94" cy="112" r="6" fill="#FDBA8C" />
        </>
      );

    case 'principal':
      return (
        <>
          <rect width="220" height="150" rx="18" fill="#EDE9FE" />
          {/* Office window & frame */}
          <rect x="148" y="18" width="54" height="44" rx="6" fill="#DDD6FE" stroke="#6D28D9" strokeWidth="2.5" />
          <line x1="175" y1="18" x2="175" y2="62" stroke="#6D28D9" strokeWidth="2" />
          {/* Principal suit */}
          <path d="M68 122 C68 92 84 82 110 82 C136 82 152 92 152 122 Z" fill="#312E81" />
          <polygon points="103,84 117,84 114,112 110,118 106,112" fill="#F59E0B" />
          <circle cx="110" cy="54" r="22" fill="#FDBA8C" stroke="#9A3412" strokeWidth="2" />
          <path d="M89 48 C90 30 130 30 131 48 Z" fill="#1E293B" />
          <circle cx="102" cy="54" r="2.6" fill="#1E293B" />
          <circle cx="118" cy="54" r="2.6" fill="#1E293B" />
          <path d="M102 64 Q110 70 118 64" fill="none" stroke="#9A3412" strokeWidth="2.2" strokeLinecap="round" />
          {/* Executive Desk & Nameplate */}
          <rect x="28" y="114" width="164" height="36" rx="8" fill="#92400E" />
          <rect x="74" y="102" width="72" height="16" rx="4" fill="#FBBF24" stroke="#78350F" strokeWidth="2" />
          <line x1="88" y1="110" x2="132" y2="110" stroke="#78350F" strokeWidth="3" strokeLinecap="round" />
        </>
      );

    case 'doctor':
      return (
        <>
          <rect width="220" height="150" rx="18" fill="#ECFDF5" />
          {/* Medical Cross Badge */}
          <circle cx="176" cy="36" r="20" fill="#FFFFFF" stroke="#10B981" strokeWidth="2.5" />
          <rect x="172" y="25" width="8" height="22" rx="2" fill="#EF4444" />
          <rect x="165" y="32" width="22" height="8" rx="2" fill="#EF4444" />
          {/* White Doctor Coat */}
          <path d="M60 150 C60 108 78 96 110 96 C142 96 160 108 160 150 Z" fill="#FFFFFF" stroke="#059669" strokeWidth="2.5" />
          <path d="M98 96 L110 124 L122 96 Z" fill="#0EA5E9" />
          {/* Stethoscope */}
          <path d="M90 98 C90 122 104 128 110 128 C116 128 130 122 130 98" fill="none" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="132" cy="128" r="7" fill="#64748B" stroke="#1E293B" strokeWidth="2" />
          <path d="M126 116 L132 122" stroke="#1E293B" strokeWidth="3" />
          {/* Head */}
          <circle cx="110" cy="60" r="24" fill="#FDBA8C" stroke="#9A3412" strokeWidth="2" />
          <path d="M86 55 C86 30 134 30 134 55 Z" fill="#1E293B" />
          <circle cx="101" cy="60" r="2.8" fill="#1E293B" />
          <circle cx="119" cy="60" r="2.8" fill="#1E293B" />
          <path d="M102 71 Q110 77 118 71" fill="none" stroke="#9A3412" strokeWidth="2.2" strokeLinecap="round" />
        </>
      );

    case 'librarian':
      return (
        <>
          <rect width="220" height="150" rx="18" fill="#FEF9C3" />
          {/* Bookshelf background */}
          <rect x="18" y="16" width="184" height="82" rx="6" fill="#D97706" stroke="#92400E" strokeWidth="2.5" />
          <rect x="26" y="24" width="14" height="30" rx="2" fill="#EF4444" />
          <rect x="42" y="28" width="14" height="26" rx="2" fill="#3B82F6" />
          <rect x="58" y="22" width="14" height="32" rx="2" fill="#10B981" />
          <rect x="148" y="24" width="14" height="30" rx="2" fill="#8B5CF6" />
          <rect x="164" y="26" width="14" height="28" rx="2" fill="#EC4899" />
          <rect x="180" y="22" width="14" height="32" rx="2" fill="#0EA5E9" />
          <line x1="20" y1="58" x2="200" y2="58" stroke="#92400E" strokeWidth="4" />
          {/* Librarian at desk */}
          <circle cx="110" cy="58" r="20" fill="#FDBA8C" stroke="#9A3412" strokeWidth="2" />
          <path d="M90 54 C92 34 128 34 130 54 Z" fill="#475569" />
          <rect x="97" y="54" width="10" height="7" rx="2" fill="none" stroke="#1E293B" strokeWidth="1.8" />
          <rect x="113" y="54" width="10" height="7" rx="2" fill="none" stroke="#1E293B" strokeWidth="1.8" />
          <path d="M80 112 C80 86 92 80 110 80 C128 80 140 86 140 112 Z" fill="#0D9488" />
          {/* Counter & Open Book */}
          <rect x="24" y="110" width="172" height="40" rx="6" fill="#78350F" />
          <path d="M84 108 L110 100 L136 108 L136 120 L110 114 L84 120 Z" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2" />
        </>
      );

    case 'security_guard':
      return (
        <>
          <rect width="220" height="150" rx="18" fill="#E2E8F0" />
          {/* Gate bars behind */}
          <rect x="18" y="22" width="184" height="114" rx="6" fill="none" stroke="#475569" strokeWidth="4" />
          {[40, 62, 84, 136, 158, 180].map((x) => (
            <line key={x} x1={x} y1="22" x2={x} y2="136" stroke="#64748B" strokeWidth="3" />
          ))}
          {/* Guard Uniform */}
          <path d="M68 150 C68 108 82 96 110 96 C138 96 152 108 152 150 Z" fill="#1E3A8A" stroke="#0F172A" strokeWidth="2" />
          {/* Golden Badge */}
          <polygon points="130,110 134,117 141,118 136,123 137,130 130,126 123,130 124,123 119,118 126,117" fill="#FBBF24" />
          {/* Head & Guard Cap */}
          <circle cx="110" cy="64" r="23" fill="#FDBA8C" stroke="#9A3412" strokeWidth="2" />
          <path d="M84 52 C84 34 136 34 136 52 Z" fill="#0F172A" />
          <rect x="80" y="49" width="60" height="7" rx="3" fill="#1E293B" />
          <circle cx="110" cy="43" r="4" fill="#FBBF24" />
          <circle cx="101" cy="64" r="2.8" fill="#1E293B" />
          <circle cx="119" cy="64" r="2.8" fill="#1E293B" />
          <path d="M102 74 Q110 80 118 74" fill="none" stroke="#9A3412" strokeWidth="2.2" strokeLinecap="round" />
        </>
      );

    case 'school_building':
      return (
        <>
          <rect width="220" height="150" rx="18" fill="#E0F2FE" />
          {/* Sun & Grass */}
          <circle cx="188" cy="28" r="14" fill="#FDE047" />
          <rect x="0" y="122" width="220" height="28" rx="6" fill="#4ADE80" />
          {/* Flagpole */}
          <line x1="34" y1="30" x2="34" y2="122" stroke="#475569" strokeWidth="3" />
          <rect x="36" y="32" width="26" height="9" fill="#EF4444" />
          <rect x="36" y="41" width="26" height="9" fill="#FFFFFF" />
          {/* Main School Building */}
          <rect x="56" y="58" width="132" height="66" rx="4" fill="#FEF3C7" stroke="#D97706" strokeWidth="2.5" />
          <polygon points="48,60 122,26 196,60" fill="#059669" stroke="#065F46" strokeWidth="2.5" />
          {/* Windows */}
          <rect x="68" y="72" width="20" height="18" rx="3" fill="#7DD3FC" stroke="#0284C7" strokeWidth="2" />
          <rect x="156" y="72" width="20" height="18" rx="3" fill="#7DD3FC" stroke="#0284C7" strokeWidth="2" />
          {/* Door */}
          <rect x="108" y="84" width="28" height="40" rx="4" fill="#92400E" />
          <circle cx="130" cy="105" r="2.5" fill="#FDE047" />
          {/* Clock on gable */}
          <circle cx="122" cy="48" r="9" fill="#FFFFFF" stroke="#065F46" strokeWidth="2" />
          <line x1="122" y1="48" x2="122" y2="43" stroke="#0F172A" strokeWidth="1.8" />
          <line x1="122" y1="48" x2="126" y2="48" stroke="#0F172A" strokeWidth="1.8" />
        </>
      );

    case 'house':
      return (
        <>
          <rect width="220" height="150" rx="18" fill="#E0F2FE" />
          <circle cx="38" cy="30" r="14" fill="#FDE047" />
          <rect x="0" y="122" width="220" height="28" fill="#86EFAC" />
          {/* Tree */}
          <rect x="172" y="92" width="10" height="30" fill="#92400E" />
          <circle cx="177" cy="78" r="20" fill="#16A34A" />
          {/* Chimney */}
          <rect x="130" y="34" width="16" height="28" fill="#B91C1C" />
          {/* Roof */}
          <polygon points="44,72 106,24 168,72" fill="#EF4444" stroke="#991B1B" strokeWidth="2.5" />
          {/* Walls */}
          <rect x="56" y="70" width="100" height="54" fill="#FFFBEB" stroke="#D97706" strokeWidth="2.5" />
          {/* Door & Window */}
          <rect x="70" y="88" width="24" height="36" rx="4" fill="#B45309" />
          <circle cx="88" cy="107" r="2.5" fill="#FDE047" />
          <rect x="110" y="84" width="32" height="24" rx="4" fill="#7DD3FC" stroke="#0284C7" strokeWidth="2" />
          <line x1="126" y1="84" x2="126" y2="108" stroke="#0284C7" strokeWidth="2" />
          <line x1="110" y1="96" x2="142" y2="96" stroke="#0284C7" strokeWidth="2" />
        </>
      );

    case 'family':
      return (
        <>
          <rect width="220" height="150" rx="18" fill="#FFF7ED" />
          {/* Father */}
          <circle cx="62" cy="52" r="18" fill="#FDBA8C" stroke="#9A3412" strokeWidth="2" />
          <path d="M44 46 C44 30 80 30 80 46 Z" fill="#1E293B" />
          <path d="M36 138 C36 96 46 82 62 82 C78 82 88 96 88 138 Z" fill="#0284C7" />
          {/* Mother */}
          <path d="M132 52 C132 30 184 30 184 52 L188 106 L128 106 Z" fill="#EC4899" />
          <circle cx="158" cy="54" r="16" fill="#FDBA8C" stroke="#9A3412" strokeWidth="1.8" />
          <path d="M130 138 C130 98 142 86 158 86 C174 86 186 98 186 138 Z" fill="#DB2777" />
          {/* Son & Daughter */}
          <circle cx="96" cy="78" r="13" fill="#FDBA8C" stroke="#9A3412" strokeWidth="1.8" />
          <path d="M80 138 C80 106 86 98 96 98 C106 98 112 106 112 138 Z" fill="#10B981" />
          <circle cx="126" cy="80" r="13" fill="#FDBA8C" stroke="#9A3412" strokeWidth="1.8" />
          <path d="M110 138 C110 108 116 100 126 100 C136 100 142 108 142 138 Z" fill="#F59E0B" />
          {/* Heart */}
          <path d="M110 24 C106 18 96 20 98 28 C100 34 110 40 110 40 C110 40 120 34 122 28 C124 20 114 18 110 24 Z" fill="#EF4444" />
        </>
      );

    case 'friends':
      return (
        <>
          <rect width="220" height="150" rx="18" fill="#ECFDF5" />
          {/* Friend 1 */}
          <circle cx="74" cy="56" r="20" fill="#FDBA8C" stroke="#9A3412" strokeWidth="2" />
          <path d="M54 50 C56 32 92 32 94 50 Z" fill="#1E293B" />
          <circle cx="67" cy="56" r="2.5" fill="#1E293B" />
          <circle cx="81" cy="56" r="2.5" fill="#1E293B" />
          <path d="M68 65 Q74 70 80 65" fill="none" stroke="#9A3412" strokeWidth="2" strokeLinecap="round" />
          <path d="M44 142 C44 102 56 88 74 88 C92 88 104 102 104 142 Z" fill="#0284C7" />
          {/* Friend 2 */}
          <circle cx="146" cy="56" r="20" fill="#FDBA8C" stroke="#9A3412" strokeWidth="2" />
          <path d="M126 50 C128 32 164 32 166 50 Z" fill="#0F172A" />
          <circle cx="139" cy="56" r="2.5" fill="#1E293B" />
          <circle cx="153" cy="56" r="2.5" fill="#1E293B" />
          <path d="M140 65 Q146 70 152 65" fill="none" stroke="#9A3412" strokeWidth="2" strokeLinecap="round" />
          <path d="M116 142 C116 102 128 88 146 88 C164 88 176 102 176 142 Z" fill="#10B981" />
          {/* Handshake */}
          <ellipse cx="110" cy="112" rx="14" ry="8" fill="#FDBA8C" stroke="#9A3412" strokeWidth="2" />
        </>
      );

    case 'storybook':
      return (
        <>
          <rect width="220" height="150" rx="18" fill="#EEF2FF" />
          {/* Open storybook */}
          <path d="M34 46 Q72 34 110 48 L110 124 Q72 110 34 122 Z" fill="#FFFFFF" stroke="#4338CA" strokeWidth="3" />
          <path d="M186 46 Q148 34 110 48 L110 124 Q148 110 186 122 Z" fill="#FFFFFF" stroke="#4338CA" strokeWidth="3" />
          {/* Illustration on left page */}
          <circle cx="72" cy="76" r="14" fill="#FDE047" />
          <path d="M52 102 L68 82 L82 96 L94 86 L100 102 Z" fill="#34D399" />
          {/* Lines on right page */}
          <line x1="124" y1="68" x2="172" y2="68" stroke="#818CF8" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="124" y1="82" x2="172" y2="82" stroke="#A5B4FC" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="124" y1="96" x2="162" y2="96" stroke="#A5B4FC" strokeWidth="3.5" strokeLinecap="round" />
          {/* Floating stars */}
          <circle cx="110" cy="26" r="6" fill="#F59E0B" />
          <circle cx="88" cy="22" r="4" fill="#38BDF8" />
          <circle cx="132" cy="22" r="4" fill="#EC4899" />
        </>
      );

    /* ==================== DARS 2: AL-MARAFIQ AL-MADRASIYYAH ==================== */
    case 'classroom':
      return (
        <>
          <rect width="220" height="150" rx="18" fill="#F0F9FF" />
          {/* Wall & Floor */}
          <rect x="0" y="106" width="220" height="44" fill="#FED7AA" />
          {/* Green Blackboard */}
          <rect x="34" y="18" width="152" height="62" rx="6" fill="#065F46" stroke="#92400E" strokeWidth="4" />
          <line x1="56" y1="38" x2="164" y2="38" stroke="#A7F3D0" strokeWidth="3" strokeLinecap="round" />
          <line x1="76" y1="54" x2="152" y2="54" stroke="#FEF08A" strokeWidth="3" strokeLinecap="round" />
          {/* Two Student Desks */}
          <rect x="28" y="96" width="70" height="14" rx="4" fill="#D97706" stroke="#78350F" strokeWidth="2" />
          <line x1="36" y1="110" x2="36" y2="136" stroke="#78350F" strokeWidth="4" />
          <line x1="90" y1="110" x2="90" y2="136" stroke="#78350F" strokeWidth="4" />
          <rect x="122" y="96" width="70" height="14" rx="4" fill="#D97706" stroke="#78350F" strokeWidth="2" />
          <line x1="130" y1="110" x2="130" y2="136" stroke="#78350F" strokeWidth="4" />
          <line x1="184" y1="110" x2="184" y2="136" stroke="#78350F" strokeWidth="4" />
          {/* Books on desks */}
          <rect x="44" y="88" width="26" height="8" rx="2" fill="#3B82F6" />
          <rect x="138" y="88" width="26" height="8" rx="2" fill="#10B981" />
        </>
      );

    case 'library':
      return (
        <>
          <rect width="220" height="150" rx="18" fill="#FEF3C7" />
          {/* Tall Bookshelves */}
          <rect x="22" y="16" width="176" height="92" rx="6" fill="#92400E" stroke="#78350F" strokeWidth="3" />
          {/* Top Shelf */}
          <rect x="30" y="24" width="160" height="34" fill="#FEF9C3" />
          {[
            { x: 34, c: '#EF4444' },
            { x: 48, c: '#3B82F6' },
            { x: 62, c: '#10B981' },
            { x: 76, c: '#F59E0B' },
            { x: 92, c: '#8B5CF6' },
            { x: 108, c: '#EC4899' },
            { x: 124, c: '#0EA5E9' },
            { x: 140, c: '#22C55E' },
            { x: 156, c: '#F97316' },
            { x: 172, c: '#6366F1' },
          ].map((b) => (
            <rect key={b.x} x={b.x} y="28" width="12" height="30" rx="2" fill={b.c} />
          ))}
          {/* Bottom Shelf */}
          <rect x="30" y="66" width="160" height="34" fill="#FEF9C3" />
          {[
            { x: 36, c: '#06B6D4' },
            { x: 52, c: '#E11D48' },
            { x: 68, c: '#16A34A' },
            { x: 84, c: '#D97706' },
            { x: 102, c: '#4F46E5' },
            { x: 118, c: '#0D9488' },
            { x: 134, c: '#DC2626' },
            { x: 150, c: '#2563EB' },
            { x: 168, c: '#9333EA' },
          ].map((b) => (
            <rect key={b.x} x={b.x} y="70" width="12" height="30" rx="2" fill={b.c} />
          ))}
          {/* Reading Table */}
          <rect x="44" y="118" width="132" height="14" rx="4" fill="#B45309" />
          <rect x="86" y="109" width="48" height="10" rx="2" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2" />
        </>
      );

    case 'mosque':
      return (
        <>
          <rect width="220" height="150" rx="18" fill="#ECFDF5" />
          <rect x="0" y="126" width="220" height="24" fill="#6EE7B7" />
          {/* Minaret Left */}
          <rect x="32" y="54" width="18" height="74" fill="#FFFFFF" stroke="#059669" strokeWidth="2" />
          <path d="M30 56 Q41 34 52 56 Z" fill="#10B981" stroke="#047857" strokeWidth="2" />
          {/* Minaret Right */}
          <rect x="170" y="54" width="18" height="74" fill="#FFFFFF" stroke="#059669" strokeWidth="2" />
          <path d="M168 56 Q179 34 190 56 Z" fill="#10B981" stroke="#047857" strokeWidth="2" />
          {/* Main Dome */}
          <path d="M62 76 C62 32 158 32 158 76 Z" fill="#10B981" stroke="#047857" strokeWidth="2.5" />
          {/* Crescent Moon */}
          <circle cx="110" cy="24" r="9" fill="#F59E0B" />
          <circle cx="114" cy="22" r="7" fill="#ECFDF5" />
          {/* Main Body */}
          <rect x="54" y="76" width="112" height="52" fill="#FFFFFF" stroke="#059669" strokeWidth="2.5" />
          {/* Arched Entrance */}
          <path d="M94 128 L94 98 Q110 82 126 98 L126 128 Z" fill="#047857" />
          {/* Side Windows */}
          <path d="M66 112 L66 96 Q74 88 82 96 L82 112 Z" fill="#A7F3D0" stroke="#059669" strokeWidth="1.5" />
          <path d="M138 112 L138 96 Q146 88 154 96 L154 112 Z" fill="#A7F3D0" stroke="#059669" strokeWidth="1.5" />
        </>
      );

    case 'canteen':
      return (
        <>
          <rect width="220" height="150" rx="18" fill="#FFF7ED" />
          {/* Striped Awning */}
          {[24, 52, 80, 108, 136, 164].map((x, idx) => (
            <path
              key={x}
              d={`M${x} 22 H${x + 28} V46 Q${x + 14} 56 ${x} 46 Z`}
              fill={idx % 2 === 0 ? '#F97316' : '#FEF3C7'}
              stroke="#C2410C"
              strokeWidth="1.5"
            />
          ))}
          {/* Shop Frame */}
          <rect x="28" y="48" width="164" height="84" fill="#FFFFFF" stroke="#EA580C" strokeWidth="2.5" />
          {/* Counter */}
          <rect x="28" y="96" width="164" height="36" fill="#FDBA74" stroke="#EA580C" strokeWidth="2" />
          {/* Food Bowl & Drink Cup on Counter */}
          <path d="M54 84 Q74 102 94 84 Z" fill="#EF4444" stroke="#991B1B" strokeWidth="2" />
          <ellipse cx="74" cy="84" rx="18" ry="5" fill="#FEF08A" />
          {/* Juice Glass with Straw */}
          <rect x="132" y="68" width="24" height="28" rx="4" fill="#38BDF8" stroke="#0369A1" strokeWidth="2" />
          <line x1="146" y1="68" x2="156" y2="54" stroke="#EF4444" strokeWidth="3" strokeLinecap="round" />
          {/* Bread/Plate */}
          <ellipse cx="110" cy="92" rx="14" ry="6" fill="#D97706" />
        </>
      );

    case 'sports_field':
      return (
        <>
          <rect width="220" height="150" rx="18" fill="#DCFCE7" />
          {/* Green Pitch */}
          <rect x="14" y="34" width="192" height="98" rx="10" fill="#22C55E" stroke="#15803D" strokeWidth="3" />
          {/* Pitch Lines */}
          <line x1="110" y1="34" x2="110" y2="132" stroke="#FFFFFF" strokeWidth="2.5" />
          <circle cx="110" cy="83" r="20" fill="none" stroke="#FFFFFF" strokeWidth="2.5" />
          {/* Left Goal */}
          <rect x="14" y="62" width="18" height="42" fill="none" stroke="#FFFFFF" strokeWidth="3" />
          {/* Right Goal */}
          <rect x="188" y="62" width="18" height="42" fill="none" stroke="#FFFFFF" strokeWidth="3" />
          {/* Soccer Ball */}
          <circle cx="110" cy="83" r="13" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.5" />
          <polygon points="110,75 116,80 114,88 106,88 104,80" fill="#0F172A" />
        </>
      );

    case 'science_lab':
      return (
        <>
          <rect width="220" height="150" rx="18" fill="#ECFEFF" />
          {/* Lab Table */}
          <rect x="18" y="114" width="184" height="18" rx="5" fill="#0E7490" />
          {/* Conical Flask (Erlenmeyer) */}
          <path d="M58 44 H76 V64 L96 112 H38 L58 64 Z" fill="#FFFFFF" stroke="#0369A1" strokeWidth="3" />
          <path d="M46 92 H88 L95 110 H39 Z" fill="#10B981" />
          <circle cx="64" cy="99" r="3" fill="#D1FAE5" />
          <circle cx="74" cy="103" r="2.5" fill="#D1FAE5" />
          {/* Test Tubes in Rack */}
          <rect x="116" y="42" width="14" height="62" rx="7" fill="#FFFFFF" stroke="#0369A1" strokeWidth="2.5" />
          <rect x="118" y="68" width="10" height="34" rx="5" fill="#3B82F6" />
          <rect x="142" y="42" width="14" height="62" rx="7" fill="#FFFFFF" stroke="#0369A1" strokeWidth="2.5" />
          <rect x="144" y="60" width="10" height="42" rx="5" fill="#F59E0B" />
          <rect x="168" y="42" width="14" height="62" rx="7" fill="#FFFFFF" stroke="#0369A1" strokeWidth="2.5" />
          <rect x="170" y="74" width="10" height="28" rx="5" fill="#EC4899" />
          <rect x="108" y="84" width="82" height="8" rx="3" fill="#64748B" />
        </>
      );

    case 'computer_lab':
      return (
        <>
          <rect width="220" height="150" rx="18" fill="#EFF6FF" />
          {/* Desk */}
          <rect x="20" y="118" width="180" height="16" rx="5" fill="#64748B" />
          {/* Monitor */}
          <rect x="52" y="24" width="116" height="72" rx="8" fill="#1E293B" stroke="#0F172A" strokeWidth="3" />
          <rect x="60" y="32" width="100" height="56" rx="4" fill="#38BDF8" />
          {/* Screen UI Lines */}
          <rect x="70" y="42" width="38" height="10" rx="3" fill="#FFFFFF" />
          <rect x="70" y="58" width="76" height="6" rx="3" fill="#E0F2FE" />
          <rect x="70" y="70" width="56" height="6" rx="3" fill="#BAE6FD" />
          {/* Stand */}
          <rect x="102" y="96" width="16" height="14" fill="#475569" />
          <rect x="86" y="108" width="48" height="8" rx="3" fill="#334155" />
          {/* Keyboard & Mouse */}
          <rect x="58" y="120" width="82" height="10" rx="3" fill="#E2E8F0" stroke="#334155" strokeWidth="1.5" />
          <ellipse cx="160" cy="124" rx="10" ry="6" fill="#E2E8F0" stroke="#334155" strokeWidth="1.5" />
        </>
      );

    case 'garden':
      return (
        <>
          <rect width="220" height="150" rx="18" fill="#E0F2FE" />
          <circle cx="184" cy="28" r="14" fill="#FDE047" />
          {/* Lawn */}
          <path d="M0 108 Q110 88 220 108 L220 150 L0 150 Z" fill="#4ADE80" />
          {/* Tree */}
          <rect x="44" y="74" width="14" height="44" fill="#92400E" />
          <circle cx="51" cy="58" r="24" fill="#16A34A" />
          <circle cx="36" cy="64" r="16" fill="#22C55E" />
          <circle cx="66" cy="64" r="16" fill="#22C55E" />
          {/* Park Bench */}
          <rect x="108" y="92" width="62" height="10" rx="3" fill="#B45309" />
          <rect x="108" y="106" width="62" height="8" rx="3" fill="#92400E" />
          <line x1="116" y1="114" x2="116" y2="128" stroke="#475569" strokeWidth="4" />
          <line x1="162" y1="114" x2="162" y2="128" stroke="#475569" strokeWidth="4" />
          {/* Flowers */}
          {[
            { cx: 34, cy: 126, c: '#F43F5E' },
            { cx: 76, cy: 132, c: '#F59E0B' },
            { cx: 186, cy: 126, c: '#EC4899' },
          ].map((f) => (
            <g key={f.cx}>
              <line x1={f.cx} y1={f.cy} x2={f.cx} y2={f.cy + 16} stroke="#15803D" strokeWidth="3" />
              <circle cx={f.cx} cy={f.cy} r="7" fill={f.c} />
              <circle cx={f.cx} cy={f.cy} r="3" fill="#FEF08A" />
            </g>
          ))}
        </>
      );

    case 'auditorium':
      return (
        <>
          <rect width="220" height="150" rx="18" fill="#FEF2F2" />
          {/* Stage */}
          <rect x="24" y="20" width="172" height="72" rx="6" fill="#FEF9C3" stroke="#991B1B" strokeWidth="3" />
          {/* Curtains */}
          <path d="M24 20 H60 Q48 56 36 92 H24 Z" fill="#DC2626" />
          <path d="M196 20 H160 Q172 56 184 92 H196 Z" fill="#DC2626" />
          {/* Podium */}
          <rect x="98" y="54" width="24" height="36" rx="3" fill="#92400E" />
          <line x1="110" y1="54" x2="110" y2="44" stroke="#1E293B" strokeWidth="2.5" />
          <circle cx="110" cy="42" r="3.5" fill="#1E293B" />
          {/* Stage Floor */}
          <rect x="18" y="90" width="184" height="12" rx="3" fill="#78350F" />
          {/* Audience Chairs */}
          {[36, 72, 108, 144, 180].map((x) => (
            <rect key={x} x={x - 12} y="114" width="24" height="22" rx="5" fill="#2563EB" stroke="#1E3A8A" strokeWidth="2" />
          ))}
        </>
      );

    case 'clinic_uks':
      return (
        <>
          <rect width="220" height="150" rx="18" fill="#F0FDF4" />
          {/* Wall Red Cross Sign */}
          <rect x="90" y="16" width="40" height="40" rx="10" fill="#FFFFFF" stroke="#10B981" strokeWidth="2.5" />
          <rect x="106" y="24" width="8" height="24" rx="2" fill="#EF4444" />
          <rect x="98" y="32" width="24" height="8" rx="2" fill="#EF4444" />
          {/* Patient Bed */}
          <rect x="34" y="88" width="152" height="24" rx="6" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2.5" />
          <rect x="38" y="76" width="32" height="14" rx="6" fill="#BAE6FD" stroke="#0284C7" strokeWidth="2" />
          <rect x="78" y="86" width="106" height="24" rx="5" fill="#38BDF8" />
          <line x1="38" y1="74" x2="38" y2="132" stroke="#334155" strokeWidth="5" strokeLinecap="round" />
          <line x1="182" y1="84" x2="182" y2="132" stroke="#334155" strokeWidth="5" strokeLinecap="round" />
        </>
      );

    case 'bathroom':
      return (
        <>
          <rect width="220" height="150" rx="18" fill="#E0F2FE" />
          {/* Mirror */}
          <rect x="74" y="16" width="72" height="50" rx="10" fill="#BAE6FD" stroke="#0284C7" strokeWidth="3" />
          <line x1="88" y1="30" x2="104" y2="46" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
          {/* Faucet & Water Drop */}
          <path d="M110 74 Q110 66 118 66 L124 66" fill="none" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
          <path d="M124 72 C124 72 119 80 124 83 C129 80 124 72 124 72 Z" fill="#0EA5E9" />
          {/* Sink Basin */}
          <path d="M64 86 H156 Q152 112 110 112 Q68 112 64 86 Z" fill="#FFFFFF" stroke="#0284C7" strokeWidth="3" />
          <rect x="102" y="112" width="16" height="32" fill="#E2E8F0" stroke="#64748B" strokeWidth="2" />
        </>
      );

    case 'parking_area':
      return (
        <>
          <rect width="220" height="150" rx="18" fill="#F1F5F9" />
          {/* Shelter Roof */}
          <path d="M24 38 L196 24 V36 L24 50 Z" fill="#0284C7" />
          <line x1="34" y1="48" x2="34" y2="132" stroke="#475569" strokeWidth="5" />
          <line x1="186" y1="36" x2="186" y2="132" stroke="#475569" strokeWidth="5" />
          {/* Ground */}
          <rect x="16" y="128" width="188" height="10" rx="4" fill="#94A3B8" />
          {/* Bicycle */}
          <circle cx="78" cy="108" r="20" fill="none" stroke="#1E293B" strokeWidth="4" />
          <circle cx="144" cy="108" r="20" fill="none" stroke="#1E293B" strokeWidth="4" />
          <polyline points="78,108 106,80 132,80 144,108 108,108 78,108" fill="none" stroke="#EF4444" strokeWidth="4" strokeLinejoin="round" />
          <line x1="106" y1="80" x2="102" y2="68" stroke="#1E293B" strokeWidth="3.5" />
          <line x1="94" y1="68" x2="110" y2="68" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" />
          <line x1="132" y1="80" x2="136" y2="66" stroke="#1E293B" strokeWidth="3.5" />
          <line x1="130" y1="66" x2="146" y2="66" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" />
        </>
      );

    /* ==================== DARS 3: AL-ADAWAT AL-MADRASIYYAH ==================== */
    case 'backpack':
      return (
        <>
          <rect width="220" height="150" rx="18" fill="#EFF6FF" />
          {/* Top Handle */}
          <path d="M94 34 C94 18 126 18 126 34" fill="none" stroke="#1D4ED8" strokeWidth="6" strokeLinecap="round" />
          {/* Side Straps */}
          <rect x="52" y="54" width="14" height="66" rx="7" fill="#1E40AF" />
          <rect x="154" y="54" width="14" height="66" rx="7" fill="#1E40AF" />
          {/* Main Bag Body */}
          <rect x="62" y="34" width="96" height="100" rx="22" fill="#2563EB" stroke="#1E3A8A" strokeWidth="3" />
          {/* Top Flap Accent */}
          <path d="M62 66 Q110 82 158 66" fill="none" stroke="#93C5FD" strokeWidth="3" />
          {/* Front Pocket */}
          <rect x="78" y="84" width="64" height="38" rx="10" fill="#60A5FA" stroke="#1E3A8A" strokeWidth="2.5" />
          {/* Zipper */}
          <line x1="84" y1="94" x2="136" y2="94" stroke="#FEF08A" strokeWidth="3" strokeDasharray="4 3" />
          <circle cx="136" cy="94" r="4" fill="#FBBF24" />
        </>
      );

    case 'textbook':
      return (
        <>
          <rect width="220" height="150" rx="18" fill="#ECFDF5" />
          {/* Spine & Pages */}
          <rect x="54" y="24" width="112" height="102" rx="8" fill="#059669" stroke="#065F46" strokeWidth="3" />
          <rect x="54" y="24" width="18" height="102" rx="4" fill="#047857" />
          {/* White Page Edges on Bottom */}
          <rect x="66" y="114" width="96" height="10" rx="3" fill="#FFFFFF" stroke="#065F46" strokeWidth="2" />
          {/* Cover Decoration */}
          <rect x="84" y="42" width="68" height="30" rx="6" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
          <line x1="94" y1="54" x2="142" y2="54" stroke="#92400E" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="102" y1="64" x2="134" y2="64" stroke="#B45309" strokeWidth="3" strokeLinecap="round" />
          {/* Bookmark Ribbon */}
          <polygon points="134,124 146,124 146,142 140,136 134,142" fill="#EF4444" />
        </>
      );

    case 'notebook':
      return (
        <>
          <rect width="220" height="150" rx="18" fill="#FEF9C3" />
          {/* Spiral Notebook Cover */}
          <rect x="58" y="20" width="108" height="110" rx="8" fill="#FFFFFF" stroke="#D97706" strokeWidth="3" />
          {/* Spiral Rings */}
          {[34, 52, 70, 88, 106, 120].map((y) => (
            <ellipse key={y} cx="58" cy={y} rx="9" ry="4" fill="none" stroke="#475569" strokeWidth="3" />
          ))}
          {/* Margin Line & Ruled Lines */}
          <line x1="80" y1="22" x2="80" y2="128" stroke="#FCA5A5" strokeWidth="2" />
          {[42, 58, 74, 90, 106].map((y) => (
            <line key={y} x1="86" y1={y} x2="154" y2={y} stroke="#93C5FD" strokeWidth="2.5" strokeLinecap="round" />
          ))}
        </>
      );

    case 'fountain_pen':
      return (
        <>
          <rect width="220" height="150" rx="18" fill="#EEF2FF" />
          <g transform="rotate(-32 110 75)">
            {/* Pen Body */}
            <rect x="46" y="64" width="110" height="22" rx="10" fill="#1D4ED8" stroke="#1E3A8A" strokeWidth="2.5" />
            {/* Metallic Band & Clip */}
            <rect x="114" y="64" width="10" height="22" fill="#FBBF24" />
            <rect x="122" y="58" width="32" height="5" rx="2.5" fill="#FBBF24" stroke="#B45309" strokeWidth="1" />
            {/* Nib */}
            <polygon points="46,66 20,75 46,84" fill="#CBD5E1" stroke="#334155" strokeWidth="2" />
            <line x1="20" y1="75" x2="38" y2="75" stroke="#1E293B" strokeWidth="2" />
          </g>
          {/* Ink Swirl */}
          <path d="M40 120 Q72 108 104 122 T174 118" fill="none" stroke="#2563EB" strokeWidth="3.5" strokeLinecap="round" />
        </>
      );

    case 'pencil':
      return (
        <>
          <rect width="220" height="150" rx="18" fill="#FFFBEB" />
          <g transform="rotate(-28 110 75)">
            {/* Eraser End */}
            <rect x="156" y="64" width="22" height="22" rx="6" fill="#FB7185" stroke="#BE123C" strokeWidth="2" />
            {/* Metal Ferrule */}
            <rect x="144" y="64" width="14" height="22" fill="#CBD5E1" stroke="#475569" strokeWidth="2" />
            {/* Yellow Wooden Shaft */}
            <rect x="52" y="64" width="92" height="22" fill="#FACC15" stroke="#CA8A04" strokeWidth="2.5" />
            <line x1="52" y1="71" x2="144" y2="71" stroke="#EAB308" strokeWidth="2" />
            <line x1="52" y1="79" x2="144" y2="79" stroke="#EAB308" strokeWidth="2" />
            {/* Sharpened Wood Cone & Graphite Tip */}
            <polygon points="52,64 22,75 52,86" fill="#FDE68A" stroke="#CA8A04" strokeWidth="2" />
            <polygon points="32,71 22,75 32,79" fill="#1E293B" />
          </g>
        </>
      );

    case 'ruler':
      return (
        <>
          <rect width="220" height="150" rx="18" fill="#F0FDF4" />
          <g transform="rotate(-14 110 75)">
            <rect x="20" y="54" width="180" height="42" rx="6" fill="#FDE047" stroke="#A16207" strokeWidth="3" />
            {Array.from({ length: 15 }, (_, i) => {
              const x = 32 + i * 11;
              const tall = i % 2 === 0;
              return (
                <line
                  key={x}
                  x1={x}
                  y1="54"
                  x2={x}
                  y2={tall ? '74' : '66'}
                  stroke="#713F12"
                  strokeWidth={tall ? '2.8' : '2'}
                />
              );
            })}
          </g>
        </>
      );

    case 'eraser':
      return (
        <>
          <rect width="220" height="150" rx="18" fill="#FDF2F8" />
          <g transform="rotate(-18 110 75)">
            {/* Pink Side */}
            <rect x="46" y="48" width="76" height="54" rx="10" fill="#FB7185" stroke="#BE123C" strokeWidth="3" />
            {/* Blue Side */}
            <rect x="120" y="48" width="52" height="54" rx="10" fill="#38BDF8" stroke="#0369A1" strokeWidth="3" />
            {/* White Paper Sleeve in Middle */}
            <rect x="96" y="46" width="38" height="58" rx="4" fill="#FFFFFF" stroke="#475569" strokeWidth="2.5" />
            <line x1="106" y1="66" x2="124" y2="66" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />
            <line x1="106" y1="80" x2="124" y2="80" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />
          </g>
        </>
      );

    case 'pencil_case':
      return (
        <>
          <rect width="220" height="150" rx="18" fill="#F5F3FF" />
          {/* Pencils peeking out */}
          <rect x="136" y="34" width="12" height="46" rx="3" fill="#FACC15" stroke="#A16207" strokeWidth="2" transform="rotate(14 142 56)" />
          <rect x="154" y="38" width="12" height="42" rx="3" fill="#10B981" stroke="#065F46" strokeWidth="2" transform="rotate(24 160 58)" />
          {/* Zipper Case Body */}
          <rect x="34" y="64" width="152" height="60" rx="18" fill="#8B5CF6" stroke="#5B21B6" strokeWidth="3" />
          <line x1="44" y1="82" x2="176" y2="82" stroke="#FDE047" strokeWidth="4" strokeDasharray="6 4" />
          <circle cx="174" cy="82" r="7" fill="#FBBF24" stroke="#92400E" strokeWidth="2" />
          {/* Cute Patch */}
          <circle cx="84" cy="102" r="10" fill="#DDD6FE" />
          <circle cx="110" cy="102" r="10" fill="#C4B5FD" />
        </>
      );

    case 'whiteboard':
      return (
        <>
          <rect width="220" height="150" rx="18" fill="#F8FAFC" />
          {/* Stand Legs */}
          <line x1="56" y1="112" x2="46" y2="140" stroke="#475569" strokeWidth="5" strokeLinecap="round" />
          <line x1="164" y1="112" x2="174" y2="140" stroke="#475569" strokeWidth="5" strokeLinecap="round" />
          {/* Board Frame */}
          <rect x="26" y="18" width="168" height="94" rx="8" fill="#FFFFFF" stroke="#64748B" strokeWidth="5" />
          {/* Marker strokes */}
          <line x1="48" y1="42" x2="156" y2="42" stroke="#0284C7" strokeWidth="4" strokeLinecap="round" />
          <line x1="68" y1="62" x2="170" y2="62" stroke="#10B981" strokeWidth="4" strokeLinecap="round" />
          <line x1="56" y1="82" x2="132" y2="82" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round" />
          {/* Tray with Marker & Duster */}
          <rect x="78" y="106" width="64" height="8" rx="3" fill="#94A3B8" />
          <rect x="86" y="100" width="22" height="7" rx="2" fill="#1E293B" />
          <rect x="114" y="101" width="22" height="5" rx="2" fill="#EF4444" />
        </>
      );

    case 'dictionary':
      return (
        <>
          <rect width="220" height="150" rx="18" fill="#FFF7ED" />
          {/* Thick Dictionary Book */}
          <rect x="46" y="22" width="114" height="106" rx="8" fill="#B45309" stroke="#78350F" strokeWidth="3" />
          <rect x="46" y="22" width="20" height="106" rx="4" fill="#92400E" />
          {/* Index Tabs on Right Edge */}
          <rect x="160" y="34" width="12" height="16" rx="3" fill="#EF4444" />
          <rect x="160" y="54" width="12" height="16" rx="3" fill="#3B82F6" />
          <rect x="160" y="74" width="12" height="16" rx="3" fill="#10B981" />
          <rect x="160" y="94" width="12" height="16" rx="3" fill="#F59E0B" />
          {/* Magnifying Glass Emblem on Cover */}
          <circle cx="110" cy="68" r="22" fill="#FEF3C7" stroke="#78350F" strokeWidth="3" />
          <line x1="126" y1="84" x2="142" y2="100" stroke="#78350F" strokeWidth="6" strokeLinecap="round" />
        </>
      );

    case 'wall_clock':
      return (
        <>
          <rect width="220" height="150" rx="18" fill="#E0F2FE" />
          <circle cx="110" cy="75" r="54" fill="#0284C7" stroke="#075985" strokeWidth="3" />
          <circle cx="110" cy="75" r="45" fill="#FFFFFF" />
          {/* Hour Ticks */}
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const x1 = 110 + Math.cos(rad) * 34;
            const y1 = 75 + Math.sin(rad) * 34;
            const x2 = 110 + Math.cos(rad) * 41;
            const y2 = 75 + Math.sin(rad) * 41;
            return (
              <line
                key={deg}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="#0F172A"
                strokeWidth={deg % 90 === 0 ? '3.5' : '2'}
                strokeLinecap="round"
              />
            );
          })}
          {/* Clock Hands */}
          <line x1="110" y1="75" x2="110" y2="48" stroke="#0F172A" strokeWidth="4.5" strokeLinecap="round" />
          <line x1="110" y1="75" x2="134" y2="75" stroke="#EF4444" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="110" cy="75" r="5" fill="#0F172A" />
        </>
      );

    case 'compass_math':
      return (
        <>
          <rect width="220" height="150" rx="18" fill="#F0F9FF" />
          {/* Drawn Dotted Circle Arc */}
          <path d="M54 122 A64 20 0 1 0 166 122" fill="none" stroke="#38BDF8" strokeWidth="3" strokeDasharray="5 4" />
          {/* Top Handle */}
          <rect x="104" y="16" width="12" height="20" rx="4" fill="#475569" />
          <circle cx="110" cy="40" r="10" fill="#94A3B8" stroke="#1E293B" strokeWidth="2.5" />
          {/* Left Needle Leg */}
          <line x1="106" y1="46" x2="74" y2="122" stroke="#334155" strokeWidth="6" strokeLinecap="round" />
          <line x1="74" y1="122" x2="68" y2="134" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
          {/* Right Pencil Leg */}
          <line x1="114" y1="46" x2="146" y2="116" stroke="#334155" strokeWidth="6" strokeLinecap="round" />
          {/* Attached Pencil */}
          <rect x="138" y="88" width="10" height="36" rx="2" fill="#FACC15" stroke="#A16207" strokeWidth="2" transform="rotate(-18 143 106)" />
          <polygon points="146,124 152,134 154,121" fill="#1E293B" />
        </>
      );

    case 'scissors':
      return (
        <>
          <rect width="220" height="150" rx="18" fill="#FEF2F2" />
          {/* Blades */}
          <polygon points="94,76 184,38 176,56 104,84" fill="#CBD5E1" stroke="#475569" strokeWidth="2.5" />
          <polygon points="94,74 184,112 176,94 104,66" fill="#94A3B8" stroke="#475569" strokeWidth="2.5" />
          {/* Pivot Screw */}
          <circle cx="104" cy="75" r="5" fill="#1E293B" />
          {/* Handles */}
          <ellipse cx="62" cy="54" rx="22" ry="15" fill="none" stroke="#EF4444" strokeWidth="8" />
          <ellipse cx="62" cy="96" rx="22" ry="15" fill="none" stroke="#EF4444" strokeWidth="8" />
          <line x1="80" y1="62" x2="100" y2="73" stroke="#EF4444" strokeWidth="7" strokeLinecap="round" />
          <line x1="80" y1="88" x2="100" y2="77" stroke="#EF4444" strokeWidth="7" strokeLinecap="round" />
        </>
      );

    case 'sharpener':
      return (
        <>
          <rect width="220" height="150" rx="18" fill="#ECFDF5" />
          {/* Sharpener Body */}
          <path d="M58 40 C58 30 162 30 162 40 L152 114 C150 122 70 122 68 114 Z" fill="#10B981" stroke="#065F46" strokeWidth="3" />
          {/* Blade Plate */}
          <rect x="88" y="48" width="44" height="54" rx="4" fill="#E2E8F0" stroke="#475569" strokeWidth="2.5" />
          <line x1="108" y1="50" x2="108" y2="100" stroke="#334155" strokeWidth="3" />
          <circle cx="120" cy="75" r="4" fill="#475569" />
          {/* Pencil Entry Hole */}
          <circle cx="76" cy="75" r="9" fill="#064E3B" />
        </>
      );

    case 'map_atlas':
      return (
        <>
          <rect width="220" height="150" rx="18" fill="#EFF6FF" />
          {/* Hanging Wooden Rods */}
          <rect x="28" y="18" width="164" height="8" rx="4" fill="#92400E" />
          <rect x="28" y="124" width="164" height="8" rx="4" fill="#92400E" />
          {/* Sea Canvas */}
          <rect x="38" y="26" width="144" height="98" fill="#7DD3FC" stroke="#0284C7" strokeWidth="2.5" />
          {/* Continents / Islands */}
          <path d="M50 48 Q72 34 88 52 Q82 70 62 72 Q46 66 50 48 Z" fill="#22C55E" stroke="#15803D" strokeWidth="2" />
          <path d="M104 42 Q142 36 162 56 Q154 78 124 72 Q102 64 104 42 Z" fill="#22C55E" stroke="#15803D" strokeWidth="2" />
          <path d="M74 88 Q98 82 114 96 Q104 112 82 108 Z" fill="#4ADE80" stroke="#15803D" strokeWidth="2" />
          <path d="M132 88 Q158 84 168 102 Q152 114 134 104 Z" fill="#4ADE80" stroke="#15803D" strokeWidth="2" />
          {/* Compass Rose */}
          <circle cx="56" cy="106" r="9" fill="#FEF3C7" stroke="#B45309" strokeWidth="1.5" />
          <polygon points="56,99 59,106 56,113 53,106" fill="#EF4444" />
        </>
      );
  }
}

export const ArabicVocabIllustration: React.FC<ArabicVocabIllustrationProps> = ({
  imageKey,
  className = 'w-full h-36 sm:h-40',
}) => {
  return (
    <svg
      viewBox="0 0 220 150"
      role="img"
      aria-label="Ilustrasi mufradat bahasa Arab"
      className={`${className} select-none`}
      preserveAspectRatio="xMidYMid meet"
    >
      {renderScene(imageKey)}
    </svg>
  );
};
