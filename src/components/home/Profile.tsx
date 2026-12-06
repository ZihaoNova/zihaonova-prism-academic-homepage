'use client';

import { useState, useEffect, useId } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import {
    EnvelopeIcon,
    AcademicCapIcon,
    HeartIcon,
    MapPinIcon
} from '@heroicons/react/24/outline';
import { MapPinIcon as MapPinSolidIcon, EnvelopeIcon as EnvelopeSolidIcon } from '@heroicons/react/24/solid';
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid';
import { Database, Github, Globe, Linkedin, Pin } from 'lucide-react';
import type { SiteConfig } from '@/lib/config';
import type { ProfilePersonalNote, ServiceMetric } from '@/types/page';
import { withBasePath } from '@/lib/sitePath.mjs';
import { useMessages } from '@/lib/i18n/useMessages';
import PersonalNotePopover from '@/components/home/PersonalNotePopover';

// Custom ORCID icon component
const OrcidIcon = ({ className }: { className?: string }) => (
    <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        className={className}
        xmlns="http://www.w3.org/2000/svg"
    >
        <path d="M12 0C5.372 0 0 5.372 0 12s5.372 12 12 12 12-5.372 12-12S18.628 0 12 0zM7.369 4.378c.525 0 .947.431.947.947s-.422.947-.947.947a.95.95 0 0 1-.947-.947c0-.525.422-.947.947-.947zm-.722 3.038h1.444v10.041H6.647V7.416zm3.562 0h3.9c3.712 0 5.344 2.653 5.344 5.025 0 2.578-2.016 5.025-5.325 5.025h-3.919V7.416zm1.444 1.303v7.444h2.297c3.272 0 4.022-2.484 4.022-3.722 0-2.016-1.284-3.722-4.097-3.722h-2.222z" />
    </svg>
);

// Custom University / Institutional Profile icon (FontAwesome fa-university solid)
const UniversityIcon = ({ className }: { className?: string }) => (
    <svg
        viewBox="0 0 512 512"
        fill="currentColor"
        className={className}
        xmlns="http://www.w3.org/2000/svg"
    >
        <path d="M496 128v16a8 8 0 0 1-8 8h-24v12c0 6.627-5.373 12-12 12H60c-6.627 0-12-5.373-12-12v-12H24a8 8 0 0 1-8-8v-16a8 8 0 0 1 4.941-7.392l232-88a7.996 7.996 0 0 1 6.118 0l232 88A8 8 0 0 1 496 128zm-24 304H40c-13.255 0-24 10.745-24 24v16a8 8 0 0 0 8 8h464a8 8 0 0 0 8-8v-16c0-13.255-10.745-24-24-24zM96 192v192H64V192h32zm128 0v192h-32V192h32zm128 0v192h-32V192h32zm128 0v192h-32V192h32z" />
    </svg>
);

