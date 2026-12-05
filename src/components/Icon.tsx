"use client";

import {
  PillIcon, HeartIcon, DropIcon, CalendarBlankIcon, BellIcon, UserIcon, UsersIcon, ChatCircleIcon,
  ChartLineIcon, MapPinIcon, StethoscopeIcon, FirstAidIcon, BrainIcon, BabyIcon, MoonIcon,
  PersonSimpleWalkIcon, ThermometerIcon, SyringeIcon, HospitalIcon, PhoneIcon, ClockIcon, CheckIcon,
  WarningIcon, InfoIcon, StarIcon, HouseIcon, ListBulletsIcon, GearSixIcon, CameraIcon, ScanIcon,
  WheelchairIcon, EyeIcon, WindIcon, ToothIcon, CarrotIcon, PersonSimpleRunIcon, DropHalfIcon,
  BookOpenIcon, ShieldCheckIcon, SmileyIcon, SunIcon, CarIcon, AmbulanceIcon, ClipboardTextIcon,
  FlaskIcon, DnaIcon, VirusIcon, BandaidsIcon, HeartbeatIcon, ScalesIcon, BedIcon, TranslateIcon,
  MicrophoneIcon, VideoCameraIcon, FileTextIcon, LockIcon, MagnifyingGlassIcon, PlusIcon, MosqueIcon,
  type Icon as PhIcon, type IconWeight,
} from "@phosphor-icons/react";
import type { IconName } from "@/lib/spec";

const MAP: Record<IconName, PhIcon> = {
  pill: PillIcon, heart: HeartIcon, drop: DropIcon, calendar: CalendarBlankIcon, bell: BellIcon,
  user: UserIcon, users: UsersIcon, chat: ChatCircleIcon, chart: ChartLineIcon, pin: MapPinIcon,
  stethoscope: StethoscopeIcon, firstaid: FirstAidIcon, brain: BrainIcon, baby: BabyIcon, moon: MoonIcon,
  walk: PersonSimpleWalkIcon, thermometer: ThermometerIcon, syringe: SyringeIcon, hospital: HospitalIcon,
  phone: PhoneIcon, clock: ClockIcon, check: CheckIcon, warning: WarningIcon, info: InfoIcon,
  star: StarIcon, home: HouseIcon, list: ListBulletsIcon, gear: GearSixIcon, camera: CameraIcon,
  scan: ScanIcon, wheelchair: WheelchairIcon, eye: EyeIcon, lungs: WindIcon, tooth: ToothIcon,
  apple: CarrotIcon, run: PersonSimpleRunIcon, water: DropHalfIcon, book: BookOpenIcon,
  shield: ShieldCheckIcon, smile: SmileyIcon, sun: SunIcon, car: CarIcon, ambulance: AmbulanceIcon,
  clipboard: ClipboardTextIcon, flask: FlaskIcon, dna: DnaIcon, virus: VirusIcon, bandaids: BandaidsIcon,
  heartbeat: HeartbeatIcon, scales: ScalesIcon, bed: BedIcon, translate: TranslateIcon,
  microphone: MicrophoneIcon, video: VideoCameraIcon, file: FileTextIcon, lock: LockIcon,
  search: MagnifyingGlassIcon, plus: PlusIcon, kaaba: MosqueIcon,
};

export function Icon({
  name,
  size = 20,
  weight = "regular",
  className,
}: {
  name: IconName;
  size?: number;
  weight?: IconWeight;
  className?: string;
}) {
  const C = MAP[name] ?? HeartIcon;
  return <C size={size} weight={weight} className={className} aria-hidden="true" />;
}
