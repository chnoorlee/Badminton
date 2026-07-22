import * as react from 'react';
import { FC, CSSProperties, ReactNode } from 'react';

type IconNode = [elementName: string, attrs: Record<string, string>][];
interface LucideProps {
    /** Icon size (width & height), default 24 */
    size?: string | number;
    /** Stroke / fill color, default 'currentColor' */
    color?: string;
    /** SVG stroke-width, default 2 */
    strokeWidth?: string | number;
    /** When true, fill the icon with `color` instead of 'none' */
    filled?: boolean;
    /** When true, stroke width stays constant regardless of size */
    absoluteStrokeWidth?: boolean;
    /** Additional class name */
    className?: string;
    /** Inline styles applied to the Image wrapper */
    style?: CSSProperties;
}
type LucideTaroIcon = FC<LucideProps>;

declare const FingerprintPattern: LucideTaroIcon;

declare const AlarmClockCheck: LucideTaroIcon;

declare const AlarmClockMinus: LucideTaroIcon;

declare const AlarmClockPlus: LucideTaroIcon;

declare const ArrowDownAZ: LucideTaroIcon;

declare const ArrowDownWideNarrow: LucideTaroIcon;

declare const ArrowDownZA: LucideTaroIcon;

declare const ArrowUpAZ: LucideTaroIcon;

declare const ArrowUpNarrowWide: LucideTaroIcon;

declare const ArrowUpZA: LucideTaroIcon;

declare const Axis3d: LucideTaroIcon;

declare const BadgeCheck: LucideTaroIcon;

declare const BadgeQuestionMark: LucideTaroIcon;

declare const BetweenHorizontalEnd: LucideTaroIcon;

declare const BetweenHorizontalStart: LucideTaroIcon;

declare const BookDashed: LucideTaroIcon;

declare const Braces: LucideTaroIcon;

declare const Captions: LucideTaroIcon;

declare const ChartArea: LucideTaroIcon;

declare const ChartBarBig: LucideTaroIcon;

declare const ChartBar: LucideTaroIcon;

declare const ChartCandlestick: LucideTaroIcon;

declare const ChartColumnBig: LucideTaroIcon;

declare const ChartColumnIncreasing: LucideTaroIcon;

declare const ChartColumn: LucideTaroIcon;

declare const ChartLine: LucideTaroIcon;

declare const ChartNoAxesColumnIncreasing: LucideTaroIcon;

declare const ChartNoAxesGantt: LucideTaroIcon;

declare const ChartNoAxesColumn: LucideTaroIcon;

declare const ChartPie: LucideTaroIcon;

declare const ChartScatter: LucideTaroIcon;

declare const CircleArrowDown: LucideTaroIcon;

declare const CircleAlert: LucideTaroIcon;

declare const CircleArrowLeft: LucideTaroIcon;

declare const CircleArrowOutDownLeft: LucideTaroIcon;

declare const CircleArrowOutDownRight: LucideTaroIcon;

declare const CircleArrowOutUpLeft: LucideTaroIcon;

declare const CircleArrowOutUpRight: LucideTaroIcon;

declare const CircleArrowRight: LucideTaroIcon;

declare const CircleArrowUp: LucideTaroIcon;

declare const CircleCheckBig: LucideTaroIcon;

declare const CircleCheck: LucideTaroIcon;

declare const CircleChevronDown: LucideTaroIcon;

declare const CircleChevronLeft: LucideTaroIcon;

declare const CircleChevronRight: LucideTaroIcon;

declare const CircleChevronUp: LucideTaroIcon;

declare const CircleDivide: LucideTaroIcon;

declare const CircleGauge: LucideTaroIcon;

declare const CircleMinus: LucideTaroIcon;

declare const CircleParkingOff: LucideTaroIcon;

declare const CircleParking: LucideTaroIcon;

declare const CirclePause: LucideTaroIcon;

declare const CirclePercent: LucideTaroIcon;

declare const CirclePlay: LucideTaroIcon;

declare const CirclePlus: LucideTaroIcon;

declare const CirclePower: LucideTaroIcon;

declare const CircleQuestionMark: LucideTaroIcon;

declare const CircleSlash2: LucideTaroIcon;

declare const CircleStop: LucideTaroIcon;

declare const CircleUserRound: LucideTaroIcon;

declare const CircleUser: LucideTaroIcon;

declare const CircleX: LucideTaroIcon;

declare const ClipboardPenLine: LucideTaroIcon;

declare const ClipboardPen: LucideTaroIcon;

declare const CloudDownload: LucideTaroIcon;

declare const CloudUpload: LucideTaroIcon;

declare const CodeXml: LucideTaroIcon;

declare const Columns2: LucideTaroIcon;

declare const Columns3Cog: LucideTaroIcon;

declare const Columns3: LucideTaroIcon;

declare const ContactRound: LucideTaroIcon;

declare const DiamondPercent: LucideTaroIcon;

declare const Earth: LucideTaroIcon;

declare const EllipsisVertical: LucideTaroIcon;

declare const Ellipsis: LucideTaroIcon;

declare const FileBracesCorner: LucideTaroIcon;

declare const FileBadge: LucideTaroIcon;

declare const FileAxis3d: LucideTaroIcon;

declare const FileBraces: LucideTaroIcon;

declare const FileChartColumnIncreasing: LucideTaroIcon;

declare const FileChartColumn: LucideTaroIcon;

declare const FileChartLine: LucideTaroIcon;

declare const FileChartPie: LucideTaroIcon;

declare const FileCheckCorner: LucideTaroIcon;

declare const FileCodeCorner: LucideTaroIcon;

declare const FileCog: LucideTaroIcon;

declare const FileExclamationPoint: LucideTaroIcon;

declare const FileHeadphone: LucideTaroIcon;

declare const FileKey: LucideTaroIcon;

declare const FileLock: LucideTaroIcon;

declare const FileMinusCorner: LucideTaroIcon;

declare const FilePen: LucideTaroIcon;

declare const FilePenLine: LucideTaroIcon;

declare const FilePlay: LucideTaroIcon;

declare const FilePlusCorner: LucideTaroIcon;

declare const FileQuestionMark: LucideTaroIcon;

declare const FileSearchCorner: LucideTaroIcon;

declare const FileSignal: LucideTaroIcon;

declare const FileTypeCorner: LucideTaroIcon;

declare const FileVideoCamera: LucideTaroIcon;

declare const FileXCorner: LucideTaroIcon;

declare const FolderCog: LucideTaroIcon;

declare const FolderPen: LucideTaroIcon;

declare const Funnel: LucideTaroIcon;

declare const FunnelX: LucideTaroIcon;

declare const GitCommitHorizontal: LucideTaroIcon;

declare const Grid2x2Plus: LucideTaroIcon;

declare const Grid2x2Check: LucideTaroIcon;

declare const Grid2x2X: LucideTaroIcon;

declare const Grid2x2: LucideTaroIcon;

declare const Grid3x3: LucideTaroIcon;

declare const HandGrab: LucideTaroIcon;

declare const HandHelping: LucideTaroIcon;

declare const House: LucideTaroIcon;

declare const IceCreamBowl: LucideTaroIcon;

declare const IceCreamCone: LucideTaroIcon;

declare const LaptopMinimal: LucideTaroIcon;

declare const Layers: LucideTaroIcon;

declare const ListIndentDecrease: LucideTaroIcon;

declare const ListIndentIncrease: LucideTaroIcon;

declare const LoaderCircle: LucideTaroIcon;

declare const LockKeyholeOpen: LucideTaroIcon;

declare const LockOpen: LucideTaroIcon;

declare const MailQuestionMark: LucideTaroIcon;

declare const MapPinPen: LucideTaroIcon;

declare const MessageCircleQuestionMark: LucideTaroIcon;

declare const MicVocal: LucideTaroIcon;

declare const Move3d: LucideTaroIcon;

declare const OctagonAlert: LucideTaroIcon;

declare const OctagonPause: LucideTaroIcon;

declare const OctagonX: LucideTaroIcon;

declare const PaintbrushVertical: LucideTaroIcon;

declare const PanelBottomDashed: LucideTaroIcon;

declare const PanelLeftClose: LucideTaroIcon;

declare const PanelLeftDashed: LucideTaroIcon;

declare const PanelLeftOpen: LucideTaroIcon;

declare const PanelLeft: LucideTaroIcon;

declare const PanelRightDashed: LucideTaroIcon;

declare const PanelTopDashed: LucideTaroIcon;

declare const PanelsTopLeft: LucideTaroIcon;

declare const PenLine: LucideTaroIcon;

declare const Pen: LucideTaroIcon;

declare const PlugZap: LucideTaroIcon;

declare const RectangleEllipsis: LucideTaroIcon;

declare const Rotate3d: LucideTaroIcon;

declare const Rows2: LucideTaroIcon;

declare const Rows3: LucideTaroIcon;

declare const Scale3d: LucideTaroIcon;

declare const SendHorizontal: LucideTaroIcon;

declare const ShieldQuestionMark: LucideTaroIcon;

declare const ShieldX: LucideTaroIcon;

declare const SlidersVertical: LucideTaroIcon;

declare const Sparkles: LucideTaroIcon;

declare const SquareActivity: LucideTaroIcon;

declare const SquareArrowDownLeft: LucideTaroIcon;

declare const SquareArrowDownRight: LucideTaroIcon;

declare const SquareArrowDown: LucideTaroIcon;

declare const SquareArrowLeft: LucideTaroIcon;

declare const SquareArrowOutDownLeft: LucideTaroIcon;

declare const SquareArrowOutDownRight: LucideTaroIcon;

declare const SquareArrowOutUpLeft: LucideTaroIcon;

declare const SquareArrowOutUpRight: LucideTaroIcon;

declare const SquareArrowRight: LucideTaroIcon;

declare const SquareArrowUpLeft: LucideTaroIcon;

declare const SquareArrowUpRight: LucideTaroIcon;

declare const SquareArrowUp: LucideTaroIcon;

declare const SquareAsterisk: LucideTaroIcon;

declare const SquareBottomDashedScissors: LucideTaroIcon;

declare const SquareCenterlineDashedHorizontal: LucideTaroIcon;

declare const SquareCenterlineDashedVertical: LucideTaroIcon;

declare const SquareChartGantt: LucideTaroIcon;

declare const SquareCheckBig: LucideTaroIcon;

declare const SquareCheck: LucideTaroIcon;

declare const SquareChevronDown: LucideTaroIcon;

declare const SquareChevronLeft: LucideTaroIcon;

declare const SquareChevronRight: LucideTaroIcon;

declare const SquareChevronUp: LucideTaroIcon;

declare const SquareCode: LucideTaroIcon;

declare const SquareDashedKanban: LucideTaroIcon;

declare const SquareDashedMousePointer: LucideTaroIcon;

declare const SquareDashedText: LucideTaroIcon;

declare const SquareDashed: LucideTaroIcon;

declare const SquareDivide: LucideTaroIcon;

declare const SquareDot: LucideTaroIcon;

declare const SquareEqual: LucideTaroIcon;

declare const SquareFunction: LucideTaroIcon;

declare const SquareKanban: LucideTaroIcon;

declare const SquareLibrary: LucideTaroIcon;

declare const SquareMenu: LucideTaroIcon;

declare const SquareM: LucideTaroIcon;

declare const SquareMinus: LucideTaroIcon;

declare const SquareMousePointer: LucideTaroIcon;

declare const SquareParkingOff: LucideTaroIcon;

declare const SquarePen: LucideTaroIcon;

declare const SquareParking: LucideTaroIcon;

declare const SquarePercent: LucideTaroIcon;

declare const SquarePi: LucideTaroIcon;

declare const SquarePilcrow: LucideTaroIcon;

declare const SquarePlay: LucideTaroIcon;

declare const SquarePlus: LucideTaroIcon;

declare const SquarePower: LucideTaroIcon;

declare const SquareScissors: LucideTaroIcon;

declare const SquareSigma: LucideTaroIcon;

declare const SquareSlash: LucideTaroIcon;

declare const SquareSplitHorizontal: LucideTaroIcon;

declare const SquareSplitVertical: LucideTaroIcon;

declare const SquareTerminal: LucideTaroIcon;

declare const SquareUserRound: LucideTaroIcon;

declare const SquareUser: LucideTaroIcon;

declare const SquareX: LucideTaroIcon;

declare const TestTubeDiagonal: LucideTaroIcon;

declare const TextAlignCenter: LucideTaroIcon;

declare const TextAlignEnd: LucideTaroIcon;

declare const TextAlignJustify: LucideTaroIcon;

declare const TextAlignStart: LucideTaroIcon;

declare const TextInitial: LucideTaroIcon;

declare const TextWrap: LucideTaroIcon;

declare const TramFront: LucideTaroIcon;

declare const TreePalm: LucideTaroIcon;

declare const TriangleAlert: LucideTaroIcon;

declare const TvMinimal: LucideTaroIcon;

declare const University: LucideTaroIcon;

declare const UserRoundCheck: LucideTaroIcon;

declare const UserRoundCog: LucideTaroIcon;

declare const UserRoundMinus: LucideTaroIcon;

declare const UserRoundPlus: LucideTaroIcon;

declare const UserRoundX: LucideTaroIcon;

declare const UserRound: LucideTaroIcon;

declare const UsersRound: LucideTaroIcon;

declare const UtensilsCrossed: LucideTaroIcon;

declare const Utensils: LucideTaroIcon;

declare const WalletMinimal: LucideTaroIcon;

declare const WandSparkles: LucideTaroIcon;

declare const AArrowDown: LucideTaroIcon;

declare const AArrowUp: LucideTaroIcon;

declare const ALargeSmall: LucideTaroIcon;

declare const Accessibility: LucideTaroIcon;

declare const Activity: LucideTaroIcon;

declare const AirVent: LucideTaroIcon;

declare const Airplay: LucideTaroIcon;

declare const AlarmClockOff: LucideTaroIcon;

declare const AlarmClock: LucideTaroIcon;

declare const AlarmSmoke: LucideTaroIcon;

declare const Album: LucideTaroIcon;

declare const AlignCenterHorizontal: LucideTaroIcon;

declare const AlignCenterVertical: LucideTaroIcon;

declare const AlignEndHorizontal: LucideTaroIcon;

declare const AlignHorizontalDistributeEnd: LucideTaroIcon;

declare const AlignHorizontalDistributeCenter: LucideTaroIcon;

declare const AlignEndVertical: LucideTaroIcon;

declare const AlignHorizontalDistributeStart: LucideTaroIcon;

declare const AlignHorizontalJustifyCenter: LucideTaroIcon;

declare const AlignHorizontalJustifyEnd: LucideTaroIcon;

declare const AlignHorizontalJustifyStart: LucideTaroIcon;

declare const AlignHorizontalSpaceAround: LucideTaroIcon;

declare const AlignHorizontalSpaceBetween: LucideTaroIcon;

declare const AlignStartVertical: LucideTaroIcon;

declare const AlignStartHorizontal: LucideTaroIcon;

declare const AlignVerticalDistributeCenter: LucideTaroIcon;

declare const AlignVerticalDistributeEnd: LucideTaroIcon;

declare const AlignVerticalDistributeStart: LucideTaroIcon;

declare const AlignVerticalJustifyCenter: LucideTaroIcon;

declare const AlignVerticalJustifyEnd: LucideTaroIcon;

declare const AlignVerticalJustifyStart: LucideTaroIcon;

declare const AlignVerticalSpaceAround: LucideTaroIcon;

declare const AlignVerticalSpaceBetween: LucideTaroIcon;

declare const Ambulance: LucideTaroIcon;

declare const Ampersand: LucideTaroIcon;

declare const Ampersands: LucideTaroIcon;

declare const Amphora: LucideTaroIcon;

declare const Anchor: LucideTaroIcon;

declare const Angry: LucideTaroIcon;

declare const Annoyed: LucideTaroIcon;

declare const Antenna: LucideTaroIcon;

declare const Anvil: LucideTaroIcon;

declare const Aperture: LucideTaroIcon;

declare const AppWindowMac: LucideTaroIcon;

declare const AppWindow: LucideTaroIcon;

declare const Apple: LucideTaroIcon;

declare const ArchiveRestore: LucideTaroIcon;

declare const ArchiveX: LucideTaroIcon;

declare const Archive: LucideTaroIcon;

declare const Armchair: LucideTaroIcon;

declare const ArrowBigDownDash: LucideTaroIcon;

declare const ArrowBigDown: LucideTaroIcon;

declare const ArrowBigLeftDash: LucideTaroIcon;

declare const ArrowBigLeft: LucideTaroIcon;

declare const ArrowBigRightDash: LucideTaroIcon;

declare const ArrowBigRight: LucideTaroIcon;

declare const ArrowBigUpDash: LucideTaroIcon;

declare const ArrowBigUp: LucideTaroIcon;

declare const ArrowDownFromLine: LucideTaroIcon;

declare const ArrowDownLeft: LucideTaroIcon;

declare const ArrowDownNarrowWide: LucideTaroIcon;

declare const ArrowDownRight: LucideTaroIcon;

declare const ArrowDownToDot: LucideTaroIcon;

declare const ArrowDownToLine: LucideTaroIcon;

declare const ArrowDownUp: LucideTaroIcon;

declare const ArrowDown: LucideTaroIcon;

declare const ArrowLeftFromLine: LucideTaroIcon;

declare const ArrowLeftRight: LucideTaroIcon;

declare const ArrowLeftToLine: LucideTaroIcon;

declare const ArrowLeft: LucideTaroIcon;

declare const ArrowRightFromLine: LucideTaroIcon;

declare const ArrowRightLeft: LucideTaroIcon;

declare const ArrowRightToLine: LucideTaroIcon;

declare const ArrowRight: LucideTaroIcon;

declare const ArrowUpDown: LucideTaroIcon;

declare const ArrowUpFromDot: LucideTaroIcon;

declare const ArrowUpFromLine: LucideTaroIcon;

declare const ArrowUpLeft: LucideTaroIcon;

declare const ArrowUpRight: LucideTaroIcon;

declare const ArrowUpToLine: LucideTaroIcon;

declare const ArrowUpWideNarrow: LucideTaroIcon;

declare const ArrowUp: LucideTaroIcon;

declare const ArrowsUpFromLine: LucideTaroIcon;

declare const Asterisk: LucideTaroIcon;

declare const Atom: LucideTaroIcon;

declare const AudioLines: LucideTaroIcon;

declare const AtSign: LucideTaroIcon;

declare const AudioWaveform: LucideTaroIcon;

declare const Award: LucideTaroIcon;

declare const Axe: LucideTaroIcon;

declare const Baby: LucideTaroIcon;

declare const Backpack: LucideTaroIcon;

declare const BadgeAlert: LucideTaroIcon;

declare const BadgeCent: LucideTaroIcon;

declare const BadgeDollarSign: LucideTaroIcon;

declare const BadgeEuro: LucideTaroIcon;

declare const BadgeIndianRupee: LucideTaroIcon;

declare const BadgeInfo: LucideTaroIcon;

declare const BadgeJapaneseYen: LucideTaroIcon;

declare const BadgeMinus: LucideTaroIcon;

declare const BadgePercent: LucideTaroIcon;

declare const BadgePlus: LucideTaroIcon;

declare const BadgePoundSterling: LucideTaroIcon;

declare const BadgeRussianRuble: LucideTaroIcon;

declare const BadgeSwissFranc: LucideTaroIcon;

declare const BadgeTurkishLira: LucideTaroIcon;

declare const BadgeX: LucideTaroIcon;

declare const BaggageClaim: LucideTaroIcon;

declare const Badge: LucideTaroIcon;

declare const Balloon: LucideTaroIcon;

declare const Banana: LucideTaroIcon;

declare const Ban: LucideTaroIcon;

declare const Bandage: LucideTaroIcon;

declare const BanknoteArrowDown: LucideTaroIcon;

declare const BanknoteX: LucideTaroIcon;

declare const BanknoteArrowUp: LucideTaroIcon;

declare const Barcode: LucideTaroIcon;

declare const Banknote: LucideTaroIcon;

declare const Barrel: LucideTaroIcon;

declare const Baseline: LucideTaroIcon;

declare const Bath: LucideTaroIcon;

declare const BatteryCharging: LucideTaroIcon;

declare const BatteryFull: LucideTaroIcon;

declare const BatteryLow: LucideTaroIcon;

declare const BatteryMedium: LucideTaroIcon;

declare const BatteryPlus: LucideTaroIcon;

declare const BatteryWarning: LucideTaroIcon;

declare const Battery: LucideTaroIcon;

declare const Beaker: LucideTaroIcon;

declare const BeanOff: LucideTaroIcon;

declare const Bean: LucideTaroIcon;

declare const BedDouble: LucideTaroIcon;

declare const BedSingle: LucideTaroIcon;

declare const Bed: LucideTaroIcon;

declare const BeefOff: LucideTaroIcon;

declare const Beef: LucideTaroIcon;

declare const BeerOff: LucideTaroIcon;

declare const BellCheck: LucideTaroIcon;

declare const Beer: LucideTaroIcon;

declare const BellDot: LucideTaroIcon;

declare const BellElectric: LucideTaroIcon;

declare const BellMinus: LucideTaroIcon;

declare const BellOff: LucideTaroIcon;

declare const BellPlus: LucideTaroIcon;

declare const BellRing: LucideTaroIcon;

declare const Bell: LucideTaroIcon;

declare const BetweenVerticalEnd: LucideTaroIcon;

declare const BetweenVerticalStart: LucideTaroIcon;

declare const BicepsFlexed: LucideTaroIcon;

declare const Bike: LucideTaroIcon;

declare const Binary: LucideTaroIcon;

declare const Binoculars: LucideTaroIcon;

declare const Biohazard: LucideTaroIcon;

declare const Bird: LucideTaroIcon;

declare const Birdhouse: LucideTaroIcon;

declare const Bitcoin: LucideTaroIcon;

declare const Blend: LucideTaroIcon;

declare const Blinds: LucideTaroIcon;

declare const Blocks: LucideTaroIcon;

declare const BluetoothConnected: LucideTaroIcon;

declare const BluetoothOff: LucideTaroIcon;

declare const BluetoothSearching: LucideTaroIcon;

declare const Bluetooth: LucideTaroIcon;

declare const Bolt: LucideTaroIcon;

declare const Bold: LucideTaroIcon;

declare const Bomb: LucideTaroIcon;

declare const Bone: LucideTaroIcon;

declare const BookA: LucideTaroIcon;

declare const BookAlert: LucideTaroIcon;

declare const BookAudio: LucideTaroIcon;

declare const BookCheck: LucideTaroIcon;

declare const BookCopy: LucideTaroIcon;

declare const BookDown: LucideTaroIcon;

declare const BookHeadphones: LucideTaroIcon;

declare const BookHeart: LucideTaroIcon;

declare const BookImage: LucideTaroIcon;

declare const BookKey: LucideTaroIcon;

declare const BookLock: LucideTaroIcon;

declare const BookMarked: LucideTaroIcon;

declare const BookMinus: LucideTaroIcon;

declare const BookOpenCheck: LucideTaroIcon;

declare const BookOpenText: LucideTaroIcon;

declare const BookOpen: LucideTaroIcon;

declare const BookPlus: LucideTaroIcon;

declare const BookText: LucideTaroIcon;

declare const BookType: LucideTaroIcon;

declare const BookSearch: LucideTaroIcon;

declare const BookUp2: LucideTaroIcon;

declare const BookUser: LucideTaroIcon;

declare const BookUp: LucideTaroIcon;

declare const BookX: LucideTaroIcon;

declare const Book: LucideTaroIcon;

declare const BookmarkCheck: LucideTaroIcon;

declare const BookmarkMinus: LucideTaroIcon;

declare const BookmarkOff: LucideTaroIcon;

declare const BookmarkPlus: LucideTaroIcon;

declare const BookmarkX: LucideTaroIcon;

declare const Bookmark: LucideTaroIcon;

declare const BoomBox: LucideTaroIcon;

declare const BotMessageSquare: LucideTaroIcon;

declare const BotOff: LucideTaroIcon;

declare const Bot: LucideTaroIcon;

declare const BottleWine: LucideTaroIcon;

declare const Box: LucideTaroIcon;

declare const BowArrow: LucideTaroIcon;

declare const Boxes: LucideTaroIcon;

declare const Brackets: LucideTaroIcon;

declare const BrainCircuit: LucideTaroIcon;

declare const Brain: LucideTaroIcon;

declare const BrainCog: LucideTaroIcon;

declare const BrickWallFire: LucideTaroIcon;

declare const BrickWallShield: LucideTaroIcon;

declare const BrickWall: LucideTaroIcon;

declare const BriefcaseBusiness: LucideTaroIcon;

declare const BriefcaseConveyorBelt: LucideTaroIcon;

declare const BriefcaseMedical: LucideTaroIcon;

declare const Briefcase: LucideTaroIcon;

declare const BringToFront: LucideTaroIcon;

declare const BrushCleaning: LucideTaroIcon;

declare const Brush: LucideTaroIcon;

declare const Bubbles: LucideTaroIcon;

declare const BugOff: LucideTaroIcon;

declare const BugPlay: LucideTaroIcon;

declare const Bug: LucideTaroIcon;

declare const Building2: LucideTaroIcon;

declare const Building: LucideTaroIcon;

declare const BusFront: LucideTaroIcon;

declare const Bus: LucideTaroIcon;

declare const CableCar: LucideTaroIcon;

declare const Cable: LucideTaroIcon;

declare const CakeSlice: LucideTaroIcon;

declare const Cake: LucideTaroIcon;

declare const Calculator: LucideTaroIcon;

declare const Calendar1: LucideTaroIcon;

declare const CalendarArrowDown: LucideTaroIcon;

declare const CalendarArrowUp: LucideTaroIcon;

declare const CalendarCheck2: LucideTaroIcon;

declare const CalendarCheck: LucideTaroIcon;

declare const CalendarClock: LucideTaroIcon;

declare const CalendarCog: LucideTaroIcon;

declare const CalendarDays: LucideTaroIcon;

declare const CalendarFold: LucideTaroIcon;

declare const CalendarHeart: LucideTaroIcon;

declare const CalendarMinus2: LucideTaroIcon;

declare const CalendarMinus: LucideTaroIcon;

declare const CalendarOff: LucideTaroIcon;

declare const CalendarPlus2: LucideTaroIcon;

declare const CalendarPlus: LucideTaroIcon;

declare const CalendarRange: LucideTaroIcon;

declare const CalendarSearch: LucideTaroIcon;

declare const CalendarSync: LucideTaroIcon;

declare const CalendarX2: LucideTaroIcon;

declare const CalendarX: LucideTaroIcon;

declare const Calendar: LucideTaroIcon;

declare const Calendars: LucideTaroIcon;

declare const CameraOff: LucideTaroIcon;

declare const Camera: LucideTaroIcon;

declare const CandyCane: LucideTaroIcon;

declare const CandyOff: LucideTaroIcon;

declare const CannabisOff: LucideTaroIcon;

declare const Cannabis: LucideTaroIcon;

declare const CaptionsOff: LucideTaroIcon;

declare const Candy: LucideTaroIcon;

declare const CarFront: LucideTaroIcon;

declare const CarTaxiFront: LucideTaroIcon;

declare const Car: LucideTaroIcon;

declare const Caravan: LucideTaroIcon;

declare const CardSim: LucideTaroIcon;

declare const Carrot: LucideTaroIcon;

declare const CaseLower: LucideTaroIcon;

declare const CaseSensitive: LucideTaroIcon;

declare const CaseUpper: LucideTaroIcon;

declare const CassetteTape: LucideTaroIcon;

declare const Cast: LucideTaroIcon;

declare const Castle: LucideTaroIcon;

declare const Cat: LucideTaroIcon;

declare const CctvOff: LucideTaroIcon;

declare const Cctv: LucideTaroIcon;

declare const ChartBarDecreasing: LucideTaroIcon;

declare const ChartBarIncreasing: LucideTaroIcon;

declare const ChartBarStacked: LucideTaroIcon;

declare const ChartColumnDecreasing: LucideTaroIcon;

declare const ChartColumnStacked: LucideTaroIcon;

declare const ChartGantt: LucideTaroIcon;

declare const ChartNetwork: LucideTaroIcon;

declare const ChartNoAxesColumnDecreasing: LucideTaroIcon;

declare const ChartNoAxesCombined: LucideTaroIcon;

declare const ChartSpline: LucideTaroIcon;

declare const CheckCheck: LucideTaroIcon;

declare const CheckLine: LucideTaroIcon;

declare const Check: LucideTaroIcon;

declare const ChefHat: LucideTaroIcon;

declare const Cherry: LucideTaroIcon;

declare const ChessBishop: LucideTaroIcon;

declare const ChessKing: LucideTaroIcon;

declare const ChessKnight: LucideTaroIcon;

declare const ChessPawn: LucideTaroIcon;

declare const ChessQueen: LucideTaroIcon;

declare const ChessRook: LucideTaroIcon;

declare const ChevronDown: LucideTaroIcon;

declare const ChevronFirst: LucideTaroIcon;

declare const ChevronLast: LucideTaroIcon;

declare const ChevronLeft: LucideTaroIcon;

declare const ChevronRight: LucideTaroIcon;

declare const ChevronUp: LucideTaroIcon;

declare const ChevronsDownUp: LucideTaroIcon;

declare const ChevronsDown: LucideTaroIcon;

declare const ChevronsLeftRightEllipsis: LucideTaroIcon;

declare const ChevronsLeftRight: LucideTaroIcon;

declare const ChevronsLeft: LucideTaroIcon;

declare const ChevronsRightLeft: LucideTaroIcon;

declare const ChevronsRight: LucideTaroIcon;

declare const ChevronsUpDown: LucideTaroIcon;

declare const ChevronsUp: LucideTaroIcon;

declare const Church: LucideTaroIcon;

declare const CigaretteOff: LucideTaroIcon;

declare const Cigarette: LucideTaroIcon;

declare const CircleDashed: LucideTaroIcon;

declare const CircleDot: LucideTaroIcon;

declare const CircleDollarSign: LucideTaroIcon;

declare const CircleDotDashed: LucideTaroIcon;

declare const CircleEllipsis: LucideTaroIcon;

declare const CircleEqual: LucideTaroIcon;

declare const CircleFadingArrowUp: LucideTaroIcon;

declare const CircleFadingPlus: LucideTaroIcon;

declare const CircleOff: LucideTaroIcon;

declare const CirclePile: LucideTaroIcon;

declare const CirclePoundSterling: LucideTaroIcon;

declare const CircleSlash: LucideTaroIcon;

declare const CircleSmall: LucideTaroIcon;

declare const CircleStar: LucideTaroIcon;

declare const Circle: LucideTaroIcon;

declare const CircuitBoard: LucideTaroIcon;

declare const Citrus: LucideTaroIcon;

declare const Clapperboard: LucideTaroIcon;

declare const ClipboardCheck: LucideTaroIcon;

declare const ClipboardClock: LucideTaroIcon;

declare const ClipboardCopy: LucideTaroIcon;

declare const ClipboardList: LucideTaroIcon;

declare const ClipboardMinus: LucideTaroIcon;

declare const ClipboardPaste: LucideTaroIcon;

declare const ClipboardPlus: LucideTaroIcon;

declare const ClipboardType: LucideTaroIcon;

declare const ClipboardX: LucideTaroIcon;

declare const Clipboard: LucideTaroIcon;

declare const Clock10: LucideTaroIcon;

declare const Clock1: LucideTaroIcon;

declare const Clock11: LucideTaroIcon;

declare const Clock12: LucideTaroIcon;

declare const Clock2: LucideTaroIcon;

declare const Clock3: LucideTaroIcon;

declare const Clock4: LucideTaroIcon;

declare const Clock5: LucideTaroIcon;

declare const Clock6: LucideTaroIcon;

declare const Clock7: LucideTaroIcon;

declare const Clock8: LucideTaroIcon;

declare const Clock9: LucideTaroIcon;

declare const ClockAlert: LucideTaroIcon;

declare const ClockArrowDown: LucideTaroIcon;

declare const ClockCheck: LucideTaroIcon;

declare const ClockFading: LucideTaroIcon;

declare const ClockArrowUp: LucideTaroIcon;

declare const Clock: LucideTaroIcon;

declare const ClockPlus: LucideTaroIcon;

declare const ClosedCaption: LucideTaroIcon;

declare const CloudAlert: LucideTaroIcon;

declare const CloudBackup: LucideTaroIcon;

declare const CloudCog: LucideTaroIcon;

declare const CloudDrizzle: LucideTaroIcon;

declare const CloudCheck: LucideTaroIcon;

declare const CloudFog: LucideTaroIcon;

declare const CloudHail: LucideTaroIcon;

declare const CloudLightning: LucideTaroIcon;

declare const CloudMoonRain: LucideTaroIcon;

declare const CloudMoon: LucideTaroIcon;

declare const CloudOff: LucideTaroIcon;

declare const CloudRainWind: LucideTaroIcon;

declare const CloudRain: LucideTaroIcon;

declare const CloudSnow: LucideTaroIcon;

declare const CloudSunRain: LucideTaroIcon;

declare const CloudSun: LucideTaroIcon;

declare const CloudSync: LucideTaroIcon;

declare const Cloud: LucideTaroIcon;

declare const Cloudy: LucideTaroIcon;

declare const Clover: LucideTaroIcon;

declare const Club: LucideTaroIcon;

declare const Code: LucideTaroIcon;

declare const Coffee: LucideTaroIcon;

declare const Cog: LucideTaroIcon;

declare const Coins: LucideTaroIcon;

declare const Columns4: LucideTaroIcon;

declare const Combine: LucideTaroIcon;

declare const Command: LucideTaroIcon;

declare const Compass: LucideTaroIcon;

declare const Component: LucideTaroIcon;

declare const ConciergeBell: LucideTaroIcon;

declare const Computer: LucideTaroIcon;

declare const Construction: LucideTaroIcon;

declare const Cone: LucideTaroIcon;

declare const Contact: LucideTaroIcon;

declare const Container: LucideTaroIcon;

declare const Contrast: LucideTaroIcon;

declare const Cookie: LucideTaroIcon;

declare const CookingPot: LucideTaroIcon;

declare const CopyCheck: LucideTaroIcon;

declare const CopyMinus: LucideTaroIcon;

declare const CopyPlus: LucideTaroIcon;

declare const CopySlash: LucideTaroIcon;

declare const CopyX: LucideTaroIcon;

declare const Copy: LucideTaroIcon;

declare const Copyleft: LucideTaroIcon;

declare const Copyright: LucideTaroIcon;

declare const CornerDownLeft: LucideTaroIcon;

declare const CornerDownRight: LucideTaroIcon;

declare const CornerLeftDown: LucideTaroIcon;

declare const CornerLeftUp: LucideTaroIcon;

declare const CornerRightDown: LucideTaroIcon;

declare const CornerRightUp: LucideTaroIcon;

declare const CornerUpLeft: LucideTaroIcon;

declare const CornerUpRight: LucideTaroIcon;

declare const Cpu: LucideTaroIcon;

declare const Croissant: LucideTaroIcon;

declare const CreditCard: LucideTaroIcon;

declare const CreativeCommons: LucideTaroIcon;

declare const Crop: LucideTaroIcon;

declare const Crosshair: LucideTaroIcon;

declare const Cross: LucideTaroIcon;

declare const Crown: LucideTaroIcon;

declare const Cuboid: LucideTaroIcon;

declare const CupSoda: LucideTaroIcon;

