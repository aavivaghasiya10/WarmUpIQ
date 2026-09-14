"use client";

import {
  Check,
  ChevronsUpDown,
  Dumbbell,
  Flame,
  Gauge,
  ShieldAlert,
  Timer,
} from "lucide-react";
import { useState } from "react";
import { Button } from "~/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "~/components/ui/command";
import { Label } from "~/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "~/components/ui/popover";
import { Slider } from "~/components/ui/slider";
import { Textarea } from "~/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "~/components/ui/toggle-group";
import { cn } from "~/lib/utils";
import {
  BODY_FOCUS_VALUES,
  type BodyFocus,
  EQUIPMENT_GROUPS,
  type Equipment,
  INJURY_NOTES_MAX_LENGTH,
  type RoutineRequestInput,
  SESSION_MINUTES_MAX,
  SESSION_MINUTES_MIN,
  SESSION_MINUTES_STEP,
  type Sport,
} from "~/lib/warmup/schema";

const BODY_FOCUS_LABELS: Record<BodyFocus, string> = {
  legs: "Lower Body",
  upper: "Upper Body",
  core_spine: "Core & Spine",
  full_body: "Full Body",
};

const INTENSITY_LABELS = ["Easy", "Light", "Moderate", "Hard", "Max"] as const;

const EQUIPMENT_LABELS: Record<Equipment, string> = {
  resistance_band: "Resistance Band",
  dumbbells: "Dumbbells",
  kettlebell: "Kettlebell",
  medicine_ball: "Medicine Ball",
  foam_roller: "Foam Roller",
  jump_rope: "Jump Rope",
  cones: "Cones",
  agility_ladder: "Agility Ladder",
  barbell: "Barbell",
  stability_ball: "Stability Ball",
  bench_step: "Bench or Step",
  pull_up_bar: "Pull-Up Bar",
  doorway: "Doorway",
  wall: "Clear Wall",
};

