// Body-map finder data, ported from the approved body-map reference
// (resources/reference/body-map.js). Text strings live in messages/*.json
// under home.bodyMap; this file carries structure, routes and hotspot
// coordinates in the 1600 x 2400 image space.
export type DocKey = 'mohit' | 'parul' | 'amit';
export type AreaKey =
  | 'knee'
  | 'hip'
  | 'back'
  | 'shoulder'
  | 'hand'
  | 'foot'
  | 'eye'
  | 'mind';
export type DeptGroup = 'ortho' | 'eye' | 'mind';
export type View = 'front' | 'back';

export type FinderArea = { doc: DocKey; more: string };

// "more" is the department page every condition row links to.
export const AREAS: Record<AreaKey, FinderArea> = {
  knee: { doc: 'mohit', more: '/orthopaedics/robotic-knee-replacement/' },
  hip: { doc: 'mohit', more: '/orthopaedics/' },
  back: { doc: 'mohit', more: '/orthopaedics/back-pain-clinic/' },
  shoulder: { doc: 'mohit', more: '/orthopaedics/' },
  hand: { doc: 'mohit', more: '/orthopaedics/' },
  foot: { doc: 'mohit', more: '/orthopaedics/fractures-and-trauma/' },
  eye: { doc: 'parul', more: '/eye-care/' },
  mind: { doc: 'amit', more: '/mental-health/' },
};

export const ORDER: AreaKey[] = [
  'knee',
  'hip',
  'back',
  'shoulder',
  'hand',
  'foot',
  'eye',
  'mind',
];

// g tints the pills/legend dots and the doctor block; dept is the booking
// form's department param (must match DEPTS in the appointment form).
export const DOCS: Record<
  DocKey,
  { g: DeptGroup; fc: string; fbg: string; img: string; dept: string }
> = {
  mohit: {
    g: 'ortho',
    fc: '#1D4E9E',
    fbg: '#EEF3FB',
    img: '/images/photos/dr-mohit-gupta-desk-avatar.jpg',
    dept: 'Orthopaedics',
  },
  parul: {
    g: 'eye',
    fc: '#1E9A4B',
    fbg: '#EAF6EF',
    img: '/images/photos/dr-parul-gupta-saree-avatar.jpg',
    dept: 'Eye care',
  },
  amit: {
    g: 'mind',
    fc: '#0A8A80',
    fbg: '#E6F5F3',
    img: '/images/photos/dr-amit-gupta-office-avatar.jpg',
    dept: 'Mental health',
  },
};

export const areaGroup = (k: AreaKey): DeptGroup => DOCS[AREAS[k].doc].g;

export type SpotLabel =
  | 'head'
  | 'eyes'
  | 'leftShoulder'
  | 'rightShoulder'
  | 'leftShoulderBlade'
  | 'rightShoulderBlade'
  | 'neck'
  | 'spine'
  | 'upperBack'
  | 'lowerBack'
  | 'tailbone'
  | 'leftElbow'
  | 'rightElbow'
  | 'leftWrist'
  | 'rightWrist'
  | 'leftHip'
  | 'rightHip'
  | 'leftKnee'
  | 'rightKnee'
  | 'leftAnkle'
  | 'rightAnkle';

export type Spot = { k: AreaKey; x: number; y: number; l: SpotLabel };

// Hotspots in the image's own 1600 x 2400 space; tap targets are placed at
// left: x/16 %, top: y/24 % exactly as the reference does.
export const SPOTS: Record<View, Spot[]> = {
  front: [
    { k: 'mind', x: 800, y: 120, l: 'head' },
    { k: 'eye', x: 800, y: 215, l: 'eyes' },
    { k: 'shoulder', x: 575, y: 460, l: 'leftShoulder' },
    { k: 'shoulder', x: 1025, y: 460, l: 'rightShoulder' },
    { k: 'back', x: 800, y: 800, l: 'spine' },
    { k: 'hand', x: 525, y: 805, l: 'leftElbow' },
    { k: 'hand', x: 1075, y: 805, l: 'rightElbow' },
    { k: 'hand', x: 398, y: 1092, l: 'leftWrist' },
    { k: 'hand', x: 1184, y: 1100, l: 'rightWrist' },
    { k: 'hip', x: 681, y: 1070, l: 'leftHip' },
    { k: 'hip', x: 919, y: 1070, l: 'rightHip' },
    { k: 'knee', x: 680, y: 1500, l: 'leftKnee' },
    { k: 'knee', x: 920, y: 1500, l: 'rightKnee' },
    { k: 'foot', x: 685, y: 2065, l: 'leftAnkle' },
    { k: 'foot', x: 915, y: 2065, l: 'rightAnkle' },
  ],
  back: [
    { k: 'mind', x: 800, y: 140, l: 'head' },
    { k: 'back', x: 800, y: 405, l: 'neck' },
    { k: 'shoulder', x: 640, y: 500, l: 'leftShoulderBlade' },
    { k: 'shoulder', x: 960, y: 500, l: 'rightShoulderBlade' },
    { k: 'back', x: 800, y: 640, l: 'upperBack' },
    { k: 'back', x: 800, y: 840, l: 'lowerBack' },
    { k: 'back', x: 800, y: 1060, l: 'tailbone' },
    { k: 'hand', x: 530, y: 805, l: 'leftElbow' },
    { k: 'hand', x: 1070, y: 805, l: 'rightElbow' },
    { k: 'hand', x: 400, y: 1095, l: 'leftWrist' },
    { k: 'hand', x: 1184, y: 1095, l: 'rightWrist' },
    { k: 'hip', x: 681, y: 1080, l: 'leftHip' },
    { k: 'hip', x: 919, y: 1080, l: 'rightHip' },
    { k: 'knee', x: 680, y: 1500, l: 'leftKnee' },
    { k: 'knee', x: 920, y: 1500, l: 'rightKnee' },
    { k: 'foot', x: 685, y: 2065, l: 'leftAnkle' },
    { k: 'foot', x: 915, y: 2065, l: 'rightAnkle' },
  ],
};