// Official ResearchGate square badge icon (Academicons researchgate-square)
const ResearchGateIcon = ({ className }: { className?: string }) => (
    <svg
        viewBox="0 0 448 512"
        fill="currentColor"
        className={className}
        xmlns="http://www.w3.org/2000/svg"
    >
        <path d="M 48 32 C 21.5 32 0 53.5 0 80 L 0 432 C 0 458.5 21.5 480 48 480 L 400 480 C 426.5 480 448 458.5 448 432 L 448 80 C 448 53.5 426.5 32 400 32 L 48 32 z M 325.20117 96 C 330.82804 96 335.93243 96.651372 340.45898 97.980469 C 344.93467 99.29777 348.94834 101.11477 352.49023 103.44141 C 355.98128 105.74336 359.00097 108.45416 361.49414 111.52344 C 364.05137 114.60451 366.10872 117.8918 367.7207 121.42188 C 368.34658 122.54654 368.1698 123.44247 367.17188 124.06836 L 353.27148 129.7832 C 352.09419 130.41051 351.26481 130.09098 350.61133 128.84961 C 347.4923 123.0695 344.83123 119.2734 340.45898 116.51172 C 336.03447 113.76185 331.94086 112.45703 325.20117 112.45703 C 317.87355 112.45703 314.59971 113.9142 310.00977 117.20117 C 305.45673 120.42368 302.11969 124.47694 300.15039 130.65234 C 299.75509 131.76552 299.39606 133.14769 298.97461 134.77148 C 298.62908 136.4214 298.34785 138.44168 298.16992 140.80664 C 297.99038 143.17268 297.82317 146.1016 297.66992 149.55469 C 297.56787 153.0078 297.51758 157.20137 297.51758 162.06055 C 297.51758 166.94478 297.56786 171.13868 297.66992 174.5918 C 297.82327 178.03162 297.99053 180.96013 298.16992 183.32617 C 298.34783 185.71726 298.62908 187.72549 298.97461 189.38867 C 299.39641 190.98738 299.75509 192.3661 300.15039 193.49219 C 302.11969 199.64289 304.93311 203.00606 309.07617 205.70508 C 313.16841 208.4417 317.87355 210.41211 325.20117 210.41211 C 331.71062 210.41211 337.66996 208.55732 341.55664 205.73047 C 345.40647 202.90468 348.60259 199.17139 350.03516 194.06836 C 350.6625 191.91967 351.46763 189.24603 352.01758 185.97266 C 352.51636 182.69897 352.51758 179.23534 352.51758 174.45312 C 352.51758 173.69762 352.09388 173.3125 351.39062 173.3125 L 329.12695 173.3125 C 327.87376 173.3125 327.25977 172.7001 327.25977 171.44727 L 327.25977 158.68555 C 327.25977 157.41946 327.87376 156.80469 329.12695 156.80469 L 369.98438 156.80469 C 371.26371 156.80469 371.86523 157.41911 371.86523 158.68555 L 371.86523 169.5918 C 371.86523 175.37192 371.86484 180.73178 371.26367 185.69336 C 370.68758 190.65496 369.90853 194.94977 368.92383 198.08203 C 365.80339 207.89137 360.85476 214.8745 353.27148 220.07812 C 345.66207 225.32118 335.85368 228.14648 325.20117 228.14648 C 314.25539 228.14648 305.03638 225.62955 297.51758 220.62891 C 289.9855 215.56528 284.59997 208.13333 281.31445 198.19727 C 280.68713 196.3182 280.20261 194.3877 279.83203 192.36719 C 279.4482 190.35994 279.10141 188.019 278.79492 185.32031 C 278.47552 182.5966 278.27128 179.40138 278.14453 175.62891 C 278.01631 171.88256 277.96484 167.30393 277.96484 162.06055 C 277.96484 156.7914 278.01659 152.27876 278.14453 148.51953 C 278.27168 144.74705 278.47552 141.5101 278.79492 138.8125 C 279.10141 136.12674 279.4482 133.77484 279.83203 131.76758 C 280.20261 129.74708 280.68909 127.82829 281.31641 125.94922 C 284.60193 116.01316 289.9855 108.54511 297.51758 103.53125 C 305.03642 98.518462 314.25539 96 325.20117 96 z M 173.52734 173.8125 C 217.09601 173.8125 250.33008 193.67089 250.33008 236.45898 C 250.33008 265.48697 227.41412 294.54191 196.46875 301.7793 C 215.20225 335.0277 237.7209 364.44058 254.54883 382.75195 C 264.4473 393.45532 278.19453 403.01953 291.94141 403.01953 L 291.94141 412.93164 C 287.74856 414.86159 280.88088 416 274.39648 416 C 252.23637 416 234.67781 407.22664 223.19531 393.45508 C 210.61105 378.95271 188.44983 347.61039 165.15039 305.98633 C 152.89914 305.98633 144.88164 305.98606 135.71289 305.21875 L 135.71289 369.00391 C 135.71289 392.7001 141.08505 397.67521 151.39062 399.17188 L 171.26367 401.88086 L 171.26367 412.93164 C 161.71108 412.56105 139.54998 411.80469 122.36328 411.80469 C 104.39603 411.80469 86.441431 412.56105 76.134766 412.93164 L 76.134766 401.88086 L 90.636719 399.17188 C 100.61111 397.27953 106.28906 392.7001 106.28906 369.00391 L 106.28906 218.50586 C 106.28906 194.79824 100.61076 190.24462 90.636719 188.32617 L 76.134766 185.66602 L 76.134766 174.58008 C 85.661226 174.95066 100.95604 174.94922 116.26367 174.94922 C 133.04039 174.94922 151.00846 173.8125 173.52734 173.8125 z M 166.66016 190.99805 C 156.34026 190.99805 144.52429 190.9983 135.71289 191.76562 L 135.71289 287.61133 C 144.52429 288.44166 150.22826 288.78711 163.2207 288.78711 C 197.2364 288.78711 217.84961 268.54435 217.84961 238.36523 C 217.84961 207.82875 198.76959 190.99805 166.66016 190.99805 z" />
    </svg>
);

// Official Scopus square badge icon (Academicons)
const ScopusIcon = ({ className }: { className?: string }) => (
    <svg
        viewBox="48 48 416 416"
        fill="currentColor"
        className={className}
        xmlns="http://www.w3.org/2000/svg"
    >
        <path d="M 64,64 V 448 H 448 V 64 Z m 116.81542,99.92578 c 22.22181,0 32.04017,2.58584 45.73537,8.27051 l -1.292,20.41113 c -14.72837,-8.7855 -26.35575,-11.36718 -43.15137,-11.36718 -19.37945,0 -29.2002,14.72659 -29.2002,28.16308 0,18.08753 17.31277,24.80703 33.59181,34.62597 20.92965,12.40292 42.63573,23.51411 42.63573,48.06153 0,32.2992 -27.64955,48.57714 -54.00585,48.57714 -18.86288,0 -32.5565,-2.84253 -45.99316,-9.04393 l 3.10254,-20.41407 c 13.17814,8.01015 24.54717,11.88867 41.85937,11.88867 17.57072,0 32.29688,-11.88662 32.29688,-28.42383 0,-17.05391 -16.53489,-23.51559 -32.29688,-33.07617 -21.18819,-12.91968 -44.44336,-24.28934 -44.44336,-50.64551 0,-26.35612 19.37863,-47.02734 51.16112,-47.02734 z m 161.70412,0 c 26.09777,0 37.72572,3.10211 51.9375,9.82031 l -1.54982,19.37988 c -15.50393,-8.52716 -31.78349,-11.88573 -52.97168,-11.88573 -33.59128,0 -62.27343,26.61294 -62.27343,69.76464 0,40.82619 29.19944,71.5752 65.8916,71.5752 16.79562,0 33.59152,-3.35879 49.35351,-11.88575 l 1.54981,19.6377 c -13.95327,6.97658 -31.52275,9.82031 -52.71094,9.82031 -42.11835,0 -87.33692,-31.00949 -87.33692,-87.59766 0,-49.6116 37.98197,-88.6289 88.11037,-88.6289 z" />
    </svg>
);

