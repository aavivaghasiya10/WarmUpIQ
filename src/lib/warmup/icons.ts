import {
  Activity,
  ArrowLeftRight,
  ArrowUpDown,
  ChevronsUp,
  CircleDot,
  Dumbbell,
  Flame,
  Footprints,
  HeartPulse,
  type LucideIcon,
  Move,
  PersonStanding,
  RefreshCw,
  Repeat,
  RotateCw,
  Shuffle,
  Timer,
  TrendingUp,
  Waves,
  Wind,
  Zap,
} from "lucide-react";

export const EXERCISE_ICONS = {
  PersonStanding,
  Zap,
  Move,
  RotateCw,
  ArrowUpDown,
  Footprints,
  Dumbbell,
  Activity,
  Wind,
  Timer,
  ArrowLeftRight,
  CircleDot,
  Waves,
  TrendingUp,
  Repeat,
  Flame,
  HeartPulse,
  Shuffle,
  ChevronsUp,
  RefreshCw,
} satisfies Record<string, LucideIcon>;

export type ExerciseIconName = keyof typeof EXERCISE_ICONS;

export const EXERCISE_ICON_NAMES = Object.keys(
  EXERCISE_ICONS,
) as ExerciseIconName[];

const DEFAULT_ICON: ExerciseIconName = "Activity";

export function isExerciseIconName(value: string): value is ExerciseIconName {
  return value in EXERCISE_ICONS;
}

export function resolveExerciseIcon(name: string): LucideIcon {
  return isExerciseIconName(name)
    ? EXERCISE_ICONS[name]
    : EXERCISE_ICONS[DEFAULT_ICON];
}