declare const Currency: LucideTaroIcon;

declare const Cylinder: LucideTaroIcon;

declare const Dam: LucideTaroIcon;

declare const DatabaseBackup: LucideTaroIcon;

declare const DatabaseSearch: LucideTaroIcon;

declare const DatabaseZap: LucideTaroIcon;

declare const Database: LucideTaroIcon;

declare const DecimalsArrowLeft: LucideTaroIcon;

declare const DecimalsArrowRight: LucideTaroIcon;

declare const Delete: LucideTaroIcon;

declare const Dessert: LucideTaroIcon;

declare const Diameter: LucideTaroIcon;

declare const DiamondMinus: LucideTaroIcon;

declare const DiamondPlus: LucideTaroIcon;

declare const Diamond: LucideTaroIcon;

declare const Dice1: LucideTaroIcon;

declare const Dice2: LucideTaroIcon;

declare const Dice3: LucideTaroIcon;

declare const Dice5: LucideTaroIcon;

declare const Dice4: LucideTaroIcon;

declare const Dice6: LucideTaroIcon;

declare const Dices: LucideTaroIcon;

declare const Diff: LucideTaroIcon;

declare const Disc2: LucideTaroIcon;

declare const Disc3: LucideTaroIcon;

declare const DiscAlbum: LucideTaroIcon;

declare const Disc: LucideTaroIcon;

declare const Divide: LucideTaroIcon;

declare const DnaOff: LucideTaroIcon;

declare const Dna: LucideTaroIcon;

declare const Dog: LucideTaroIcon;

declare const Dock: LucideTaroIcon;

declare const DollarSign: LucideTaroIcon;

declare const Donut: LucideTaroIcon;

declare const DoorClosedLocked: LucideTaroIcon;

declare const DoorClosed: LucideTaroIcon;

declare const DoorOpen: LucideTaroIcon;

declare const Dot: LucideTaroIcon;

declare const Download: LucideTaroIcon;

declare const DraftingCompass: LucideTaroIcon;

declare const Drama: LucideTaroIcon;

declare const Drill: LucideTaroIcon;

declare const Drone: LucideTaroIcon;

declare const DropletOff: LucideTaroIcon;

declare const Droplet: LucideTaroIcon;

declare const Droplets: LucideTaroIcon;

declare const Drum: LucideTaroIcon;

declare const Drumstick: LucideTaroIcon;

declare const Dumbbell: LucideTaroIcon;

declare const EarOff: LucideTaroIcon;

declare const Ear: LucideTaroIcon;

declare const EarthLock: LucideTaroIcon;

declare const Eclipse: LucideTaroIcon;

declare const EggFried: LucideTaroIcon;

declare const EggOff: LucideTaroIcon;

declare const Egg: LucideTaroIcon;

declare const Ellipse: LucideTaroIcon;

declare const EqualApproximately: LucideTaroIcon;

declare const EqualNot: LucideTaroIcon;

declare const Equal: LucideTaroIcon;

declare const Eraser: LucideTaroIcon;

declare const EthernetPort: LucideTaroIcon;

declare const Euro: LucideTaroIcon;

declare const EvCharger: LucideTaroIcon;

declare const Expand: LucideTaroIcon;

declare const ExternalLink: LucideTaroIcon;

declare const EyeClosed: LucideTaroIcon;

declare const EyeOff: LucideTaroIcon;

declare const Eye: LucideTaroIcon;

declare const Factory: LucideTaroIcon;

declare const Fan: LucideTaroIcon;

declare const FastForward: LucideTaroIcon;

declare const Feather: LucideTaroIcon;

declare const Fence: LucideTaroIcon;

declare const FerrisWheel: LucideTaroIcon;

declare const FileArchive: LucideTaroIcon;

declare const FileBox: LucideTaroIcon;

declare const FileCheck: LucideTaroIcon;

declare const FileCode: LucideTaroIcon;

declare const FileClock: LucideTaroIcon;

declare const FileDiff: LucideTaroIcon;

declare const FileDigit: LucideTaroIcon;

declare const FileDown: LucideTaroIcon;

declare const FileHeart: LucideTaroIcon;

declare const FileImage: LucideTaroIcon;

declare const FileInput: LucideTaroIcon;

declare const FileMinus: LucideTaroIcon;

declare const FileMusic: LucideTaroIcon;

declare const FileOutput: LucideTaroIcon;

declare const FilePlus: LucideTaroIcon;

declare const FileScan: LucideTaroIcon;

declare const FileSearch: LucideTaroIcon;

declare const FileSliders: LucideTaroIcon;

declare const FileSpreadsheet: LucideTaroIcon;

declare const FileStack: LucideTaroIcon;

declare const FileSymlink: LucideTaroIcon;

declare const FileTerminal: LucideTaroIcon;

declare const FileText: LucideTaroIcon;

declare const FileType: LucideTaroIcon;

declare const FileUp: LucideTaroIcon;

declare const FileUser: LucideTaroIcon;

declare const FileVolume: LucideTaroIcon;

declare const FileX: LucideTaroIcon;

declare const File: LucideTaroIcon;

declare const Files: LucideTaroIcon;

declare const Film: LucideTaroIcon;

declare const FireExtinguisher: LucideTaroIcon;

declare const FishSymbol: LucideTaroIcon;

declare const FishOff: LucideTaroIcon;

declare const FishingHook: LucideTaroIcon;

declare const Fish: LucideTaroIcon;

declare const FishingRod: LucideTaroIcon;

declare const FlagOff: LucideTaroIcon;

declare const FlagTriangleLeft: LucideTaroIcon;

declare const FlagTriangleRight: LucideTaroIcon;

declare const Flag: LucideTaroIcon;

declare const FlameKindling: LucideTaroIcon;

declare const FlashlightOff: LucideTaroIcon;

declare const Flame: LucideTaroIcon;

declare const FlaskConicalOff: LucideTaroIcon;

declare const Flashlight: LucideTaroIcon;

declare const FlaskConical: LucideTaroIcon;

declare const FlaskRound: LucideTaroIcon;

declare const FlipHorizontal2: LucideTaroIcon;

declare const FlipVertical2: LucideTaroIcon;

declare const Flower2: LucideTaroIcon;

declare const Flower: LucideTaroIcon;

declare const Focus: LucideTaroIcon;

declare const FoldHorizontal: LucideTaroIcon;

declare const FoldVertical: LucideTaroIcon;

declare const FolderArchive: LucideTaroIcon;

declare const FolderCheck: LucideTaroIcon;

declare const FolderClock: LucideTaroIcon;

declare const FolderClosed: LucideTaroIcon;

declare const FolderDot: LucideTaroIcon;

declare const FolderDown: LucideTaroIcon;

declare const FolderCode: LucideTaroIcon;

declare const FolderGit2: LucideTaroIcon;

declare const FolderGit: LucideTaroIcon;

declare const FolderHeart: LucideTaroIcon;

declare const FolderInput: LucideTaroIcon;

declare const FolderKanban: LucideTaroIcon;

declare const FolderKey: LucideTaroIcon;

declare const FolderLock: LucideTaroIcon;

declare const FolderMinus: LucideTaroIcon;

declare const FolderOpenDot: LucideTaroIcon;

declare const FolderOpen: LucideTaroIcon;

declare const FolderOutput: LucideTaroIcon;

declare const FolderPlus: LucideTaroIcon;

declare const FolderRoot: LucideTaroIcon;

declare const FolderSearch2: LucideTaroIcon;

declare const FolderSearch: LucideTaroIcon;

declare const FolderSync: LucideTaroIcon;

declare const FolderSymlink: LucideTaroIcon;

declare const FolderTree: LucideTaroIcon;

declare const FolderUp: LucideTaroIcon;

declare const FolderX: LucideTaroIcon;

declare const Folder: LucideTaroIcon;

declare const Folders: LucideTaroIcon;

declare const Footprints: LucideTaroIcon;

declare const Forklift: LucideTaroIcon;

declare const Form: LucideTaroIcon;

declare const Forward: LucideTaroIcon;

declare const Frame: LucideTaroIcon;

declare const Fuel: LucideTaroIcon;

declare const Frown: LucideTaroIcon;

declare const Fullscreen: LucideTaroIcon;

declare const FunnelPlus: LucideTaroIcon;

declare const GalleryHorizontalEnd: LucideTaroIcon;

declare const GalleryHorizontal: LucideTaroIcon;

declare const GalleryThumbnails: LucideTaroIcon;

declare const GalleryVerticalEnd: LucideTaroIcon;

declare const GalleryVertical: LucideTaroIcon;

declare const Gamepad2: LucideTaroIcon;

declare const Gamepad: LucideTaroIcon;

declare const GamepadDirectional: LucideTaroIcon;

declare const Gauge: LucideTaroIcon;

declare const Gavel: LucideTaroIcon;

declare const GeorgianLari: LucideTaroIcon;

declare const Gem: LucideTaroIcon;

declare const Ghost: LucideTaroIcon;

declare const Gift: LucideTaroIcon;

declare const GitBranchMinus: LucideTaroIcon;

declare const GitBranchPlus: LucideTaroIcon;

declare const GitBranch: LucideTaroIcon;

declare const GitCommitVertical: LucideTaroIcon;

declare const GitCompareArrows: LucideTaroIcon;

declare const GitCompare: LucideTaroIcon;

declare const GitFork: LucideTaroIcon;

declare const GitGraph: LucideTaroIcon;

declare const GitMergeConflict: LucideTaroIcon;

declare const GitMerge: LucideTaroIcon;

declare const GitPullRequestArrow: LucideTaroIcon;

declare const GitPullRequestClosed: LucideTaroIcon;

declare const GitPullRequestCreateArrow: LucideTaroIcon;

declare const GitPullRequestCreate: LucideTaroIcon;

declare const GitPullRequestDraft: LucideTaroIcon;

declare const GlassWater: LucideTaroIcon;

declare const GitPullRequest: LucideTaroIcon;

declare const Glasses: LucideTaroIcon;

declare const GlobeLock: LucideTaroIcon;

declare const GlobeOff: LucideTaroIcon;

declare const GlobeX: LucideTaroIcon;

declare const Globe: LucideTaroIcon;

declare const Goal: LucideTaroIcon;

declare const Gpu: LucideTaroIcon;

declare const GraduationCap: LucideTaroIcon;

declare const Grape: LucideTaroIcon;

declare const Grid3x2: LucideTaroIcon;

declare const GripHorizontal: LucideTaroIcon;

declare const GripVertical: LucideTaroIcon;

declare const Grip: LucideTaroIcon;

declare const Group: LucideTaroIcon;

declare const Guitar: LucideTaroIcon;

declare const Ham: LucideTaroIcon;

declare const Hamburger: LucideTaroIcon;

declare const Hammer: LucideTaroIcon;

declare const HandCoins: LucideTaroIcon;

declare const HandFist: LucideTaroIcon;

declare const HandHeart: LucideTaroIcon;

declare const HandMetal: LucideTaroIcon;

declare const HandPlatter: LucideTaroIcon;

declare const Hand: LucideTaroIcon;

declare const Handbag: LucideTaroIcon;

declare const Handshake: LucideTaroIcon;

declare const HardDriveDownload: LucideTaroIcon;

declare const HardDriveUpload: LucideTaroIcon;

declare const HardDrive: LucideTaroIcon;

declare const HardHat: LucideTaroIcon;

declare const Hash: LucideTaroIcon;

declare const HatGlasses: LucideTaroIcon;

declare const Haze: LucideTaroIcon;

declare const Hd: LucideTaroIcon;

declare const HdmiPort: LucideTaroIcon;

declare const Heading1: LucideTaroIcon;

declare const Heading2: LucideTaroIcon;

declare const Heading3: LucideTaroIcon;

declare const Heading4: LucideTaroIcon;

declare const Heading5: LucideTaroIcon;

declare const Heading6: LucideTaroIcon;

declare const Heading: LucideTaroIcon;

declare const HeadphoneOff: LucideTaroIcon;

declare const Headphones: LucideTaroIcon;

declare const Headset: LucideTaroIcon;

declare const HeartCrack: LucideTaroIcon;

declare const HeartHandshake: LucideTaroIcon;

declare const HeartMinus: LucideTaroIcon;

declare const HeartOff: LucideTaroIcon;

declare const HeartPlus: LucideTaroIcon;

declare const HeartPulse: LucideTaroIcon;

declare const HeartX: LucideTaroIcon;

declare const Heart: LucideTaroIcon;

declare const Heater: LucideTaroIcon;

declare const Helicopter: LucideTaroIcon;

declare const Highlighter: LucideTaroIcon;

declare const Hexagon: LucideTaroIcon;

declare const History: LucideTaroIcon;

declare const HopOff: LucideTaroIcon;

declare const Hop: LucideTaroIcon;

declare const Hospital: LucideTaroIcon;

declare const Hotel: LucideTaroIcon;

declare const Hourglass: LucideTaroIcon;

declare const HouseHeart: LucideTaroIcon;

declare const HousePlug: LucideTaroIcon;

declare const HousePlus: LucideTaroIcon;

declare const HouseWifi: LucideTaroIcon;

declare const IdCardLanyard: LucideTaroIcon;

declare const IdCard: LucideTaroIcon;

declare const ImageDown: LucideTaroIcon;

declare const ImageMinus: LucideTaroIcon;

declare const ImageOff: LucideTaroIcon;

declare const ImagePlay: LucideTaroIcon;

declare const ImagePlus: LucideTaroIcon;

declare const ImageUp: LucideTaroIcon;

declare const ImageUpscale: LucideTaroIcon;

declare const Image: LucideTaroIcon;

declare const Images: LucideTaroIcon;

declare const Import: LucideTaroIcon;

declare const Inbox: LucideTaroIcon;

declare const IndianRupee: LucideTaroIcon;

declare const Infinity: LucideTaroIcon;

declare const Info: LucideTaroIcon;

declare const InspectionPanel: LucideTaroIcon;

declare const Italic: LucideTaroIcon;

declare const IterationCcw: LucideTaroIcon;

declare const IterationCw: LucideTaroIcon;

declare const JapaneseYen: LucideTaroIcon;

declare const Joystick: LucideTaroIcon;

declare const Kanban: LucideTaroIcon;

declare const Kayak: LucideTaroIcon;

declare const KeyRound: LucideTaroIcon;

declare const KeySquare: LucideTaroIcon;

declare const Key: LucideTaroIcon;

declare const KeyboardMusic: LucideTaroIcon;

declare const KeyboardOff: LucideTaroIcon;

declare const Keyboard: LucideTaroIcon;

declare const LampCeiling: LucideTaroIcon;

declare const LampDesk: LucideTaroIcon;

declare const LampFloor: LucideTaroIcon;

declare const LampWallDown: LucideTaroIcon;

declare const LampWallUp: LucideTaroIcon;

declare const Lamp: LucideTaroIcon;

declare const LandPlot: LucideTaroIcon;

declare const Landmark: LucideTaroIcon;

declare const Languages: LucideTaroIcon;

declare const LaptopMinimalCheck: LucideTaroIcon;

declare const Laptop: LucideTaroIcon;

declare const LassoSelect: LucideTaroIcon;

declare const Lasso: LucideTaroIcon;

declare const Laugh: LucideTaroIcon;

declare const LayersMinus: LucideTaroIcon;

declare const Layers2: LucideTaroIcon;

declare const LayersPlus: LucideTaroIcon;

declare const LayoutGrid: LucideTaroIcon;

declare const LayoutDashboard: LucideTaroIcon;

declare const LayoutList: LucideTaroIcon;

declare const LayoutPanelLeft: LucideTaroIcon;

declare const LayoutPanelTop: LucideTaroIcon;

declare const LayoutTemplate: LucideTaroIcon;

declare const Leaf: LucideTaroIcon;

declare const Lectern: LucideTaroIcon;

declare const LeafyGreen: LucideTaroIcon;

declare const LensConcave: LucideTaroIcon;

declare const LensConvex: LucideTaroIcon;

declare const LibraryBig: LucideTaroIcon;

declare const Library: LucideTaroIcon;

declare const LifeBuoy: LucideTaroIcon;

declare const Ligature: LucideTaroIcon;

declare const LightbulbOff: LucideTaroIcon;

declare const Lightbulb: LucideTaroIcon;

declare const LineDotRightHorizontal: LucideTaroIcon;

declare const LineSquiggle: LucideTaroIcon;

declare const LineStyle: LucideTaroIcon;

declare const Link2Off: LucideTaroIcon;

declare const Link2: LucideTaroIcon;

declare const Link: LucideTaroIcon;

declare const ListCheck: LucideTaroIcon;

declare const ListChecks: LucideTaroIcon;

declare const ListChevronsDownUp: LucideTaroIcon;

declare const ListChevronsUpDown: LucideTaroIcon;

declare const ListCollapse: LucideTaroIcon;

declare const ListFilterPlus: LucideTaroIcon;

declare const ListEnd: LucideTaroIcon;

declare const ListFilter: LucideTaroIcon;

declare const ListMinus: LucideTaroIcon;

declare const ListMusic: LucideTaroIcon;

declare const ListOrdered: LucideTaroIcon;

declare const ListPlus: LucideTaroIcon;

declare const ListRestart: LucideTaroIcon;

declare const ListStart: LucideTaroIcon;

declare const ListTodo: LucideTaroIcon;

declare const ListTree: LucideTaroIcon;

declare const ListVideo: LucideTaroIcon;

declare const ListX: LucideTaroIcon;

declare const List: LucideTaroIcon;

declare const LoaderPinwheel: LucideTaroIcon;

declare const Loader: LucideTaroIcon;

declare const LocateFixed: LucideTaroIcon;

declare const LocateOff: LucideTaroIcon;

declare const Locate: LucideTaroIcon;

declare const LockKeyhole: LucideTaroIcon;

declare const Lock: LucideTaroIcon;

declare const LogIn: LucideTaroIcon;

declare const LogOut: LucideTaroIcon;

declare const Logs: LucideTaroIcon;

declare const Lollipop: LucideTaroIcon;

declare const Luggage: LucideTaroIcon;

declare const Magnet: LucideTaroIcon;

declare const MailCheck: LucideTaroIcon;

declare const MailMinus: LucideTaroIcon;

declare const MailOpen: LucideTaroIcon;

declare const MailPlus: LucideTaroIcon;

declare const MailSearch: LucideTaroIcon;

declare const MailWarning: LucideTaroIcon;

declare const MailX: LucideTaroIcon;

declare const Mail: LucideTaroIcon;

declare const Mailbox: LucideTaroIcon;

declare const Mails: LucideTaroIcon;

declare const MapMinus: LucideTaroIcon;

declare const MapPinCheckInside: LucideTaroIcon;

declare const MapPinCheck: LucideTaroIcon;

declare const MapPinHouse: LucideTaroIcon;

declare const MapPinMinusInside: LucideTaroIcon;

declare const MapPinMinus: LucideTaroIcon;

declare const MapPinOff: LucideTaroIcon;

declare const MapPinPlusInside: LucideTaroIcon;

declare const MapPinPlus: LucideTaroIcon;

declare const MapPinSearch: LucideTaroIcon;

declare const MapPinXInside: LucideTaroIcon;

declare const MapPinX: LucideTaroIcon;

declare const MapPin: LucideTaroIcon;

declare const MapPinned: LucideTaroIcon;

declare const MapPlus: LucideTaroIcon;

declare const Map: LucideTaroIcon;

declare const MarsStroke: LucideTaroIcon;

declare const Mars: LucideTaroIcon;

declare const Martini: LucideTaroIcon;

declare const Maximize2: LucideTaroIcon;

declare const Maximize: LucideTaroIcon;

declare const Medal: LucideTaroIcon;

declare const MegaphoneOff: LucideTaroIcon;

declare const Megaphone: LucideTaroIcon;

declare const Meh: LucideTaroIcon;

declare const MemoryStick: LucideTaroIcon;

declare const Menu: LucideTaroIcon;

declare const Merge: LucideTaroIcon;

declare const MessageCircleCheck: LucideTaroIcon;

declare const MessageCircleCode: LucideTaroIcon;

declare const MessageCircleHeart: LucideTaroIcon;

declare const MessageCircleDashed: LucideTaroIcon;

declare const MessageCircleMore: LucideTaroIcon;

declare const MessageCircleReply: LucideTaroIcon;

declare const MessageCirclePlus: LucideTaroIcon;

declare const MessageCircleOff: LucideTaroIcon;

declare const MessageCircleWarning: LucideTaroIcon;

declare const MessageCircleX: LucideTaroIcon;

declare const MessageCircle: LucideTaroIcon;

declare const MessageSquareCheck: LucideTaroIcon;

declare const MessageSquareDashed: LucideTaroIcon;

declare const MessageSquareDiff: LucideTaroIcon;

declare const MessageSquareCode: LucideTaroIcon;

declare const MessageSquareDot: LucideTaroIcon;

declare const MessageSquareHeart: LucideTaroIcon;

declare const MessageSquareLock: LucideTaroIcon;

declare const MessageSquareOff: LucideTaroIcon;

declare const MessageSquareMore: LucideTaroIcon;

declare const MessageSquareQuote: LucideTaroIcon;

declare const MessageSquarePlus: LucideTaroIcon;

declare const MessageSquareReply: LucideTaroIcon;

declare const MessageSquareShare: LucideTaroIcon;

declare const MessageSquareText: LucideTaroIcon;

declare const MessageSquareWarning: LucideTaroIcon;

declare const MessageSquareX: LucideTaroIcon;

declare const MessageSquare: LucideTaroIcon;

declare const MessagesSquare: LucideTaroIcon;

declare const Metronome: LucideTaroIcon;

declare const MicOff: LucideTaroIcon;

declare const Mic: LucideTaroIcon;

declare const Microchip: LucideTaroIcon;

declare const Microscope: LucideTaroIcon;

declare const Milestone: LucideTaroIcon;

declare const Microwave: LucideTaroIcon;

declare const Milk: LucideTaroIcon;

declare const Minimize2: LucideTaroIcon;

declare const MilkOff: LucideTaroIcon;

declare const Minimize: LucideTaroIcon;

declare const Minus: LucideTaroIcon;

declare const MirrorRectangular: LucideTaroIcon;

declare const MirrorRound: LucideTaroIcon;

declare const MonitorCheck: LucideTaroIcon;

declare const MonitorCloud: LucideTaroIcon;

declare const MonitorCog: LucideTaroIcon;

declare const MonitorDot: LucideTaroIcon;

declare const MonitorDown: LucideTaroIcon;

declare const MonitorOff: LucideTaroIcon;

declare const MonitorPause: LucideTaroIcon;

declare const MonitorPlay: LucideTaroIcon;

declare const MonitorSmartphone: LucideTaroIcon;

declare const MonitorSpeaker: LucideTaroIcon;

declare const MonitorStop: LucideTaroIcon;

declare const MonitorUp: LucideTaroIcon;

declare const MonitorX: LucideTaroIcon;

declare const Monitor: LucideTaroIcon;

declare const MoonStar: LucideTaroIcon;

declare const Moon: LucideTaroIcon;

declare const Motorbike: LucideTaroIcon;

declare const MountainSnow: LucideTaroIcon;

declare const Mountain: LucideTaroIcon;

declare const MouseLeft: LucideTaroIcon;

declare const MouseOff: LucideTaroIcon;

declare const MousePointer2Off: LucideTaroIcon;

declare const MousePointerBan: LucideTaroIcon;

declare const MousePointerClick: LucideTaroIcon;

declare const MousePointer2: LucideTaroIcon;

declare const MousePointer: LucideTaroIcon;

declare const MouseRight: LucideTaroIcon;

declare const Mouse: LucideTaroIcon;

declare const MoveDiagonal2: LucideTaroIcon;

declare const MoveDiagonal: LucideTaroIcon;

declare const MoveDownLeft: LucideTaroIcon;

declare const MoveDownRight: LucideTaroIcon;

declare const MoveDown: LucideTaroIcon;

declare const MoveHorizontal: LucideTaroIcon;

declare const MoveLeft: LucideTaroIcon;

declare const MoveRight: LucideTaroIcon;

declare const MoveUpLeft: LucideTaroIcon;

declare const MoveUpRight: LucideTaroIcon;

declare const MoveUp: LucideTaroIcon;

declare const MoveVertical: LucideTaroIcon;

declare const Move: LucideTaroIcon;

declare const Music2: LucideTaroIcon;

declare const Music3: LucideTaroIcon;

declare const Music4: LucideTaroIcon;

declare const Music: LucideTaroIcon;

declare const Navigation2Off: LucideTaroIcon;

declare const Navigation2: LucideTaroIcon;

declare const NavigationOff: LucideTaroIcon;

declare const Navigation: LucideTaroIcon;

declare const Network: LucideTaroIcon;

declare const Newspaper: LucideTaroIcon;

declare const Nfc: LucideTaroIcon;

declare const NonBinary: LucideTaroIcon;

declare const NotebookPen: LucideTaroIcon;

declare const NotebookTabs: LucideTaroIcon;

declare const NotebookText: LucideTaroIcon;

declare const Notebook: LucideTaroIcon;

declare const NotepadTextDashed: LucideTaroIcon;

declare const NotepadText: LucideTaroIcon;

declare const NutOff: LucideTaroIcon;

declare const Nut: LucideTaroIcon;

declare const OctagonMinus: LucideTaroIcon;

declare const Octagon: LucideTaroIcon;

declare const Omega: LucideTaroIcon;

declare const Option: LucideTaroIcon;

declare const Orbit: LucideTaroIcon;

declare const Package2: LucideTaroIcon;

declare const Origami: LucideTaroIcon;

declare const PackageCheck: LucideTaroIcon;

declare const PackageMinus: LucideTaroIcon;

declare const PackageOpen: LucideTaroIcon;

declare const PackagePlus: LucideTaroIcon;

declare const PackageSearch: LucideTaroIcon;

declare const PackageX: LucideTaroIcon;

declare const Package: LucideTaroIcon;

declare const PaintBucket: LucideTaroIcon;

declare const PaintRoller: LucideTaroIcon;

declare const Paintbrush: LucideTaroIcon;

declare const Palette: LucideTaroIcon;

declare const Panda: LucideTaroIcon;

declare const PanelBottomClose: LucideTaroIcon;

declare const PanelBottomOpen: LucideTaroIcon;

declare const PanelBottom: LucideTaroIcon;

declare const PanelLeftRightDashed: LucideTaroIcon;

declare const PanelRightClose: LucideTaroIcon;

declare const PanelRight: LucideTaroIcon;

declare const PanelRightOpen: LucideTaroIcon;

declare const PanelTopBottomDashed: LucideTaroIcon;

declare const PanelTopClose: LucideTaroIcon;

declare const PanelTopOpen: LucideTaroIcon;

declare const PanelTop: LucideTaroIcon;

declare const PanelsLeftBottom: LucideTaroIcon;

declare const PanelsRightBottom: LucideTaroIcon;

declare const Paperclip: LucideTaroIcon;

declare const Parentheses: LucideTaroIcon;

declare const ParkingMeter: LucideTaroIcon;

declare const PartyPopper: LucideTaroIcon;

declare const Pause: LucideTaroIcon;

declare const PawPrint: LucideTaroIcon;

declare const PcCase: LucideTaroIcon;

declare const PenOff: LucideTaroIcon;

declare const PenTool: LucideTaroIcon;

declare const PencilLine: LucideTaroIcon;

declare const PencilOff: LucideTaroIcon;

declare const PencilRuler: LucideTaroIcon;

declare const Pencil: LucideTaroIcon;

declare const Pentagon: LucideTaroIcon;

declare const Percent: LucideTaroIcon;

declare const PersonStanding: LucideTaroIcon;

declare const PhilippinePeso: LucideTaroIcon;

declare const PhoneCall: LucideTaroIcon;

declare const PhoneIncoming: LucideTaroIcon;

declare const PhoneMissed: LucideTaroIcon;

declare const PhoneForwarded: LucideTaroIcon;

declare const PhoneOff: LucideTaroIcon;

declare const PhoneOutgoing: LucideTaroIcon;

declare const Phone: LucideTaroIcon;

declare const Pi: LucideTaroIcon;

declare const Piano: LucideTaroIcon;

declare const Pickaxe: LucideTaroIcon;

declare const PictureInPicture2: LucideTaroIcon;

declare const PictureInPicture: LucideTaroIcon;

declare const PiggyBank: LucideTaroIcon;

declare const PilcrowLeft: LucideTaroIcon;

declare const PilcrowRight: LucideTaroIcon;

declare const Pilcrow: LucideTaroIcon;

declare const PillBottle: LucideTaroIcon;

declare const Pill: LucideTaroIcon;

declare const PinOff: LucideTaroIcon;

declare const Pin: LucideTaroIcon;

declare const Pipette: LucideTaroIcon;

declare const Pizza: LucideTaroIcon;

declare const PlaneLanding: LucideTaroIcon;

declare const PlaneTakeoff: LucideTaroIcon;

declare const Plane: LucideTaroIcon;

declare const Play: LucideTaroIcon;

declare const Plug2: LucideTaroIcon;

declare const Plug: LucideTaroIcon;

declare const PocketKnife: LucideTaroIcon;

declare const Podcast: LucideTaroIcon;

declare const Plus: LucideTaroIcon;

declare const PointerOff: LucideTaroIcon;

declare const Pointer: LucideTaroIcon;

declare const Popcorn: LucideTaroIcon;

declare const Popsicle: LucideTaroIcon;

declare const PoundSterling: LucideTaroIcon;

declare const PowerOff: LucideTaroIcon;

declare const Power: LucideTaroIcon;

declare const Presentation: LucideTaroIcon;

declare const PrinterCheck: LucideTaroIcon;

declare const PrinterX: LucideTaroIcon;

declare const Printer: LucideTaroIcon;

declare const Projector: LucideTaroIcon;

declare const Puzzle: LucideTaroIcon;

declare const Proportions: LucideTaroIcon;

declare const Pyramid: LucideTaroIcon;

declare const QrCode: LucideTaroIcon;

declare const Quote: LucideTaroIcon;

declare const Rabbit: LucideTaroIcon;

declare const Radar: LucideTaroIcon;

declare const Radiation: LucideTaroIcon;

declare const Radical: LucideTaroIcon;

declare const RadioReceiver: LucideTaroIcon;

declare const RadioOff: LucideTaroIcon;

declare const RadioTower: LucideTaroIcon;

declare const Radio: LucideTaroIcon;

declare const Radius: LucideTaroIcon;

declare const Rainbow: LucideTaroIcon;

declare const Rat: LucideTaroIcon;

declare const Ratio: LucideTaroIcon;

declare const ReceiptCent: LucideTaroIcon;

declare const ReceiptEuro: LucideTaroIcon;

declare const ReceiptJapaneseYen: LucideTaroIcon;

declare const ReceiptIndianRupee: LucideTaroIcon;

declare const ReceiptPoundSterling: LucideTaroIcon;

declare const ReceiptSwissFranc: LucideTaroIcon;

declare const ReceiptRussianRuble: LucideTaroIcon;

declare const ReceiptText: LucideTaroIcon;

declare const ReceiptTurkishLira: LucideTaroIcon;

declare const Receipt: LucideTaroIcon;

declare const RectangleCircle: LucideTaroIcon;

declare const RectangleGoggles: LucideTaroIcon;

declare const RectangleHorizontal: LucideTaroIcon;

declare const Recycle: LucideTaroIcon;

declare const RectangleVertical: LucideTaroIcon;

declare const RedoDot: LucideTaroIcon;

declare const Redo2: LucideTaroIcon;

declare const Redo: LucideTaroIcon;

declare const RefreshCcw: LucideTaroIcon;

declare const RefreshCcwDot: LucideTaroIcon;

declare const RefreshCwOff: LucideTaroIcon;

declare const RefreshCw: LucideTaroIcon;

declare const Refrigerator: LucideTaroIcon;

declare const Regex: LucideTaroIcon;

declare const RemoveFormatting: LucideTaroIcon;

declare const Repeat1: LucideTaroIcon;

declare const Repeat2: LucideTaroIcon;

declare const Repeat: LucideTaroIcon;

declare const ReplaceAll: LucideTaroIcon;

declare const Replace: LucideTaroIcon;

declare const ReplyAll: LucideTaroIcon;

declare const Reply: LucideTaroIcon;

declare const Rewind: LucideTaroIcon;

declare const Ribbon: LucideTaroIcon;

declare const Road: LucideTaroIcon;

declare const Rocket: LucideTaroIcon;

declare const RockingChair: LucideTaroIcon;

declare const RollerCoaster: LucideTaroIcon;

declare const Rose: LucideTaroIcon;

declare const RotateCcwKey: LucideTaroIcon;

declare const RotateCcwSquare: LucideTaroIcon;

declare const RotateCcw: LucideTaroIcon;

declare const RotateCwSquare: LucideTaroIcon;

declare const RotateCw: LucideTaroIcon;

declare const RouteOff: LucideTaroIcon;

declare const Route: LucideTaroIcon;

declare const Router: LucideTaroIcon;

declare const Rows4: LucideTaroIcon;

declare const Rss: LucideTaroIcon;

declare const RussianRuble: LucideTaroIcon;

declare const Ruler: LucideTaroIcon;

declare const RulerDimensionLine: LucideTaroIcon;

declare const Sailboat: LucideTaroIcon;

declare const Salad: LucideTaroIcon;

declare const Sandwich: LucideTaroIcon;

declare const SatelliteDish: LucideTaroIcon;

declare const Satellite: LucideTaroIcon;

declare const SaudiRiyal: LucideTaroIcon;

declare const SaveAll: LucideTaroIcon;

declare const Save: LucideTaroIcon;

declare const SaveOff: LucideTaroIcon;

declare const Scale: LucideTaroIcon;

declare const Scaling: LucideTaroIcon;

declare const ScanBarcode: LucideTaroIcon;

declare const ScanEye: LucideTaroIcon;

declare const ScanFace: LucideTaroIcon;

declare const ScanQrCode: LucideTaroIcon;

declare const ScanHeart: LucideTaroIcon;

declare const ScanLine: LucideTaroIcon;

declare const ScanSearch: LucideTaroIcon;

declare const ScanText: LucideTaroIcon;

declare const Scan: LucideTaroIcon;

declare const ScissorsLineDashed: LucideTaroIcon;

declare const Scissors: LucideTaroIcon;

declare const School: LucideTaroIcon;

declare const Scooter: LucideTaroIcon;

declare const ScreenShareOff: LucideTaroIcon;

declare const ScreenShare: LucideTaroIcon;

declare const ScrollText: LucideTaroIcon;

declare const Scroll: LucideTaroIcon;

declare const SearchAlert: LucideTaroIcon;

declare const SearchCheck: LucideTaroIcon;

declare const SearchCode: LucideTaroIcon;

declare const SearchX: LucideTaroIcon;

declare const SearchSlash: LucideTaroIcon;

declare const Section: LucideTaroIcon;

declare const Search: LucideTaroIcon;

declare const SendToBack: LucideTaroIcon;

declare const Send: LucideTaroIcon;

declare const SeparatorHorizontal: LucideTaroIcon;

declare const SeparatorVertical: LucideTaroIcon;

declare const ServerCog: LucideTaroIcon;

declare const ServerCrash: LucideTaroIcon;

declare const Server: LucideTaroIcon;

declare const ServerOff: LucideTaroIcon;

declare const Settings2: LucideTaroIcon;

declare const Shapes: LucideTaroIcon;

declare const Settings: LucideTaroIcon;