export function SetupForm({
  sports,
  onSubmit,
  error,
}: {
  sports: Sport[];
  onSubmit: (request: RoutineRequestInput) => void;
  error: string | null;
}) {
  const [sportId, setSportId] = useState<string | undefined>(undefined);
  const [sportPickerOpen, setSportPickerOpen] = useState(false);
  const [bodyFocus, setBodyFocus] = useState<BodyFocus>("full_body");
  const [sessionMinutes, setSessionMinutes] = useState<number>(10);
  const [intensity, setIntensity] = useState<number>(3);
  const [injuryNotes, setInjuryNotes] = useState("");
  const [equipment, setEquipment] = useState<Equipment[]>([]);

  const selectedSport = sports.find((sport) => sport.id === sportId);

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!sportId) return;

    onSubmit({
      sportId,
      bodyFocus,
      sessionMinutes,
      intensity,
      equipment,
      injuryNotes: injuryNotes.trim() || undefined,
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto flex w-full max-w-lg flex-col gap-6 p-6"
    >
      <div className="flex flex-col items-center gap-2 text-center">
        <div className="flex size-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
          <Flame className="size-6" />
        </div>
        <h1 className="text-3xl font-bold tracking-tight">WarmUpIQ</h1>
        <p className="text-muted-foreground text-sm">
          A personalized warm-up, ready in seconds.
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="sport-picker" className="flex items-center gap-1.5">
          <Flame className="size-4 text-primary" />
          Sport
        </Label>
        <Popover open={sportPickerOpen} onOpenChange={setSportPickerOpen}>
          <PopoverTrigger asChild>
            <Button
              id="sport-picker"
              type="button"
              variant="outline"
              className={cn(
                "w-full justify-between",
                selectedSport
                  ? "border-primary bg-primary/12 font-semibold text-primary"
                  : "font-normal text-muted-foreground",
              )}
            >
              {selectedSport ? selectedSport.name : "Search for your sport..."}
              <ChevronsUpDown className="opacity-50" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
            <Command>
              <CommandInput placeholder="Search sports..." />
              <CommandList>
                <CommandEmpty>No sport found.</CommandEmpty>
                <CommandGroup>
                  {sports.map((sport) => (
                    <CommandItem
                      key={sport.id}
                      value={sport.name}
                      onSelect={() => {
                        setSportId(sport.id);
                        setSportPickerOpen(false);
                      }}
                    >
                      <Check
                        className={cn(
                          "text-primary",
                          sport.id === sportId ? "opacity-100" : "opacity-0",
                        )}
                      />
                      <span
                        className={cn(
                          sport.id === sportId && "font-semibold text-primary",
                        )}
                      >
                        {sport.name}
                      </span>
                    </CommandItem>
                  ))}
                </CommandGroup>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>
      </div>

      <div className="flex flex-col gap-2">
        <Label>Body Focus</Label>
        <ToggleGroup
          type="single"
          variant="outline"
          spacing={2}
          value={bodyFocus}
          onValueChange={(value) => value && setBodyFocus(value as BodyFocus)}
          className="grid w-full grid-cols-2 gap-2 sm:grid-cols-4"
        >
          {BODY_FOCUS_VALUES.map((focus) => (
            <ToggleGroupItem
              key={focus}
              value={focus}
              className="h-auto min-w-0 flex-1 whitespace-normal py-2 text-center text-xs leading-tight sm:text-sm"
            >
              {BODY_FOCUS_LABELS[focus]}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="session-length" className="flex items-center gap-1.5">
            <Timer className="size-4 text-teal" />
            Session Length
          </Label>
          <span className="text-muted-foreground text-sm">
            {sessionMinutes} minutes
          </span>
        </div>
        <Slider
          id="session-length"
          min={SESSION_MINUTES_MIN}
          max={SESSION_MINUTES_MAX}
          step={SESSION_MINUTES_STEP}
          value={[sessionMinutes]}
          onValueChange={([value]) =>
            value !== undefined && setSessionMinutes(value)
          }
        />
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="intensity" className="flex items-center gap-1.5">
            <Gauge className="size-4 text-amber-foreground" />
            Intensity
          </Label>
          <span className="text-muted-foreground text-sm">
            {INTENSITY_LABELS[intensity - 1]} · {intensity} / 5
          </span>
        </div>
        <Slider
          id="intensity"
          min={1}
          max={5}
          step={1}
          value={[intensity]}
          onValueChange={([value]) =>
            value !== undefined && setIntensity(value)
          }
        />
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-3">
          <Label className="flex items-center gap-1.5">
            <Dumbbell className="size-4 text-primary" />
            Equipment
          </Label>
          <span className="text-muted-foreground text-xs">
            {equipment.length === 0
              ? "Bodyweight only"
              : `${equipment.length} selected`}
          </span>
        </div>
        <p className="text-muted-foreground text-xs">
          Tick only what you actually have — anything you leave off is never
          used. Leave it all off for a warm-up that needs nothing but the floor.
        </p>
        {/* Grouped rather than one wall of checkboxes: three short lists are
            quicker to scan than eleven items in a grid, and "Around you" is
            where a bench, a doorframe and a wall belong — they are equipment
            as far as the generator is concerned, but nobody thinks of them
            as kit. */}
        <div className="flex flex-col gap-3">
          {EQUIPMENT_GROUPS.map((group) => (
            <div key={group.label} className="flex flex-col gap-1.5">
              <p className="eyebrow text-muted-foreground">{group.label}</p>
              <ToggleGroup
                type="multiple"
                variant="outline"
                spacing={2}
                value={equipment}
                onValueChange={(value) => setEquipment(value as Equipment[])}
                className="grid w-full grid-cols-2 gap-2 sm:grid-cols-4"
              >
                {group.items.map((item) => (
                  <ToggleGroupItem
                    key={item}
                    value={item}
                    className="h-auto min-w-0 flex-1 justify-start gap-2 whitespace-normal py-2 text-left text-xs leading-tight sm:text-sm"
                  >
                    <span
                      aria-hidden
                      className={cn(
                        "flex size-4 shrink-0 items-center justify-center rounded-[4px] border transition-colors",
                        equipment.includes(item)
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-input",
                      )}
                    >
                      {equipment.includes(item) && <Check className="size-3" />}
                    </span>
                    {EQUIPMENT_LABELS[item]}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="injury-notes" className="flex items-center gap-1.5">
          <ShieldAlert className="size-4 text-secondary-foreground" />
          Past or Current Injuries (optional)
        </Label>
        <p className="text-muted-foreground text-xs">
          Anything we should work around? Write it however you like — for
          example &ldquo;some pain in my left calf&rdquo;.
        </p>
        <Textarea
          id="injury-notes"
          value={injuryNotes}
          onChange={(event) => setInjuryNotes(event.target.value)}
          maxLength={INJURY_NOTES_MAX_LENGTH}
          rows={3}
          placeholder="e.g. previous shoulder injury, right knee sometimes bothers me"
        />
      </div>

      {error && <p className="text-destructive text-sm">{error}</p>}

      <Button type="submit" size="lg" disabled={!sportId}>
        Generate My Warm-Up
      </Button>
    </form>
  );
}
