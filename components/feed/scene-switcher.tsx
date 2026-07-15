"use client";

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { SCENE_CARDS, SCENE_ORDER, type SceneId } from "@/lib/mock-data";

interface SceneSwitcherProps {
  value: SceneId;
  onValueChange: (scene: SceneId) => void;
}

export function SceneSwitcher({ value, onValueChange }: SceneSwitcherProps) {
  return (
    <div className="hide-scrollbar overflow-x-auto px-3 touch-pan-x">
      <ToggleGroup
        aria-label="切换模拟场景"
        value={[value]}
        onValueChange={(values) => {
          const next = values[0] as SceneId | undefined;
          if (next) onValueChange(next);
        }}
        variant="outline"
        size="sm"
        spacing={1}
        className="w-max rounded-full bg-black/35 p-1 backdrop-blur-xl"
      >
        {SCENE_ORDER.map((id) => (
          <ToggleGroupItem
            key={id}
            value={id}
            aria-label={SCENE_CARDS[id].chip}
            className="rounded-full border-white/10 bg-white/5 px-2 text-[10px] text-white/65 data-[state=on]:bg-white/18 data-[state=on]:text-white"
          >
            {SCENE_CARDS[id].chip}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  );
}