// Custom Web of Science monogram icon
const WebOfScienceIcon = ({ className }: { className?: string }) => (
    <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        xmlns="http://www.w3.org/2000/svg"
    >
        <rect x="2.75" y="4" width="18.5" height="16" rx="4" />
        <text
            x="12"
            y="14.7"
            textAnchor="middle"
            fill="currentColor"
            stroke="none"
            fontSize="7.6"
            fontWeight="700"
            fontFamily="system-ui, sans-serif"
            letterSpacing="-0.3"
        >
            WoS
        </text>
    </svg>
);

// Official OpenAlex tricon mark (openalex.org/favicon.svg)
const OpenAlexIcon = ({ className }: { className?: string }) => (
    <svg
        viewBox="0 0 520 488"
        fill="currentColor"
        className={className}
        xmlns="http://www.w3.org/2000/svg"
    >
        <path d="M 60.60 472.92 Q 44.31 461.94 39.89 458.09 Q 28.22 447.93 17.66 431.33 Q 9.41 418.37 5.66 402.53 Q 2.49 389.14 1.91 385.50 Q -0.33 371.35 1.97 356.64 Q 2.47 353.49 6.99 335.01 Q 7.31 333.67 8.90 329.03 Q 9.92 326.04 11.17 323.22 Q 14.92 314.76 20.80 306.36 C 28.11 295.93 34.54 288.17 44.59 280.59 Q 54.19 273.35 62.06 268.85 Q 64.95 267.20 71.68 264.39 Q 73.63 263.58 74.14 263.63 A 0.34 0.32 22.1 0 0 74.43 263.52 Q 74.55 263.37 74.58 263.21 Q 74.59 263.15 74.74 263.11 Q 86.53 259.60 100.17 256.75 A 1.70 1.66 -72.4 0 0 100.99 256.31 Q 101.19 256.12 101.46 255.95 Q 101.74 255.78 102.05 255.76 Q 116.24 255.04 128.54 248.31 Q 144.46 239.58 153.08 223.88 Q 153.30 223.46 153.54 223.21 Q 153.95 222.77 153.85 222.30 A 0.65 0.65 0.0 0 1 154.20 221.59 Q 154.94 221.22 154.85 220.10 A 0.50 0.44 63.4 0 1 154.93 219.80 Q 155.07 219.61 155.31 219.47 Q 155.42 219.41 155.48 219.27 Q 166.05 195.09 156.16 170.63 Q 155.30 168.49 154.47 166.45 Q 154.26 165.94 154.43 165.13 Q 154.55 164.51 154.26 163.80 Q 152.69 159.90 151.93 157.79 Q 151.03 155.32 150.14 151.63 Q 149.67 149.69 147.26 139.70 Q 145.37 131.83 144.96 127.67 Q 143.62 114.01 145.11 105.04 Q 147.16 92.64 150.35 81.07 Q 152.39 73.66 156.14 65.62 Q 158.89 59.71 164.01 52.48 Q 170.55 43.23 173.15 40.14 C 181.01 30.76 191.28 23.41 201.23 16.98 Q 208.92 12.02 221.00 7.86 Q 223.78 6.90 237.13 3.77 Q 247.52 1.33 253.51 1.03 Q 265.67 0.41 274.50 1.91 Q 278.68 2.62 295.50 6.78 C 310.80 10.56 324.20 19.38 336.63 29.63 C 346.71 37.95 355.29 49.73 361.92 61.05 Q 366.36 68.64 369.85 80.15 Q 370.03 80.77 371.96 88.86 Q 373.32 94.60 373.57 95.60 Q 376.98 109.50 375.93 123.57 C 375.24 132.80 372.29 144.14 370.07 152.59 Q 367.84 161.06 363.27 169.92 A 1.06 1.05 -36.2 0 0 363.17 170.55 Q 363.32 171.53 362.63 173.60 Q 357.23 189.96 360.19 205.26 Q 363.35 221.56 373.85 233.96 Q 386.08 248.42 405.57 253.89 A 5.79 5.41 63.7 0 1 406.58 254.27 Q 410.04 255.97 414.47 255.85 A 4.32 3.99 47.3 0 1 415.33 255.92 Q 426.34 257.95 438.96 261.29 Q 445.80 263.10 452.55 266.14 Q 458.52 268.84 465.04 273.20 C 473.50 278.87 482.52 285.32 489.33 293.42 Q 497.17 302.74 503.59 313.15 Q 509.19 322.23 512.73 334.02 Q 513.58 336.86 516.36 348.82 Q 518.52 358.08 518.93 363.84 Q 519.91 377.75 517.13 390.49 Q 514.13 404.26 511.67 411.72 Q 507.96 422.93 501.63 432.39 Q 496.78 439.63 491.92 445.91 Q 488.09 450.85 479.67 458.42 Q 475.48 462.19 461.42 471.56 Q 460.04 472.49 457.11 473.91 Q 455.15 474.87 452.77 476.19 Q 452.05 476.59 451.37 476.85 Q 446.57 478.68 445.63 479.03 Q 442.36 480.27 439.79 480.91 Q 437.86 481.39 425.86 484.31 Q 417.34 486.38 411.79 486.81 Q 399.03 487.81 389.27 486.09 Q 379.21 484.32 364.00 480.14 Q 363.34 479.96 358.82 478.24 Q 358.46 478.10 358.11 478.13 Q 357.70 478.16 357.56 477.73 A 0.61 0.61 0.0 0 0 356.98 477.30 Q 356.25 477.30 355.42 476.93 Q 347.32 473.27 339.01 467.50 C 329.25 460.72 321.00 454.24 313.79 444.76 Q 307.98 437.11 305.19 432.82 Q 297.59 421.10 294.24 409.79 Q 292.55 404.07 289.04 388.00 Q 285.69 372.72 288.89 355.02 Q 289.61 351.05 292.94 337.44 Q 295.50 326.96 300.42 317.56 Q 304.45 309.86 305.36 306.64 Q 307.96 297.40 307.88 291.78 Q 307.64 274.75 298.44 262.54 Q 290.27 251.70 278.04 246.72 Q 265.56 241.63 252.34 243.81 Q 238.83 246.05 228.62 254.93 C 217.16 264.90 210.85 280.10 212.37 295.20 Q 213.44 305.81 217.39 312.96 Q 222.57 322.34 225.04 330.48 Q 229.87 346.46 232.04 360.70 Q 232.75 365.36 232.55 375.25 Q 232.42 381.68 230.63 389.66 Q 227.41 404.01 226.09 408.60 Q 222.67 420.46 215.94 430.97 Q 213.46 434.86 206.54 444.29 C 198.88 454.72 189.11 461.95 178.61 469.10 Q 172.45 473.31 164.57 476.91 Q 163.66 477.33 163.37 477.24 Q 162.91 477.11 162.67 477.55 A 0.57 0.52 -1.3 0 1 162.43 477.78 Q 157.84 479.98 139.97 484.24 Q 123.67 488.13 110.19 486.99 Q 102.63 486.34 94.97 484.51 Q 82.02 481.40 79.95 480.85 Q 79.47 480.73 73.70 478.93 A 0.13 0.12 79.4 0 1 73.61 478.86 Q 73.54 478.74 73.52 478.62 A 0.22 0.22 0.0 0 0 73.39 478.48 L 66.88 476.09 A 0.43 0.39 -0.4 0 1 66.64 475.88 Q 66.29 475.16 65.27 475.22 A 0.77 0.75 -15.8 0 1 64.55 474.83 Q 64.21 474.21 63.33 474.24 A 0.75 0.75 0.0 0 1 62.62 473.80 Q 62.37 473.26 61.36 473.18 A 1.45 1.42 -25.6 0 1 60.60 472.92 Z" />
    </svg>
);