declare const Share2: LucideTaroIcon;

declare const Share: LucideTaroIcon;

declare const Sheet: LucideTaroIcon;

declare const Shell: LucideTaroIcon;

declare const ShelvingUnit: LucideTaroIcon;

declare const ShieldAlert: LucideTaroIcon;

declare const ShieldBan: LucideTaroIcon;

declare const ShieldCheck: LucideTaroIcon;

declare const ShieldCogCorner: LucideTaroIcon;

declare const ShieldCog: LucideTaroIcon;

declare const ShieldEllipsis: LucideTaroIcon;

declare const ShieldMinus: LucideTaroIcon;

declare const ShieldOff: LucideTaroIcon;

declare const ShieldHalf: LucideTaroIcon;

declare const ShieldPlus: LucideTaroIcon;

declare const ShieldUser: LucideTaroIcon;

declare const Shield: LucideTaroIcon;

declare const ShipWheel: LucideTaroIcon;

declare const Shirt: LucideTaroIcon;

declare const ShoppingBag: LucideTaroIcon;

declare const Ship: LucideTaroIcon;

declare const ShoppingBasket: LucideTaroIcon;

declare const ShoppingCart: LucideTaroIcon;

declare const Shovel: LucideTaroIcon;

declare const ShowerHead: LucideTaroIcon;

declare const Shredder: LucideTaroIcon;

declare const Shrimp: LucideTaroIcon;

declare const Shrink: LucideTaroIcon;

declare const Shrub: LucideTaroIcon;

declare const Shuffle: LucideTaroIcon;

declare const Sigma: LucideTaroIcon;

declare const SignalHigh: LucideTaroIcon;

declare const SignalLow: LucideTaroIcon;

declare const SignalMedium: LucideTaroIcon;

declare const SignalZero: LucideTaroIcon;

declare const Signal: LucideTaroIcon;

declare const Signature: LucideTaroIcon;

declare const SignpostBig: LucideTaroIcon;

declare const Signpost: LucideTaroIcon;

declare const Siren: LucideTaroIcon;

declare const SkipBack: LucideTaroIcon;

declare const SkipForward: LucideTaroIcon;

declare const Skull: LucideTaroIcon;

declare const Slash: LucideTaroIcon;

declare const Slice: LucideTaroIcon;

declare const SlidersHorizontal: LucideTaroIcon;

declare const SmartphoneCharging: LucideTaroIcon;

declare const SmartphoneNfc: LucideTaroIcon;

declare const Smartphone: LucideTaroIcon;

declare const SmilePlus: LucideTaroIcon;

declare const Smile: LucideTaroIcon;

declare const Snail: LucideTaroIcon;

declare const Snowflake: LucideTaroIcon;

declare const SoapDispenserDroplet: LucideTaroIcon;

declare const Sofa: LucideTaroIcon;

declare const SolarPanel: LucideTaroIcon;

declare const Soup: LucideTaroIcon;

declare const Spade: LucideTaroIcon;

declare const Space: LucideTaroIcon;

declare const Speaker: LucideTaroIcon;

declare const Sparkle: LucideTaroIcon;

declare const Speech: LucideTaroIcon;

declare const SpellCheck2: LucideTaroIcon;

declare const SpellCheck: LucideTaroIcon;

declare const SplinePointer: LucideTaroIcon;

declare const Spline: LucideTaroIcon;

declare const Split: LucideTaroIcon;

declare const Spool: LucideTaroIcon;

declare const SportShoe: LucideTaroIcon;

declare const Spotlight: LucideTaroIcon;

declare const SprayCan: LucideTaroIcon;

declare const Sprout: LucideTaroIcon;

declare const SquareArrowRightEnter: LucideTaroIcon;

declare const SquareArrowRightExit: LucideTaroIcon;

declare const SquareDashedBottomCode: LucideTaroIcon;

declare const SquareDashedBottom: LucideTaroIcon;

declare const SquareDashedTopSolid: LucideTaroIcon;

declare const SquarePause: LucideTaroIcon;

declare const SquareRadical: LucideTaroIcon;

declare const SquareRoundCorner: LucideTaroIcon;

declare const SquareSquare: LucideTaroIcon;

declare const SquareStack: LucideTaroIcon;

declare const SquareStar: LucideTaroIcon;

declare const SquareStop: LucideTaroIcon;

declare const Square: LucideTaroIcon;

declare const SquaresExclude: LucideTaroIcon;

declare const SquaresIntersect: LucideTaroIcon;

declare const SquaresUnite: LucideTaroIcon;

declare const SquircleDashed: LucideTaroIcon;

declare const SquaresSubtract: LucideTaroIcon;

declare const Squircle: LucideTaroIcon;

declare const Squirrel: LucideTaroIcon;

declare const Stamp: LucideTaroIcon;

declare const StarOff: LucideTaroIcon;

declare const StarHalf: LucideTaroIcon;

declare const Star: LucideTaroIcon;

declare const StepBack: LucideTaroIcon;

declare const StepForward: LucideTaroIcon;

declare const Stethoscope: LucideTaroIcon;

declare const Sticker: LucideTaroIcon;

declare const StickyNote: LucideTaroIcon;

declare const Stone: LucideTaroIcon;

declare const Store: LucideTaroIcon;

declare const StretchHorizontal: LucideTaroIcon;

declare const StretchVertical: LucideTaroIcon;

declare const Strikethrough: LucideTaroIcon;

declare const Subscript: LucideTaroIcon;

declare const SunDim: LucideTaroIcon;

declare const SunMoon: LucideTaroIcon;

declare const SunMedium: LucideTaroIcon;

declare const SunSnow: LucideTaroIcon;

declare const Sun: LucideTaroIcon;

declare const Sunrise: LucideTaroIcon;

declare const Sunset: LucideTaroIcon;

declare const Superscript: LucideTaroIcon;

declare const SwatchBook: LucideTaroIcon;

declare const SwissFranc: LucideTaroIcon;

declare const SwitchCamera: LucideTaroIcon;

declare const Sword: LucideTaroIcon;

declare const Swords: LucideTaroIcon;

declare const Syringe: LucideTaroIcon;

declare const Table2: LucideTaroIcon;

declare const TableCellsMerge: LucideTaroIcon;

declare const TableCellsSplit: LucideTaroIcon;

declare const TableColumnsSplit: LucideTaroIcon;

declare const TableProperties: LucideTaroIcon;

declare const TableOfContents: LucideTaroIcon;

declare const TableRowsSplit: LucideTaroIcon;

declare const Table: LucideTaroIcon;

declare const TabletSmartphone: LucideTaroIcon;

declare const Tablet: LucideTaroIcon;

declare const Tablets: LucideTaroIcon;

declare const Tag: LucideTaroIcon;

declare const Tags: LucideTaroIcon;

declare const Tally1: LucideTaroIcon;

declare const Tally2: LucideTaroIcon;

declare const Tally3: LucideTaroIcon;

declare const Tally4: LucideTaroIcon;

declare const Tally5: LucideTaroIcon;

declare const Tangent: LucideTaroIcon;

declare const Target: LucideTaroIcon;

declare const Telescope: LucideTaroIcon;

declare const TentTree: LucideTaroIcon;

declare const Tent: LucideTaroIcon;

declare const Terminal: LucideTaroIcon;

declare const TestTube: LucideTaroIcon;

declare const TestTubes: LucideTaroIcon;

declare const TextCursorInput: LucideTaroIcon;

declare const TextCursor: LucideTaroIcon;

declare const TextQuote: LucideTaroIcon;

declare const TextSearch: LucideTaroIcon;

declare const ThermometerSnowflake: LucideTaroIcon;

declare const ThermometerSun: LucideTaroIcon;

declare const Theater: LucideTaroIcon;

declare const Thermometer: LucideTaroIcon;

declare const ThumbsDown: LucideTaroIcon;

declare const TicketCheck: LucideTaroIcon;

declare const ThumbsUp: LucideTaroIcon;

declare const TicketMinus: LucideTaroIcon;

declare const TicketPercent: LucideTaroIcon;

declare const TicketPlus: LucideTaroIcon;

declare const TicketSlash: LucideTaroIcon;

declare const TicketX: LucideTaroIcon;

declare const Ticket: LucideTaroIcon;

declare const TicketsPlane: LucideTaroIcon;

declare const Tickets: LucideTaroIcon;

declare const Timeline: LucideTaroIcon;

declare const TimerOff: LucideTaroIcon;

declare const TimerReset: LucideTaroIcon;

declare const Timer: LucideTaroIcon;

declare const ToggleLeft: LucideTaroIcon;

declare const ToggleRight: LucideTaroIcon;

declare const Toilet: LucideTaroIcon;

declare const ToolCase: LucideTaroIcon;

declare const Toolbox: LucideTaroIcon;

declare const Tornado: LucideTaroIcon;

declare const Torus: LucideTaroIcon;

declare const TouchpadOff: LucideTaroIcon;

declare const Touchpad: LucideTaroIcon;

declare const TowelRack: LucideTaroIcon;

declare const TowerControl: LucideTaroIcon;

declare const ToyBrick: LucideTaroIcon;

declare const Tractor: LucideTaroIcon;

declare const TrafficCone: LucideTaroIcon;

declare const TrainFrontTunnel: LucideTaroIcon;

declare const TrainFront: LucideTaroIcon;

declare const TrainTrack: LucideTaroIcon;

declare const Transgender: LucideTaroIcon;

declare const Trash2: LucideTaroIcon;

declare const Trash: LucideTaroIcon;

declare const TreeDeciduous: LucideTaroIcon;

declare const TreePine: LucideTaroIcon;

declare const Trees: LucideTaroIcon;

declare const TrendingDown: LucideTaroIcon;

declare const TrendingUpDown: LucideTaroIcon;

declare const TrendingUp: LucideTaroIcon;

declare const TriangleDashed: LucideTaroIcon;

declare const Triangle: LucideTaroIcon;

declare const TriangleRight: LucideTaroIcon;

declare const Trophy: LucideTaroIcon;

declare const Truck: LucideTaroIcon;

declare const TruckElectric: LucideTaroIcon;

declare const TurkishLira: LucideTaroIcon;

declare const Turntable: LucideTaroIcon;

declare const Turtle: LucideTaroIcon;

declare const TvMinimalPlay: LucideTaroIcon;

declare const Tv: LucideTaroIcon;

declare const TypeOutline: LucideTaroIcon;

declare const Type: LucideTaroIcon;

declare const UmbrellaOff: LucideTaroIcon;

declare const Umbrella: LucideTaroIcon;

declare const Underline: LucideTaroIcon;

declare const Undo2: LucideTaroIcon;

declare const UndoDot: LucideTaroIcon;

declare const Undo: LucideTaroIcon;

declare const UnfoldHorizontal: LucideTaroIcon;

declare const UnfoldVertical: LucideTaroIcon;

declare const Ungroup: LucideTaroIcon;

declare const Unlink2: LucideTaroIcon;

declare const Unlink: LucideTaroIcon;

declare const Unplug: LucideTaroIcon;

declare const Upload: LucideTaroIcon;

declare const Usb: LucideTaroIcon;

declare const UserCheck: LucideTaroIcon;

declare const UserCog: LucideTaroIcon;

declare const UserKey: LucideTaroIcon;

declare const UserLock: LucideTaroIcon;

declare const UserMinus: LucideTaroIcon;

declare const UserPen: LucideTaroIcon;

declare const UserPlus: LucideTaroIcon;

declare const UserRoundKey: LucideTaroIcon;

declare const UserRoundPen: LucideTaroIcon;

declare const UserRoundSearch: LucideTaroIcon;

declare const UserSearch: LucideTaroIcon;

declare const UserStar: LucideTaroIcon;

declare const UserX: LucideTaroIcon;

declare const User: LucideTaroIcon;

declare const Users: LucideTaroIcon;

declare const UtilityPole: LucideTaroIcon;

declare const Van: LucideTaroIcon;

declare const Vault: LucideTaroIcon;

declare const Variable: LucideTaroIcon;

declare const VectorSquare: LucideTaroIcon;

declare const Vegan: LucideTaroIcon;

declare const VenusAndMars: LucideTaroIcon;

declare const VenetianMask: LucideTaroIcon;

declare const Venus: LucideTaroIcon;

declare const VibrateOff: LucideTaroIcon;

declare const VideoOff: LucideTaroIcon;

declare const Video: LucideTaroIcon;

declare const Vibrate: LucideTaroIcon;

declare const View: LucideTaroIcon;

declare const Videotape: LucideTaroIcon;

declare const Voicemail: LucideTaroIcon;

declare const Volleyball: LucideTaroIcon;

declare const Volume1: LucideTaroIcon;

declare const Volume2: LucideTaroIcon;

declare const VolumeX: LucideTaroIcon;

declare const Volume: LucideTaroIcon;

declare const VolumeOff: LucideTaroIcon;

declare const Vote: LucideTaroIcon;

declare const WalletCards: LucideTaroIcon;

declare const Wallet: LucideTaroIcon;

declare const Wallpaper: LucideTaroIcon;

declare const Wand: LucideTaroIcon;

declare const Warehouse: LucideTaroIcon;

declare const WashingMachine: LucideTaroIcon;

declare const WavesArrowDown: LucideTaroIcon;

declare const Watch: LucideTaroIcon;

declare const WavesArrowUp: LucideTaroIcon;

declare const WavesLadder: LucideTaroIcon;

declare const Waves: LucideTaroIcon;

declare const Waypoints: LucideTaroIcon;

declare const Webcam: LucideTaroIcon;

declare const WebhookOff: LucideTaroIcon;

declare const Webhook: LucideTaroIcon;

declare const WeightTilde: LucideTaroIcon;

declare const WheatOff: LucideTaroIcon;

declare const Weight: LucideTaroIcon;

declare const Wheat: LucideTaroIcon;

declare const WholeWord: LucideTaroIcon;

declare const WifiCog: LucideTaroIcon;

declare const WifiHigh: LucideTaroIcon;

declare const WifiOff: LucideTaroIcon;

declare const WifiLow: LucideTaroIcon;

declare const WifiPen: LucideTaroIcon;

declare const WifiSync: LucideTaroIcon;

declare const WifiZero: LucideTaroIcon;

declare const Wifi: LucideTaroIcon;

declare const WindArrowDown: LucideTaroIcon;

declare const Wind: LucideTaroIcon;

declare const WineOff: LucideTaroIcon;

declare const Workflow: LucideTaroIcon;

declare const Worm: LucideTaroIcon;

declare const Wine: LucideTaroIcon;

declare const Wrench: LucideTaroIcon;

declare const XLineTop: LucideTaroIcon;

declare const X: LucideTaroIcon;

declare const ZapOff: LucideTaroIcon;

declare const Zap: LucideTaroIcon;

declare const ZodiacAquarius: LucideTaroIcon;

declare const ZodiacCancer: LucideTaroIcon;

declare const ZodiacAries: LucideTaroIcon;

declare const ZodiacCapricorn: LucideTaroIcon;

declare const ZodiacGemini: LucideTaroIcon;

declare const ZodiacLeo: LucideTaroIcon;

declare const ZodiacOphiuchus: LucideTaroIcon;

declare const ZodiacPisces: LucideTaroIcon;

declare const ZodiacLibra: LucideTaroIcon;

declare const ZodiacSagittarius: LucideTaroIcon;

declare const ZodiacScorpio: LucideTaroIcon;

declare const ZodiacTaurus: LucideTaroIcon;

declare const ZodiacVirgo: LucideTaroIcon;

declare const ZoomIn: LucideTaroIcon;

declare const ZoomOut: LucideTaroIcon;

declare const ArrowDown01: LucideTaroIcon;

declare const ArrowDown10: LucideTaroIcon;

declare const ArrowUp01: LucideTaroIcon;

declare const ArrowUp10: LucideTaroIcon;

/**
 * Create a Lucide icon component for Taro.
 *
 * Because native mini-programs do not support inline SVG rendering,
 * the component serialises the icon to a `data:image/svg+xml` URI
 * and renders it with Taro's `<Image>` component.
 */
declare const createLucideTaroIcon: (iconName: string, iconNode: IconNode) => LucideTaroIcon;

type LucideConfig = {
    size: string | number;
    color: string;
    strokeWidth: number;
    absoluteStrokeWidth: boolean;
    filled: boolean;
    className: string;
};
type LucideProviderProps = {
    children: ReactNode;
} & Partial<LucideConfig>;
declare function LucideProvider({ children, size, color, strokeWidth, absoluteStrokeWidth, filled, className, }: LucideProviderProps): react.FunctionComponentElement<react.ProviderProps<Partial<LucideProps>>>;
declare const useLucideContext: () => Partial<LucideProps>;

