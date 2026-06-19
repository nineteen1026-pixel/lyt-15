import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type { Level, FoldState, Position } from '../game/mapData';
import { levels, getLevelById } from '../game/levels';
import { computeFoldState } from '../game/fold';
import { canReachEnd, findPath } from '../game/connectivity';
import { getRoomByPosition } from '../game/mapData';

export const useGameStore = defineStore('game', () => {
  const currentLevelId = ref<number>(1);
  const foldHistory = ref<FoldState[]>([]);
  const foldAnimationProgress = ref<number>(1);
  const isAnimating = ref<boolean>(false);

  const currentLevel = computed<Level | undefined>(() => {
    return getLevelById(currentLevelId.value);
  });

  const gameMap = computed(() => {
    return currentLevel.value?.map;
  });

  const foldCount = computed(() => foldHistory.value.length);

  const isWin = computed(() => {
    if (!gameMap.value) return false;
    return canReachEnd(gameMap.value, foldHistory.value);
  });

  const availableFoldLines = computed(() => {
    if (!gameMap.value) return [];
    const usedIds = new Set(foldHistory.value.map(f => f.foldLineId));
    return gameMap.value.foldLines.filter(f => !usedIds.has(f.id));
  });

  const canUndo = computed(() => foldHistory.value.length > 0);

  const pathToEnd = computed(() => {
    if (!gameMap.value || !isWin.value) return null;
    return findPath(
      gameMap.value,
      gameMap.value.start,
      gameMap.value.end,
      foldHistory.value
    );
  });

  function selectLevel(levelId: number) {
    currentLevelId.value = levelId;
    foldHistory.value = [];
    foldAnimationProgress.value = 1;
    isAnimating.value = false;
  }

  async function fold(foldLineId: string) {
    if (!gameMap.value || isAnimating.value) return;

    const foldState = computeFoldState(gameMap.value, foldLineId);
    if (!foldState) return;

    isAnimating.value = true;
    foldAnimationProgress.value = 0;

    const animationDuration = 400;
    const startTime = Date.now();

    await new Promise<void>((resolve) => {
      const animate = () => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / animationDuration, 1);
        foldAnimationProgress.value = easeOutCubic(progress);

        if (progress < 1) {
          requestAnimationFrame(animate);
        } else {
          resolve();
        }
      };
      requestAnimationFrame(animate);
    });

    foldHistory.value.push(foldState);
    foldAnimationProgress.value = 1;
    isAnimating.value = false;
  }

  function undo() {
    if (foldHistory.value.length === 0 || isAnimating.value) return;
    foldHistory.value.pop();
  }

  function reset() {
    foldHistory.value = [];
    foldAnimationProgress.value = 1;
    isAnimating.value = false;
  }

  function easeOutCubic(t: number): number {
    return 1 - Math.pow(1 - t, 3);
  }

  return {
    currentLevelId,
    currentLevel,
    gameMap,
    foldHistory,
    foldCount,
    isWin,
    availableFoldLines,
    canUndo,
    pathToEnd,
    foldAnimationProgress,
    isAnimating,
    selectLevel,
    fold,
    undo,
    reset
  };
});