// Official Xiaohongshu / RedNote pill badge matching official website header proportion
const RedNoteIcon = ({ className }: { className?: string }) => {
    const maskId = useId();
    return (
        <svg
            viewBox="0 0 32 22"
            className={className}
            xmlns="http://www.w3.org/2000/svg"
        >
            <defs>
                <mask id={maskId}>
                    <rect x="0" y="0" width="32" height="22" fill="white" />
                    <g transform="translate(3.04, -1.96) scale(1.08)">
                        <path
                            fill="black"
                            d="M22.405 9.879c.002.016.01.02.07.019h.725a.797.797 0 0 0 .78-.972.794.794 0 0 0-.884-.618.795.795 0 0 0-.692.794c0 .101-.002.666.001.777zm-11.509 4.808c-.203.001-1.353.004-1.685.003a2.528 2.528 0 0 1-.766-.126.025.025 0 0 0-.03.014L7.7 16.127a.025.025 0 0 0 .01.032c.111.06.336.124.495.124.66.01 1.32.002 1.981 0 .01 0 .02-.006.023-.015l.712-1.545a.025.025 0 0 0-.024-.036zM.477 9.91c-.071 0-.076.002-.076.01a.834.834 0 0 0-.01.08c-.027.397-.038.495-.234 3.06-.012.24-.034.389-.135.607-.026.057-.033.042.003.112.046.092.681 1.523.787 1.74.008.015.011.02.017.02.008 0 .033-.026.047-.044.147-.187.268-.391.371-.606.306-.635.44-1.325.486-1.706.014-.11.021-.22.03-.33l.204-2.616.022-.293c.003-.029 0-.033-.03-.034zm7.203 3.757a1.427 1.427 0 0 1-.135-.607c-.004-.084-.031-.39-.235-3.06a.443.443 0 0 0-.01-.082c-.004-.011-.052-.008-.076-.008h-1.48c-.03.001-.034.005-.03.034l.021.293c.076.982.153 1.964.233 2.946.05.4.186 1.085.487 1.706.103.215.223.419.37.606.015.018.037.051.048.049.02-.003.742-1.642.804-1.765.036-.07.03-.055.003-.112zm3.861-.913h-.872a.126.126 0 0 1-.116-.178l1.178-2.625a.025.025 0 0 0-.023-.035l-1.318-.003a.148.148 0 0 1-.135-.21l.876-1.954a.025.025 0 0 0-.023-.035h-1.56c-.01 0-.02.006-.024.015l-.926 2.068c-.085.169-.314.634-.399.938a.534.534 0 0 0-.02.191.46.46 0 0 0 .23.378.981.981 0 0 0 .46.119h.59c.041 0-.688 1.482-.834 1.972a.53.53 0 0 0-.023.172.465.465 0 0 0 .23.398c.15.092.342.12.475.12l1.66-.001c.01 0 .02-.006.023-.015l.575-1.28a.025.025 0 0 0-.024-.035zm-6.93-4.937H3.1a.032.032 0 0 0-.034.033c0 1.048-.01 2.795-.01 6.829 0 .288-.269.262-.28.262h-.74c-.04.001-.044.004-.04.047.001.037.465 1.064.555 1.263.01.02.03.033.051.033.157.003.767.009.938-.014.153-.02.3-.06.438-.132.3-.156.49-.419.595-.765.052-.172.075-.353.075-.533.002-2.33 0-4.66-.007-6.991a.032.032 0 0 0-.032-.032zm11.784 6.896c0-.014-.01-.021-.024-.022h-1.465c-.048-.001-.049-.002-.05-.049v-4.66c0-.072-.005-.07.07-.07h.863c.08 0 .075.004.075-.074V8.393c0-.082.006-.076-.08-.076h-3.5c-.064 0-.075-.006-.075.073v1.445c0 .083-.006.077.08.077h.854c.075 0 .07-.004.07.07v4.624c0 .095.008.084-.085.084-.37 0-1.11-.002-1.304 0-.048.001-.06.03-.06.03l-.697 1.519s-.014.025-.008.036c.006.01.013.008.058.008 1.748.003 3.495.002 5.243.002.03-.001.034-.006.035-.033v-1.539zm4.177-3.43c0 .013-.007.023-.02.024-.346.006-.692.004-1.037.004-.014-.002-.022-.01-.022-.024-.005-.434-.007-.869-.01-1.303 0-.072-.006-.071.07-.07l.733-.003c.041 0 .081.002.12.015.093.025.16.107.165.204.006.431.002 1.153.001 1.153zm2.67.244a1.953 1.953 0 0 0-.883-.222h-.18c-.04-.001-.04-.003-.042-.04V10.21c0-.132-.007-.263-.025-.394a1.823 1.823 0 0 0-.153-.53 1.533 1.533 0 0 0-.677-.71 2.167 2.167 0 0 0-1-.258c-.153-.003-.567 0-.72 0-.07 0-.068.004-.068-.065V7.76c0-.031-.01-.041-.046-.039H17.93s-.016 0-.023.007c-.006.006-.008.012-.008.023v.546c-.008.036-.057.015-.082.022h-.95c-.022.002-.028.008-.03.032v1.481c0 .09-.004.082.082.082h.913c.082 0 .072.128.072.128V11.19s.003.117-.06.117h-1.482c-.068 0-.06.082-.06.082v1.445s-.01.068.064.068h1.457c.082 0 .076-.006.076.079v3.225c0 .088-.007.081.082.081h1.43c.09 0 .082.007.082-.08v-3.27c0-.029.006-.035.033-.035l2.323-.003c.098 0 .191.02.28.061a.46.46 0 0 1 .274.407c.008.395.003.79.003 1.185 0 .259-.107.367-.33.367h-1.218c-.023.002-.029.008-.028.033.184.437.374.871.57 1.303a.045.045 0 0 0 .04.026c.17.005.34.002.51.003.15-.002.517.004.666-.01a2.03 2.03 0 0 0 .408-.075c.59-.18.975-.698.976-1.313v-1.981c0-.128-.01-.254-.034-.38 0 .078-.029-.641-.724-.998z"
                        />
                    </g>
                </mask>
            </defs>
            <rect x="0.5" y="0.5" width="31" height="21" rx="6.2" fill="currentColor" mask={`url(#${maskId})`} />
        </svg>
    );
};