export { AArrowDown, AArrowDown as AArrowDownIcon, AArrowUp, AArrowUp as AArrowUpIcon, ALargeSmall, ALargeSmall as ALargeSmallIcon, Accessibility, Accessibility as AccessibilityIcon, Activity, Activity as ActivityIcon, SquareActivity as ActivitySquare, SquareActivity as ActivitySquareIcon, AirVent, AirVent as AirVentIcon, Airplay, Airplay as AirplayIcon, AlarmClockCheck as AlarmCheck, AlarmClockCheck as AlarmCheckIcon, AlarmClock, AlarmClockCheck, AlarmClockCheck as AlarmClockCheckIcon, AlarmClock as AlarmClockIcon, AlarmClockMinus, AlarmClockMinus as AlarmClockMinusIcon, AlarmClockOff, AlarmClockOff as AlarmClockOffIcon, AlarmClockPlus, AlarmClockPlus as AlarmClockPlusIcon, AlarmClockMinus as AlarmMinus, AlarmClockMinus as AlarmMinusIcon, AlarmClockPlus as AlarmPlus, AlarmClockPlus as AlarmPlusIcon, AlarmSmoke, AlarmSmoke as AlarmSmokeIcon, Album, Album as AlbumIcon, CircleAlert as AlertCircle, CircleAlert as AlertCircleIcon, OctagonAlert as AlertOctagon, OctagonAlert as AlertOctagonIcon, TriangleAlert as AlertTriangle, TriangleAlert as AlertTriangleIcon, TextAlignCenter as AlignCenter, AlignCenterHorizontal, AlignCenterHorizontal as AlignCenterHorizontalIcon, TextAlignCenter as AlignCenterIcon, AlignCenterVertical, AlignCenterVertical as AlignCenterVerticalIcon, AlignEndHorizontal, AlignEndHorizontal as AlignEndHorizontalIcon, AlignEndVertical, AlignEndVertical as AlignEndVerticalIcon, AlignHorizontalDistributeCenter, AlignHorizontalDistributeCenter as AlignHorizontalDistributeCenterIcon, AlignHorizontalDistributeEnd, AlignHorizontalDistributeEnd as AlignHorizontalDistributeEndIcon, AlignHorizontalDistributeStart, AlignHorizontalDistributeStart as AlignHorizontalDistributeStartIcon, AlignHorizontalJustifyCenter, AlignHorizontalJustifyCenter as AlignHorizontalJustifyCenterIcon, AlignHorizontalJustifyEnd, AlignHorizontalJustifyEnd as AlignHorizontalJustifyEndIcon, AlignHorizontalJustifyStart, AlignHorizontalJustifyStart as AlignHorizontalJustifyStartIcon, AlignHorizontalSpaceAround, AlignHorizontalSpaceAround as AlignHorizontalSpaceAroundIcon, AlignHorizontalSpaceBetween, AlignHorizontalSpaceBetween as AlignHorizontalSpaceBetweenIcon, TextAlignJustify as AlignJustify, TextAlignJustify as AlignJustifyIcon, TextAlignStart as AlignLeft, TextAlignStart as AlignLeftIcon, TextAlignEnd as AlignRight, TextAlignEnd as AlignRightIcon, AlignStartHorizontal, AlignStartHorizontal as AlignStartHorizontalIcon, AlignStartVertical, AlignStartVertical as AlignStartVerticalIcon, AlignVerticalDistributeCenter, AlignVerticalDistributeCenter as AlignVerticalDistributeCenterIcon, AlignVerticalDistributeEnd, AlignVerticalDistributeEnd as AlignVerticalDistributeEndIcon, AlignVerticalDistributeStart, AlignVerticalDistributeStart as AlignVerticalDistributeStartIcon, AlignVerticalJustifyCenter, AlignVerticalJustifyCenter as AlignVerticalJustifyCenterIcon, AlignVerticalJustifyEnd, AlignVerticalJustifyEnd as AlignVerticalJustifyEndIcon, AlignVerticalJustifyStart, AlignVerticalJustifyStart as AlignVerticalJustifyStartIcon, AlignVerticalSpaceAround, AlignVerticalSpaceAround as AlignVerticalSpaceAroundIcon, AlignVerticalSpaceBetween, AlignVerticalSpaceBetween as AlignVerticalSpaceBetweenIcon, Ambulance, Ambulance as AmbulanceIcon, Ampersand, Ampersand as AmpersandIcon, Ampersands, Ampersands as AmpersandsIcon, Amphora, Amphora as AmphoraIcon, Anchor, Anchor as AnchorIcon, Angry, Angry as AngryIcon, Annoyed, Annoyed as AnnoyedIcon, Antenna, Antenna as AntennaIcon, Anvil, Anvil as AnvilIcon, Aperture, Aperture as ApertureIcon, AppWindow, AppWindow as AppWindowIcon, AppWindowMac, AppWindowMac as AppWindowMacIcon, Apple, Apple as AppleIcon, Archive, Archive as ArchiveIcon, ArchiveRestore, ArchiveRestore as ArchiveRestoreIcon, ArchiveX, ArchiveX as ArchiveXIcon, ChartArea as AreaChart, ChartArea as AreaChartIcon, Armchair, Armchair as ArmchairIcon, ArrowBigDown, ArrowBigDownDash, ArrowBigDownDash as ArrowBigDownDashIcon, ArrowBigDown as ArrowBigDownIcon, ArrowBigLeft, ArrowBigLeftDash, ArrowBigLeftDash as ArrowBigLeftDashIcon, ArrowBigLeft as ArrowBigLeftIcon, ArrowBigRight, ArrowBigRightDash, ArrowBigRightDash as ArrowBigRightDashIcon, ArrowBigRight as ArrowBigRightIcon, ArrowBigUp, ArrowBigUpDash, ArrowBigUpDash as ArrowBigUpDashIcon, ArrowBigUp as ArrowBigUpIcon, ArrowDown, ArrowDown01, ArrowDown01 as ArrowDown01Icon, ArrowDown10, ArrowDown10 as ArrowDown10Icon, ArrowDownAZ, ArrowDownAZ as ArrowDownAZIcon, ArrowDownAZ as ArrowDownAz, ArrowDownAZ as ArrowDownAzIcon, CircleArrowDown as ArrowDownCircle, CircleArrowDown as ArrowDownCircleIcon, ArrowDownFromLine, ArrowDownFromLine as ArrowDownFromLineIcon, ArrowDown as ArrowDownIcon, ArrowDownLeft, CircleArrowOutDownLeft as ArrowDownLeftFromCircle, CircleArrowOutDownLeft as ArrowDownLeftFromCircleIcon, SquareArrowOutDownLeft as ArrowDownLeftFromSquare, SquareArrowOutDownLeft as ArrowDownLeftFromSquareIcon, ArrowDownLeft as ArrowDownLeftIcon, SquareArrowDownLeft as ArrowDownLeftSquare, SquareArrowDownLeft as ArrowDownLeftSquareIcon, ArrowDownNarrowWide, ArrowDownNarrowWide as ArrowDownNarrowWideIcon, ArrowDownRight, CircleArrowOutDownRight as ArrowDownRightFromCircle, CircleArrowOutDownRight as ArrowDownRightFromCircleIcon, SquareArrowOutDownRight as ArrowDownRightFromSquare, SquareArrowOutDownRight as ArrowDownRightFromSquareIcon, ArrowDownRight as ArrowDownRightIcon, SquareArrowDownRight as ArrowDownRightSquare, SquareArrowDownRight as ArrowDownRightSquareIcon, SquareArrowDown as ArrowDownSquare, SquareArrowDown as ArrowDownSquareIcon, ArrowDownToDot, ArrowDownToDot as ArrowDownToDotIcon, ArrowDownToLine, ArrowDownToLine as ArrowDownToLineIcon, ArrowDownUp, ArrowDownUp as ArrowDownUpIcon, ArrowDownWideNarrow, ArrowDownWideNarrow as ArrowDownWideNarrowIcon, ArrowDownZA, ArrowDownZA as ArrowDownZAIcon, ArrowDownZA as ArrowDownZa, ArrowDownZA as ArrowDownZaIcon, ArrowLeft, CircleArrowLeft as ArrowLeftCircle, CircleArrowLeft as ArrowLeftCircleIcon, ArrowLeftFromLine, ArrowLeftFromLine as ArrowLeftFromLineIcon, ArrowLeft as ArrowLeftIcon, ArrowLeftRight, ArrowLeftRight as ArrowLeftRightIcon, SquareArrowLeft as ArrowLeftSquare, SquareArrowLeft as ArrowLeftSquareIcon, ArrowLeftToLine, ArrowLeftToLine as ArrowLeftToLineIcon, ArrowRight, CircleArrowRight as ArrowRightCircle, CircleArrowRight as ArrowRightCircleIcon, ArrowRightFromLine, ArrowRightFromLine as ArrowRightFromLineIcon, ArrowRight as ArrowRightIcon, ArrowRightLeft, ArrowRightLeft as ArrowRightLeftIcon, SquareArrowRight as ArrowRightSquare, SquareArrowRight as ArrowRightSquareIcon, ArrowRightToLine, ArrowRightToLine as ArrowRightToLineIcon, ArrowUp, ArrowUp01, ArrowUp01 as ArrowUp01Icon, ArrowUp10, ArrowUp10 as ArrowUp10Icon, ArrowUpAZ, ArrowUpAZ as ArrowUpAZIcon, ArrowUpAZ as ArrowUpAz, ArrowUpAZ as ArrowUpAzIcon, CircleArrowUp as ArrowUpCircle, CircleArrowUp as ArrowUpCircleIcon, ArrowUpDown, ArrowUpDown as ArrowUpDownIcon, ArrowUpFromDot, ArrowUpFromDot as ArrowUpFromDotIcon, ArrowUpFromLine, ArrowUpFromLine as ArrowUpFromLineIcon, ArrowUp as ArrowUpIcon, ArrowUpLeft, CircleArrowOutUpLeft as ArrowUpLeftFromCircle, CircleArrowOutUpLeft as ArrowUpLeftFromCircleIcon, SquareArrowOutUpLeft as ArrowUpLeftFromSquare, SquareArrowOutUpLeft as ArrowUpLeftFromSquareIcon, ArrowUpLeft as ArrowUpLeftIcon, SquareArrowUpLeft as ArrowUpLeftSquare, SquareArrowUpLeft as ArrowUpLeftSquareIcon, ArrowUpNarrowWide, ArrowUpNarrowWide as ArrowUpNarrowWideIcon, ArrowUpRight, CircleArrowOutUpRight as ArrowUpRightFromCircle, CircleArrowOutUpRight as ArrowUpRightFromCircleIcon, SquareArrowOutUpRight as ArrowUpRightFromSquare, SquareArrowOutUpRight as ArrowUpRightFromSquareIcon, ArrowUpRight as ArrowUpRightIcon, SquareArrowUpRight as ArrowUpRightSquare, SquareArrowUpRight as ArrowUpRightSquareIcon, SquareArrowUp as ArrowUpSquare, SquareArrowUp as ArrowUpSquareIcon, ArrowUpToLine, ArrowUpToLine as ArrowUpToLineIcon, ArrowUpWideNarrow, ArrowUpWideNarrow as ArrowUpWideNarrowIcon, ArrowUpZA, ArrowUpZA as ArrowUpZAIcon, ArrowUpZA as ArrowUpZa, ArrowUpZA as ArrowUpZaIcon, ArrowsUpFromLine, ArrowsUpFromLine as ArrowsUpFromLineIcon, Asterisk, Asterisk as AsteriskIcon, SquareAsterisk as AsteriskSquare, SquareAsterisk as AsteriskSquareIcon, AtSign, AtSign as AtSignIcon, Atom, Atom as AtomIcon, AudioLines, AudioLines as AudioLinesIcon, AudioWaveform, AudioWaveform as AudioWaveformIcon, Award, Award as AwardIcon, Axe, Axe as AxeIcon, Axis3d as Axis3D, Axis3d as Axis3DIcon, Axis3d, Axis3d as Axis3dIcon, Baby, Baby as BabyIcon, Backpack, Backpack as BackpackIcon, Badge, BadgeAlert, BadgeAlert as BadgeAlertIcon, BadgeCent, BadgeCent as BadgeCentIcon, BadgeCheck, BadgeCheck as BadgeCheckIcon, BadgeDollarSign, BadgeDollarSign as BadgeDollarSignIcon, BadgeEuro, BadgeEuro as BadgeEuroIcon, BadgeQuestionMark as BadgeHelp, BadgeQuestionMark as BadgeHelpIcon, Badge as BadgeIcon, BadgeIndianRupee, BadgeIndianRupee as BadgeIndianRupeeIcon, BadgeInfo, BadgeInfo as BadgeInfoIcon, BadgeJapaneseYen, BadgeJapaneseYen as BadgeJapaneseYenIcon, BadgeMinus, BadgeMinus as BadgeMinusIcon, BadgePercent, BadgePercent as BadgePercentIcon, BadgePlus, BadgePlus as BadgePlusIcon, BadgePoundSterling, BadgePoundSterling as BadgePoundSterlingIcon, BadgeQuestionMark, BadgeQuestionMark as BadgeQuestionMarkIcon, BadgeRussianRuble, BadgeRussianRuble as BadgeRussianRubleIcon, BadgeSwissFranc, BadgeSwissFranc as BadgeSwissFrancIcon, BadgeTurkishLira, BadgeTurkishLira as BadgeTurkishLiraIcon, BadgeX, BadgeX as BadgeXIcon, BaggageClaim, BaggageClaim as BaggageClaimIcon, Balloon, Balloon as BalloonIcon, Ban, Ban as BanIcon, Banana, Banana as BananaIcon, Bandage, Bandage as BandageIcon, Banknote, BanknoteArrowDown, BanknoteArrowDown as BanknoteArrowDownIcon, BanknoteArrowUp, BanknoteArrowUp as BanknoteArrowUpIcon, Banknote as BanknoteIcon, BanknoteX, BanknoteX as BanknoteXIcon, ChartNoAxesColumnIncreasing as BarChart, ChartNoAxesColumn as BarChart2, ChartNoAxesColumn as BarChart2Icon, ChartColumn as BarChart3, ChartColumn as BarChart3Icon, ChartColumnIncreasing as BarChart4, ChartColumnIncreasing as BarChart4Icon, ChartColumnBig as BarChartBig, ChartColumnBig as BarChartBigIcon, ChartBar as BarChartHorizontal, ChartBarBig as BarChartHorizontalBig, ChartBarBig as BarChartHorizontalBigIcon, ChartBar as BarChartHorizontalIcon, ChartNoAxesColumnIncreasing as BarChartIcon, Barcode, Barcode as BarcodeIcon, Barrel, Barrel as BarrelIcon, Baseline, Baseline as BaselineIcon, Bath, Bath as BathIcon, Battery, BatteryCharging, BatteryCharging as BatteryChargingIcon, BatteryFull, BatteryFull as BatteryFullIcon, Battery as BatteryIcon, BatteryLow, BatteryLow as BatteryLowIcon, BatteryMedium, BatteryMedium as BatteryMediumIcon, BatteryPlus, BatteryPlus as BatteryPlusIcon, BatteryWarning, BatteryWarning as BatteryWarningIcon, Beaker, Beaker as BeakerIcon, Bean, Bean as BeanIcon, BeanOff, BeanOff as BeanOffIcon, Bed, BedDouble, BedDouble as BedDoubleIcon, Bed as BedIcon, BedSingle, BedSingle as BedSingleIcon, Beef, Beef as BeefIcon, BeefOff, BeefOff as BeefOffIcon, Beer, Beer as BeerIcon, BeerOff, BeerOff as BeerOffIcon, Bell, BellCheck, BellCheck as BellCheckIcon, BellDot, BellDot as BellDotIcon, BellElectric, BellElectric as BellElectricIcon, Bell as BellIcon, BellMinus, BellMinus as BellMinusIcon, BellOff, BellOff as BellOffIcon, BellPlus, BellPlus as BellPlusIcon, BellRing, BellRing as BellRingIcon, BetweenHorizontalEnd as BetweenHorizonalEnd, BetweenHorizontalEnd as BetweenHorizonalEndIcon, BetweenHorizontalStart as BetweenHorizonalStart, BetweenHorizontalStart as BetweenHorizonalStartIcon, BetweenHorizontalEnd, BetweenHorizontalEnd as BetweenHorizontalEndIcon, BetweenHorizontalStart, BetweenHorizontalStart as BetweenHorizontalStartIcon, BetweenVerticalEnd, BetweenVerticalEnd as BetweenVerticalEndIcon, BetweenVerticalStart, BetweenVerticalStart as BetweenVerticalStartIcon, BicepsFlexed, BicepsFlexed as BicepsFlexedIcon, Bike, Bike as BikeIcon, Binary, Binary as BinaryIcon, Binoculars, Binoculars as BinocularsIcon, Biohazard, Biohazard as BiohazardIcon, Bird, Bird as BirdIcon, Birdhouse, Birdhouse as BirdhouseIcon, Bitcoin, Bitcoin as BitcoinIcon, Blend, Blend as BlendIcon, Blinds, Blinds as BlindsIcon, Blocks, Blocks as BlocksIcon, Bluetooth, BluetoothConnected, BluetoothConnected as BluetoothConnectedIcon, Bluetooth as BluetoothIcon, BluetoothOff, BluetoothOff as BluetoothOffIcon, BluetoothSearching, BluetoothSearching as BluetoothSearchingIcon, Bold, Bold as BoldIcon, Bolt, Bolt as BoltIcon, Bomb, Bomb as BombIcon, Bone, Bone as BoneIcon, Book, BookA, BookA as BookAIcon, BookAlert, BookAlert as BookAlertIcon, BookAudio, BookAudio as BookAudioIcon, BookCheck, BookCheck as BookCheckIcon, BookCopy, BookCopy as BookCopyIcon, BookDashed, BookDashed as BookDashedIcon, BookDown, BookDown as BookDownIcon, BookHeadphones, BookHeadphones as BookHeadphonesIcon, BookHeart, BookHeart as BookHeartIcon, Book as BookIcon, BookImage, BookImage as BookImageIcon, BookKey, BookKey as BookKeyIcon, BookLock, BookLock as BookLockIcon, BookMarked, BookMarked as BookMarkedIcon, BookMinus, BookMinus as BookMinusIcon, BookOpen, BookOpenCheck, BookOpenCheck as BookOpenCheckIcon, BookOpen as BookOpenIcon, BookOpenText, BookOpenText as BookOpenTextIcon, BookPlus, BookPlus as BookPlusIcon, BookSearch, BookSearch as BookSearchIcon, BookDashed as BookTemplate, BookDashed as BookTemplateIcon, BookText, BookText as BookTextIcon, BookType, BookType as BookTypeIcon, BookUp, BookUp2, BookUp2 as BookUp2Icon, BookUp as BookUpIcon, BookUser, BookUser as BookUserIcon, BookX, BookX as BookXIcon, Bookmark, BookmarkCheck, BookmarkCheck as BookmarkCheckIcon, Bookmark as BookmarkIcon, BookmarkMinus, BookmarkMinus as BookmarkMinusIcon, BookmarkOff, BookmarkOff as BookmarkOffIcon, BookmarkPlus, BookmarkPlus as BookmarkPlusIcon, BookmarkX, BookmarkX as BookmarkXIcon, BoomBox, BoomBox as BoomBoxIcon, Bot, Bot as BotIcon, BotMessageSquare, BotMessageSquare as BotMessageSquareIcon, BotOff, BotOff as BotOffIcon, BottleWine, BottleWine as BottleWineIcon, BowArrow, BowArrow as BowArrowIcon, Box, Box as BoxIcon, SquareDashed as BoxSelect, SquareDashed as BoxSelectIcon, Boxes, Boxes as BoxesIcon, Braces, Braces as BracesIcon, Brackets, Brackets as BracketsIcon, Brain, BrainCircuit, BrainCircuit as BrainCircuitIcon, BrainCog, BrainCog as BrainCogIcon, Brain as BrainIcon, BrickWall, BrickWallFire, BrickWallFire as BrickWallFireIcon, BrickWall as BrickWallIcon, BrickWallShield, BrickWallShield as BrickWallShieldIcon, Briefcase, BriefcaseBusiness, BriefcaseBusiness as BriefcaseBusinessIcon, BriefcaseConveyorBelt, BriefcaseConveyorBelt as BriefcaseConveyorBeltIcon, Briefcase as BriefcaseIcon, BriefcaseMedical, BriefcaseMedical as BriefcaseMedicalIcon, BringToFront, BringToFront as BringToFrontIcon, Brush, BrushCleaning, BrushCleaning as BrushCleaningIcon, Brush as BrushIcon, Bubbles, Bubbles as BubblesIcon, Bug, Bug as BugIcon, BugOff, BugOff as BugOffIcon, BugPlay, BugPlay as BugPlayIcon, Building, Building2, Building2 as Building2Icon, Building as BuildingIcon, Bus, BusFront, BusFront as BusFrontIcon, Bus as BusIcon, Cable, CableCar, CableCar as CableCarIcon, Cable as CableIcon, Cake, Cake as CakeIcon, CakeSlice, CakeSlice as CakeSliceIcon, Calculator, Calculator as CalculatorIcon, Calendar, Calendar1, Calendar1 as Calendar1Icon, CalendarArrowDown, CalendarArrowDown as CalendarArrowDownIcon, CalendarArrowUp, CalendarArrowUp as CalendarArrowUpIcon, CalendarCheck, CalendarCheck2, CalendarCheck2 as CalendarCheck2Icon, CalendarCheck as CalendarCheckIcon, CalendarClock, CalendarClock as CalendarClockIcon, CalendarCog, CalendarCog as CalendarCogIcon, CalendarDays, CalendarDays as CalendarDaysIcon, CalendarFold, CalendarFold as CalendarFoldIcon, CalendarHeart, CalendarHeart as CalendarHeartIcon, Calendar as CalendarIcon, CalendarMinus, CalendarMinus2, CalendarMinus2 as CalendarMinus2Icon, CalendarMinus as CalendarMinusIcon, CalendarOff, CalendarOff as CalendarOffIcon, CalendarPlus, CalendarPlus2, CalendarPlus2 as CalendarPlus2Icon, CalendarPlus as CalendarPlusIcon, CalendarRange, CalendarRange as CalendarRangeIcon, CalendarSearch, CalendarSearch as CalendarSearchIcon, CalendarSync, CalendarSync as CalendarSyncIcon, CalendarX, CalendarX2, CalendarX2 as CalendarX2Icon, CalendarX as CalendarXIcon, Calendars, Calendars as CalendarsIcon, Camera, Camera as CameraIcon, CameraOff, CameraOff as CameraOffIcon, ChartCandlestick as CandlestickChart, ChartCandlestick as CandlestickChartIcon, Candy, CandyCane, CandyCane as CandyCaneIcon, Candy as CandyIcon, CandyOff, CandyOff as CandyOffIcon, Cannabis, Cannabis as CannabisIcon, CannabisOff, CannabisOff as CannabisOffIcon, Captions, Captions as CaptionsIcon, CaptionsOff, CaptionsOff as CaptionsOffIcon, Car, CarFront, CarFront as CarFrontIcon, Car as CarIcon, CarTaxiFront, CarTaxiFront as CarTaxiFrontIcon, Caravan, Caravan as CaravanIcon, CardSim, CardSim as CardSimIcon, Carrot, Carrot as CarrotIcon, CaseLower, CaseLower as CaseLowerIcon, CaseSensitive, CaseSensitive as CaseSensitiveIcon, CaseUpper, CaseUpper as CaseUpperIcon, CassetteTape, CassetteTape as CassetteTapeIcon, Cast, Cast as CastIcon, Castle, Castle as CastleIcon, Cat, Cat as CatIcon, Cctv, Cctv as CctvIcon, CctvOff, CctvOff as CctvOffIcon, ChartArea, ChartArea as ChartAreaIcon, ChartBar, ChartBarBig, ChartBarBig as ChartBarBigIcon, ChartBarDecreasing, ChartBarDecreasing as ChartBarDecreasingIcon, ChartBar as ChartBarIcon, ChartBarIncreasing, ChartBarIncreasing as ChartBarIncreasingIcon, ChartBarStacked, ChartBarStacked as ChartBarStackedIcon, ChartCandlestick, ChartCandlestick as ChartCandlestickIcon, ChartColumn, ChartColumnBig, ChartColumnBig as ChartColumnBigIcon, ChartColumnDecreasing, ChartColumnDecreasing as ChartColumnDecreasingIcon, ChartColumn as ChartColumnIcon, ChartColumnIncreasing, ChartColumnIncreasing as ChartColumnIncreasingIcon, ChartColumnStacked, ChartColumnStacked as ChartColumnStackedIcon, ChartGantt, ChartGantt as ChartGanttIcon, ChartLine, ChartLine as ChartLineIcon, ChartNetwork, ChartNetwork as ChartNetworkIcon, ChartNoAxesColumn, ChartNoAxesColumnDecreasing, ChartNoAxesColumnDecreasing as ChartNoAxesColumnDecreasingIcon, ChartNoAxesColumn as ChartNoAxesColumnIcon, ChartNoAxesColumnIncreasing, ChartNoAxesColumnIncreasing as ChartNoAxesColumnIncreasingIcon, ChartNoAxesCombined, ChartNoAxesCombined as ChartNoAxesCombinedIcon, ChartNoAxesGantt, ChartNoAxesGantt as ChartNoAxesGanttIcon, ChartPie, ChartPie as ChartPieIcon, ChartScatter, ChartScatter as ChartScatterIcon, ChartSpline, ChartSpline as ChartSplineIcon, Check, CheckCheck, CheckCheck as CheckCheckIcon, CircleCheckBig as CheckCircle, CircleCheck as CheckCircle2, CircleCheck as CheckCircle2Icon, CircleCheckBig as CheckCircleIcon, Check as CheckIcon, CheckLine, CheckLine as CheckLineIcon, SquareCheckBig as CheckSquare, SquareCheck as CheckSquare2, SquareCheck as CheckSquare2Icon, SquareCheckBig as CheckSquareIcon, ChefHat, ChefHat as ChefHatIcon, Cherry, Cherry as CherryIcon, ChessBishop, ChessBishop as ChessBishopIcon, ChessKing, ChessKing as ChessKingIcon, ChessKnight, ChessKnight as ChessKnightIcon, ChessPawn, ChessPawn as ChessPawnIcon, ChessQueen, ChessQueen as ChessQueenIcon, ChessRook, ChessRook as ChessRookIcon, ChevronDown, CircleChevronDown as ChevronDownCircle, CircleChevronDown as ChevronDownCircleIcon, ChevronDown as ChevronDownIcon, SquareChevronDown as ChevronDownSquare, SquareChevronDown as ChevronDownSquareIcon, ChevronFirst, ChevronFirst as ChevronFirstIcon, ChevronLast, ChevronLast as ChevronLastIcon, ChevronLeft, CircleChevronLeft as ChevronLeftCircle, CircleChevronLeft as ChevronLeftCircleIcon, ChevronLeft as ChevronLeftIcon, SquareChevronLeft as ChevronLeftSquare, SquareChevronLeft as ChevronLeftSquareIcon, ChevronRight, CircleChevronRight as ChevronRightCircle, CircleChevronRight as ChevronRightCircleIcon, ChevronRight as ChevronRightIcon, SquareChevronRight as ChevronRightSquare, SquareChevronRight as ChevronRightSquareIcon, ChevronUp, CircleChevronUp as ChevronUpCircle, CircleChevronUp as ChevronUpCircleIcon, ChevronUp as ChevronUpIcon, SquareChevronUp as ChevronUpSquare, SquareChevronUp as ChevronUpSquareIcon, ChevronsDown, ChevronsDown as ChevronsDownIcon, ChevronsDownUp, ChevronsDownUp as ChevronsDownUpIcon, ChevronsLeft, ChevronsLeft as ChevronsLeftIcon, ChevronsLeftRight, ChevronsLeftRightEllipsis, ChevronsLeftRightEllipsis as ChevronsLeftRightEllipsisIcon, ChevronsLeftRight as ChevronsLeftRightIcon, ChevronsRight, ChevronsRight as ChevronsRightIcon, ChevronsRightLeft, ChevronsRightLeft as ChevronsRightLeftIcon, ChevronsUp, ChevronsUpDown, ChevronsUpDown as ChevronsUpDownIcon, ChevronsUp as ChevronsUpIcon, Church, Church as ChurchIcon, Cigarette, Cigarette as CigaretteIcon, CigaretteOff, CigaretteOff as CigaretteOffIcon, Circle, CircleAlert, CircleAlert as CircleAlertIcon, CircleArrowDown, CircleArrowDown as CircleArrowDownIcon, CircleArrowLeft, CircleArrowLeft as CircleArrowLeftIcon, CircleArrowOutDownLeft, CircleArrowOutDownLeft as CircleArrowOutDownLeftIcon, CircleArrowOutDownRight, CircleArrowOutDownRight as CircleArrowOutDownRightIcon, CircleArrowOutUpLeft, CircleArrowOutUpLeft as CircleArrowOutUpLeftIcon, CircleArrowOutUpRight, CircleArrowOutUpRight as CircleArrowOutUpRightIcon, CircleArrowRight, CircleArrowRight as CircleArrowRightIcon, CircleArrowUp, CircleArrowUp as CircleArrowUpIcon, CircleCheck, CircleCheckBig, CircleCheckBig as CircleCheckBigIcon, CircleCheck as CircleCheckIcon, CircleChevronDown, CircleChevronDown as CircleChevronDownIcon, CircleChevronLeft, CircleChevronLeft as CircleChevronLeftIcon, CircleChevronRight, CircleChevronRight as CircleChevronRightIcon, CircleChevronUp, CircleChevronUp as CircleChevronUpIcon, CircleDashed, CircleDashed as CircleDashedIcon, CircleDivide, CircleDivide as CircleDivideIcon, CircleDollarSign, CircleDollarSign as CircleDollarSignIcon, CircleDot, CircleDotDashed, CircleDotDashed as CircleDotDashedIcon, CircleDot as CircleDotIcon, CircleEllipsis, CircleEllipsis as CircleEllipsisIcon, CircleEqual, CircleEqual as CircleEqualIcon, CircleFadingArrowUp, CircleFadingArrowUp as CircleFadingArrowUpIcon, CircleFadingPlus, CircleFadingPlus as CircleFadingPlusIcon, CircleGauge, CircleGauge as CircleGaugeIcon, CircleQuestionMark as CircleHelp, CircleQuestionMark as CircleHelpIcon, Circle as CircleIcon, CircleMinus, CircleMinus as CircleMinusIcon, CircleOff, CircleOff as CircleOffIcon, CircleParking, CircleParking as CircleParkingIcon, CircleParkingOff, CircleParkingOff as CircleParkingOffIcon, CirclePause, CirclePause as CirclePauseIcon, CirclePercent, CirclePercent as CirclePercentIcon, CirclePile, CirclePile as CirclePileIcon, CirclePlay, CirclePlay as CirclePlayIcon, CirclePlus, CirclePlus as CirclePlusIcon, CirclePoundSterling, CirclePoundSterling as CirclePoundSterlingIcon, CirclePower, CirclePower as CirclePowerIcon, CircleQuestionMark, CircleQuestionMark as CircleQuestionMarkIcon, CircleSlash, CircleSlash2, CircleSlash2 as CircleSlash2Icon, CircleSlash as CircleSlashIcon, CircleSlash2 as CircleSlashed, CircleSlash2 as CircleSlashedIcon, CircleSmall, CircleSmall as CircleSmallIcon, CircleStar, CircleStar as CircleStarIcon, CircleStop, CircleStop as CircleStopIcon, CircleUser, CircleUser as CircleUserIcon, CircleUserRound, CircleUserRound as CircleUserRoundIcon, CircleX, CircleX as CircleXIcon, CircuitBoard, CircuitBoard as CircuitBoardIcon, Citrus, Citrus as CitrusIcon, Clapperboard, Clapperboard as ClapperboardIcon, Clipboard, ClipboardCheck, ClipboardCheck as ClipboardCheckIcon, ClipboardClock, ClipboardClock as ClipboardClockIcon, ClipboardCopy, ClipboardCopy as ClipboardCopyIcon, ClipboardPen as ClipboardEdit, ClipboardPen as ClipboardEditIcon, Clipboard as ClipboardIcon, ClipboardList, ClipboardList as ClipboardListIcon, ClipboardMinus, ClipboardMinus as ClipboardMinusIcon, ClipboardPaste, ClipboardPaste as ClipboardPasteIcon, ClipboardPen, ClipboardPen as ClipboardPenIcon, ClipboardPenLine, ClipboardPenLine as ClipboardPenLineIcon, ClipboardPlus, ClipboardPlus as ClipboardPlusIcon, ClipboardPenLine as ClipboardSignature, ClipboardPenLine as ClipboardSignatureIcon, ClipboardType, ClipboardType as ClipboardTypeIcon, ClipboardX, ClipboardX as ClipboardXIcon, Clock, Clock1, Clock10, Clock10 as Clock10Icon, Clock11, Clock11 as Clock11Icon, Clock12, Clock12 as Clock12Icon, Clock1 as Clock1Icon, Clock2, Clock2 as Clock2Icon, Clock3, Clock3 as Clock3Icon, Clock4, Clock4 as Clock4Icon, Clock5, Clock5 as Clock5Icon, Clock6, Clock6 as Clock6Icon, Clock7, Clock7 as Clock7Icon, Clock8, Clock8 as Clock8Icon, Clock9, Clock9 as Clock9Icon, ClockAlert, ClockAlert as ClockAlertIcon, ClockArrowDown, ClockArrowDown as ClockArrowDownIcon, ClockArrowUp, ClockArrowUp as ClockArrowUpIcon, ClockCheck, ClockCheck as ClockCheckIcon, ClockFading, ClockFading as ClockFadingIcon, Clock as ClockIcon, ClockPlus, ClockPlus as ClockPlusIcon, ClosedCaption, ClosedCaption as ClosedCaptionIcon, Cloud, CloudAlert, CloudAlert as CloudAlertIcon, CloudBackup, CloudBackup as CloudBackupIcon, CloudCheck, CloudCheck as CloudCheckIcon, CloudCog, CloudCog as CloudCogIcon, CloudDownload, CloudDownload as CloudDownloadIcon, CloudDrizzle, CloudDrizzle as CloudDrizzleIcon, CloudFog, CloudFog as CloudFogIcon, CloudHail, CloudHail as CloudHailIcon, Cloud as CloudIcon, CloudLightning, CloudLightning as CloudLightningIcon, CloudMoon, CloudMoon as CloudMoonIcon, CloudMoonRain, CloudMoonRain as CloudMoonRainIcon, CloudOff, CloudOff as CloudOffIcon, CloudRain, CloudRain as CloudRainIcon, CloudRainWind, CloudRainWind as CloudRainWindIcon, CloudSnow, CloudSnow as CloudSnowIcon, CloudSun, CloudSun as CloudSunIcon, CloudSunRain, CloudSunRain as CloudSunRainIcon, CloudSync, CloudSync as CloudSyncIcon, CloudUpload, CloudUpload as CloudUploadIcon, Cloudy, Cloudy as CloudyIcon, Clover, Clover as CloverIcon, Club, Club as ClubIcon, Code, CodeXml as Code2, CodeXml as Code2Icon, Code as CodeIcon, SquareCode as CodeSquare, SquareCode as CodeSquareIcon, CodeXml, CodeXml as CodeXmlIcon, Coffee, Coffee as CoffeeIcon, Cog, Cog as CogIcon, Coins, Coins as CoinsIcon, Columns2 as Columns, Columns2, Columns2 as Columns2Icon, Columns3, Columns3Cog, Columns3Cog as Columns3CogIcon, Columns3 as Columns3Icon, Columns4, Columns4 as Columns4Icon, Columns2 as ColumnsIcon, Columns3Cog as ColumnsSettings, Columns3Cog as ColumnsSettingsIcon, Combine, Combine as CombineIcon, Command, Command as CommandIcon, Compass, Compass as CompassIcon, Component, Component as ComponentIcon, Computer, Computer as ComputerIcon, ConciergeBell, ConciergeBell as ConciergeBellIcon, Cone, Cone as ConeIcon, Construction, Construction as ConstructionIcon, Contact, ContactRound as Contact2, ContactRound as Contact2Icon, Contact as ContactIcon, ContactRound, ContactRound as ContactRoundIcon, Container, Container as ContainerIcon, Contrast, Contrast as ContrastIcon, Cookie, Cookie as CookieIcon, CookingPot, CookingPot as CookingPotIcon, Copy, CopyCheck, CopyCheck as CopyCheckIcon, Copy as CopyIcon, CopyMinus, CopyMinus as CopyMinusIcon, CopyPlus, CopyPlus as CopyPlusIcon, CopySlash, CopySlash as CopySlashIcon, CopyX, CopyX as CopyXIcon, Copyleft, Copyleft as CopyleftIcon, Copyright, Copyright as CopyrightIcon, CornerDownLeft, CornerDownLeft as CornerDownLeftIcon, CornerDownRight, CornerDownRight as CornerDownRightIcon, CornerLeftDown, CornerLeftDown as CornerLeftDownIcon, CornerLeftUp, CornerLeftUp as CornerLeftUpIcon, CornerRightDown, CornerRightDown as CornerRightDownIcon, CornerRightUp, CornerRightUp as CornerRightUpIcon, CornerUpLeft, CornerUpLeft as CornerUpLeftIcon, CornerUpRight, CornerUpRight as CornerUpRightIcon, Cpu, Cpu as CpuIcon, CreativeCommons, CreativeCommons as CreativeCommonsIcon, CreditCard, CreditCard as CreditCardIcon, Croissant, Croissant as CroissantIcon, Crop, Crop as CropIcon, Cross, Cross as CrossIcon, Crosshair, Crosshair as CrosshairIcon, Crown, Crown as CrownIcon, Cuboid, Cuboid as CuboidIcon, CupSoda, CupSoda as CupSodaIcon, Braces as CurlyBraces, Braces as CurlyBracesIcon, Currency, Currency as CurrencyIcon, Cylinder, Cylinder as CylinderIcon, Dam, Dam as DamIcon, Database, DatabaseBackup, DatabaseBackup as DatabaseBackupIcon, Database as DatabaseIcon, DatabaseSearch, DatabaseSearch as DatabaseSearchIcon, DatabaseZap, DatabaseZap as DatabaseZapIcon, DecimalsArrowLeft, DecimalsArrowLeft as DecimalsArrowLeftIcon, DecimalsArrowRight, DecimalsArrowRight as DecimalsArrowRightIcon, Delete, Delete as DeleteIcon, Dessert, Dessert as DessertIcon, Diameter, Diameter as DiameterIcon, Diamond, Diamond as DiamondIcon, DiamondMinus, DiamondMinus as DiamondMinusIcon, DiamondPercent, DiamondPercent as DiamondPercentIcon, DiamondPlus, DiamondPlus as DiamondPlusIcon, Dice1, Dice1 as Dice1Icon, Dice2, Dice2 as Dice2Icon, Dice3, Dice3 as Dice3Icon, Dice4, Dice4 as Dice4Icon, Dice5, Dice5 as Dice5Icon, Dice6, Dice6 as Dice6Icon, Dices, Dices as DicesIcon, Diff, Diff as DiffIcon, Disc, Disc2, Disc2 as Disc2Icon, Disc3, Disc3 as Disc3Icon, DiscAlbum, DiscAlbum as DiscAlbumIcon, Disc as DiscIcon, Divide, CircleDivide as DivideCircle, CircleDivide as DivideCircleIcon, Divide as DivideIcon, SquareDivide as DivideSquare, SquareDivide as DivideSquareIcon, Dna, Dna as DnaIcon, DnaOff, DnaOff as DnaOffIcon, Dock, Dock as DockIcon, Dog, Dog as DogIcon, DollarSign, DollarSign as DollarSignIcon, Donut, Donut as DonutIcon, DoorClosed, DoorClosed as DoorClosedIcon, DoorClosedLocked, DoorClosedLocked as DoorClosedLockedIcon, DoorOpen, DoorOpen as DoorOpenIcon, Dot, Dot as DotIcon, SquareDot as DotSquare, SquareDot as DotSquareIcon, Download, CloudDownload as DownloadCloud, CloudDownload as DownloadCloudIcon, Download as DownloadIcon, DraftingCompass, DraftingCompass as DraftingCompassIcon, Drama, Drama as DramaIcon, Drill, Drill as DrillIcon, Drone, Drone as DroneIcon, Droplet, Droplet as DropletIcon, DropletOff, DropletOff as DropletOffIcon, Droplets, Droplets as DropletsIcon, Drum, Drum as DrumIcon, Drumstick, Drumstick as DrumstickIcon, Dumbbell, Dumbbell as DumbbellIcon, Ear, Ear as EarIcon, EarOff, EarOff as EarOffIcon, Earth, Earth as EarthIcon, EarthLock, EarthLock as EarthLockIcon, Eclipse, Eclipse as EclipseIcon, SquarePen as Edit, Pen as Edit2, Pen as Edit2Icon, PenLine as Edit3, PenLine as Edit3Icon, SquarePen as EditIcon, Egg, EggFried, EggFried as EggFriedIcon, Egg as EggIcon, EggOff, EggOff as EggOffIcon, Ellipse, Ellipse as EllipseIcon, Ellipsis, Ellipsis as EllipsisIcon, EllipsisVertical, EllipsisVertical as EllipsisVerticalIcon, Equal, EqualApproximately, EqualApproximately as EqualApproximatelyIcon, Equal as EqualIcon, EqualNot, EqualNot as EqualNotIcon, SquareEqual as EqualSquare, SquareEqual as EqualSquareIcon, Eraser, Eraser as EraserIcon, EthernetPort, EthernetPort as EthernetPortIcon, Euro, Euro as EuroIcon, EvCharger, EvCharger as EvChargerIcon, Expand, Expand as ExpandIcon, ExternalLink, ExternalLink as ExternalLinkIcon, Eye, EyeClosed, EyeClosed as EyeClosedIcon, Eye as EyeIcon, EyeOff, EyeOff as EyeOffIcon, Factory, Factory as FactoryIcon, Fan, Fan as FanIcon, FastForward, FastForward as FastForwardIcon, Feather, Feather as FeatherIcon, Fence, Fence as FenceIcon, FerrisWheel, FerrisWheel as FerrisWheelIcon, File, FileArchive, FileArchive as FileArchiveIcon, FileHeadphone as FileAudio, FileHeadphone as FileAudio2, FileHeadphone as FileAudio2Icon, FileHeadphone as FileAudioIcon, FileAxis3d as FileAxis3D, FileAxis3d as FileAxis3DIcon, FileAxis3d, FileAxis3d as FileAxis3dIcon, FileBadge, FileBadge as FileBadge2, FileBadge as FileBadge2Icon, FileBadge as FileBadgeIcon, FileChartColumnIncreasing as FileBarChart, FileChartColumn as FileBarChart2, FileChartColumn as FileBarChart2Icon, FileChartColumnIncreasing as FileBarChartIcon, FileBox, FileBox as FileBoxIcon, FileBraces, FileBracesCorner, FileBracesCorner as FileBracesCornerIcon, FileBraces as FileBracesIcon, FileChartColumn, FileChartColumn as FileChartColumnIcon, FileChartColumnIncreasing, FileChartColumnIncreasing as FileChartColumnIncreasingIcon, FileChartLine, FileChartLine as FileChartLineIcon, FileChartPie, FileChartPie as FileChartPieIcon, FileCheck, FileCheckCorner as FileCheck2, FileCheckCorner as FileCheck2Icon, FileCheckCorner, FileCheckCorner as FileCheckCornerIcon, FileCheck as FileCheckIcon, FileClock, FileClock as FileClockIcon, FileCode, FileCodeCorner as FileCode2, FileCodeCorner as FileCode2Icon, FileCodeCorner, FileCodeCorner as FileCodeCornerIcon, FileCode as FileCodeIcon, FileCog, FileCog as FileCog2, FileCog as FileCog2Icon, FileCog as FileCogIcon, FileDiff, FileDiff as FileDiffIcon, FileDigit, FileDigit as FileDigitIcon, FileDown, FileDown as FileDownIcon, FilePen as FileEdit, FilePen as FileEditIcon, FileExclamationPoint, FileExclamationPoint as FileExclamationPointIcon, FileHeadphone, FileHeadphone as FileHeadphoneIcon, FileHeart, FileHeart as FileHeartIcon, File as FileIcon, FileImage, FileImage as FileImageIcon, FileInput, FileInput as FileInputIcon, FileBraces as FileJson, FileBracesCorner as FileJson2, FileBracesCorner as FileJson2Icon, FileBraces as FileJsonIcon, FileKey, FileKey as FileKey2, FileKey as FileKey2Icon, FileKey as FileKeyIcon, FileChartLine as FileLineChart, FileChartLine as FileLineChartIcon, FileLock, FileLock as FileLock2, FileLock as FileLock2Icon, FileLock as FileLockIcon, FileMinus, FileMinusCorner as FileMinus2, FileMinusCorner as FileMinus2Icon, FileMinusCorner, FileMinusCorner as FileMinusCornerIcon, FileMinus as FileMinusIcon, FileMusic, FileMusic as FileMusicIcon, FileOutput, FileOutput as FileOutputIcon, FilePen, FilePen as FilePenIcon, FilePenLine, FilePenLine as FilePenLineIcon, FileChartPie as FilePieChart, FileChartPie as FilePieChartIcon, FilePlay, FilePlay as FilePlayIcon, FilePlus, FilePlusCorner as FilePlus2, FilePlusCorner as FilePlus2Icon, FilePlusCorner, FilePlusCorner as FilePlusCornerIcon, FilePlus as FilePlusIcon, FileQuestionMark as FileQuestion, FileQuestionMark as FileQuestionIcon, FileQuestionMark, FileQuestionMark as FileQuestionMarkIcon, FileScan, FileScan as FileScanIcon, FileSearch, FileSearchCorner as FileSearch2, FileSearchCorner as FileSearch2Icon, FileSearchCorner, FileSearchCorner as FileSearchCornerIcon, FileSearch as FileSearchIcon, FileSignal, FileSignal as FileSignalIcon, FilePenLine as FileSignature, FilePenLine as FileSignatureIcon, FileSliders, FileSliders as FileSlidersIcon, FileSpreadsheet, FileSpreadsheet as FileSpreadsheetIcon, FileStack, FileStack as FileStackIcon, FileSymlink, FileSymlink as FileSymlinkIcon, FileTerminal, FileTerminal as FileTerminalIcon, FileText, FileText as FileTextIcon, FileType, FileTypeCorner as FileType2, FileTypeCorner as FileType2Icon, FileTypeCorner, FileTypeCorner as FileTypeCornerIcon, FileType as FileTypeIcon, FileUp, FileUp as FileUpIcon, FileUser, FileUser as FileUserIcon, FilePlay as FileVideo, FileVideoCamera as FileVideo2, FileVideoCamera as FileVideo2Icon, FileVideoCamera, FileVideoCamera as FileVideoCameraIcon, FilePlay as FileVideoIcon, FileVolume, FileSignal as FileVolume2, FileSignal as FileVolume2Icon, FileVolume as FileVolumeIcon, FileExclamationPoint as FileWarning, FileExclamationPoint as FileWarningIcon, FileX, FileXCorner as FileX2, FileXCorner as FileX2Icon, FileXCorner, FileXCorner as FileXCornerIcon, FileX as FileXIcon, Files, Files as FilesIcon, Film, Film as FilmIcon, Funnel as Filter, Funnel as FilterIcon, FunnelX as FilterX, FunnelX as FilterXIcon, FingerprintPattern as Fingerprint, FingerprintPattern as FingerprintIcon, FingerprintPattern, FingerprintPattern as FingerprintPatternIcon, FireExtinguisher, FireExtinguisher as FireExtinguisherIcon, Fish, Fish as FishIcon, FishOff, FishOff as FishOffIcon, FishSymbol, FishSymbol as FishSymbolIcon, FishingHook, FishingHook as FishingHookIcon, FishingRod, FishingRod as FishingRodIcon, Flag, Flag as FlagIcon, FlagOff, FlagOff as FlagOffIcon, FlagTriangleLeft, FlagTriangleLeft as FlagTriangleLeftIcon, FlagTriangleRight, FlagTriangleRight as FlagTriangleRightIcon, Flame, Flame as FlameIcon, FlameKindling, FlameKindling as FlameKindlingIcon, Flashlight, Flashlight as FlashlightIcon, FlashlightOff, FlashlightOff as FlashlightOffIcon, FlaskConical, FlaskConical as FlaskConicalIcon, FlaskConicalOff, FlaskConicalOff as FlaskConicalOffIcon, FlaskRound, FlaskRound as FlaskRoundIcon, SquareCenterlineDashedHorizontal as FlipHorizontal, FlipHorizontal2, FlipHorizontal2 as FlipHorizontal2Icon, SquareCenterlineDashedHorizontal as FlipHorizontalIcon, SquareCenterlineDashedVertical as FlipVertical, FlipVertical2, FlipVertical2 as FlipVertical2Icon, SquareCenterlineDashedVertical as FlipVerticalIcon, Flower, Flower2, Flower2 as Flower2Icon, Flower as FlowerIcon, Focus, Focus as FocusIcon, FoldHorizontal, FoldHorizontal as FoldHorizontalIcon, FoldVertical, FoldVertical as FoldVerticalIcon, Folder, FolderArchive, FolderArchive as FolderArchiveIcon, FolderCheck, FolderCheck as FolderCheckIcon, FolderClock, FolderClock as FolderClockIcon, FolderClosed, FolderClosed as FolderClosedIcon, FolderCode, FolderCode as FolderCodeIcon, FolderCog, FolderCog as FolderCog2, FolderCog as FolderCog2Icon, FolderCog as FolderCogIcon, FolderDot, FolderDot as FolderDotIcon, FolderDown, FolderDown as FolderDownIcon, FolderPen as FolderEdit, FolderPen as FolderEditIcon, FolderGit, FolderGit2, FolderGit2 as FolderGit2Icon, FolderGit as FolderGitIcon, FolderHeart, FolderHeart as FolderHeartIcon, Folder as FolderIcon, FolderInput, FolderInput as FolderInputIcon, FolderKanban, FolderKanban as FolderKanbanIcon, FolderKey, FolderKey as FolderKeyIcon, FolderLock, FolderLock as FolderLockIcon, FolderMinus, FolderMinus as FolderMinusIcon, FolderOpen, FolderOpenDot, FolderOpenDot as FolderOpenDotIcon, FolderOpen as FolderOpenIcon, FolderOutput, FolderOutput as FolderOutputIcon, FolderPen, FolderPen as FolderPenIcon, FolderPlus, FolderPlus as FolderPlusIcon, FolderRoot, FolderRoot as FolderRootIcon, FolderSearch, FolderSearch2, FolderSearch2 as FolderSearch2Icon, FolderSearch as FolderSearchIcon, FolderSymlink, FolderSymlink as FolderSymlinkIcon, FolderSync, FolderSync as FolderSyncIcon, FolderTree, FolderTree as FolderTreeIcon, FolderUp, FolderUp as FolderUpIcon, FolderX, FolderX as FolderXIcon, Folders, Folders as FoldersIcon, Footprints, Footprints as FootprintsIcon, Utensils as ForkKnife, UtensilsCrossed as ForkKnifeCrossed, UtensilsCrossed as ForkKnifeCrossedIcon, Utensils as ForkKnifeIcon, Forklift, Forklift as ForkliftIcon, Form, Form as FormIcon, RectangleEllipsis as FormInput, RectangleEllipsis as FormInputIcon, Forward, Forward as ForwardIcon, Frame, Frame as FrameIcon, Frown, Frown as FrownIcon, Fuel, Fuel as FuelIcon, Fullscreen, Fullscreen as FullscreenIcon, SquareFunction as FunctionSquare, SquareFunction as FunctionSquareIcon, Funnel, Funnel as FunnelIcon, FunnelPlus, FunnelPlus as FunnelPlusIcon, FunnelX, FunnelX as FunnelXIcon, GalleryHorizontal, GalleryHorizontalEnd, GalleryHorizontalEnd as GalleryHorizontalEndIcon, GalleryHorizontal as GalleryHorizontalIcon, GalleryThumbnails, GalleryThumbnails as GalleryThumbnailsIcon, GalleryVertical, GalleryVerticalEnd, GalleryVerticalEnd as GalleryVerticalEndIcon, GalleryVertical as GalleryVerticalIcon, Gamepad, Gamepad2, Gamepad2 as Gamepad2Icon, GamepadDirectional, GamepadDirectional as GamepadDirectionalIcon, Gamepad as GamepadIcon, ChartNoAxesGantt as GanttChart, ChartNoAxesGantt as GanttChartIcon, SquareChartGantt as GanttChartSquare, SquareChartGantt as GanttChartSquareIcon, Gauge, CircleGauge as GaugeCircle, CircleGauge as GaugeCircleIcon, Gauge as GaugeIcon, Gavel, Gavel as GavelIcon, Gem, Gem as GemIcon, GeorgianLari, GeorgianLari as GeorgianLariIcon, Ghost, Ghost as GhostIcon, Gift, Gift as GiftIcon, GitBranch, GitBranch as GitBranchIcon, GitBranchMinus, GitBranchMinus as GitBranchMinusIcon, GitBranchPlus, GitBranchPlus as GitBranchPlusIcon, GitCommitHorizontal as GitCommit, GitCommitHorizontal, GitCommitHorizontal as GitCommitHorizontalIcon, GitCommitHorizontal as GitCommitIcon, GitCommitVertical, GitCommitVertical as GitCommitVerticalIcon, GitCompare, GitCompareArrows, GitCompareArrows as GitCompareArrowsIcon, GitCompare as GitCompareIcon, GitFork, GitFork as GitForkIcon, GitGraph, GitGraph as GitGraphIcon, GitMerge, GitMergeConflict, GitMergeConflict as GitMergeConflictIcon, GitMerge as GitMergeIcon, GitPullRequest, GitPullRequestArrow, GitPullRequestArrow as GitPullRequestArrowIcon, GitPullRequestClosed, GitPullRequestClosed as GitPullRequestClosedIcon, GitPullRequestCreate, GitPullRequestCreateArrow, GitPullRequestCreateArrow as GitPullRequestCreateArrowIcon, GitPullRequestCreate as GitPullRequestCreateIcon, GitPullRequestDraft, GitPullRequestDraft as GitPullRequestDraftIcon, GitPullRequest as GitPullRequestIcon, GlassWater, GlassWater as GlassWaterIcon, Glasses, Glasses as GlassesIcon, Globe, Earth as Globe2, Earth as Globe2Icon, Globe as GlobeIcon, GlobeLock, GlobeLock as GlobeLockIcon, GlobeOff, GlobeOff as GlobeOffIcon, GlobeX, GlobeX as GlobeXIcon, Goal, Goal as GoalIcon, Gpu, Gpu as GpuIcon, HandGrab as Grab, HandGrab as GrabIcon, GraduationCap, GraduationCap as GraduationCapIcon, Grape, Grape as GrapeIcon, Grid3x3 as Grid, Grid2x2 as Grid2X2, Grid2x2Check as Grid2X2Check, Grid2x2Check as Grid2X2CheckIcon, Grid2x2 as Grid2X2Icon, Grid2x2Plus as Grid2X2Plus, Grid2x2Plus as Grid2X2PlusIcon, Grid2x2X as Grid2X2X, Grid2x2X as Grid2X2XIcon, Grid2x2, Grid2x2Check, Grid2x2Check as Grid2x2CheckIcon, Grid2x2 as Grid2x2Icon, Grid2x2Plus, Grid2x2Plus as Grid2x2PlusIcon, Grid2x2X, Grid2x2X as Grid2x2XIcon, Grid3x3 as Grid3X3, Grid3x3 as Grid3X3Icon, Grid3x2, Grid3x2 as Grid3x2Icon, Grid3x3, Grid3x3 as Grid3x3Icon, Grid3x3 as GridIcon, Grip, GripHorizontal, GripHorizontal as GripHorizontalIcon, Grip as GripIcon, GripVertical, GripVertical as GripVerticalIcon, Group, Group as GroupIcon, Guitar, Guitar as GuitarIcon, Ham, Ham as HamIcon, Hamburger, Hamburger as HamburgerIcon, Hammer, Hammer as HammerIcon, Hand, HandCoins, HandCoins as HandCoinsIcon, HandFist, HandFist as HandFistIcon, HandGrab, HandGrab as HandGrabIcon, HandHeart, HandHeart as HandHeartIcon, HandHelping, HandHelping as HandHelpingIcon, Hand as HandIcon, HandMetal, HandMetal as HandMetalIcon, HandPlatter, HandPlatter as HandPlatterIcon, Handbag, Handbag as HandbagIcon, Handshake, Handshake as HandshakeIcon, HardDrive, HardDriveDownload, HardDriveDownload as HardDriveDownloadIcon, HardDrive as HardDriveIcon, HardDriveUpload, HardDriveUpload as HardDriveUploadIcon, HardHat, HardHat as HardHatIcon, Hash, Hash as HashIcon, HatGlasses, HatGlasses as HatGlassesIcon, Haze, Haze as HazeIcon, Hd, Hd as HdIcon, HdmiPort, HdmiPort as HdmiPortIcon, Heading, Heading1, Heading1 as Heading1Icon, Heading2, Heading2 as Heading2Icon, Heading3, Heading3 as Heading3Icon, Heading4, Heading4 as Heading4Icon, Heading5, Heading5 as Heading5Icon, Heading6, Heading6 as Heading6Icon, Heading as HeadingIcon, HeadphoneOff, HeadphoneOff as HeadphoneOffIcon, Headphones, Headphones as HeadphonesIcon, Headset, Headset as HeadsetIcon, Heart, HeartCrack, HeartCrack as HeartCrackIcon, HeartHandshake, HeartHandshake as HeartHandshakeIcon, Heart as HeartIcon, HeartMinus, HeartMinus as HeartMinusIcon, HeartOff, HeartOff as HeartOffIcon, HeartPlus, HeartPlus as HeartPlusIcon, HeartPulse, HeartPulse as HeartPulseIcon, HeartX, HeartX as HeartXIcon, Heater, Heater as HeaterIcon, Helicopter, Helicopter as HelicopterIcon, CircleQuestionMark as HelpCircle, CircleQuestionMark as HelpCircleIcon, HandHelping as HelpingHand, HandHelping as HelpingHandIcon, Hexagon, Hexagon as HexagonIcon, Highlighter, Highlighter as HighlighterIcon, History, History as HistoryIcon, House as Home, House as HomeIcon, Hop, Hop as HopIcon, HopOff, HopOff as HopOffIcon, Hospital, Hospital as HospitalIcon, Hotel, Hotel as HotelIcon, Hourglass, Hourglass as HourglassIcon, House, HouseHeart, HouseHeart as HouseHeartIcon, House as HouseIcon, HousePlug, HousePlug as HousePlugIcon, HousePlus, HousePlus as HousePlusIcon, HouseWifi, HouseWifi as HouseWifiIcon, IceCreamCone as IceCream, IceCreamBowl as IceCream2, IceCreamBowl as IceCream2Icon, IceCreamBowl, IceCreamBowl as IceCreamBowlIcon, IceCreamCone, IceCreamCone as IceCreamConeIcon, IceCreamCone as IceCreamIcon, IdCard, IdCard as IdCardIcon, IdCardLanyard, IdCardLanyard as IdCardLanyardIcon, Image, ImageDown, ImageDown as ImageDownIcon, Image as ImageIcon, ImageMinus, ImageMinus as ImageMinusIcon, ImageOff, ImageOff as ImageOffIcon, ImagePlay, ImagePlay as ImagePlayIcon, ImagePlus, ImagePlus as ImagePlusIcon, ImageUp, ImageUp as ImageUpIcon, ImageUpscale, ImageUpscale as ImageUpscaleIcon, Images, Images as ImagesIcon, Import, Import as ImportIcon, Inbox, Inbox as InboxIcon, ListIndentIncrease as Indent, ListIndentDecrease as IndentDecrease, ListIndentDecrease as IndentDecreaseIcon, ListIndentIncrease as IndentIcon, ListIndentIncrease as IndentIncrease, ListIndentIncrease as IndentIncreaseIcon, IndianRupee, IndianRupee as IndianRupeeIcon, Infinity, Infinity as InfinityIcon, Info, Info as InfoIcon, SquareMousePointer as Inspect, SquareMousePointer as InspectIcon, InspectionPanel, InspectionPanel as InspectionPanelIcon, Italic, Italic as ItalicIcon, IterationCcw, IterationCcw as IterationCcwIcon, IterationCw, IterationCw as IterationCwIcon, JapaneseYen, JapaneseYen as JapaneseYenIcon, Joystick, Joystick as JoystickIcon, Kanban, Kanban as KanbanIcon, SquareKanban as KanbanSquare, SquareDashedKanban as KanbanSquareDashed, SquareDashedKanban as KanbanSquareDashedIcon, SquareKanban as KanbanSquareIcon, Kayak, Kayak as KayakIcon, Key, Key as KeyIcon, KeyRound, KeyRound as KeyRoundIcon, KeySquare, KeySquare as KeySquareIcon, Keyboard, Keyboard as KeyboardIcon, KeyboardMusic, KeyboardMusic as KeyboardMusicIcon, KeyboardOff, KeyboardOff as KeyboardOffIcon, Lamp, LampCeiling, LampCeiling as LampCeilingIcon, LampDesk, LampDesk as LampDeskIcon, LampFloor, LampFloor as LampFloorIcon, Lamp as LampIcon, LampWallDown, LampWallDown as LampWallDownIcon, LampWallUp, LampWallUp as LampWallUpIcon, LandPlot, LandPlot as LandPlotIcon, Landmark, Landmark as LandmarkIcon, Languages, Languages as LanguagesIcon, Laptop, LaptopMinimal as Laptop2, LaptopMinimal as Laptop2Icon, Laptop as LaptopIcon, LaptopMinimal, LaptopMinimalCheck, LaptopMinimalCheck as LaptopMinimalCheckIcon, LaptopMinimal as LaptopMinimalIcon, Lasso, Lasso as LassoIcon, LassoSelect, LassoSelect as LassoSelectIcon, Laugh, Laugh as LaughIcon, Layers, Layers2, Layers2 as Layers2Icon, Layers as Layers3, Layers as Layers3Icon, Layers as LayersIcon, LayersMinus, LayersMinus as LayersMinusIcon, LayersPlus, LayersPlus as LayersPlusIcon, PanelsTopLeft as Layout, LayoutDashboard, LayoutDashboard as LayoutDashboardIcon, LayoutGrid, LayoutGrid as LayoutGridIcon, PanelsTopLeft as LayoutIcon, LayoutList, LayoutList as LayoutListIcon, LayoutPanelLeft, LayoutPanelLeft as LayoutPanelLeftIcon, LayoutPanelTop, LayoutPanelTop as LayoutPanelTopIcon, LayoutTemplate, LayoutTemplate as LayoutTemplateIcon, Leaf, Leaf as LeafIcon, LeafyGreen, LeafyGreen as LeafyGreenIcon, Lectern, Lectern as LecternIcon, LensConcave, LensConcave as LensConcaveIcon, LensConvex, LensConvex as LensConvexIcon, TextInitial as LetterText, TextInitial as LetterTextIcon, Library, LibraryBig, LibraryBig as LibraryBigIcon, Library as LibraryIcon, SquareLibrary as LibrarySquare, SquareLibrary as LibrarySquareIcon, LifeBuoy, LifeBuoy as LifeBuoyIcon, Ligature, Ligature as LigatureIcon, Lightbulb, Lightbulb as LightbulbIcon, LightbulbOff, LightbulbOff as LightbulbOffIcon, ChartLine as LineChart, ChartLine as LineChartIcon, LineDotRightHorizontal, LineDotRightHorizontal as LineDotRightHorizontalIcon, LineSquiggle, LineSquiggle as LineSquiggleIcon, LineStyle, LineStyle as LineStyleIcon, Link, Link2, Link2 as Link2Icon, Link2Off, Link2Off as Link2OffIcon, Link as LinkIcon, List, ListCheck, ListCheck as ListCheckIcon, ListChecks, ListChecks as ListChecksIcon, ListChevronsDownUp, ListChevronsDownUp as ListChevronsDownUpIcon, ListChevronsUpDown, ListChevronsUpDown as ListChevronsUpDownIcon, ListCollapse, ListCollapse as ListCollapseIcon, ListEnd, ListEnd as ListEndIcon, ListFilter, ListFilter as ListFilterIcon, ListFilterPlus, ListFilterPlus as ListFilterPlusIcon, List as ListIcon, ListIndentDecrease, ListIndentDecrease as ListIndentDecreaseIcon, ListIndentIncrease, ListIndentIncrease as ListIndentIncreaseIcon, ListMinus, ListMinus as ListMinusIcon, ListMusic, ListMusic as ListMusicIcon, ListOrdered, ListOrdered as ListOrderedIcon, ListPlus, ListPlus as ListPlusIcon, ListRestart, ListRestart as ListRestartIcon, ListStart, ListStart as ListStartIcon, ListTodo, ListTodo as ListTodoIcon, ListTree, ListTree as ListTreeIcon, ListVideo, ListVideo as ListVideoIcon, ListX, ListX as ListXIcon, Loader, LoaderCircle as Loader2, LoaderCircle as Loader2Icon, LoaderCircle, LoaderCircle as LoaderCircleIcon, Loader as LoaderIcon, LoaderPinwheel, LoaderPinwheel as LoaderPinwheelIcon, Locate, LocateFixed, LocateFixed as LocateFixedIcon, Locate as LocateIcon, LocateOff, LocateOff as LocateOffIcon, MapPinPen as LocationEdit, MapPinPen as LocationEditIcon, Lock, Lock as LockIcon, LockKeyhole, LockKeyhole as LockKeyholeIcon, LockKeyholeOpen, LockKeyholeOpen as LockKeyholeOpenIcon, LockOpen, LockOpen as LockOpenIcon, LogIn, LogIn as LogInIcon, LogOut, LogOut as LogOutIcon, Logs, Logs as LogsIcon, Lollipop, Lollipop as LollipopIcon, AArrowDown as LucideAArrowDown, AArrowUp as LucideAArrowUp, ALargeSmall as LucideALargeSmall, Accessibility as LucideAccessibility, Activity as LucideActivity, SquareActivity as LucideActivitySquare, AirVent as LucideAirVent, Airplay as LucideAirplay, AlarmClockCheck as LucideAlarmCheck, AlarmClock as LucideAlarmClock, AlarmClockCheck as LucideAlarmClockCheck, AlarmClockMinus as LucideAlarmClockMinus, AlarmClockOff as LucideAlarmClockOff, AlarmClockPlus as LucideAlarmClockPlus, AlarmClockMinus as LucideAlarmMinus, AlarmClockPlus as LucideAlarmPlus, AlarmSmoke as LucideAlarmSmoke, Album as LucideAlbum, CircleAlert as LucideAlertCircle, OctagonAlert as LucideAlertOctagon, TriangleAlert as LucideAlertTriangle, TextAlignCenter as LucideAlignCenter, AlignCenterHorizontal as LucideAlignCenterHorizontal, AlignCenterVertical as LucideAlignCenterVertical, AlignEndHorizontal as LucideAlignEndHorizontal, AlignEndVertical as LucideAlignEndVertical, AlignHorizontalDistributeCenter as LucideAlignHorizontalDistributeCenter, AlignHorizontalDistributeEnd as LucideAlignHorizontalDistributeEnd, AlignHorizontalDistributeStart as LucideAlignHorizontalDistributeStart, AlignHorizontalJustifyCenter as LucideAlignHorizontalJustifyCenter, AlignHorizontalJustifyEnd as LucideAlignHorizontalJustifyEnd, AlignHorizontalJustifyStart as LucideAlignHorizontalJustifyStart, AlignHorizontalSpaceAround as LucideAlignHorizontalSpaceAround, AlignHorizontalSpaceBetween as LucideAlignHorizontalSpaceBetween, TextAlignJustify as LucideAlignJustify, TextAlignStart as LucideAlignLeft, TextAlignEnd as LucideAlignRight, AlignStartHorizontal as LucideAlignStartHorizontal, AlignStartVertical as LucideAlignStartVertical, AlignVerticalDistributeCenter as LucideAlignVerticalDistributeCenter, AlignVerticalDistributeEnd as LucideAlignVerticalDistributeEnd, AlignVerticalDistributeStart as LucideAlignVerticalDistributeStart, AlignVerticalJustifyCenter as LucideAlignVerticalJustifyCenter, AlignVerticalJustifyEnd as LucideAlignVerticalJustifyEnd, AlignVerticalJustifyStart as LucideAlignVerticalJustifyStart, AlignVerticalSpaceAround as LucideAlignVerticalSpaceAround, AlignVerticalSpaceBetween as LucideAlignVerticalSpaceBetween, Ambulance as LucideAmbulance, Ampersand as LucideAmpersand, Ampersands as LucideAmpersands, Amphora as LucideAmphora, Anchor as LucideAnchor, Angry as LucideAngry, Annoyed as LucideAnnoyed, Antenna as LucideAntenna, Anvil as LucideAnvil, Aperture as LucideAperture, AppWindow as LucideAppWindow, AppWindowMac as LucideAppWindowMac, Apple as LucideApple, Archive as LucideArchive, ArchiveRestore as LucideArchiveRestore, ArchiveX as LucideArchiveX, ChartArea as LucideAreaChart, Armchair as LucideArmchair, ArrowBigDown as LucideArrowBigDown, ArrowBigDownDash as LucideArrowBigDownDash, ArrowBigLeft as LucideArrowBigLeft, ArrowBigLeftDash as LucideArrowBigLeftDash, ArrowBigRight as LucideArrowBigRight, ArrowBigRightDash as LucideArrowBigRightDash, ArrowBigUp as LucideArrowBigUp, ArrowBigUpDash as LucideArrowBigUpDash, ArrowDown as LucideArrowDown, ArrowDown01 as LucideArrowDown01, ArrowDown10 as LucideArrowDown10, ArrowDownAZ as LucideArrowDownAZ, ArrowDownAZ as LucideArrowDownAz, CircleArrowDown as LucideArrowDownCircle, ArrowDownFromLine as LucideArrowDownFromLine, ArrowDownLeft as LucideArrowDownLeft, CircleArrowOutDownLeft as LucideArrowDownLeftFromCircle, SquareArrowOutDownLeft as LucideArrowDownLeftFromSquare, SquareArrowDownLeft as LucideArrowDownLeftSquare, ArrowDownNarrowWide as LucideArrowDownNarrowWide, ArrowDownRight as LucideArrowDownRight, CircleArrowOutDownRight as LucideArrowDownRightFromCircle, SquareArrowOutDownRight as LucideArrowDownRightFromSquare, SquareArrowDownRight as LucideArrowDownRightSquare, SquareArrowDown as LucideArrowDownSquare, ArrowDownToDot as LucideArrowDownToDot, ArrowDownToLine as LucideArrowDownToLine, ArrowDownUp as LucideArrowDownUp, ArrowDownWideNarrow as LucideArrowDownWideNarrow, ArrowDownZA as LucideArrowDownZA, ArrowDownZA as LucideArrowDownZa, ArrowLeft as LucideArrowLeft, CircleArrowLeft as LucideArrowLeftCircle, ArrowLeftFromLine as LucideArrowLeftFromLine, ArrowLeftRight as LucideArrowLeftRight, SquareArrowLeft as LucideArrowLeftSquare, ArrowLeftToLine as LucideArrowLeftToLine, ArrowRight as LucideArrowRight, CircleArrowRight as LucideArrowRightCircle, ArrowRightFromLine as LucideArrowRightFromLine, ArrowRightLeft as LucideArrowRightLeft, SquareArrowRight as LucideArrowRightSquare, ArrowRightToLine as LucideArrowRightToLine, ArrowUp as LucideArrowUp, ArrowUp01 as LucideArrowUp01, ArrowUp10 as LucideArrowUp10, ArrowUpAZ as LucideArrowUpAZ, ArrowUpAZ as LucideArrowUpAz, CircleArrowUp as LucideArrowUpCircle, ArrowUpDown as LucideArrowUpDown, ArrowUpFromDot as LucideArrowUpFromDot, ArrowUpFromLine as LucideArrowUpFromLine, ArrowUpLeft as LucideArrowUpLeft, CircleArrowOutUpLeft as LucideArrowUpLeftFromCircle, SquareArrowOutUpLeft as LucideArrowUpLeftFromSquare, SquareArrowUpLeft as LucideArrowUpLeftSquare, ArrowUpNarrowWide as LucideArrowUpNarrowWide, ArrowUpRight as LucideArrowUpRight, CircleArrowOutUpRight as LucideArrowUpRightFromCircle, SquareArrowOutUpRight as LucideArrowUpRightFromSquare, SquareArrowUpRight as LucideArrowUpRightSquare, SquareArrowUp as LucideArrowUpSquare, ArrowUpToLine as LucideArrowUpToLine, ArrowUpWideNarrow as LucideArrowUpWideNarrow, ArrowUpZA as LucideArrowUpZA, ArrowUpZA as LucideArrowUpZa, ArrowsUpFromLine as LucideArrowsUpFromLine, Asterisk as LucideAsterisk, SquareAsterisk as LucideAsteriskSquare, AtSign as LucideAtSign, Atom as LucideAtom, AudioLines as LucideAudioLines, AudioWaveform as LucideAudioWaveform, Award as LucideAward, Axe as LucideAxe, Axis3d as LucideAxis3D, Axis3d as LucideAxis3d, Baby as LucideBaby, Backpack as LucideBackpack, Badge as LucideBadge, BadgeAlert as LucideBadgeAlert, BadgeCent as LucideBadgeCent, BadgeCheck as LucideBadgeCheck, BadgeDollarSign as LucideBadgeDollarSign, BadgeEuro as LucideBadgeEuro, BadgeQuestionMark as LucideBadgeHelp, BadgeIndianRupee as LucideBadgeIndianRupee, BadgeInfo as LucideBadgeInfo, BadgeJapaneseYen as LucideBadgeJapaneseYen, BadgeMinus as LucideBadgeMinus, BadgePercent as LucideBadgePercent, BadgePlus as LucideBadgePlus, BadgePoundSterling as LucideBadgePoundSterling, BadgeQuestionMark as LucideBadgeQuestionMark, BadgeRussianRuble as LucideBadgeRussianRuble, BadgeSwissFranc as LucideBadgeSwissFranc, BadgeTurkishLira as LucideBadgeTurkishLira, BadgeX as LucideBadgeX, BaggageClaim as LucideBaggageClaim, Balloon as LucideBalloon, Ban as LucideBan, Banana as LucideBanana, Bandage as LucideBandage, Banknote as LucideBanknote, BanknoteArrowDown as LucideBanknoteArrowDown, BanknoteArrowUp as LucideBanknoteArrowUp, BanknoteX as LucideBanknoteX, ChartNoAxesColumnIncreasing as LucideBarChart, ChartNoAxesColumn as LucideBarChart2, ChartColumn as LucideBarChart3, ChartColumnIncreasing as LucideBarChart4, ChartColumnBig as LucideBarChartBig, ChartBar as LucideBarChartHorizontal, ChartBarBig as LucideBarChartHorizontalBig, Barcode as LucideBarcode, Barrel as LucideBarrel, Baseline as LucideBaseline, Bath as LucideBath, Battery as LucideBattery, BatteryCharging as LucideBatteryCharging, BatteryFull as LucideBatteryFull, BatteryLow as LucideBatteryLow, BatteryMedium as LucideBatteryMedium, BatteryPlus as LucideBatteryPlus, BatteryWarning as LucideBatteryWarning, Beaker as LucideBeaker, Bean as LucideBean, BeanOff as LucideBeanOff, Bed as LucideBed, BedDouble as LucideBedDouble, BedSingle as LucideBedSingle, Beef as LucideBeef, BeefOff as LucideBeefOff, Beer as LucideBeer, BeerOff as LucideBeerOff, Bell as LucideBell, BellCheck as LucideBellCheck, BellDot as LucideBellDot, BellElectric as LucideBellElectric, BellMinus as LucideBellMinus, BellOff as LucideBellOff, BellPlus as LucideBellPlus, BellRing as LucideBellRing, BetweenHorizontalEnd as LucideBetweenHorizonalEnd, BetweenHorizontalStart as LucideBetweenHorizonalStart, BetweenHorizontalEnd as LucideBetweenHorizontalEnd, BetweenHorizontalStart as LucideBetweenHorizontalStart, BetweenVerticalEnd as LucideBetweenVerticalEnd, BetweenVerticalStart as LucideBetweenVerticalStart, BicepsFlexed as LucideBicepsFlexed, Bike as LucideBike, Binary as LucideBinary, Binoculars as LucideBinoculars, Biohazard as LucideBiohazard, Bird as LucideBird, Birdhouse as LucideBirdhouse, Bitcoin as LucideBitcoin, Blend as LucideBlend, Blinds as LucideBlinds, Blocks as LucideBlocks, Bluetooth as LucideBluetooth, BluetoothConnected as LucideBluetoothConnected, BluetoothOff as LucideBluetoothOff, BluetoothSearching as LucideBluetoothSearching, Bold as LucideBold, Bolt as LucideBolt, Bomb as LucideBomb, Bone as LucideBone, Book as LucideBook, BookA as LucideBookA, BookAlert as LucideBookAlert, BookAudio as LucideBookAudio, BookCheck as LucideBookCheck, BookCopy as LucideBookCopy, BookDashed as LucideBookDashed, BookDown as LucideBookDown, BookHeadphones as LucideBookHeadphones, BookHeart as LucideBookHeart, BookImage as LucideBookImage, BookKey as LucideBookKey, BookLock as LucideBookLock, BookMarked as LucideBookMarked, BookMinus as LucideBookMinus, BookOpen as LucideBookOpen, BookOpenCheck as LucideBookOpenCheck, BookOpenText as LucideBookOpenText, BookPlus as LucideBookPlus, BookSearch as LucideBookSearch, BookDashed as LucideBookTemplate, BookText as LucideBookText, BookType as LucideBookType, BookUp as LucideBookUp, BookUp2 as LucideBookUp2, BookUser as LucideBookUser, BookX as LucideBookX, Bookmark as LucideBookmark, BookmarkCheck as LucideBookmarkCheck, BookmarkMinus as LucideBookmarkMinus, BookmarkOff as LucideBookmarkOff, BookmarkPlus as LucideBookmarkPlus, BookmarkX as LucideBookmarkX, BoomBox as LucideBoomBox, Bot as LucideBot, BotMessageSquare as LucideBotMessageSquare, BotOff as LucideBotOff, BottleWine as LucideBottleWine, BowArrow as LucideBowArrow, Box as LucideBox, SquareDashed as LucideBoxSelect, Boxes as LucideBoxes, Braces as LucideBraces, Brackets as LucideBrackets, Brain as LucideBrain, BrainCircuit as LucideBrainCircuit, BrainCog as LucideBrainCog, BrickWall as LucideBrickWall, BrickWallFire as LucideBrickWallFire, BrickWallShield as LucideBrickWallShield, Briefcase as LucideBriefcase, BriefcaseBusiness as LucideBriefcaseBusiness, BriefcaseConveyorBelt as LucideBriefcaseConveyorBelt, BriefcaseMedical as LucideBriefcaseMedical, BringToFront as LucideBringToFront, Brush as LucideBrush, BrushCleaning as LucideBrushCleaning, Bubbles as LucideBubbles, Bug as LucideBug, BugOff as LucideBugOff, BugPlay as LucideBugPlay, Building as LucideBuilding, Building2 as LucideBuilding2, Bus as LucideBus, BusFront as LucideBusFront, Cable as LucideCable, CableCar as LucideCableCar, Cake as LucideCake, CakeSlice as LucideCakeSlice, Calculator as LucideCalculator, Calendar as LucideCalendar, Calendar1 as LucideCalendar1, CalendarArrowDown as LucideCalendarArrowDown, CalendarArrowUp as LucideCalendarArrowUp, CalendarCheck as LucideCalendarCheck, CalendarCheck2 as LucideCalendarCheck2, CalendarClock as LucideCalendarClock, CalendarCog as LucideCalendarCog, CalendarDays as LucideCalendarDays, CalendarFold as LucideCalendarFold, CalendarHeart as LucideCalendarHeart, CalendarMinus as LucideCalendarMinus, CalendarMinus2 as LucideCalendarMinus2, CalendarOff as LucideCalendarOff, CalendarPlus as LucideCalendarPlus, CalendarPlus2 as LucideCalendarPlus2, CalendarRange as LucideCalendarRange, CalendarSearch as LucideCalendarSearch, CalendarSync as LucideCalendarSync, CalendarX as LucideCalendarX, CalendarX2 as LucideCalendarX2, Calendars as LucideCalendars, Camera as LucideCamera, CameraOff as LucideCameraOff, ChartCandlestick as LucideCandlestickChart, Candy as LucideCandy, CandyCane as LucideCandyCane, CandyOff as LucideCandyOff, Cannabis as LucideCannabis, CannabisOff as LucideCannabisOff, Captions as LucideCaptions, CaptionsOff as LucideCaptionsOff, Car as LucideCar, CarFront as LucideCarFront, CarTaxiFront as LucideCarTaxiFront, Caravan as LucideCaravan, CardSim as LucideCardSim, Carrot as LucideCarrot, CaseLower as LucideCaseLower, CaseSensitive as LucideCaseSensitive, CaseUpper as LucideCaseUpper, CassetteTape as LucideCassetteTape, Cast as LucideCast, Castle as LucideCastle, Cat as LucideCat, Cctv as LucideCctv, CctvOff as LucideCctvOff, ChartArea as LucideChartArea, ChartBar as LucideChartBar, ChartBarBig as LucideChartBarBig, ChartBarDecreasing as LucideChartBarDecreasing, ChartBarIncreasing as LucideChartBarIncreasing, ChartBarStacked as LucideChartBarStacked, ChartCandlestick as LucideChartCandlestick, ChartColumn as LucideChartColumn, ChartColumnBig as LucideChartColumnBig, ChartColumnDecreasing as LucideChartColumnDecreasing, ChartColumnIncreasing as LucideChartColumnIncreasing, ChartColumnStacked as LucideChartColumnStacked, ChartGantt as LucideChartGantt, ChartLine as LucideChartLine, ChartNetwork as LucideChartNetwork, ChartNoAxesColumn as LucideChartNoAxesColumn, ChartNoAxesColumnDecreasing as LucideChartNoAxesColumnDecreasing, ChartNoAxesColumnIncreasing as LucideChartNoAxesColumnIncreasing, ChartNoAxesCombined as LucideChartNoAxesCombined, ChartNoAxesGantt as LucideChartNoAxesGantt, ChartPie as LucideChartPie, ChartScatter as LucideChartScatter, ChartSpline as LucideChartSpline, Check as LucideCheck, CheckCheck as LucideCheckCheck, CircleCheckBig as LucideCheckCircle, CircleCheck as LucideCheckCircle2, CheckLine as LucideCheckLine, SquareCheckBig as LucideCheckSquare, SquareCheck as LucideCheckSquare2, ChefHat as LucideChefHat, Cherry as LucideCherry, ChessBishop as LucideChessBishop, ChessKing as LucideChessKing, ChessKnight as LucideChessKnight, ChessPawn as LucideChessPawn, ChessQueen as LucideChessQueen, ChessRook as LucideChessRook, ChevronDown as LucideChevronDown, CircleChevronDown as LucideChevronDownCircle, SquareChevronDown as LucideChevronDownSquare, ChevronFirst as LucideChevronFirst, ChevronLast as LucideChevronLast, ChevronLeft as LucideChevronLeft, CircleChevronLeft as LucideChevronLeftCircle, SquareChevronLeft as LucideChevronLeftSquare, ChevronRight as LucideChevronRight, CircleChevronRight as LucideChevronRightCircle, SquareChevronRight as LucideChevronRightSquare, ChevronUp as LucideChevronUp, CircleChevronUp as LucideChevronUpCircle, SquareChevronUp as LucideChevronUpSquare, ChevronsDown as LucideChevronsDown, ChevronsDownUp as LucideChevronsDownUp, ChevronsLeft as LucideChevronsLeft, ChevronsLeftRight as LucideChevronsLeftRight, ChevronsLeftRightEllipsis as LucideChevronsLeftRightEllipsis, ChevronsRight as LucideChevronsRight, ChevronsRightLeft as LucideChevronsRightLeft, ChevronsUp as LucideChevronsUp, ChevronsUpDown as LucideChevronsUpDown, Church as LucideChurch, Cigarette as LucideCigarette, CigaretteOff as LucideCigaretteOff, Circle as LucideCircle, CircleAlert as LucideCircleAlert, CircleArrowDown as LucideCircleArrowDown, CircleArrowLeft as LucideCircleArrowLeft, CircleArrowOutDownLeft as LucideCircleArrowOutDownLeft, CircleArrowOutDownRight as LucideCircleArrowOutDownRight, CircleArrowOutUpLeft as LucideCircleArrowOutUpLeft, CircleArrowOutUpRight as LucideCircleArrowOutUpRight, CircleArrowRight as LucideCircleArrowRight, CircleArrowUp as LucideCircleArrowUp, CircleCheck as LucideCircleCheck, CircleCheckBig as LucideCircleCheckBig, CircleChevronDown as LucideCircleChevronDown, CircleChevronLeft as LucideCircleChevronLeft, CircleChevronRight as LucideCircleChevronRight, CircleChevronUp as LucideCircleChevronUp, CircleDashed as LucideCircleDashed, CircleDivide as LucideCircleDivide, CircleDollarSign as LucideCircleDollarSign, CircleDot as LucideCircleDot, CircleDotDashed as LucideCircleDotDashed, CircleEllipsis as LucideCircleEllipsis, CircleEqual as LucideCircleEqual, CircleFadingArrowUp as LucideCircleFadingArrowUp, CircleFadingPlus as LucideCircleFadingPlus, CircleGauge as LucideCircleGauge, CircleQuestionMark as LucideCircleHelp, CircleMinus as LucideCircleMinus, CircleOff as LucideCircleOff, CircleParking as LucideCircleParking, CircleParkingOff as LucideCircleParkingOff, CirclePause as LucideCirclePause, CirclePercent as LucideCirclePercent, CirclePile as LucideCirclePile, CirclePlay as LucideCirclePlay, CirclePlus as LucideCirclePlus, CirclePoundSterling as LucideCirclePoundSterling, CirclePower as LucideCirclePower, CircleQuestionMark as LucideCircleQuestionMark, CircleSlash as LucideCircleSlash, CircleSlash2 as LucideCircleSlash2, CircleSlash2 as LucideCircleSlashed, CircleSmall as LucideCircleSmall, CircleStar as LucideCircleStar, CircleStop as LucideCircleStop, CircleUser as LucideCircleUser, CircleUserRound as LucideCircleUserRound, CircleX as LucideCircleX, CircuitBoard as LucideCircuitBoard, Citrus as LucideCitrus, Clapperboard as LucideClapperboard, Clipboard as LucideClipboard, ClipboardCheck as LucideClipboardCheck, ClipboardClock as LucideClipboardClock, ClipboardCopy as LucideClipboardCopy, ClipboardPen as LucideClipboardEdit, ClipboardList as LucideClipboardList, ClipboardMinus as LucideClipboardMinus, ClipboardPaste as LucideClipboardPaste, ClipboardPen as LucideClipboardPen, ClipboardPenLine as LucideClipboardPenLine, ClipboardPlus as LucideClipboardPlus, ClipboardPenLine as LucideClipboardSignature, ClipboardType as LucideClipboardType, ClipboardX as LucideClipboardX, Clock as LucideClock, Clock1 as LucideClock1, Clock10 as LucideClock10, Clock11 as LucideClock11, Clock12 as LucideClock12, Clock2 as LucideClock2, Clock3 as LucideClock3, Clock4 as LucideClock4, Clock5 as LucideClock5, Clock6 as LucideClock6, Clock7 as LucideClock7, Clock8 as LucideClock8, Clock9 as LucideClock9, ClockAlert as LucideClockAlert, ClockArrowDown as LucideClockArrowDown, ClockArrowUp as LucideClockArrowUp, ClockCheck as LucideClockCheck, ClockFading as LucideClockFading, ClockPlus as LucideClockPlus, ClosedCaption as LucideClosedCaption, Cloud as LucideCloud, CloudAlert as LucideCloudAlert, CloudBackup as LucideCloudBackup, CloudCheck as LucideCloudCheck, CloudCog as LucideCloudCog, CloudDownload as LucideCloudDownload, CloudDrizzle as LucideCloudDrizzle, CloudFog as LucideCloudFog, CloudHail as LucideCloudHail, CloudLightning as LucideCloudLightning, CloudMoon as LucideCloudMoon, CloudMoonRain as LucideCloudMoonRain, CloudOff as LucideCloudOff, CloudRain as LucideCloudRain, CloudRainWind as LucideCloudRainWind, CloudSnow as LucideCloudSnow, CloudSun as LucideCloudSun, CloudSunRain as LucideCloudSunRain, CloudSync as LucideCloudSync, CloudUpload as LucideCloudUpload, Cloudy as LucideCloudy, Clover as LucideClover, Club as LucideClub, Code as LucideCode, CodeXml as LucideCode2, SquareCode as LucideCodeSquare, CodeXml as LucideCodeXml, Coffee as LucideCoffee, Cog as LucideCog, Coins as LucideCoins, Columns2 as LucideColumns, Columns2 as LucideColumns2, Columns3 as LucideColumns3, Columns3Cog as LucideColumns3Cog, Columns4 as LucideColumns4, Columns3Cog as LucideColumnsSettings, Combine as LucideCombine, Command as LucideCommand, Compass as LucideCompass, Component as LucideComponent, Computer as LucideComputer, ConciergeBell as LucideConciergeBell, Cone as LucideCone, Construction as LucideConstruction, Contact as LucideContact, ContactRound as LucideContact2, ContactRound as LucideContactRound, Container as LucideContainer, Contrast as LucideContrast, Cookie as LucideCookie, CookingPot as LucideCookingPot, Copy as LucideCopy, CopyCheck as LucideCopyCheck, CopyMinus as LucideCopyMinus, CopyPlus as LucideCopyPlus, CopySlash as LucideCopySlash, CopyX as LucideCopyX, Copyleft as LucideCopyleft, Copyright as LucideCopyright, CornerDownLeft as LucideCornerDownLeft, CornerDownRight as LucideCornerDownRight, CornerLeftDown as LucideCornerLeftDown, CornerLeftUp as LucideCornerLeftUp, CornerRightDown as LucideCornerRightDown, CornerRightUp as LucideCornerRightUp, CornerUpLeft as LucideCornerUpLeft, CornerUpRight as LucideCornerUpRight, Cpu as LucideCpu, CreativeCommons as LucideCreativeCommons, CreditCard as LucideCreditCard, Croissant as LucideCroissant, Crop as LucideCrop, Cross as LucideCross, Crosshair as LucideCrosshair, Crown as LucideCrown, Cuboid as LucideCuboid, CupSoda as LucideCupSoda, Braces as LucideCurlyBraces, Currency as LucideCurrency, Cylinder as LucideCylinder, Dam as LucideDam, Database as LucideDatabase, DatabaseBackup as LucideDatabaseBackup, DatabaseSearch as LucideDatabaseSearch, DatabaseZap as LucideDatabaseZap, DecimalsArrowLeft as LucideDecimalsArrowLeft, DecimalsArrowRight as LucideDecimalsArrowRight, Delete as LucideDelete, Dessert as LucideDessert, Diameter as LucideDiameter, Diamond as LucideDiamond, DiamondMinus as LucideDiamondMinus, DiamondPercent as LucideDiamondPercent, DiamondPlus as LucideDiamondPlus, Dice1 as LucideDice1, Dice2 as LucideDice2, Dice3 as LucideDice3, Dice4 as LucideDice4, Dice5 as LucideDice5, Dice6 as LucideDice6, Dices as LucideDices, Diff as LucideDiff, Disc as LucideDisc, Disc2 as LucideDisc2, Disc3 as LucideDisc3, DiscAlbum as LucideDiscAlbum, Divide as LucideDivide, CircleDivide as LucideDivideCircle, SquareDivide as LucideDivideSquare, Dna as LucideDna, DnaOff as LucideDnaOff, Dock as LucideDock, Dog as LucideDog, DollarSign as LucideDollarSign, Donut as LucideDonut, DoorClosed as LucideDoorClosed, DoorClosedLocked as LucideDoorClosedLocked, DoorOpen as LucideDoorOpen, Dot as LucideDot, SquareDot as LucideDotSquare, Download as LucideDownload, CloudDownload as LucideDownloadCloud, DraftingCompass as LucideDraftingCompass, Drama as LucideDrama, Drill as LucideDrill, Drone as LucideDrone, Droplet as LucideDroplet, DropletOff as LucideDropletOff, Droplets as LucideDroplets, Drum as LucideDrum, Drumstick as LucideDrumstick, Dumbbell as LucideDumbbell, Ear as LucideEar, EarOff as LucideEarOff, Earth as LucideEarth, EarthLock as LucideEarthLock, Eclipse as LucideEclipse, SquarePen as LucideEdit, Pen as LucideEdit2, PenLine as LucideEdit3, Egg as LucideEgg, EggFried as LucideEggFried, EggOff as LucideEggOff, Ellipse as LucideEllipse, Ellipsis as LucideEllipsis, EllipsisVertical as LucideEllipsisVertical, Equal as LucideEqual, EqualApproximately as LucideEqualApproximately, EqualNot as LucideEqualNot, SquareEqual as LucideEqualSquare, Eraser as LucideEraser, EthernetPort as LucideEthernetPort, Euro as LucideEuro, EvCharger as LucideEvCharger, Expand as LucideExpand, ExternalLink as LucideExternalLink, Eye as LucideEye, EyeClosed as LucideEyeClosed, EyeOff as LucideEyeOff, Factory as LucideFactory, Fan as LucideFan, FastForward as LucideFastForward, Feather as LucideFeather, Fence as LucideFence, FerrisWheel as LucideFerrisWheel, File as LucideFile, FileArchive as LucideFileArchive, FileHeadphone as LucideFileAudio, FileHeadphone as LucideFileAudio2, FileAxis3d as LucideFileAxis3D, FileAxis3d as LucideFileAxis3d, FileBadge as LucideFileBadge, FileBadge as LucideFileBadge2, FileChartColumnIncreasing as LucideFileBarChart, FileChartColumn as LucideFileBarChart2, FileBox as LucideFileBox, FileBraces as LucideFileBraces, FileBracesCorner as LucideFileBracesCorner, FileChartColumn as LucideFileChartColumn, FileChartColumnIncreasing as LucideFileChartColumnIncreasing, FileChartLine as LucideFileChartLine, FileChartPie as LucideFileChartPie, FileCheck as LucideFileCheck, FileCheckCorner as LucideFileCheck2, FileCheckCorner as LucideFileCheckCorner, FileClock as LucideFileClock, FileCode as LucideFileCode, FileCodeCorner as LucideFileCode2, FileCodeCorner as LucideFileCodeCorner, FileCog as LucideFileCog, FileCog as LucideFileCog2, FileDiff as LucideFileDiff, FileDigit as LucideFileDigit, FileDown as LucideFileDown, FilePen as LucideFileEdit, FileExclamationPoint as LucideFileExclamationPoint, FileHeadphone as LucideFileHeadphone, FileHeart as LucideFileHeart, FileImage as LucideFileImage, FileInput as LucideFileInput, FileBraces as LucideFileJson, FileBracesCorner as LucideFileJson2, FileKey as LucideFileKey, FileKey as LucideFileKey2, FileChartLine as LucideFileLineChart, FileLock as LucideFileLock, FileLock as LucideFileLock2, FileMinus as LucideFileMinus, FileMinusCorner as LucideFileMinus2, FileMinusCorner as LucideFileMinusCorner, FileMusic as LucideFileMusic, FileOutput as LucideFileOutput, FilePen as LucideFilePen, FilePenLine as LucideFilePenLine, FileChartPie as LucideFilePieChart, FilePlay as LucideFilePlay, FilePlus as LucideFilePlus, FilePlusCorner as LucideFilePlus2, FilePlusCorner as LucideFilePlusCorner, FileQuestionMark as LucideFileQuestion, FileQuestionMark as LucideFileQuestionMark, FileScan as LucideFileScan, FileSearch as LucideFileSearch, FileSearchCorner as LucideFileSearch2, FileSearchCorner as LucideFileSearchCorner, FileSignal as LucideFileSignal, FilePenLine as LucideFileSignature, FileSliders as LucideFileSliders, FileSpreadsheet as LucideFileSpreadsheet, FileStack as LucideFileStack, FileSymlink as LucideFileSymlink, FileTerminal as LucideFileTerminal, FileText as LucideFileText, FileType as LucideFileType, FileTypeCorner as LucideFileType2, FileTypeCorner as LucideFileTypeCorner, FileUp as LucideFileUp, FileUser as LucideFileUser, FilePlay as LucideFileVideo, FileVideoCamera as LucideFileVideo2, FileVideoCamera as LucideFileVideoCamera, FileVolume as LucideFileVolume, FileSignal as LucideFileVolume2, FileExclamationPoint as LucideFileWarning, FileX as LucideFileX, FileXCorner as LucideFileX2, FileXCorner as LucideFileXCorner, Files as LucideFiles, Film as LucideFilm, Funnel as LucideFilter, FunnelX as LucideFilterX, FingerprintPattern as LucideFingerprint, FingerprintPattern as LucideFingerprintPattern, FireExtinguisher as LucideFireExtinguisher, Fish as LucideFish, FishOff as LucideFishOff, FishSymbol as LucideFishSymbol, FishingHook as LucideFishingHook, FishingRod as LucideFishingRod, Flag as LucideFlag, FlagOff as LucideFlagOff, FlagTriangleLeft as LucideFlagTriangleLeft, FlagTriangleRight as LucideFlagTriangleRight, Flame as LucideFlame, FlameKindling as LucideFlameKindling, Flashlight as LucideFlashlight, FlashlightOff as LucideFlashlightOff, FlaskConical as LucideFlaskConical, FlaskConicalOff as LucideFlaskConicalOff, FlaskRound as LucideFlaskRound, SquareCenterlineDashedHorizontal as LucideFlipHorizontal, FlipHorizontal2 as LucideFlipHorizontal2, SquareCenterlineDashedVertical as LucideFlipVertical, FlipVertical2 as LucideFlipVertical2, Flower as LucideFlower, Flower2 as LucideFlower2, Focus as LucideFocus, FoldHorizontal as LucideFoldHorizontal, FoldVertical as LucideFoldVertical, Folder as LucideFolder, FolderArchive as LucideFolderArchive, FolderCheck as LucideFolderCheck, FolderClock as LucideFolderClock, FolderClosed as LucideFolderClosed, FolderCode as LucideFolderCode, FolderCog as LucideFolderCog, FolderCog as LucideFolderCog2, FolderDot as LucideFolderDot, FolderDown as LucideFolderDown, FolderPen as LucideFolderEdit, FolderGit as LucideFolderGit, FolderGit2 as LucideFolderGit2, FolderHeart as LucideFolderHeart, FolderInput as LucideFolderInput, FolderKanban as LucideFolderKanban, FolderKey as LucideFolderKey, FolderLock as LucideFolderLock, FolderMinus as LucideFolderMinus, FolderOpen as LucideFolderOpen, FolderOpenDot as LucideFolderOpenDot, FolderOutput as LucideFolderOutput, FolderPen as LucideFolderPen, FolderPlus as LucideFolderPlus, FolderRoot as LucideFolderRoot, FolderSearch as LucideFolderSearch, FolderSearch2 as LucideFolderSearch2, FolderSymlink as LucideFolderSymlink, FolderSync as LucideFolderSync, FolderTree as LucideFolderTree, FolderUp as LucideFolderUp, FolderX as LucideFolderX, Folders as LucideFolders, Footprints as LucideFootprints, Utensils as LucideForkKnife, UtensilsCrossed as LucideForkKnifeCrossed, Forklift as LucideForklift, Form as LucideForm, RectangleEllipsis as LucideFormInput, Forward as LucideForward, Frame as LucideFrame, Frown as LucideFrown, Fuel as LucideFuel, Fullscreen as LucideFullscreen, SquareFunction as LucideFunctionSquare, Funnel as LucideFunnel, FunnelPlus as LucideFunnelPlus, FunnelX as LucideFunnelX, GalleryHorizontal as LucideGalleryHorizontal, GalleryHorizontalEnd as LucideGalleryHorizontalEnd, GalleryThumbnails as LucideGalleryThumbnails, GalleryVertical as LucideGalleryVertical, GalleryVerticalEnd as LucideGalleryVerticalEnd, Gamepad as LucideGamepad, Gamepad2 as LucideGamepad2, GamepadDirectional as LucideGamepadDirectional, ChartNoAxesGantt as LucideGanttChart, SquareChartGantt as LucideGanttChartSquare, Gauge as LucideGauge, CircleGauge as LucideGaugeCircle, Gavel as LucideGavel, Gem as LucideGem, GeorgianLari as LucideGeorgianLari, Ghost as LucideGhost, Gift as LucideGift, GitBranch as LucideGitBranch, GitBranchMinus as LucideGitBranchMinus, GitBranchPlus as LucideGitBranchPlus, GitCommitHorizontal as LucideGitCommit, GitCommitHorizontal as LucideGitCommitHorizontal, GitCommitVertical as LucideGitCommitVertical, GitCompare as LucideGitCompare, GitCompareArrows as LucideGitCompareArrows, GitFork as LucideGitFork, GitGraph as LucideGitGraph, GitMerge as LucideGitMerge, GitMergeConflict as LucideGitMergeConflict, GitPullRequest as LucideGitPullRequest, GitPullRequestArrow as LucideGitPullRequestArrow, GitPullRequestClosed as LucideGitPullRequestClosed, GitPullRequestCreate as LucideGitPullRequestCreate, GitPullRequestCreateArrow as LucideGitPullRequestCreateArrow, GitPullRequestDraft as LucideGitPullRequestDraft, GlassWater as LucideGlassWater, Glasses as LucideGlasses, Globe as LucideGlobe, Earth as LucideGlobe2, GlobeLock as LucideGlobeLock, GlobeOff as LucideGlobeOff, GlobeX as LucideGlobeX, Goal as LucideGoal, Gpu as LucideGpu, HandGrab as LucideGrab, GraduationCap as LucideGraduationCap, Grape as LucideGrape, Grid3x3 as LucideGrid, Grid2x2 as LucideGrid2X2, Grid2x2Check as LucideGrid2X2Check, Grid2x2Plus as LucideGrid2X2Plus, Grid2x2X as LucideGrid2X2X, Grid2x2 as LucideGrid2x2, Grid2x2Check as LucideGrid2x2Check, Grid2x2Plus as LucideGrid2x2Plus, Grid2x2X as LucideGrid2x2X, Grid3x3 as LucideGrid3X3, Grid3x2 as LucideGrid3x2, Grid3x3 as LucideGrid3x3, Grip as LucideGrip, GripHorizontal as LucideGripHorizontal, GripVertical as LucideGripVertical, Group as LucideGroup, Guitar as LucideGuitar, Ham as LucideHam, Hamburger as LucideHamburger, Hammer as LucideHammer, Hand as LucideHand, HandCoins as LucideHandCoins, HandFist as LucideHandFist, HandGrab as LucideHandGrab, HandHeart as LucideHandHeart, HandHelping as LucideHandHelping, HandMetal as LucideHandMetal, HandPlatter as LucideHandPlatter, Handbag as LucideHandbag, Handshake as LucideHandshake, HardDrive as LucideHardDrive, HardDriveDownload as LucideHardDriveDownload, HardDriveUpload as LucideHardDriveUpload, HardHat as LucideHardHat, Hash as LucideHash, HatGlasses as LucideHatGlasses, Haze as LucideHaze, Hd as LucideHd, HdmiPort as LucideHdmiPort, Heading as LucideHeading, Heading1 as LucideHeading1, Heading2 as LucideHeading2, Heading3 as LucideHeading3, Heading4 as LucideHeading4, Heading5 as LucideHeading5, Heading6 as LucideHeading6, HeadphoneOff as LucideHeadphoneOff, Headphones as LucideHeadphones, Headset as LucideHeadset, Heart as LucideHeart, HeartCrack as LucideHeartCrack, HeartHandshake as LucideHeartHandshake, HeartMinus as LucideHeartMinus, HeartOff as LucideHeartOff, HeartPlus as LucideHeartPlus, HeartPulse as LucideHeartPulse, HeartX as LucideHeartX, Heater as LucideHeater, Helicopter as LucideHelicopter, CircleQuestionMark as LucideHelpCircle, HandHelping as LucideHelpingHand, Hexagon as LucideHexagon, Highlighter as LucideHighlighter, History as LucideHistory, House as LucideHome, Hop as LucideHop, HopOff as LucideHopOff, Hospital as LucideHospital, Hotel as LucideHotel, Hourglass as LucideHourglass, House as LucideHouse, HouseHeart as LucideHouseHeart, HousePlug as LucideHousePlug, HousePlus as LucideHousePlus, HouseWifi as LucideHouseWifi, IceCreamCone as LucideIceCream, IceCreamBowl as LucideIceCream2, IceCreamBowl as LucideIceCreamBowl, IceCreamCone as LucideIceCreamCone, IdCard as LucideIdCard, IdCardLanyard as LucideIdCardLanyard, Image as LucideImage, ImageDown as LucideImageDown, ImageMinus as LucideImageMinus, ImageOff as LucideImageOff, ImagePlay as LucideImagePlay, ImagePlus as LucideImagePlus, ImageUp as LucideImageUp, ImageUpscale as LucideImageUpscale, Images as LucideImages, Import as LucideImport, Inbox as LucideInbox, ListIndentIncrease as LucideIndent, ListIndentDecrease as LucideIndentDecrease, ListIndentIncrease as LucideIndentIncrease, IndianRupee as LucideIndianRupee, Infinity as LucideInfinity, Info as LucideInfo, SquareMousePointer as LucideInspect, InspectionPanel as LucideInspectionPanel, Italic as LucideItalic, IterationCcw as LucideIterationCcw, IterationCw as LucideIterationCw, JapaneseYen as LucideJapaneseYen, Joystick as LucideJoystick, Kanban as LucideKanban, SquareKanban as LucideKanbanSquare, SquareDashedKanban as LucideKanbanSquareDashed, Kayak as LucideKayak, Key as LucideKey, KeyRound as LucideKeyRound, KeySquare as LucideKeySquare, Keyboard as LucideKeyboard, KeyboardMusic as LucideKeyboardMusic, KeyboardOff as LucideKeyboardOff, Lamp as LucideLamp, LampCeiling as LucideLampCeiling, LampDesk as LucideLampDesk, LampFloor as LucideLampFloor, LampWallDown as LucideLampWallDown, LampWallUp as LucideLampWallUp, LandPlot as LucideLandPlot, Landmark as LucideLandmark, Languages as LucideLanguages, Laptop as LucideLaptop, LaptopMinimal as LucideLaptop2, LaptopMinimal as LucideLaptopMinimal, LaptopMinimalCheck as LucideLaptopMinimalCheck, Lasso as LucideLasso, LassoSelect as LucideLassoSelect, Laugh as LucideLaugh, Layers as LucideLayers, Layers2 as LucideLayers2, Layers as LucideLayers3, LayersMinus as LucideLayersMinus, LayersPlus as LucideLayersPlus, PanelsTopLeft as LucideLayout, LayoutDashboard as LucideLayoutDashboard, LayoutGrid as LucideLayoutGrid, LayoutList as LucideLayoutList, LayoutPanelLeft as LucideLayoutPanelLeft, LayoutPanelTop as LucideLayoutPanelTop, LayoutTemplate as LucideLayoutTemplate, Leaf as LucideLeaf, LeafyGreen as LucideLeafyGreen, Lectern as LucideLectern, LensConcave as LucideLensConcave, LensConvex as LucideLensConvex, TextInitial as LucideLetterText, Library as LucideLibrary, LibraryBig as LucideLibraryBig, SquareLibrary as LucideLibrarySquare, LifeBuoy as LucideLifeBuoy, Ligature as LucideLigature, Lightbulb as LucideLightbulb, LightbulbOff as LucideLightbulbOff, ChartLine as LucideLineChart, LineDotRightHorizontal as LucideLineDotRightHorizontal, LineSquiggle as LucideLineSquiggle, LineStyle as LucideLineStyle, Link as LucideLink, Link2 as LucideLink2, Link2Off as LucideLink2Off, List as LucideList, ListCheck as LucideListCheck, ListChecks as LucideListChecks, ListChevronsDownUp as LucideListChevronsDownUp, ListChevronsUpDown as LucideListChevronsUpDown, ListCollapse as LucideListCollapse, ListEnd as LucideListEnd, ListFilter as LucideListFilter, ListFilterPlus as LucideListFilterPlus, ListIndentDecrease as LucideListIndentDecrease, ListIndentIncrease as LucideListIndentIncrease, ListMinus as LucideListMinus, ListMusic as LucideListMusic, ListOrdered as LucideListOrdered, ListPlus as LucideListPlus, ListRestart as LucideListRestart, ListStart as LucideListStart, ListTodo as LucideListTodo, ListTree as LucideListTree, ListVideo as LucideListVideo, ListX as LucideListX, Loader as LucideLoader, LoaderCircle as LucideLoader2, LoaderCircle as LucideLoaderCircle, LoaderPinwheel as LucideLoaderPinwheel, Locate as LucideLocate, LocateFixed as LucideLocateFixed, LocateOff as LucideLocateOff, MapPinPen as LucideLocationEdit, Lock as LucideLock, LockKeyhole as LucideLockKeyhole, LockKeyholeOpen as LucideLockKeyholeOpen, LockOpen as LucideLockOpen, LogIn as LucideLogIn, LogOut as LucideLogOut, Logs as LucideLogs, Lollipop as LucideLollipop, Luggage as LucideLuggage, SquareM as LucideMSquare, Magnet as LucideMagnet, Mail as LucideMail, MailCheck as LucideMailCheck, MailMinus as LucideMailMinus, MailOpen as LucideMailOpen, MailPlus as LucideMailPlus, MailQuestionMark as LucideMailQuestion, MailQuestionMark as LucideMailQuestionMark, MailSearch as LucideMailSearch, MailWarning as LucideMailWarning, MailX as LucideMailX, Mailbox as LucideMailbox, Mails as LucideMails, Map as LucideMap, MapMinus as LucideMapMinus, MapPin as LucideMapPin, MapPinCheck as LucideMapPinCheck, MapPinCheckInside as LucideMapPinCheckInside, MapPinHouse as LucideMapPinHouse, MapPinMinus as LucideMapPinMinus, MapPinMinusInside as LucideMapPinMinusInside, MapPinOff as LucideMapPinOff, MapPinPen as LucideMapPinPen, MapPinPlus as LucideMapPinPlus, MapPinPlusInside as LucideMapPinPlusInside, MapPinSearch as LucideMapPinSearch, MapPinX as LucideMapPinX, MapPinXInside as LucideMapPinXInside, MapPinned as LucideMapPinned, MapPlus as LucideMapPlus, Mars as LucideMars, MarsStroke as LucideMarsStroke, Martini as LucideMartini, Maximize as LucideMaximize, Maximize2 as LucideMaximize2, Medal as LucideMedal, Megaphone as LucideMegaphone, MegaphoneOff as LucideMegaphoneOff, Meh as LucideMeh, MemoryStick as LucideMemoryStick, Menu as LucideMenu, SquareMenu as LucideMenuSquare, Merge as LucideMerge, MessageCircle as LucideMessageCircle, MessageCircleCheck as LucideMessageCircleCheck, MessageCircleCode as LucideMessageCircleCode, MessageCircleDashed as LucideMessageCircleDashed, MessageCircleHeart as LucideMessageCircleHeart, MessageCircleMore as LucideMessageCircleMore, MessageCircleOff as LucideMessageCircleOff, MessageCirclePlus as LucideMessageCirclePlus, MessageCircleQuestionMark as LucideMessageCircleQuestion, MessageCircleQuestionMark as LucideMessageCircleQuestionMark, MessageCircleReply as LucideMessageCircleReply, MessageCircleWarning as LucideMessageCircleWarning, MessageCircleX as LucideMessageCircleX, MessageSquare as LucideMessageSquare, MessageSquareCheck as LucideMessageSquareCheck, MessageSquareCode as LucideMessageSquareCode, MessageSquareDashed as LucideMessageSquareDashed, MessageSquareDiff as LucideMessageSquareDiff, MessageSquareDot as LucideMessageSquareDot, MessageSquareHeart as LucideMessageSquareHeart, MessageSquareLock as LucideMessageSquareLock, MessageSquareMore as LucideMessageSquareMore, MessageSquareOff as LucideMessageSquareOff, MessageSquarePlus as LucideMessageSquarePlus, MessageSquareQuote as LucideMessageSquareQuote, MessageSquareReply as LucideMessageSquareReply, MessageSquareShare as LucideMessageSquareShare, MessageSquareText as LucideMessageSquareText, MessageSquareWarning as LucideMessageSquareWarning, MessageSquareX as LucideMessageSquareX, MessagesSquare as LucideMessagesSquare, Metronome as LucideMetronome, Mic as LucideMic, MicVocal as LucideMic2, MicOff as LucideMicOff, MicVocal as LucideMicVocal, Microchip as LucideMicrochip, Microscope as LucideMicroscope, Microwave as LucideMicrowave, Milestone as LucideMilestone, Milk as LucideMilk, MilkOff as LucideMilkOff, Minimize as LucideMinimize, Minimize2 as LucideMinimize2, Minus as LucideMinus, CircleMinus as LucideMinusCircle, SquareMinus as LucideMinusSquare, MirrorRectangular as LucideMirrorRectangular, MirrorRound as LucideMirrorRound, Monitor as LucideMonitor, MonitorCheck as LucideMonitorCheck, MonitorCloud as LucideMonitorCloud, MonitorCog as LucideMonitorCog, MonitorDot as LucideMonitorDot, MonitorDown as LucideMonitorDown, MonitorOff as LucideMonitorOff, MonitorPause as LucideMonitorPause, MonitorPlay as LucideMonitorPlay, MonitorSmartphone as LucideMonitorSmartphone, MonitorSpeaker as LucideMonitorSpeaker, MonitorStop as LucideMonitorStop, MonitorUp as LucideMonitorUp, MonitorX as LucideMonitorX, Moon as LucideMoon, MoonStar as LucideMoonStar, Ellipsis as LucideMoreHorizontal, EllipsisVertical as LucideMoreVertical, Motorbike as LucideMotorbike, Mountain as LucideMountain, MountainSnow as LucideMountainSnow, Mouse as LucideMouse, MouseLeft as LucideMouseLeft, MouseOff as LucideMouseOff, MousePointer as LucideMousePointer, MousePointer2 as LucideMousePointer2, MousePointer2Off as LucideMousePointer2Off, MousePointerBan as LucideMousePointerBan, MousePointerClick as LucideMousePointerClick, SquareDashedMousePointer as LucideMousePointerSquareDashed, MouseRight as LucideMouseRight, Move as LucideMove, Move3d as LucideMove3D, Move3d as LucideMove3d, MoveDiagonal as LucideMoveDiagonal, MoveDiagonal2 as LucideMoveDiagonal2, MoveDown as LucideMoveDown, MoveDownLeft as LucideMoveDownLeft, MoveDownRight as LucideMoveDownRight, MoveHorizontal as LucideMoveHorizontal, MoveLeft as LucideMoveLeft, MoveRight as LucideMoveRight, MoveUp as LucideMoveUp, MoveUpLeft as LucideMoveUpLeft, MoveUpRight as LucideMoveUpRight, MoveVertical as LucideMoveVertical, Music as LucideMusic, Music2 as LucideMusic2, Music3 as LucideMusic3, Music4 as LucideMusic4, Navigation as LucideNavigation, Navigation2 as LucideNavigation2, Navigation2Off as LucideNavigation2Off, NavigationOff as LucideNavigationOff, Network as LucideNetwork, Newspaper as LucideNewspaper, Nfc as LucideNfc, NonBinary as LucideNonBinary, Notebook as LucideNotebook, NotebookPen as LucideNotebookPen, NotebookTabs as LucideNotebookTabs, NotebookText as LucideNotebookText, NotepadText as LucideNotepadText, NotepadTextDashed as LucideNotepadTextDashed, Nut as LucideNut, NutOff as LucideNutOff, Octagon as LucideOctagon, OctagonAlert as LucideOctagonAlert, OctagonMinus as LucideOctagonMinus, OctagonPause as LucideOctagonPause, OctagonX as LucideOctagonX, Omega as LucideOmega, Option as LucideOption, Orbit as LucideOrbit, Origami as LucideOrigami, ListIndentDecrease as LucideOutdent, Package as LucidePackage, Package2 as LucidePackage2, PackageCheck as LucidePackageCheck, PackageMinus as LucidePackageMinus, PackageOpen as LucidePackageOpen, PackagePlus as LucidePackagePlus, PackageSearch as LucidePackageSearch, PackageX as LucidePackageX, PaintBucket as LucidePaintBucket, PaintRoller as LucidePaintRoller, Paintbrush as LucidePaintbrush, PaintbrushVertical as LucidePaintbrush2, PaintbrushVertical as LucidePaintbrushVertical, Palette as LucidePalette, TreePalm as LucidePalmtree, Panda as LucidePanda, PanelBottom as LucidePanelBottom, PanelBottomClose as LucidePanelBottomClose, PanelBottomDashed as LucidePanelBottomDashed, PanelBottomDashed as LucidePanelBottomInactive, PanelBottomOpen as LucidePanelBottomOpen, PanelLeft as LucidePanelLeft, PanelLeftClose as LucidePanelLeftClose, PanelLeftDashed as LucidePanelLeftDashed, PanelLeftDashed as LucidePanelLeftInactive, PanelLeftOpen as LucidePanelLeftOpen, PanelLeftRightDashed as LucidePanelLeftRightDashed, PanelRight as LucidePanelRight, PanelRightClose as LucidePanelRightClose, PanelRightDashed as LucidePanelRightDashed, PanelRightDashed as LucidePanelRightInactive, PanelRightOpen as LucidePanelRightOpen, PanelTop as LucidePanelTop, PanelTopBottomDashed as LucidePanelTopBottomDashed, PanelTopClose as LucidePanelTopClose, PanelTopDashed as LucidePanelTopDashed, PanelTopDashed as LucidePanelTopInactive, PanelTopOpen as LucidePanelTopOpen, PanelsLeftBottom as LucidePanelsLeftBottom, Columns3 as LucidePanelsLeftRight, PanelsRightBottom as LucidePanelsRightBottom, Rows3 as LucidePanelsTopBottom, PanelsTopLeft as LucidePanelsTopLeft, Paperclip as LucidePaperclip, Parentheses as LucideParentheses, CircleParking as LucideParkingCircle, CircleParkingOff as LucideParkingCircleOff, ParkingMeter as LucideParkingMeter, SquareParking as LucideParkingSquare, SquareParkingOff as LucideParkingSquareOff, PartyPopper as LucidePartyPopper, Pause as LucidePause, CirclePause as LucidePauseCircle, OctagonPause as LucidePauseOctagon, PawPrint as LucidePawPrint, PcCase as LucidePcCase, Pen as LucidePen, SquarePen as LucidePenBox, PenLine as LucidePenLine, PenOff as LucidePenOff, SquarePen as LucidePenSquare, PenTool as LucidePenTool, Pencil as LucidePencil, PencilLine as LucidePencilLine, PencilOff as LucidePencilOff, PencilRuler as LucidePencilRuler, Pentagon as LucidePentagon, Percent as LucidePercent, CirclePercent as LucidePercentCircle, DiamondPercent as LucidePercentDiamond, SquarePercent as LucidePercentSquare, PersonStanding as LucidePersonStanding, PhilippinePeso as LucidePhilippinePeso, Phone as LucidePhone, PhoneCall as LucidePhoneCall, PhoneForwarded as LucidePhoneForwarded, PhoneIncoming as LucidePhoneIncoming, PhoneMissed as LucidePhoneMissed, PhoneOff as LucidePhoneOff, PhoneOutgoing as LucidePhoneOutgoing, Pi as LucidePi, SquarePi as LucidePiSquare, Piano as LucidePiano, Pickaxe as LucidePickaxe, PictureInPicture as LucidePictureInPicture, PictureInPicture2 as LucidePictureInPicture2, ChartPie as LucidePieChart, PiggyBank as LucidePiggyBank, Pilcrow as LucidePilcrow, PilcrowLeft as LucidePilcrowLeft, PilcrowRight as LucidePilcrowRight, SquarePilcrow as LucidePilcrowSquare, Pill as LucidePill, PillBottle as LucidePillBottle, Pin as LucidePin, PinOff as LucidePinOff, Pipette as LucidePipette, Pizza as LucidePizza, Plane as LucidePlane, PlaneLanding as LucidePlaneLanding, PlaneTakeoff as LucidePlaneTakeoff, Play as LucidePlay, CirclePlay as LucidePlayCircle, SquarePlay as LucidePlaySquare, Plug as LucidePlug, Plug2 as LucidePlug2, PlugZap as LucidePlugZap, PlugZap as LucidePlugZap2, Plus as LucidePlus, CirclePlus as LucidePlusCircle, SquarePlus as LucidePlusSquare, PocketKnife as LucidePocketKnife, Podcast as LucidePodcast, Pointer as LucidePointer, PointerOff as LucidePointerOff, Popcorn as LucidePopcorn, Popsicle as LucidePopsicle, PoundSterling as LucidePoundSterling, Power as LucidePower, CirclePower as LucidePowerCircle, PowerOff as LucidePowerOff, SquarePower as LucidePowerSquare, Presentation as LucidePresentation, Printer as LucidePrinter, PrinterCheck as LucidePrinterCheck, PrinterX as LucidePrinterX, Projector as LucideProjector, Proportions as LucideProportions, LucideProvider, Puzzle as LucidePuzzle, Pyramid as LucidePyramid, QrCode as LucideQrCode, Quote as LucideQuote, Rabbit as LucideRabbit, Radar as LucideRadar, Radiation as LucideRadiation, Radical as LucideRadical, Radio as LucideRadio, RadioOff as LucideRadioOff, RadioReceiver as LucideRadioReceiver, RadioTower as LucideRadioTower, Radius as LucideRadius, Rainbow as LucideRainbow, Rat as LucideRat, Ratio as LucideRatio, Receipt as LucideReceipt, ReceiptCent as LucideReceiptCent, ReceiptEuro as LucideReceiptEuro, ReceiptIndianRupee as LucideReceiptIndianRupee, ReceiptJapaneseYen as LucideReceiptJapaneseYen, ReceiptPoundSterling as LucideReceiptPoundSterling, ReceiptRussianRuble as LucideReceiptRussianRuble, ReceiptSwissFranc as LucideReceiptSwissFranc, ReceiptText as LucideReceiptText, ReceiptTurkishLira as LucideReceiptTurkishLira, RectangleCircle as LucideRectangleCircle, RectangleEllipsis as LucideRectangleEllipsis, RectangleGoggles as LucideRectangleGoggles, RectangleHorizontal as LucideRectangleHorizontal, RectangleVertical as LucideRectangleVertical, Recycle as LucideRecycle, Redo as LucideRedo, Redo2 as LucideRedo2, RedoDot as LucideRedoDot, RefreshCcw as LucideRefreshCcw, RefreshCcwDot as LucideRefreshCcwDot, RefreshCw as LucideRefreshCw, RefreshCwOff as LucideRefreshCwOff, Refrigerator as LucideRefrigerator, Regex as LucideRegex, RemoveFormatting as LucideRemoveFormatting, Repeat as LucideRepeat, Repeat1 as LucideRepeat1, Repeat2 as LucideRepeat2, Replace as LucideReplace, ReplaceAll as LucideReplaceAll, Reply as LucideReply, ReplyAll as LucideReplyAll, Rewind as LucideRewind, Ribbon as LucideRibbon, Road as LucideRoad, Rocket as LucideRocket, RockingChair as LucideRockingChair, RollerCoaster as LucideRollerCoaster, Rose as LucideRose, Rotate3d as LucideRotate3D, Rotate3d as LucideRotate3d, RotateCcw as LucideRotateCcw, RotateCcwKey as LucideRotateCcwKey, RotateCcwSquare as LucideRotateCcwSquare, RotateCw as LucideRotateCw, RotateCwSquare as LucideRotateCwSquare, Route as LucideRoute, RouteOff as LucideRouteOff, Router as LucideRouter, Rows2 as LucideRows, Rows2 as LucideRows2, Rows3 as LucideRows3, Rows4 as LucideRows4, Rss as LucideRss, Ruler as LucideRuler, RulerDimensionLine as LucideRulerDimensionLine, RussianRuble as LucideRussianRuble, Sailboat as LucideSailboat, Salad as LucideSalad, Sandwich as LucideSandwich, Satellite as LucideSatellite, SatelliteDish as LucideSatelliteDish, SaudiRiyal as LucideSaudiRiyal, Save as LucideSave, SaveAll as LucideSaveAll, SaveOff as LucideSaveOff, Scale as LucideScale, Scale3d as LucideScale3D, Scale3d as LucideScale3d, Scaling as LucideScaling, Scan as LucideScan, ScanBarcode as LucideScanBarcode, ScanEye as LucideScanEye, ScanFace as LucideScanFace, ScanHeart as LucideScanHeart, ScanLine as LucideScanLine, ScanQrCode as LucideScanQrCode, ScanSearch as LucideScanSearch, ScanText as LucideScanText, ChartScatter as LucideScatterChart, School as LucideSchool, University as LucideSchool2, Scissors as LucideScissors, ScissorsLineDashed as LucideScissorsLineDashed, SquareScissors as LucideScissorsSquare, SquareBottomDashedScissors as LucideScissorsSquareDashedBottom, Scooter as LucideScooter, ScreenShare as LucideScreenShare, ScreenShareOff as LucideScreenShareOff, Scroll as LucideScroll, ScrollText as LucideScrollText, Search as LucideSearch, SearchAlert as LucideSearchAlert, SearchCheck as LucideSearchCheck, SearchCode as LucideSearchCode, SearchSlash as LucideSearchSlash, SearchX as LucideSearchX, Section as LucideSection, Send as LucideSend, SendHorizontal as LucideSendHorizonal, SendHorizontal as LucideSendHorizontal, SendToBack as LucideSendToBack, SeparatorHorizontal as LucideSeparatorHorizontal, SeparatorVertical as LucideSeparatorVertical, Server as LucideServer, ServerCog as LucideServerCog, ServerCrash as LucideServerCrash, ServerOff as LucideServerOff, Settings as LucideSettings, Settings2 as LucideSettings2, Shapes as LucideShapes, Share as LucideShare, Share2 as LucideShare2, Sheet as LucideSheet, Shell as LucideShell, ShelvingUnit as LucideShelvingUnit, Shield as LucideShield, ShieldAlert as LucideShieldAlert, ShieldBan as LucideShieldBan, ShieldCheck as LucideShieldCheck, ShieldX as LucideShieldClose, ShieldCog as LucideShieldCog, ShieldCogCorner as LucideShieldCogCorner, ShieldEllipsis as LucideShieldEllipsis, ShieldHalf as LucideShieldHalf, ShieldMinus as LucideShieldMinus, ShieldOff as LucideShieldOff, ShieldPlus as LucideShieldPlus, ShieldQuestionMark as LucideShieldQuestion, ShieldQuestionMark as LucideShieldQuestionMark, ShieldUser as LucideShieldUser, ShieldX as LucideShieldX, Ship as LucideShip, ShipWheel as LucideShipWheel, Shirt as LucideShirt, ShoppingBag as LucideShoppingBag, ShoppingBasket as LucideShoppingBasket, ShoppingCart as LucideShoppingCart, Shovel as LucideShovel, ShowerHead as LucideShowerHead, Shredder as LucideShredder, Shrimp as LucideShrimp, Shrink as LucideShrink, Shrub as LucideShrub, Shuffle as LucideShuffle, PanelLeft as LucideSidebar, PanelLeftClose as LucideSidebarClose, PanelLeftOpen as LucideSidebarOpen, Sigma as LucideSigma, SquareSigma as LucideSigmaSquare, Signal as LucideSignal, SignalHigh as LucideSignalHigh, SignalLow as LucideSignalLow, SignalMedium as LucideSignalMedium, SignalZero as LucideSignalZero, Signature as LucideSignature, Signpost as LucideSignpost, SignpostBig as LucideSignpostBig, Siren as LucideSiren, SkipBack as LucideSkipBack, SkipForward as LucideSkipForward, Skull as LucideSkull, Slash as LucideSlash, SquareSlash as LucideSlashSquare, Slice as LucideSlice, SlidersVertical as LucideSliders, SlidersHorizontal as LucideSlidersHorizontal, SlidersVertical as LucideSlidersVertical, Smartphone as LucideSmartphone, SmartphoneCharging as LucideSmartphoneCharging, SmartphoneNfc as LucideSmartphoneNfc, Smile as LucideSmile, SmilePlus as LucideSmilePlus, Snail as LucideSnail, Snowflake as LucideSnowflake, SoapDispenserDroplet as LucideSoapDispenserDroplet, Sofa as LucideSofa, SolarPanel as LucideSolarPanel, ArrowUpNarrowWide as LucideSortAsc, ArrowDownWideNarrow as LucideSortDesc, Soup as LucideSoup, Space as LucideSpace, Spade as LucideSpade, Sparkle as LucideSparkle, Sparkles as LucideSparkles, Speaker as LucideSpeaker, Speech as LucideSpeech, SpellCheck as LucideSpellCheck, SpellCheck2 as LucideSpellCheck2, Spline as LucideSpline, SplinePointer as LucideSplinePointer, Split as LucideSplit, SquareSplitHorizontal as LucideSplitSquareHorizontal, SquareSplitVertical as LucideSplitSquareVertical, Spool as LucideSpool, SportShoe as LucideSportShoe, Spotlight as LucideSpotlight, SprayCan as LucideSprayCan, Sprout as LucideSprout, Square as LucideSquare, SquareActivity as LucideSquareActivity, SquareArrowDown as LucideSquareArrowDown, SquareArrowDownLeft as LucideSquareArrowDownLeft, SquareArrowDownRight as LucideSquareArrowDownRight, SquareArrowLeft as LucideSquareArrowLeft, SquareArrowOutDownLeft as LucideSquareArrowOutDownLeft, SquareArrowOutDownRight as LucideSquareArrowOutDownRight, SquareArrowOutUpLeft as LucideSquareArrowOutUpLeft, SquareArrowOutUpRight as LucideSquareArrowOutUpRight, SquareArrowRight as LucideSquareArrowRight, SquareArrowRightEnter as LucideSquareArrowRightEnter, SquareArrowRightExit as LucideSquareArrowRightExit, SquareArrowUp as LucideSquareArrowUp, SquareArrowUpLeft as LucideSquareArrowUpLeft, SquareArrowUpRight as LucideSquareArrowUpRight, SquareAsterisk as LucideSquareAsterisk, SquareBottomDashedScissors as LucideSquareBottomDashedScissors, SquareCenterlineDashedHorizontal as LucideSquareCenterlineDashedHorizontal, SquareCenterlineDashedVertical as LucideSquareCenterlineDashedVertical, SquareChartGantt as LucideSquareChartGantt, SquareCheck as LucideSquareCheck, SquareCheckBig as LucideSquareCheckBig, SquareChevronDown as LucideSquareChevronDown, SquareChevronLeft as LucideSquareChevronLeft, SquareChevronRight as LucideSquareChevronRight, SquareChevronUp as LucideSquareChevronUp, SquareCode as LucideSquareCode, SquareDashed as LucideSquareDashed, SquareDashedBottom as LucideSquareDashedBottom, SquareDashedBottomCode as LucideSquareDashedBottomCode, SquareDashedKanban as LucideSquareDashedKanban, SquareDashedMousePointer as LucideSquareDashedMousePointer, SquareDashedText as LucideSquareDashedText, SquareDashedTopSolid as LucideSquareDashedTopSolid, SquareDivide as LucideSquareDivide, SquareDot as LucideSquareDot, SquareEqual as LucideSquareEqual, SquareFunction as LucideSquareFunction, SquareChartGantt as LucideSquareGanttChart, SquareKanban as LucideSquareKanban, SquareLibrary as LucideSquareLibrary, SquareM as LucideSquareM, SquareMenu as LucideSquareMenu, SquareMinus as LucideSquareMinus, SquareMousePointer as LucideSquareMousePointer, SquareParking as LucideSquareParking, SquareParkingOff as LucideSquareParkingOff, SquarePause as LucideSquarePause, SquarePen as LucideSquarePen, SquarePercent as LucideSquarePercent, SquarePi as LucideSquarePi, SquarePilcrow as LucideSquarePilcrow, SquarePlay as LucideSquarePlay, SquarePlus as LucideSquarePlus, SquarePower as LucideSquarePower, SquareRadical as LucideSquareRadical, SquareRoundCorner as LucideSquareRoundCorner, SquareScissors as LucideSquareScissors, SquareSigma as LucideSquareSigma, SquareSlash as LucideSquareSlash, SquareSplitHorizontal as LucideSquareSplitHorizontal, SquareSplitVertical as LucideSquareSplitVertical, SquareSquare as LucideSquareSquare, SquareStack as LucideSquareStack, SquareStar as LucideSquareStar, SquareStop as LucideSquareStop, SquareTerminal as LucideSquareTerminal, SquareUser as LucideSquareUser, SquareUserRound as LucideSquareUserRound, SquareX as LucideSquareX, SquaresExclude as LucideSquaresExclude, SquaresIntersect as LucideSquaresIntersect, SquaresSubtract as LucideSquaresSubtract, SquaresUnite as LucideSquaresUnite, Squircle as LucideSquircle, SquircleDashed as LucideSquircleDashed, Squirrel as LucideSquirrel, Stamp as LucideStamp, Star as LucideStar, StarHalf as LucideStarHalf, StarOff as LucideStarOff, Sparkles as LucideStars, StepBack as LucideStepBack, StepForward as LucideStepForward, Stethoscope as LucideStethoscope, Sticker as LucideSticker, StickyNote as LucideStickyNote, Stone as LucideStone, CircleStop as LucideStopCircle, Store as LucideStore, StretchHorizontal as LucideStretchHorizontal, StretchVertical as LucideStretchVertical, Strikethrough as LucideStrikethrough, Subscript as LucideSubscript, Captions as LucideSubtitles, Sun as LucideSun, SunDim as LucideSunDim, SunMedium as LucideSunMedium, SunMoon as LucideSunMoon, SunSnow as LucideSunSnow, Sunrise as LucideSunrise, Sunset as LucideSunset, Superscript as LucideSuperscript, SwatchBook as LucideSwatchBook, SwissFranc as LucideSwissFranc, SwitchCamera as LucideSwitchCamera, Sword as LucideSword, Swords as LucideSwords, Syringe as LucideSyringe, Table as LucideTable, Table2 as LucideTable2, TableCellsMerge as LucideTableCellsMerge, TableCellsSplit as LucideTableCellsSplit, TableColumnsSplit as LucideTableColumnsSplit, Columns3Cog as LucideTableConfig, TableOfContents as LucideTableOfContents, TableProperties as LucideTableProperties, TableRowsSplit as LucideTableRowsSplit, Tablet as LucideTablet, TabletSmartphone as LucideTabletSmartphone, Tablets as LucideTablets, Tag as LucideTag, Tags as LucideTags, Tally1 as LucideTally1, Tally2 as LucideTally2, Tally3 as LucideTally3, Tally4 as LucideTally4, Tally5 as LucideTally5, Tangent as LucideTangent, Target as LucideTarget, Telescope as LucideTelescope, Tent as LucideTent, TentTree as LucideTentTree, Terminal as LucideTerminal, SquareTerminal as LucideTerminalSquare, TestTube as LucideTestTube, TestTubeDiagonal as LucideTestTube2, TestTubeDiagonal as LucideTestTubeDiagonal, TestTubes as LucideTestTubes, TextAlignStart as LucideText, TextAlignCenter as LucideTextAlignCenter, TextAlignEnd as LucideTextAlignEnd, TextAlignJustify as LucideTextAlignJustify, TextAlignStart as LucideTextAlignStart, TextCursor as LucideTextCursor, TextCursorInput as LucideTextCursorInput, TextInitial as LucideTextInitial, TextQuote as LucideTextQuote, TextSearch as LucideTextSearch, SquareDashedText as LucideTextSelect, SquareDashedText as LucideTextSelection, TextWrap as LucideTextWrap, Theater as LucideTheater, Thermometer as LucideThermometer, ThermometerSnowflake as LucideThermometerSnowflake, ThermometerSun as LucideThermometerSun, ThumbsDown as LucideThumbsDown, ThumbsUp as LucideThumbsUp, Ticket as LucideTicket, TicketCheck as LucideTicketCheck, TicketMinus as LucideTicketMinus, TicketPercent as LucideTicketPercent, TicketPlus as LucideTicketPlus, TicketSlash as LucideTicketSlash, TicketX as LucideTicketX, Tickets as LucideTickets, TicketsPlane as LucideTicketsPlane, Timeline as LucideTimeline, Timer as LucideTimer, TimerOff as LucideTimerOff, TimerReset as LucideTimerReset, ToggleLeft as LucideToggleLeft, ToggleRight as LucideToggleRight, Toilet as LucideToilet, ToolCase as LucideToolCase, Toolbox as LucideToolbox, Tornado as LucideTornado, Torus as LucideTorus, Touchpad as LucideTouchpad, TouchpadOff as LucideTouchpadOff, TowelRack as LucideTowelRack, TowerControl as LucideTowerControl, ToyBrick as LucideToyBrick, Tractor as LucideTractor, TrafficCone as LucideTrafficCone, TramFront as LucideTrain, TrainFront as LucideTrainFront, TrainFrontTunnel as LucideTrainFrontTunnel, TrainTrack as LucideTrainTrack, TramFront as LucideTramFront, Transgender as LucideTransgender, Trash as LucideTrash, Trash2 as LucideTrash2, TreeDeciduous as LucideTreeDeciduous, TreePalm as LucideTreePalm, TreePine as LucideTreePine, Trees as LucideTrees, TrendingDown as LucideTrendingDown, TrendingUp as LucideTrendingUp, TrendingUpDown as LucideTrendingUpDown, Triangle as LucideTriangle, TriangleAlert as LucideTriangleAlert, TriangleDashed as LucideTriangleDashed, TriangleRight as LucideTriangleRight, Trophy as LucideTrophy, Truck as LucideTruck, TruckElectric as LucideTruckElectric, TurkishLira as LucideTurkishLira, Turntable as LucideTurntable, Turtle as LucideTurtle, Tv as LucideTv, TvMinimal as LucideTv2, TvMinimal as LucideTvMinimal, TvMinimalPlay as LucideTvMinimalPlay, Type as LucideType, TypeOutline as LucideTypeOutline, Umbrella as LucideUmbrella, UmbrellaOff as LucideUmbrellaOff, Underline as LucideUnderline, Undo as LucideUndo, Undo2 as LucideUndo2, UndoDot as LucideUndoDot, UnfoldHorizontal as LucideUnfoldHorizontal, UnfoldVertical as LucideUnfoldVertical, Ungroup as LucideUngroup, University as LucideUniversity, Unlink as LucideUnlink, Unlink2 as LucideUnlink2, LockOpen as LucideUnlock, LockKeyholeOpen as LucideUnlockKeyhole, Unplug as LucideUnplug, Upload as LucideUpload, CloudUpload as LucideUploadCloud, Usb as LucideUsb, User as LucideUser, UserRound as LucideUser2, UserCheck as LucideUserCheck, UserRoundCheck as LucideUserCheck2, CircleUser as LucideUserCircle, CircleUserRound as LucideUserCircle2, UserCog as LucideUserCog, UserRoundCog as LucideUserCog2, UserKey as LucideUserKey, UserLock as LucideUserLock, UserMinus as LucideUserMinus, UserRoundMinus as LucideUserMinus2, UserPen as LucideUserPen, UserPlus as LucideUserPlus, UserRoundPlus as LucideUserPlus2, UserRound as LucideUserRound, UserRoundCheck as LucideUserRoundCheck, UserRoundCog as LucideUserRoundCog, UserRoundKey as LucideUserRoundKey, UserRoundMinus as LucideUserRoundMinus, UserRoundPen as LucideUserRoundPen, UserRoundPlus as LucideUserRoundPlus, UserRoundSearch as LucideUserRoundSearch, UserRoundX as LucideUserRoundX, UserSearch as LucideUserSearch, SquareUser as LucideUserSquare, SquareUserRound as LucideUserSquare2, UserStar as LucideUserStar, UserX as LucideUserX, UserRoundX as LucideUserX2, Users as LucideUsers, UsersRound as LucideUsers2, UsersRound as LucideUsersRound, Utensils as LucideUtensils, UtensilsCrossed as LucideUtensilsCrossed, UtilityPole as LucideUtilityPole, Van as LucideVan, Variable as LucideVariable, Vault as LucideVault, VectorSquare as LucideVectorSquare, Vegan as LucideVegan, VenetianMask as LucideVenetianMask, Venus as LucideVenus, VenusAndMars as LucideVenusAndMars, BadgeCheck as LucideVerified, Vibrate as LucideVibrate, VibrateOff as LucideVibrateOff, Video as LucideVideo, VideoOff as LucideVideoOff, Videotape as LucideVideotape, View as LucideView, Voicemail as LucideVoicemail, Volleyball as LucideVolleyball, Volume as LucideVolume, Volume1 as LucideVolume1, Volume2 as LucideVolume2, VolumeOff as LucideVolumeOff, VolumeX as LucideVolumeX, Vote as LucideVote, Wallet as LucideWallet, WalletMinimal as LucideWallet2, WalletCards as LucideWalletCards, WalletMinimal as LucideWalletMinimal, Wallpaper as LucideWallpaper, Wand as LucideWand, WandSparkles as LucideWand2, WandSparkles as LucideWandSparkles, Warehouse as LucideWarehouse, WashingMachine as LucideWashingMachine, Watch as LucideWatch, Waves as LucideWaves, WavesArrowDown as LucideWavesArrowDown, WavesArrowUp as LucideWavesArrowUp, WavesLadder as LucideWavesLadder, Waypoints as LucideWaypoints, Webcam as LucideWebcam, Webhook as LucideWebhook, WebhookOff as LucideWebhookOff, Weight as LucideWeight, WeightTilde as LucideWeightTilde, Wheat as LucideWheat, WheatOff as LucideWheatOff, WholeWord as LucideWholeWord, Wifi as LucideWifi, WifiCog as LucideWifiCog, WifiHigh as LucideWifiHigh, WifiLow as LucideWifiLow, WifiOff as LucideWifiOff, WifiPen as LucideWifiPen, WifiSync as LucideWifiSync, WifiZero as LucideWifiZero, Wind as LucideWind, WindArrowDown as LucideWindArrowDown, Wine as LucideWine, WineOff as LucideWineOff, Workflow as LucideWorkflow, Worm as LucideWorm, TextWrap as LucideWrapText, Wrench as LucideWrench, X as LucideX, CircleX as LucideXCircle, XLineTop as LucideXLineTop, OctagonX as LucideXOctagon, SquareX as LucideXSquare, Zap as LucideZap, ZapOff as LucideZapOff, ZodiacAquarius as LucideZodiacAquarius, ZodiacAries as LucideZodiacAries, ZodiacCancer as LucideZodiacCancer, ZodiacCapricorn as LucideZodiacCapricorn, ZodiacGemini as LucideZodiacGemini, ZodiacLeo as LucideZodiacLeo, ZodiacLibra as LucideZodiacLibra, ZodiacOphiuchus as LucideZodiacOphiuchus, ZodiacPisces as LucideZodiacPisces, ZodiacSagittarius as LucideZodiacSagittarius, ZodiacScorpio as LucideZodiacScorpio, ZodiacTaurus as LucideZodiacTaurus, ZodiacVirgo as LucideZodiacVirgo, ZoomIn as LucideZoomIn, ZoomOut as LucideZoomOut, Luggage, Luggage as LuggageIcon, SquareM as MSquare, SquareM as MSquareIcon, Magnet, Magnet as MagnetIcon, Mail, MailCheck, MailCheck as MailCheckIcon, Mail as MailIcon, MailMinus, MailMinus as MailMinusIcon, MailOpen, MailOpen as MailOpenIcon, MailPlus, MailPlus as MailPlusIcon, MailQuestionMark as MailQuestion, MailQuestionMark as MailQuestionIcon, MailQuestionMark, MailQuestionMark as MailQuestionMarkIcon, MailSearch, MailSearch as MailSearchIcon, MailWarning, MailWarning as MailWarningIcon, MailX, MailX as MailXIcon, Mailbox, Mailbox as MailboxIcon, Mails, Mails as MailsIcon, Map, Map as MapIcon, MapMinus, MapMinus as MapMinusIcon, MapPin, MapPinCheck, MapPinCheck as MapPinCheckIcon, MapPinCheckInside, MapPinCheckInside as MapPinCheckInsideIcon, MapPinHouse, MapPinHouse as MapPinHouseIcon, MapPin as MapPinIcon, MapPinMinus, MapPinMinus as MapPinMinusIcon, MapPinMinusInside, MapPinMinusInside as MapPinMinusInsideIcon, MapPinOff, MapPinOff as MapPinOffIcon, MapPinPen, MapPinPen as MapPinPenIcon, MapPinPlus, MapPinPlus as MapPinPlusIcon, MapPinPlusInside, MapPinPlusInside as MapPinPlusInsideIcon, MapPinSearch, MapPinSearch as MapPinSearchIcon, MapPinX, MapPinX as MapPinXIcon, MapPinXInside, MapPinXInside as MapPinXInsideIcon, MapPinned, MapPinned as MapPinnedIcon, MapPlus, MapPlus as MapPlusIcon, Mars, Mars as MarsIcon, MarsStroke, MarsStroke as MarsStrokeIcon, Martini, Martini as MartiniIcon, Maximize, Maximize2, Maximize2 as Maximize2Icon, Maximize as MaximizeIcon, Medal, Medal as MedalIcon, Megaphone, Megaphone as MegaphoneIcon, MegaphoneOff, MegaphoneOff as MegaphoneOffIcon, Meh, Meh as MehIcon, MemoryStick, MemoryStick as MemoryStickIcon, Menu, Menu as MenuIcon, SquareMenu as MenuSquare, SquareMenu as MenuSquareIcon, Merge, Merge as MergeIcon, MessageCircle, MessageCircleCheck, MessageCircleCheck as MessageCircleCheckIcon, MessageCircleCode, MessageCircleCode as MessageCircleCodeIcon, MessageCircleDashed, MessageCircleDashed as MessageCircleDashedIcon, MessageCircleHeart, MessageCircleHeart as MessageCircleHeartIcon, MessageCircle as MessageCircleIcon, MessageCircleMore, MessageCircleMore as MessageCircleMoreIcon, MessageCircleOff, MessageCircleOff as MessageCircleOffIcon, MessageCirclePlus, MessageCirclePlus as MessageCirclePlusIcon, MessageCircleQuestionMark as MessageCircleQuestion, MessageCircleQuestionMark as MessageCircleQuestionIcon, MessageCircleQuestionMark, MessageCircleQuestionMark as MessageCircleQuestionMarkIcon, MessageCircleReply, MessageCircleReply as MessageCircleReplyIcon, MessageCircleWarning, MessageCircleWarning as MessageCircleWarningIcon, MessageCircleX, MessageCircleX as MessageCircleXIcon, MessageSquare, MessageSquareCheck, MessageSquareCheck as MessageSquareCheckIcon, MessageSquareCode, MessageSquareCode as MessageSquareCodeIcon, MessageSquareDashed, MessageSquareDashed as MessageSquareDashedIcon, MessageSquareDiff, MessageSquareDiff as MessageSquareDiffIcon, MessageSquareDot, MessageSquareDot as MessageSquareDotIcon, MessageSquareHeart, MessageSquareHeart as MessageSquareHeartIcon, MessageSquare as MessageSquareIcon, MessageSquareLock, MessageSquareLock as MessageSquareLockIcon, MessageSquareMore, MessageSquareMore as MessageSquareMoreIcon, MessageSquareOff, MessageSquareOff as MessageSquareOffIcon, MessageSquarePlus, MessageSquarePlus as MessageSquarePlusIcon, MessageSquareQuote, MessageSquareQuote as MessageSquareQuoteIcon, MessageSquareReply, MessageSquareReply as MessageSquareReplyIcon, MessageSquareShare, MessageSquareShare as MessageSquareShareIcon, MessageSquareText, MessageSquareText as MessageSquareTextIcon, MessageSquareWarning, MessageSquareWarning as MessageSquareWarningIcon, MessageSquareX, MessageSquareX as MessageSquareXIcon, MessagesSquare, MessagesSquare as MessagesSquareIcon, Metronome, Metronome as MetronomeIcon, Mic, MicVocal as Mic2, MicVocal as Mic2Icon, Mic as MicIcon, MicOff, MicOff as MicOffIcon, MicVocal, MicVocal as MicVocalIcon, Microchip, Microchip as MicrochipIcon, Microscope, Microscope as MicroscopeIcon, Microwave, Microwave as MicrowaveIcon, Milestone, Milestone as MilestoneIcon, Milk, Milk as MilkIcon, MilkOff, MilkOff as MilkOffIcon, Minimize, Minimize2, Minimize2 as Minimize2Icon, Minimize as MinimizeIcon, Minus, CircleMinus as MinusCircle, CircleMinus as MinusCircleIcon, Minus as MinusIcon, SquareMinus as MinusSquare, SquareMinus as MinusSquareIcon, MirrorRectangular, MirrorRectangular as MirrorRectangularIcon, MirrorRound, MirrorRound as MirrorRoundIcon, Monitor, MonitorCheck, MonitorCheck as MonitorCheckIcon, MonitorCloud, MonitorCloud as MonitorCloudIcon, MonitorCog, MonitorCog as MonitorCogIcon, MonitorDot, MonitorDot as MonitorDotIcon, MonitorDown, MonitorDown as MonitorDownIcon, Monitor as MonitorIcon, MonitorOff, MonitorOff as MonitorOffIcon, MonitorPause, MonitorPause as MonitorPauseIcon, MonitorPlay, MonitorPlay as MonitorPlayIcon, MonitorSmartphone, MonitorSmartphone as MonitorSmartphoneIcon, MonitorSpeaker, MonitorSpeaker as MonitorSpeakerIcon, MonitorStop, MonitorStop as MonitorStopIcon, MonitorUp, MonitorUp as MonitorUpIcon, MonitorX, MonitorX as MonitorXIcon, Moon, Moon as MoonIcon, MoonStar, MoonStar as MoonStarIcon, Ellipsis as MoreHorizontal, Ellipsis as MoreHorizontalIcon, EllipsisVertical as MoreVertical, EllipsisVertical as MoreVerticalIcon, Motorbike, Motorbike as MotorbikeIcon, Mountain, Mountain as MountainIcon, MountainSnow, MountainSnow as MountainSnowIcon, Mouse, Mouse as MouseIcon, MouseLeft, MouseLeft as MouseLeftIcon, MouseOff, MouseOff as MouseOffIcon, MousePointer, MousePointer2, MousePointer2 as MousePointer2Icon, MousePointer2Off, MousePointer2Off as MousePointer2OffIcon, MousePointerBan, MousePointerBan as MousePointerBanIcon, MousePointerClick, MousePointerClick as MousePointerClickIcon, MousePointer as MousePointerIcon, SquareDashedMousePointer as MousePointerSquareDashed, SquareDashedMousePointer as MousePointerSquareDashedIcon, MouseRight, MouseRight as MouseRightIcon, Move, Move3d as Move3D, Move3d as Move3DIcon, Move3d, Move3d as Move3dIcon, MoveDiagonal, MoveDiagonal2, MoveDiagonal2 as MoveDiagonal2Icon, MoveDiagonal as MoveDiagonalIcon, MoveDown, MoveDown as MoveDownIcon, MoveDownLeft, MoveDownLeft as MoveDownLeftIcon, MoveDownRight, MoveDownRight as MoveDownRightIcon, MoveHorizontal, MoveHorizontal as MoveHorizontalIcon, Move as MoveIcon, MoveLeft, MoveLeft as MoveLeftIcon, MoveRight, MoveRight as MoveRightIcon, MoveUp, MoveUp as MoveUpIcon, MoveUpLeft, MoveUpLeft as MoveUpLeftIcon, MoveUpRight, MoveUpRight as MoveUpRightIcon, MoveVertical, MoveVertical as MoveVerticalIcon, Music, Music2, Music2 as Music2Icon, Music3, Music3 as Music3Icon, Music4, Music4 as Music4Icon, Music as MusicIcon, Navigation, Navigation2, Navigation2 as Navigation2Icon, Navigation2Off, Navigation2Off as Navigation2OffIcon, Navigation as NavigationIcon, NavigationOff, NavigationOff as NavigationOffIcon, Network, Network as NetworkIcon, Newspaper, Newspaper as NewspaperIcon, Nfc, Nfc as NfcIcon, NonBinary, NonBinary as NonBinaryIcon, Notebook, Notebook as NotebookIcon, NotebookPen, NotebookPen as NotebookPenIcon, NotebookTabs, NotebookTabs as NotebookTabsIcon, NotebookText, NotebookText as NotebookTextIcon, NotepadText, NotepadTextDashed, NotepadTextDashed as NotepadTextDashedIcon, NotepadText as NotepadTextIcon, Nut, Nut as NutIcon, NutOff, NutOff as NutOffIcon, Octagon, OctagonAlert, OctagonAlert as OctagonAlertIcon, Octagon as OctagonIcon, OctagonMinus, OctagonMinus as OctagonMinusIcon, OctagonPause, OctagonPause as OctagonPauseIcon, OctagonX, OctagonX as OctagonXIcon, Omega, Omega as OmegaIcon, Option, Option as OptionIcon, Orbit, Orbit as OrbitIcon, Origami, Origami as OrigamiIcon, ListIndentDecrease as Outdent, ListIndentDecrease as OutdentIcon, Package, Package2, Package2 as Package2Icon, PackageCheck, PackageCheck as PackageCheckIcon, Package as PackageIcon, PackageMinus, PackageMinus as PackageMinusIcon, PackageOpen, PackageOpen as PackageOpenIcon, PackagePlus, PackagePlus as PackagePlusIcon, PackageSearch, PackageSearch as PackageSearchIcon, PackageX, PackageX as PackageXIcon, PaintBucket, PaintBucket as PaintBucketIcon, PaintRoller, PaintRoller as PaintRollerIcon, Paintbrush, PaintbrushVertical as Paintbrush2, PaintbrushVertical as Paintbrush2Icon, Paintbrush as PaintbrushIcon, PaintbrushVertical, PaintbrushVertical as PaintbrushVerticalIcon, Palette, Palette as PaletteIcon, TreePalm as Palmtree, TreePalm as PalmtreeIcon, Panda, Panda as PandaIcon, PanelBottom, PanelBottomClose, PanelBottomClose as PanelBottomCloseIcon, PanelBottomDashed, PanelBottomDashed as PanelBottomDashedIcon, PanelBottom as PanelBottomIcon, PanelBottomDashed as PanelBottomInactive, PanelBottomDashed as PanelBottomInactiveIcon, PanelBottomOpen, PanelBottomOpen as PanelBottomOpenIcon, PanelLeft, PanelLeftClose, PanelLeftClose as PanelLeftCloseIcon, PanelLeftDashed, PanelLeftDashed as PanelLeftDashedIcon, PanelLeft as PanelLeftIcon, PanelLeftDashed as PanelLeftInactive, PanelLeftDashed as PanelLeftInactiveIcon, PanelLeftOpen, PanelLeftOpen as PanelLeftOpenIcon, PanelLeftRightDashed, PanelLeftRightDashed as PanelLeftRightDashedIcon, PanelRight, PanelRightClose, PanelRightClose as PanelRightCloseIcon, PanelRightDashed, PanelRightDashed as PanelRightDashedIcon, PanelRight as PanelRightIcon, PanelRightDashed as PanelRightInactive, PanelRightDashed as PanelRightInactiveIcon, PanelRightOpen, PanelRightOpen as PanelRightOpenIcon, PanelTop, PanelTopBottomDashed, PanelTopBottomDashed as PanelTopBottomDashedIcon, PanelTopClose, PanelTopClose as PanelTopCloseIcon, PanelTopDashed, PanelTopDashed as PanelTopDashedIcon, PanelTop as PanelTopIcon, PanelTopDashed as PanelTopInactive, PanelTopDashed as PanelTopInactiveIcon, PanelTopOpen, PanelTopOpen as PanelTopOpenIcon, PanelsLeftBottom, PanelsLeftBottom as PanelsLeftBottomIcon, Columns3 as PanelsLeftRight, Columns3 as PanelsLeftRightIcon, PanelsRightBottom, PanelsRightBottom as PanelsRightBottomIcon, Rows3 as PanelsTopBottom, Rows3 as PanelsTopBottomIcon, PanelsTopLeft, PanelsTopLeft as PanelsTopLeftIcon, Paperclip, Paperclip as PaperclipIcon, Parentheses, Parentheses as ParenthesesIcon, CircleParking as ParkingCircle, CircleParking as ParkingCircleIcon, CircleParkingOff as ParkingCircleOff, CircleParkingOff as ParkingCircleOffIcon, ParkingMeter, ParkingMeter as ParkingMeterIcon, SquareParking as ParkingSquare, SquareParking as ParkingSquareIcon, SquareParkingOff as ParkingSquareOff, SquareParkingOff as ParkingSquareOffIcon, PartyPopper, PartyPopper as PartyPopperIcon, Pause, CirclePause as PauseCircle, CirclePause as PauseCircleIcon, Pause as PauseIcon, OctagonPause as PauseOctagon, OctagonPause as PauseOctagonIcon, PawPrint, PawPrint as PawPrintIcon, PcCase, PcCase as PcCaseIcon, Pen, SquarePen as PenBox, SquarePen as PenBoxIcon, Pen as PenIcon, PenLine, PenLine as PenLineIcon, PenOff, PenOff as PenOffIcon, SquarePen as PenSquare, SquarePen as PenSquareIcon, PenTool, PenTool as PenToolIcon, Pencil, Pencil as PencilIcon, PencilLine, PencilLine as PencilLineIcon, PencilOff, PencilOff as PencilOffIcon, PencilRuler, PencilRuler as PencilRulerIcon, Pentagon, Pentagon as PentagonIcon, Percent, CirclePercent as PercentCircle, CirclePercent as PercentCircleIcon, DiamondPercent as PercentDiamond, DiamondPercent as PercentDiamondIcon, Percent as PercentIcon, SquarePercent as PercentSquare, SquarePercent as PercentSquareIcon, PersonStanding, PersonStanding as PersonStandingIcon, PhilippinePeso, PhilippinePeso as PhilippinePesoIcon, Phone, PhoneCall, PhoneCall as PhoneCallIcon, PhoneForwarded, PhoneForwarded as PhoneForwardedIcon, Phone as PhoneIcon, PhoneIncoming, PhoneIncoming as PhoneIncomingIcon, PhoneMissed, PhoneMissed as PhoneMissedIcon, PhoneOff, PhoneOff as PhoneOffIcon, PhoneOutgoing, PhoneOutgoing as PhoneOutgoingIcon, Pi, Pi as PiIcon, SquarePi as PiSquare, SquarePi as PiSquareIcon, Piano, Piano as PianoIcon, Pickaxe, Pickaxe as PickaxeIcon, PictureInPicture, PictureInPicture2, PictureInPicture2 as PictureInPicture2Icon, PictureInPicture as PictureInPictureIcon, ChartPie as PieChart, ChartPie as PieChartIcon, PiggyBank, PiggyBank as PiggyBankIcon, Pilcrow, Pilcrow as PilcrowIcon, PilcrowLeft, PilcrowLeft as PilcrowLeftIcon, PilcrowRight, PilcrowRight as PilcrowRightIcon, SquarePilcrow as PilcrowSquare, SquarePilcrow as PilcrowSquareIcon, Pill, PillBottle, PillBottle as PillBottleIcon, Pill as PillIcon, Pin, Pin as PinIcon, PinOff, PinOff as PinOffIcon, Pipette, Pipette as PipetteIcon, Pizza, Pizza as PizzaIcon, Plane, Plane as PlaneIcon, PlaneLanding, PlaneLanding as PlaneLandingIcon, PlaneTakeoff, PlaneTakeoff as PlaneTakeoffIcon, Play, CirclePlay as PlayCircle, CirclePlay as PlayCircleIcon, Play as PlayIcon, SquarePlay as PlaySquare, SquarePlay as PlaySquareIcon, Plug, Plug2, Plug2 as Plug2Icon, Plug as PlugIcon, PlugZap, PlugZap as PlugZap2, PlugZap as PlugZap2Icon, PlugZap as PlugZapIcon, Plus, CirclePlus as PlusCircle, CirclePlus as PlusCircleIcon, Plus as PlusIcon, SquarePlus as PlusSquare, SquarePlus as PlusSquareIcon, PocketKnife, PocketKnife as PocketKnifeIcon, Podcast, Podcast as PodcastIcon, Pointer, Pointer as PointerIcon, PointerOff, PointerOff as PointerOffIcon, Popcorn, Popcorn as PopcornIcon, Popsicle, Popsicle as PopsicleIcon, PoundSterling, PoundSterling as PoundSterlingIcon, Power, CirclePower as PowerCircle, CirclePower as PowerCircleIcon, Power as PowerIcon, PowerOff, PowerOff as PowerOffIcon, SquarePower as PowerSquare, SquarePower as PowerSquareIcon, Presentation, Presentation as PresentationIcon, Printer, PrinterCheck, PrinterCheck as PrinterCheckIcon, Printer as PrinterIcon, PrinterX, PrinterX as PrinterXIcon, Projector, Projector as ProjectorIcon, Proportions, Proportions as ProportionsIcon, Puzzle, Puzzle as PuzzleIcon, Pyramid, Pyramid as PyramidIcon, QrCode, QrCode as QrCodeIcon, Quote, Quote as QuoteIcon, Rabbit, Rabbit as RabbitIcon, Radar, Radar as RadarIcon, Radiation, Radiation as RadiationIcon, Radical, Radical as RadicalIcon, Radio, Radio as RadioIcon, RadioOff, RadioOff as RadioOffIcon, RadioReceiver, RadioReceiver as RadioReceiverIcon, RadioTower, RadioTower as RadioTowerIcon, Radius, Radius as RadiusIcon, Rainbow, Rainbow as RainbowIcon, Rat, Rat as RatIcon, Ratio, Ratio as RatioIcon, Receipt, ReceiptCent, ReceiptCent as ReceiptCentIcon, ReceiptEuro, ReceiptEuro as ReceiptEuroIcon, Receipt as ReceiptIcon, ReceiptIndianRupee, ReceiptIndianRupee as ReceiptIndianRupeeIcon, ReceiptJapaneseYen, ReceiptJapaneseYen as ReceiptJapaneseYenIcon, ReceiptPoundSterling, ReceiptPoundSterling as ReceiptPoundSterlingIcon, ReceiptRussianRuble, ReceiptRussianRuble as ReceiptRussianRubleIcon, ReceiptSwissFranc, ReceiptSwissFranc as ReceiptSwissFrancIcon, ReceiptText, ReceiptText as ReceiptTextIcon, ReceiptTurkishLira, ReceiptTurkishLira as ReceiptTurkishLiraIcon, RectangleCircle, RectangleCircle as RectangleCircleIcon, RectangleEllipsis, RectangleEllipsis as RectangleEllipsisIcon, RectangleGoggles, RectangleGoggles as RectangleGogglesIcon, RectangleHorizontal, RectangleHorizontal as RectangleHorizontalIcon, RectangleVertical, RectangleVertical as RectangleVerticalIcon, Recycle, Recycle as RecycleIcon, Redo, Redo2, Redo2 as Redo2Icon, RedoDot, RedoDot as RedoDotIcon, Redo as RedoIcon, RefreshCcw, RefreshCcwDot, RefreshCcwDot as RefreshCcwDotIcon, RefreshCcw as RefreshCcwIcon, RefreshCw, RefreshCw as RefreshCwIcon, RefreshCwOff, RefreshCwOff as RefreshCwOffIcon, Refrigerator, Refrigerator as RefrigeratorIcon, Regex, Regex as RegexIcon, RemoveFormatting, RemoveFormatting as RemoveFormattingIcon, Repeat, Repeat1, Repeat1 as Repeat1Icon, Repeat2, Repeat2 as Repeat2Icon, Repeat as RepeatIcon, Replace, ReplaceAll, ReplaceAll as ReplaceAllIcon, Replace as ReplaceIcon, Reply, ReplyAll, ReplyAll as ReplyAllIcon, Reply as ReplyIcon, Rewind, Rewind as RewindIcon, Ribbon, Ribbon as RibbonIcon, Road, Road as RoadIcon, Rocket, Rocket as RocketIcon, RockingChair, RockingChair as RockingChairIcon, RollerCoaster, RollerCoaster as RollerCoasterIcon, Rose, Rose as RoseIcon, Rotate3d as Rotate3D, Rotate3d as Rotate3DIcon, Rotate3d, Rotate3d as Rotate3dIcon, RotateCcw, RotateCcw as RotateCcwIcon, RotateCcwKey, RotateCcwKey as RotateCcwKeyIcon, RotateCcwSquare, RotateCcwSquare as RotateCcwSquareIcon, RotateCw, RotateCw as RotateCwIcon, RotateCwSquare, RotateCwSquare as RotateCwSquareIcon, Route, Route as RouteIcon, RouteOff, RouteOff as RouteOffIcon, Router, Router as RouterIcon, Rows2 as Rows, Rows2, Rows2 as Rows2Icon, Rows3, Rows3 as Rows3Icon, Rows4, Rows4 as Rows4Icon, Rows2 as RowsIcon, Rss, Rss as RssIcon, Ruler, RulerDimensionLine, RulerDimensionLine as RulerDimensionLineIcon, Ruler as RulerIcon, RussianRuble, RussianRuble as RussianRubleIcon, Sailboat, Sailboat as SailboatIcon, Salad, Salad as SaladIcon, Sandwich, Sandwich as SandwichIcon, Satellite, SatelliteDish, SatelliteDish as SatelliteDishIcon, Satellite as SatelliteIcon, SaudiRiyal, SaudiRiyal as SaudiRiyalIcon, Save, SaveAll, SaveAll as SaveAllIcon, Save as SaveIcon, SaveOff, SaveOff as SaveOffIcon, Scale, Scale3d as Scale3D, Scale3d as Scale3DIcon, Scale3d, Scale3d as Scale3dIcon, Scale as ScaleIcon, Scaling, Scaling as ScalingIcon, Scan, ScanBarcode, ScanBarcode as ScanBarcodeIcon, ScanEye, ScanEye as ScanEyeIcon, ScanFace, ScanFace as ScanFaceIcon, ScanHeart, ScanHeart as ScanHeartIcon, Scan as ScanIcon, ScanLine, ScanLine as ScanLineIcon, ScanQrCode, ScanQrCode as ScanQrCodeIcon, ScanSearch, ScanSearch as ScanSearchIcon, ScanText, ScanText as ScanTextIcon, ChartScatter as ScatterChart, ChartScatter as ScatterChartIcon, School, University as School2, University as School2Icon, School as SchoolIcon, Scissors, Scissors as ScissorsIcon, ScissorsLineDashed, ScissorsLineDashed as ScissorsLineDashedIcon, SquareScissors as ScissorsSquare, SquareBottomDashedScissors as ScissorsSquareDashedBottom, SquareBottomDashedScissors as ScissorsSquareDashedBottomIcon, SquareScissors as ScissorsSquareIcon, Scooter, Scooter as ScooterIcon, ScreenShare, ScreenShare as ScreenShareIcon, ScreenShareOff, ScreenShareOff as ScreenShareOffIcon, Scroll, Scroll as ScrollIcon, ScrollText, ScrollText as ScrollTextIcon, Search, SearchAlert, SearchAlert as SearchAlertIcon, SearchCheck, SearchCheck as SearchCheckIcon, SearchCode, SearchCode as SearchCodeIcon, Search as SearchIcon, SearchSlash, SearchSlash as SearchSlashIcon, SearchX, SearchX as SearchXIcon, Section, Section as SectionIcon, Send, SendHorizontal as SendHorizonal, SendHorizontal as SendHorizonalIcon, SendHorizontal, SendHorizontal as SendHorizontalIcon, Send as SendIcon, SendToBack, SendToBack as SendToBackIcon, SeparatorHorizontal, SeparatorHorizontal as SeparatorHorizontalIcon, SeparatorVertical, SeparatorVertical as SeparatorVerticalIcon, Server, ServerCog, ServerCog as ServerCogIcon, ServerCrash, ServerCrash as ServerCrashIcon, Server as ServerIcon, ServerOff, ServerOff as ServerOffIcon, Settings, Settings2, Settings2 as Settings2Icon, Settings as SettingsIcon, Shapes, Shapes as ShapesIcon, Share, Share2, Share2 as Share2Icon, Share as ShareIcon, Sheet, Sheet as SheetIcon, Shell, Shell as ShellIcon, ShelvingUnit, ShelvingUnit as ShelvingUnitIcon, Shield, ShieldAlert, ShieldAlert as ShieldAlertIcon, ShieldBan, ShieldBan as ShieldBanIcon, ShieldCheck, ShieldCheck as ShieldCheckIcon, ShieldX as ShieldClose, ShieldX as ShieldCloseIcon, ShieldCog, ShieldCogCorner, ShieldCogCorner as ShieldCogCornerIcon, ShieldCog as ShieldCogIcon, ShieldEllipsis, ShieldEllipsis as ShieldEllipsisIcon, ShieldHalf, ShieldHalf as ShieldHalfIcon, Shield as ShieldIcon, ShieldMinus, ShieldMinus as ShieldMinusIcon, ShieldOff, ShieldOff as ShieldOffIcon, ShieldPlus, ShieldPlus as ShieldPlusIcon, ShieldQuestionMark as ShieldQuestion, ShieldQuestionMark as ShieldQuestionIcon, ShieldQuestionMark, ShieldQuestionMark as ShieldQuestionMarkIcon, ShieldUser, ShieldUser as ShieldUserIcon, ShieldX, ShieldX as ShieldXIcon, Ship, Ship as ShipIcon, ShipWheel, ShipWheel as ShipWheelIcon, Shirt, Shirt as ShirtIcon, ShoppingBag, ShoppingBag as ShoppingBagIcon, ShoppingBasket, ShoppingBasket as ShoppingBasketIcon, ShoppingCart, ShoppingCart as ShoppingCartIcon, Shovel, Shovel as ShovelIcon, ShowerHead, ShowerHead as ShowerHeadIcon, Shredder, Shredder as ShredderIcon, Shrimp, Shrimp as ShrimpIcon, Shrink, Shrink as ShrinkIcon, Shrub, Shrub as ShrubIcon, Shuffle, Shuffle as ShuffleIcon, PanelLeft as Sidebar, PanelLeftClose as SidebarClose, PanelLeftClose as SidebarCloseIcon, PanelLeft as SidebarIcon, PanelLeftOpen as SidebarOpen, PanelLeftOpen as SidebarOpenIcon, Sigma, Sigma as SigmaIcon, SquareSigma as SigmaSquare, SquareSigma as SigmaSquareIcon, Signal, SignalHigh, SignalHigh as SignalHighIcon, Signal as SignalIcon, SignalLow, SignalLow as SignalLowIcon, SignalMedium, SignalMedium as SignalMediumIcon, SignalZero, SignalZero as SignalZeroIcon, Signature, Signature as SignatureIcon, Signpost, SignpostBig, SignpostBig as SignpostBigIcon, Signpost as SignpostIcon, Siren, Siren as SirenIcon, SkipBack, SkipBack as SkipBackIcon, SkipForward, SkipForward as SkipForwardIcon, Skull, Skull as SkullIcon, Slash, Slash as SlashIcon, SquareSlash as SlashSquare, SquareSlash as SlashSquareIcon, Slice, Slice as SliceIcon, SlidersVertical as Sliders, SlidersHorizontal, SlidersHorizontal as SlidersHorizontalIcon, SlidersVertical as SlidersIcon, SlidersVertical, SlidersVertical as SlidersVerticalIcon, Smartphone, SmartphoneCharging, SmartphoneCharging as SmartphoneChargingIcon, Smartphone as SmartphoneIcon, SmartphoneNfc, SmartphoneNfc as SmartphoneNfcIcon, Smile, Smile as SmileIcon, SmilePlus, SmilePlus as SmilePlusIcon, Snail, Snail as SnailIcon, Snowflake, Snowflake as SnowflakeIcon, SoapDispenserDroplet, SoapDispenserDroplet as SoapDispenserDropletIcon, Sofa, Sofa as SofaIcon, SolarPanel, SolarPanel as SolarPanelIcon, ArrowUpNarrowWide as SortAsc, ArrowUpNarrowWide as SortAscIcon, ArrowDownWideNarrow as SortDesc, ArrowDownWideNarrow as SortDescIcon, Soup, Soup as SoupIcon, Space, Space as SpaceIcon, Spade, Spade as SpadeIcon, Sparkle, Sparkle as SparkleIcon, Sparkles, Sparkles as SparklesIcon, Speaker, Speaker as SpeakerIcon, Speech, Speech as SpeechIcon, SpellCheck, SpellCheck2, SpellCheck2 as SpellCheck2Icon, SpellCheck as SpellCheckIcon, Spline, Spline as SplineIcon, SplinePointer, SplinePointer as SplinePointerIcon, Split, Split as SplitIcon, SquareSplitHorizontal as SplitSquareHorizontal, SquareSplitHorizontal as SplitSquareHorizontalIcon, SquareSplitVertical as SplitSquareVertical, SquareSplitVertical as SplitSquareVerticalIcon, Spool, Spool as SpoolIcon, SportShoe, SportShoe as SportShoeIcon, Spotlight, Spotlight as SpotlightIcon, SprayCan, SprayCan as SprayCanIcon, Sprout, Sprout as SproutIcon, Square, SquareActivity, SquareActivity as SquareActivityIcon, SquareArrowDown, SquareArrowDown as SquareArrowDownIcon, SquareArrowDownLeft, SquareArrowDownLeft as SquareArrowDownLeftIcon, SquareArrowDownRight, SquareArrowDownRight as SquareArrowDownRightIcon, SquareArrowLeft, SquareArrowLeft as SquareArrowLeftIcon, SquareArrowOutDownLeft, SquareArrowOutDownLeft as SquareArrowOutDownLeftIcon, SquareArrowOutDownRight, SquareArrowOutDownRight as SquareArrowOutDownRightIcon, SquareArrowOutUpLeft, SquareArrowOutUpLeft as SquareArrowOutUpLeftIcon, SquareArrowOutUpRight, SquareArrowOutUpRight as SquareArrowOutUpRightIcon, SquareArrowRight, SquareArrowRightEnter, SquareArrowRightEnter as SquareArrowRightEnterIcon, SquareArrowRightExit, SquareArrowRightExit as SquareArrowRightExitIcon, SquareArrowRight as SquareArrowRightIcon, SquareArrowUp, SquareArrowUp as SquareArrowUpIcon, SquareArrowUpLeft, SquareArrowUpLeft as SquareArrowUpLeftIcon, SquareArrowUpRight, SquareArrowUpRight as SquareArrowUpRightIcon, SquareAsterisk, SquareAsterisk as SquareAsteriskIcon, SquareBottomDashedScissors, SquareBottomDashedScissors as SquareBottomDashedScissorsIcon, SquareCenterlineDashedHorizontal, SquareCenterlineDashedHorizontal as SquareCenterlineDashedHorizontalIcon, SquareCenterlineDashedVertical, SquareCenterlineDashedVertical as SquareCenterlineDashedVerticalIcon, SquareChartGantt, SquareChartGantt as SquareChartGanttIcon, SquareCheck, SquareCheckBig, SquareCheckBig as SquareCheckBigIcon, SquareCheck as SquareCheckIcon, SquareChevronDown, SquareChevronDown as SquareChevronDownIcon, SquareChevronLeft, SquareChevronLeft as SquareChevronLeftIcon, SquareChevronRight, SquareChevronRight as SquareChevronRightIcon, SquareChevronUp, SquareChevronUp as SquareChevronUpIcon, SquareCode, SquareCode as SquareCodeIcon, SquareDashed, SquareDashedBottom, SquareDashedBottomCode, SquareDashedBottomCode as SquareDashedBottomCodeIcon, SquareDashedBottom as SquareDashedBottomIcon, SquareDashed as SquareDashedIcon, SquareDashedKanban, SquareDashedKanban as SquareDashedKanbanIcon, SquareDashedMousePointer, SquareDashedMousePointer as SquareDashedMousePointerIcon, SquareDashedText, SquareDashedText as SquareDashedTextIcon, SquareDashedTopSolid, SquareDashedTopSolid as SquareDashedTopSolidIcon, SquareDivide, SquareDivide as SquareDivideIcon, SquareDot, SquareDot as SquareDotIcon, SquareEqual, SquareEqual as SquareEqualIcon, SquareFunction, SquareFunction as SquareFunctionIcon, SquareChartGantt as SquareGanttChart, SquareChartGantt as SquareGanttChartIcon, Square as SquareIcon, SquareKanban, SquareKanban as SquareKanbanIcon, SquareLibrary, SquareLibrary as SquareLibraryIcon, SquareM, SquareM as SquareMIcon, SquareMenu, SquareMenu as SquareMenuIcon, SquareMinus, SquareMinus as SquareMinusIcon, SquareMousePointer, SquareMousePointer as SquareMousePointerIcon, SquareParking, SquareParking as SquareParkingIcon, SquareParkingOff, SquareParkingOff as SquareParkingOffIcon, SquarePause, SquarePause as SquarePauseIcon, SquarePen, SquarePen as SquarePenIcon, SquarePercent, SquarePercent as SquarePercentIcon, SquarePi, SquarePi as SquarePiIcon, SquarePilcrow, SquarePilcrow as SquarePilcrowIcon, SquarePlay, SquarePlay as SquarePlayIcon, SquarePlus, SquarePlus as SquarePlusIcon, SquarePower, SquarePower as SquarePowerIcon, SquareRadical, SquareRadical as SquareRadicalIcon, SquareRoundCorner, SquareRoundCorner as SquareRoundCornerIcon, SquareScissors, SquareScissors as SquareScissorsIcon, SquareSigma, SquareSigma as SquareSigmaIcon, SquareSlash, SquareSlash as SquareSlashIcon, SquareSplitHorizontal, SquareSplitHorizontal as SquareSplitHorizontalIcon, SquareSplitVertical, SquareSplitVertical as SquareSplitVerticalIcon, SquareSquare, SquareSquare as SquareSquareIcon, SquareStack, SquareStack as SquareStackIcon, SquareStar, SquareStar as SquareStarIcon, SquareStop, SquareStop as SquareStopIcon, SquareTerminal, SquareTerminal as SquareTerminalIcon, SquareUser, SquareUser as SquareUserIcon, SquareUserRound, SquareUserRound as SquareUserRoundIcon, SquareX, SquareX as SquareXIcon, SquaresExclude, SquaresExclude as SquaresExcludeIcon, SquaresIntersect, SquaresIntersect as SquaresIntersectIcon, SquaresSubtract, SquaresSubtract as SquaresSubtractIcon, SquaresUnite, SquaresUnite as SquaresUniteIcon, Squircle, SquircleDashed, SquircleDashed as SquircleDashedIcon, Squircle as SquircleIcon, Squirrel, Squirrel as SquirrelIcon, Stamp, Stamp as StampIcon, Star, StarHalf, StarHalf as StarHalfIcon, Star as StarIcon, StarOff, StarOff as StarOffIcon, Sparkles as Stars, Sparkles as StarsIcon, StepBack, StepBack as StepBackIcon, StepForward, StepForward as StepForwardIcon, Stethoscope, Stethoscope as StethoscopeIcon, Sticker, Sticker as StickerIcon, StickyNote, StickyNote as StickyNoteIcon, Stone, Stone as StoneIcon, CircleStop as StopCircle, CircleStop as StopCircleIcon, Store, Store as StoreIcon, StretchHorizontal, StretchHorizontal as StretchHorizontalIcon, StretchVertical, StretchVertical as StretchVerticalIcon, Strikethrough, Strikethrough as StrikethroughIcon, Subscript, Subscript as SubscriptIcon, Captions as Subtitles, Captions as SubtitlesIcon, Sun, SunDim, SunDim as SunDimIcon, Sun as SunIcon, SunMedium, SunMedium as SunMediumIcon, SunMoon, SunMoon as SunMoonIcon, SunSnow, SunSnow as SunSnowIcon, Sunrise, Sunrise as SunriseIcon, Sunset, Sunset as SunsetIcon, Superscript, Superscript as SuperscriptIcon, SwatchBook, SwatchBook as SwatchBookIcon, SwissFranc, SwissFranc as SwissFrancIcon, SwitchCamera, SwitchCamera as SwitchCameraIcon, Sword, Sword as SwordIcon, Swords, Swords as SwordsIcon, Syringe, Syringe as SyringeIcon, Table, Table2, Table2 as Table2Icon, TableCellsMerge, TableCellsMerge as TableCellsMergeIcon, TableCellsSplit, TableCellsSplit as TableCellsSplitIcon, TableColumnsSplit, TableColumnsSplit as TableColumnsSplitIcon, Columns3Cog as TableConfig, Columns3Cog as TableConfigIcon, Table as TableIcon, TableOfContents, TableOfContents as TableOfContentsIcon, TableProperties, TableProperties as TablePropertiesIcon, TableRowsSplit, TableRowsSplit as TableRowsSplitIcon, Tablet, Tablet as TabletIcon, TabletSmartphone, TabletSmartphone as TabletSmartphoneIcon, Tablets, Tablets as TabletsIcon, Tag, Tag as TagIcon, Tags, Tags as TagsIcon, Tally1, Tally1 as Tally1Icon, Tally2, Tally2 as Tally2Icon, Tally3, Tally3 as Tally3Icon, Tally4, Tally4 as Tally4Icon, Tally5, Tally5 as Tally5Icon, Tangent, Tangent as TangentIcon, Target, Target as TargetIcon, Telescope, Telescope as TelescopeIcon, Tent, Tent as TentIcon, TentTree, TentTree as TentTreeIcon, Terminal, Terminal as TerminalIcon, SquareTerminal as TerminalSquare, SquareTerminal as TerminalSquareIcon, TestTube, TestTubeDiagonal as TestTube2, TestTubeDiagonal as TestTube2Icon, TestTubeDiagonal, TestTubeDiagonal as TestTubeDiagonalIcon, TestTube as TestTubeIcon, TestTubes, TestTubes as TestTubesIcon, TextAlignStart as Text, TextAlignCenter, TextAlignCenter as TextAlignCenterIcon, TextAlignEnd, TextAlignEnd as TextAlignEndIcon, TextAlignJustify, TextAlignJustify as TextAlignJustifyIcon, TextAlignStart, TextAlignStart as TextAlignStartIcon, TextCursor, TextCursor as TextCursorIcon, TextCursorInput, TextCursorInput as TextCursorInputIcon, TextAlignStart as TextIcon, TextInitial, TextInitial as TextInitialIcon, TextQuote, TextQuote as TextQuoteIcon, TextSearch, TextSearch as TextSearchIcon, SquareDashedText as TextSelect, SquareDashedText as TextSelectIcon, SquareDashedText as TextSelection, SquareDashedText as TextSelectionIcon, TextWrap, TextWrap as TextWrapIcon, Theater, Theater as TheaterIcon, Thermometer, Thermometer as ThermometerIcon, ThermometerSnowflake, ThermometerSnowflake as ThermometerSnowflakeIcon, ThermometerSun, ThermometerSun as ThermometerSunIcon, ThumbsDown, ThumbsDown as ThumbsDownIcon, ThumbsUp, ThumbsUp as ThumbsUpIcon, Ticket, TicketCheck, TicketCheck as TicketCheckIcon, Ticket as TicketIcon, TicketMinus, TicketMinus as TicketMinusIcon, TicketPercent, TicketPercent as TicketPercentIcon, TicketPlus, TicketPlus as TicketPlusIcon, TicketSlash, TicketSlash as TicketSlashIcon, TicketX, TicketX as TicketXIcon, Tickets, Tickets as TicketsIcon, TicketsPlane, TicketsPlane as TicketsPlaneIcon, Timeline, Timeline as TimelineIcon, Timer, Timer as TimerIcon, TimerOff, TimerOff as TimerOffIcon, TimerReset, TimerReset as TimerResetIcon, ToggleLeft, ToggleLeft as ToggleLeftIcon, ToggleRight, ToggleRight as ToggleRightIcon, Toilet, Toilet as ToiletIcon, ToolCase, ToolCase as ToolCaseIcon, Toolbox, Toolbox as ToolboxIcon, Tornado, Tornado as TornadoIcon, Torus, Torus as TorusIcon, Touchpad, Touchpad as TouchpadIcon, TouchpadOff, TouchpadOff as TouchpadOffIcon, TowelRack, TowelRack as TowelRackIcon, TowerControl, TowerControl as TowerControlIcon, ToyBrick, ToyBrick as ToyBrickIcon, Tractor, Tractor as TractorIcon, TrafficCone, TrafficCone as TrafficConeIcon, TramFront as Train, TrainFront, TrainFront as TrainFrontIcon, TrainFrontTunnel, TrainFrontTunnel as TrainFrontTunnelIcon, TramFront as TrainIcon, TrainTrack, TrainTrack as TrainTrackIcon, TramFront, TramFront as TramFrontIcon, Transgender, Transgender as TransgenderIcon, Trash, Trash2, Trash2 as Trash2Icon, Trash as TrashIcon, TreeDeciduous, TreeDeciduous as TreeDeciduousIcon, TreePalm, TreePalm as TreePalmIcon, TreePine, TreePine as TreePineIcon, Trees, Trees as TreesIcon, TrendingDown, TrendingDown as TrendingDownIcon, TrendingUp, TrendingUpDown, TrendingUpDown as TrendingUpDownIcon, TrendingUp as TrendingUpIcon, Triangle, TriangleAlert, TriangleAlert as TriangleAlertIcon, TriangleDashed, TriangleDashed as TriangleDashedIcon, Triangle as TriangleIcon, TriangleRight, TriangleRight as TriangleRightIcon, Trophy, Trophy as TrophyIcon, Truck, TruckElectric, TruckElectric as TruckElectricIcon, Truck as TruckIcon, TurkishLira, TurkishLira as TurkishLiraIcon, Turntable, Turntable as TurntableIcon, Turtle, Turtle as TurtleIcon, Tv, TvMinimal as Tv2, TvMinimal as Tv2Icon, Tv as TvIcon, TvMinimal, TvMinimal as TvMinimalIcon, TvMinimalPlay, TvMinimalPlay as TvMinimalPlayIcon, Type, Type as TypeIcon, TypeOutline, TypeOutline as TypeOutlineIcon, Umbrella, Umbrella as UmbrellaIcon, UmbrellaOff, UmbrellaOff as UmbrellaOffIcon, Underline, Underline as UnderlineIcon, Undo, Undo2, Undo2 as Undo2Icon, UndoDot, UndoDot as UndoDotIcon, Undo as UndoIcon, UnfoldHorizontal, UnfoldHorizontal as UnfoldHorizontalIcon, UnfoldVertical, UnfoldVertical as UnfoldVerticalIcon, Ungroup, Ungroup as UngroupIcon, University, University as UniversityIcon, Unlink, Unlink2, Unlink2 as Unlink2Icon, Unlink as UnlinkIcon, LockOpen as Unlock, LockOpen as UnlockIcon, LockKeyholeOpen as UnlockKeyhole, LockKeyholeOpen as UnlockKeyholeIcon, Unplug, Unplug as UnplugIcon, Upload, CloudUpload as UploadCloud, CloudUpload as UploadCloudIcon, Upload as UploadIcon, Usb, Usb as UsbIcon, User, UserRound as User2, UserRound as User2Icon, UserCheck, UserRoundCheck as UserCheck2, UserRoundCheck as UserCheck2Icon, UserCheck as UserCheckIcon, CircleUser as UserCircle, CircleUserRound as UserCircle2, CircleUserRound as UserCircle2Icon, CircleUser as UserCircleIcon, UserCog, UserRoundCog as UserCog2, UserRoundCog as UserCog2Icon, UserCog as UserCogIcon, User as UserIcon, UserKey, UserKey as UserKeyIcon, UserLock, UserLock as UserLockIcon, UserMinus, UserRoundMinus as UserMinus2, UserRoundMinus as UserMinus2Icon, UserMinus as UserMinusIcon, UserPen, UserPen as UserPenIcon, UserPlus, UserRoundPlus as UserPlus2, UserRoundPlus as UserPlus2Icon, UserPlus as UserPlusIcon, UserRound, UserRoundCheck, UserRoundCheck as UserRoundCheckIcon, UserRoundCog, UserRoundCog as UserRoundCogIcon, UserRound as UserRoundIcon, UserRoundKey, UserRoundKey as UserRoundKeyIcon, UserRoundMinus, UserRoundMinus as UserRoundMinusIcon, UserRoundPen, UserRoundPen as UserRoundPenIcon, UserRoundPlus, UserRoundPlus as UserRoundPlusIcon, UserRoundSearch, UserRoundSearch as UserRoundSearchIcon, UserRoundX, UserRoundX as UserRoundXIcon, UserSearch, UserSearch as UserSearchIcon, SquareUser as UserSquare, SquareUserRound as UserSquare2, SquareUserRound as UserSquare2Icon, SquareUser as UserSquareIcon, UserStar, UserStar as UserStarIcon, UserX, UserRoundX as UserX2, UserRoundX as UserX2Icon, UserX as UserXIcon, Users, UsersRound as Users2, UsersRound as Users2Icon, Users as UsersIcon, UsersRound, UsersRound as UsersRoundIcon, Utensils, UtensilsCrossed, UtensilsCrossed as UtensilsCrossedIcon, Utensils as UtensilsIcon, UtilityPole, UtilityPole as UtilityPoleIcon, Van, Van as VanIcon, Variable, Variable as VariableIcon, Vault, Vault as VaultIcon, VectorSquare, VectorSquare as VectorSquareIcon, Vegan, Vegan as VeganIcon, VenetianMask, VenetianMask as VenetianMaskIcon, Venus, VenusAndMars, VenusAndMars as VenusAndMarsIcon, Venus as VenusIcon, BadgeCheck as Verified, BadgeCheck as VerifiedIcon, Vibrate, Vibrate as VibrateIcon, VibrateOff, VibrateOff as VibrateOffIcon, Video, Video as VideoIcon, VideoOff, VideoOff as VideoOffIcon, Videotape, Videotape as VideotapeIcon, View, View as ViewIcon, Voicemail, Voicemail as VoicemailIcon, Volleyball, Volleyball as VolleyballIcon, Volume, Volume1, Volume1 as Volume1Icon, Volume2, Volume2 as Volume2Icon, Volume as VolumeIcon, VolumeOff, VolumeOff as VolumeOffIcon, VolumeX, VolumeX as VolumeXIcon, Vote, Vote as VoteIcon, Wallet, WalletMinimal as Wallet2, WalletMinimal as Wallet2Icon, WalletCards, WalletCards as WalletCardsIcon, Wallet as WalletIcon, WalletMinimal, WalletMinimal as WalletMinimalIcon, Wallpaper, Wallpaper as WallpaperIcon, Wand, WandSparkles as Wand2, WandSparkles as Wand2Icon, Wand as WandIcon, WandSparkles, WandSparkles as WandSparklesIcon, Warehouse, Warehouse as WarehouseIcon, WashingMachine, WashingMachine as WashingMachineIcon, Watch, Watch as WatchIcon, Waves, WavesArrowDown, WavesArrowDown as WavesArrowDownIcon, WavesArrowUp, WavesArrowUp as WavesArrowUpIcon, Waves as WavesIcon, WavesLadder, WavesLadder as WavesLadderIcon, Waypoints, Waypoints as WaypointsIcon, Webcam, Webcam as WebcamIcon, Webhook, Webhook as WebhookIcon, WebhookOff, WebhookOff as WebhookOffIcon, Weight, Weight as WeightIcon, WeightTilde, WeightTilde as WeightTildeIcon, Wheat, Wheat as WheatIcon, WheatOff, WheatOff as WheatOffIcon, WholeWord, WholeWord as WholeWordIcon, Wifi, WifiCog, WifiCog as WifiCogIcon, WifiHigh, WifiHigh as WifiHighIcon, Wifi as WifiIcon, WifiLow, WifiLow as WifiLowIcon, WifiOff, WifiOff as WifiOffIcon, WifiPen, WifiPen as WifiPenIcon, WifiSync, WifiSync as WifiSyncIcon, WifiZero, WifiZero as WifiZeroIcon, Wind, WindArrowDown, WindArrowDown as WindArrowDownIcon, Wind as WindIcon, Wine, Wine as WineIcon, WineOff, WineOff as WineOffIcon, Workflow, Workflow as WorkflowIcon, Worm, Worm as WormIcon, TextWrap as WrapText, TextWrap as WrapTextIcon, Wrench, Wrench as WrenchIcon, X, CircleX as XCircle, CircleX as XCircleIcon, X as XIcon, XLineTop, XLineTop as XLineTopIcon, OctagonX as XOctagon, OctagonX as XOctagonIcon, SquareX as XSquare, SquareX as XSquareIcon, Zap, Zap as ZapIcon, ZapOff, ZapOff as ZapOffIcon, ZodiacAquarius, ZodiacAquarius as ZodiacAquariusIcon, ZodiacAries, ZodiacAries as ZodiacAriesIcon, ZodiacCancer, ZodiacCancer as ZodiacCancerIcon, ZodiacCapricorn, ZodiacCapricorn as ZodiacCapricornIcon, ZodiacGemini, ZodiacGemini as ZodiacGeminiIcon, ZodiacLeo, ZodiacLeo as ZodiacLeoIcon, ZodiacLibra, ZodiacLibra as ZodiacLibraIcon, ZodiacOphiuchus, ZodiacOphiuchus as ZodiacOphiuchusIcon, ZodiacPisces, ZodiacPisces as ZodiacPiscesIcon, ZodiacSagittarius, ZodiacSagittarius as ZodiacSagittariusIcon, ZodiacScorpio, ZodiacScorpio as ZodiacScorpioIcon, ZodiacTaurus, ZodiacTaurus as ZodiacTaurusIcon, ZodiacVirgo, ZodiacVirgo as ZodiacVirgoIcon, ZoomIn, ZoomIn as ZoomInIcon, ZoomOut, ZoomOut as ZoomOutIcon, createLucideTaroIcon as createLucideIcon, useLucideContext };