interface ProfileProps {
    author: SiteConfig['author'];
    social: SiteConfig['social'];
    features: SiteConfig['features'];
    researchInterests?: string[];
    profileMetrics?: ServiceMetric[];
    personalNote?: ProfilePersonalNote | null;
}

export default function Profile({ author, social, features, researchInterests, profileMetrics, personalNote }: ProfileProps) {
    const messages = useMessages();

    const [hasLiked, setHasLiked] = useState(false);
    const [showThanks, setShowThanks] = useState(false);
    const [showAddress, setShowAddress] = useState(false);
    const [isAddressPinned, setIsAddressPinned] = useState(false);
    const [showEmail, setShowEmail] = useState(false);
    const [isEmailPinned, setIsEmailPinned] = useState(false);
    const [lastClickedTooltip, setLastClickedTooltip] = useState<'email' | 'address' | null>(null);

    // Check local storage for user's like status
    useEffect(() => {
        if (!features.enable_likes) return;

        const userHasLiked = localStorage.getItem('zihao-prism-user-liked');
        if (userHasLiked === 'true') {
            setHasLiked(true);
        }
    }, [features.enable_likes]);

    const handleLike = () => {
        const newLikedState = !hasLiked;
        setHasLiked(newLikedState);

        if (newLikedState) {
            localStorage.setItem('zihao-prism-user-liked', 'true');
            setShowThanks(true);
            setTimeout(() => setShowThanks(false), 2000);
        } else {
            localStorage.removeItem('zihao-prism-user-liked');
            setShowThanks(false);
        }
    };

    const socialLinks = [
        ...(social.email ? [{
            name: messages.profile.email,
            href: `mailto:${social.email}`,
            icon: EnvelopeIcon,
            isEmail: true,
        }] : []),
        ...(social.location || social.location_details ? [{
            name: messages.profile.location,
            href: social.location_url || '#',
            icon: MapPinIcon,
            isLocation: true,
        }] : []),
        ...(social.institutional_profile ? [{
            name: messages.profile.institutionalProfile,
            href: social.institutional_profile as string,
            icon: UniversityIcon,
        }] : []),
        ...(social.github ? [{
            name: 'GitHub',
            href: social.github,
            icon: Github,
        }] : []),
        ...(social.google_scholar ? [{
            name: 'Google Scholar',
            href: social.google_scholar as string,
            icon: AcademicCapIcon,
        }] : []),
        ...(social.orcid ? [{
            name: 'ORCID',
            href: social.orcid,
            icon: OrcidIcon,
        }] : []),
        ...(social.researchgate ? [{
            name: 'ResearchGate',
            href: social.researchgate as string,
            icon: ResearchGateIcon,
        }] : []),
        ...(social.scopus ? [{
            name: 'Scopus',
            href: social.scopus as string,
            icon: ScopusIcon,
            iconClassName: 'h-[19px] w-[19px]',
        }] : []),
        ...(social.openalex ? [{
            name: 'OpenAlex',
            href: social.openalex as string,
            icon: OpenAlexIcon,
            iconClassName: 'h-4 w-4',
        }] : []),
        ...(social.rednote ? [{
            name: 'RedNote (小红书)',
            href: social.rednote as string,
            icon: RedNoteIcon,
            iconClassName: 'h-[18px] w-[26px]',
        }] : []),
        ...(social.web_of_science ? [{
            name: 'Web of Science',
            href: social.web_of_science as string,
            icon: WebOfScienceIcon,
        }] : []),
        ...(social.gee ? [{
            name: 'Google Earth Engine',
            href: social.gee as string,
            icon: Globe,
        }] : []),
        ...(social.zenodo ? [{
            name: 'Zenodo',
            href: social.zenodo as string,
            icon: Database,
        }] : []),
        ...(social.linkedin ? [{
            name: 'LinkedIn',
            href: social.linkedin,
            icon: Linkedin,
        }] : []),
    ];

    const socialGridCols =
        socialLinks.length > 10
            ? 6
            : socialLinks.length > 8
                ? 5
                : 4;

    const socialGridColsClass =
        socialGridCols === 6
            ? 'grid-cols-6 gap-x-1'
            : socialGridCols === 5
                ? 'grid-cols-5 gap-x-1.5'
                : 'grid-cols-4 gap-x-2';

    const getTooltipArrowStyle = (itemIndex: number) => ({
        left: `${(((itemIndex % socialGridCols) + 0.5) / socialGridCols) * 100}%`,
    });

    const getSocialButtonClass = (isActive = false) =>
        `flex items-center justify-center w-full py-1.5 rounded-lg transition-colors duration-200 hover:bg-neutral-100/80 dark:hover:bg-neutral-800/60 ${
            isActive
                ? 'text-accent'
                : 'text-neutral-600 dark:text-slate-300 hover:text-accent'
        }`;

    const renderContactPopover = ({
        visible,
        isPinned,
        tooltipKey,
        title,
        arrowIndex,
        onShow,
        onHide,
        children,
    }: {
        visible: boolean;
        isPinned: boolean;
        tooltipKey: 'email' | 'address';
        title: string;
        arrowIndex: number;
        onShow: () => void;
        onHide: () => void;
        children: React.ReactNode;
    }) => (
        <AnimatePresence>
            {visible && (
                <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.96 }}
                    transition={{ duration: 0.14 }}
                    className={`absolute bottom-full mb-2.5 left-0 w-full min-h-[132px] flex flex-col items-center justify-center bg-slate-900 dark:bg-slate-800 text-white px-4 py-3 rounded-lg text-sm font-medium border border-slate-700/80 shadow-xl ${
                        lastClickedTooltip === tooltipKey ? 'z-20' : 'z-10'
                    }`}
                    onMouseEnter={onShow}
                    onMouseLeave={onHide}
                >
                    <div className="text-center w-full">
                        <div className="flex items-center justify-center space-x-2 mb-1">
                            <p className="font-semibold">{title}</p>
                            {!isPinned && (
                                <div className="flex items-center space-x-0.5 text-xs text-slate-400 opacity-75">
                                    <Pin className="h-2.5 w-2.5" />
                                    <span className="hidden sm:inline">{messages.profile.click}</span>
                                </div>
                            )}
                        </div>
                        {children}
                    </div>
                    <div
                        style={getTooltipArrowStyle(arrowIndex)}
                        className="absolute top-full -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-slate-900 dark:border-t-slate-800"
                    />
                </motion.div>
            )}
        </AnimatePresence>
    );

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="sticky top-8"
        >
            {/* Profile Image */}
            <div className="w-64 h-64 mx-auto mb-6 rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105">
                <Image
                    src={withBasePath(author.avatar)}
                    alt={author.name}
                    width={256}
                    height={256}
                    className="w-full h-full object-cover object-[32%_center]"
                    priority
                />
            </div>

            {/* Name and Title */}
            <div className="text-center mb-5">
                <h1 className="text-3xl font-serif font-semibold tracking-tight text-primary mb-2">
                    {author.name}
                </h1>
                <p className="text-lg text-accent font-medium mb-1">
                    {author.title}
                </p>
                <p className="text-neutral-600 dark:text-slate-300">
                    {author.institution}
                </p>
            </div>

            {/* Contact Links */}
            <div className={`grid ${socialGridColsClass} w-full py-2 px-2 gap-y-1 mb-4 border-y border-neutral-200/70 dark:border-neutral-800/80 relative`}>
                {socialLinks.map((link, itemIndex) => {
                    const IconComponent = link.icon;
                    if (link.isLocation) {
                        return (
                            <div key={link.name} className="flex justify-center w-full">
                                <button
                                    onMouseEnter={() => {
                                        if (!isAddressPinned) setShowAddress(true);
                                        setLastClickedTooltip('address');
                                    }}
                                    onMouseLeave={() => !isAddressPinned && setShowAddress(false)}
                                    onClick={() => {
                                        setIsAddressPinned(!isAddressPinned);
                                        setShowAddress(!isAddressPinned);
                                        setLastClickedTooltip('address');
                                    }}
                                    className={getSocialButtonClass(isAddressPinned)}
                                    aria-label={link.name}
                                >
                                    {isAddressPinned ? (
                                        <MapPinSolidIcon className="h-5 w-5" />
                                    ) : (
                                        <MapPinIcon className="h-5 w-5" />
                                    )}
                                </button>

                                {renderContactPopover({
                                    visible: showAddress || isAddressPinned,
                                    isPinned: isAddressPinned,
                                    tooltipKey: 'address',
                                    title: messages.profile.workAddress,
                                    arrowIndex: itemIndex,
                                    onShow: () => {
                                        if (!isAddressPinned) setShowAddress(true);
                                        setLastClickedTooltip('address');
                                    },
                                    onHide: () => !isAddressPinned && setShowAddress(false),
                                    children: (
                                        <>
                                            {social.location_details?.map((line, i) => (
                                                <p key={i} className="break-words">{line}</p>
                                            ))}
                                            <div className="mt-2 flex flex-col space-y-2 sm:flex-row sm:space-y-0 sm:space-x-2 justify-center">
                                                {social.location_url && (
                                                    <a
                                                        href={social.location_url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="inline-flex items-center justify-center space-x-2 bg-accent hover:bg-accent-dark text-white px-3 py-1 rounded-md text-xs font-medium transition-colors duration-200 w-full sm:w-auto"
                                                    >
                                                        <MapPinIcon className="h-4 w-4" />
                                                        <span>{messages.profile.googleMap}</span>
                                                    </a>
                                                )}
                                            </div>
                                        </>
                                    ),
                                })}
                            </div>
                        );
                    }
                    if (link.isEmail) {
                        return (
                            <div key={link.name} className="flex justify-center w-full">
                                <button
                                    onMouseEnter={() => {
                                        if (!isEmailPinned) setShowEmail(true);
                                        setLastClickedTooltip('email');
                                    }}
                                    onMouseLeave={() => !isEmailPinned && setShowEmail(false)}
                                    onClick={() => {
                                        setIsEmailPinned(!isEmailPinned);
                                        setShowEmail(!isEmailPinned);
                                        setLastClickedTooltip('email');
                                    }}
                                    className={getSocialButtonClass(isEmailPinned)}
                                    aria-label={link.name}
                                >
                                    {isEmailPinned ? (
                                        <EnvelopeSolidIcon className="h-5 w-5" />
                                    ) : (
                                        <EnvelopeIcon className="h-5 w-5" />
                                    )}
                                </button>

                                {renderContactPopover({
                                    visible: showEmail || isEmailPinned,
                                    isPinned: isEmailPinned,
                                    tooltipKey: 'email',
                                    title: messages.profile.email,
                                    arrowIndex: itemIndex,
                                    onShow: () => {
                                        if (!isEmailPinned) setShowEmail(true);
                                        setLastClickedTooltip('email');
                                    },
                                    onHide: () => !isEmailPinned && setShowEmail(false),
                                    children: (
                                        <>
                                            <p className="break-words">{social.email?.replace('@', ' (at) ')}</p>
                                            <div className="mt-2">
                                                <a
                                                    href={link.href}
                                                    className="inline-flex items-center justify-center space-x-2 bg-accent hover:bg-accent-dark text-white px-3 py-1 rounded-md text-xs font-medium transition-colors duration-200 w-full sm:w-auto"
                                                >
                                                    <EnvelopeIcon className="h-4 w-4" />
                                                    <span className="sm:hidden">{messages.profile.send}</span>
                                                    <span className="hidden sm:inline">{messages.profile.sendEmail}</span>
                                                </a>
                                            </div>
                                        </>
                                    ),
                                })}
                            </div>
                        );
                    }
                    return (
                        <a
                            key={link.name}
                            href={link.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={getSocialButtonClass(false)}
                            aria-label={link.name}
                            title={link.name}
                        >
                            <IconComponent className={link.iconClassName || 'h-5 w-5'} />
                        </a>
                    );
                })}
            </div>

            {/* Scholar Metrics */}
            {profileMetrics && profileMetrics.length > 0 && (
                <div
                    className="bg-neutral-100 dark:bg-neutral-800 rounded-lg py-3 px-2 mb-3.5 grid grid-cols-3 divide-x divide-neutral-200/80 dark:divide-neutral-700/30 text-center transition-all duration-200 hover:shadow-md"
                >
                    {profileMetrics.map((metric, index) => {
                        const inner = (
                            <>
                                <div className="text-lg font-bold text-primary tabular-nums leading-tight group-hover:text-accent transition-colors duration-200">
                                    {metric.value}
                                </div>
                                <div className="text-xs text-neutral-600 dark:text-slate-400 mt-1">
                                    {metric.label}
                                </div>
                            </>
                        );
                        return metric.url ? (
                            <a
                                key={index}
                                href={metric.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="group block px-1.5 focus:outline-none"
                            >
                                {inner}
                            </a>
                        ) : (
                            <div key={index} className="px-1.5">
                                {inner}
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Research Interests & Personal Note Easter Egg */}
            {(() => {
                const researchCard = researchInterests && researchInterests.length > 0 ? (
                    <div className={`bg-neutral-100 dark:bg-neutral-800 rounded-lg p-4 ${personalNote ? 'h-full' : 'mb-6'} hover:shadow-lg transition-all duration-200 hover:scale-[1.02]`}>
                        <h3 className="font-semibold text-primary mb-3">{messages.profile.researchInterests}</h3>
                        <div className="space-y-2 text-sm text-neutral-700 dark:text-slate-300">
                            {researchInterests.map((interest, index) => (
                                <div key={index}>{interest}</div>
                            ))}
                        </div>
                    </div>
                ) : null;

                return personalNote ? (
                    <PersonalNotePopover personalNote={personalNote}>
                        {researchCard}
                    </PersonalNotePopover>
                ) : (
                    researchCard
                );
            })()}

            {/* Like Button */}
            {features.enable_likes && (
                <div className="flex justify-center">
                    <div className="relative">
                        <motion.button
                            onClick={handleLike}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium text-sm transition-all duration-200 ${hasLiked
                                ? 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400'
                                : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-500 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 dark:hover:text-red-400 cursor-pointer'
                                }`}
                        >
                            {hasLiked ? (
                                <HeartSolidIcon className="h-4 w-4" />
                            ) : (
                                <HeartIcon className="h-4 w-4" />
                            )}
                            <span>{hasLiked ? messages.profile.liked : messages.profile.like}</span>
                        </motion.button>

                        {/* Thanks bubble */}
                        <AnimatePresence>
                            {showThanks && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10, scale: 0.8 }}
                                    animate={{ opacity: 1, y: -10, scale: 1 }}
                                    exit={{ opacity: 0, y: -20, scale: 0.8 }}
                                    className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-full bg-accent text-white px-4 py-2 rounded-lg text-sm font-medium shadow-lg whitespace-nowrap"
                                >
                                    {messages.profile.thanks} 😊
                                    <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-accent"></div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            )}
        </motion.div>
    );
}
