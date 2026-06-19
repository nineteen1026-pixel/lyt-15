import { defineStore } from 'pinia';
import { ref, computed, watch } from 'vue';
import type { Level, FoldState, Position, Room } from '../game/mapData';
import { levels, getLevelById } from '../game/levels';
import { computeFoldState, getEffectiveRoomId, getMirroredPosition, isOnFoldSide } from '../game/fold';
import { canReachEnd, findPath } from '../game/connectivity';
import { getRoomByPosition, getRoomById } from '../game/mapData';

export const useGameStore = defineStore('game', () => {
  const currentLevelId = ref<number>(1);
  const foldHistory = ref<FoldState[]>([]);
  const foldAnimationProgress = ref<number>(0);
  const isAnimating = ref<boolean>(false);
  const currentAnimatingFold = ref<FoldState | null>(null);
  const isUndoing = ref<boolean>(false);

  const playerPosition = ref<{ x: number; y: number } | null>(null);
  const playerAnimationProgress = ref<number>(0);
  const isPlayerMoving = ref<boolean>(false);
  const currentPathIndex = ref<number>(0);
  const highlightedPath = ref<string[]>([]);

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
    if (currentAnimatingFold.value && !isUndoing.value) {
      usedIds.add(currentAnimatingFold.value.foldLineId);
    }
    return gameMap.value.foldLines.filter(f => !usedIds.has(f.id));
  });

  const canUndo = computed(() => {
    if (isAnimating.value) return false;
    return foldHistory.value.length > 0;
  });

  const pathToEnd = computed(() => {
    if (!gameMap.value || !isWin.value) return null;
    return findPath(
      gameMap.value,
      gameMap.value.start,
      gameMap.value.end,
      foldHistory.value
    );
  });

  const activeFoldsForRender = computed(() => {
    const folds = [...foldHistory.value];
    if (currentAnimatingFold.value && !isUndoing.value) {
      folds.push(currentAnimatingFold.value);
    }
    return folds;
  });

  const animatingFoldForRender = computed(() => {
    if (!currentAnimatingFold.value) return null;
    if (isUndoing.value && foldHistory.value.length > 0) {
      return foldHistory.value[foldHistory.value.length - 1];
    }
    return currentAnimatingFold.value;
  });

  const animationProgressForRender = computed(() => {
    if (isUndoing.value) {
      return 1 - foldAnimationProgress.value;
    }
    return foldAnimationProgress.value;
  });

  function selectLevel(levelId: number) {
    currentLevelId.value = levelId;
    foldHistory.value = [];
    foldAnimationProgress.value = 0;
    isAnimating.value = false;
    currentAnimatingFold.value = null;
    isUndoing.value = false;
    resetPlayer();
  }

  function resetPlayer() {
    if (gameMap.value) {
      playerPosition.value = { ...gameMap.value.start };
    } else {
      playerPosition.value = null;
    }
    playerAnimationProgress.value = 0;
    isPlayerMoving.value = false;
    currentPathIndex.value = 0;
    highlightedPath.value = [];
  }

  watch(gameMap, () => {
    if (!isPlayerMoving.value) {
      resetPlayer();
    }
  }, { immediate: true });

  async function fold(foldLineId: string) {
    if (!gameMap.value || isAnimating.value || isPlayerMoving.value) return;

    const foldState = computeFoldState(gameMap.value, foldLineId);
    if (!foldState) return;

    isAnimating.value = true;
    isUndoing.value = false;
    currentAnimatingFold.value = foldState;
    foldAnimationProgress.value = 0;

    const animationDuration = 500;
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
    currentAnimatingFold.value = null;
    foldAnimationProgress.value = 0;
    isAnimating.value = false;

    if (isWin.value) {
      startPlayerWalk();
    }
  }

  async function undo() {
    if (foldHistory.value.length === 0 || isAnimating.value || isPlayerMoving.value) return;

    isAnimating.value = true;
    isUndoing.value = true;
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

    foldHistory.value.pop();
    isUndoing.value = false;
    foldAnimationProgress.value = 0;
    isAnimating.value = false;
    resetPlayer();
  }

  function reset() {
    foldHistory.value = [];
    foldAnimationProgress.value = 0;
    isAnimating.value = false;
    currentAnimatingFold.value = null;
    isUndoing.value = false;
    resetPlayer();
  }

  async function startPlayerWalk() {
    if (!gameMap.value || !pathToEnd.value || pathToEnd.value.length < 2) return;

    isPlayerMoving.value = true;
    highlightedPath.value = [...pathToEnd.value];
    currentPathIndex.value = 0;

    const stepDuration = 300;
    const pauseDuration = 100;

    for (let i = 0; i < pathToEnd.value.length - 1; i++) {
      currentPathIndex.value = i;
      const fromRoom = getRoomById(gameMap.value, pathToEnd.value[i]);
      const toRoom = getRoomById(gameMap.value, pathToEnd.value[i + 1]);
      if (!fromRoom || !toRoom) continue;

      playerPosition.value = { x: fromRoom.x, y: fromRoom.y };
      playerAnimationProgress.value = 0;

      const startTime = Date.now();

      await new Promise<void>((resolve) => {
        const animate = () => {
          const elapsed = Date.now() - startTime;
          const progress = Math.min(elapsed / stepDuration, 1);
          playerAnimationProgress.value = easeInOutCubic(progress);

          if (progress < 1) {
            requestAnimationFrame(animate);
          } else {
            resolve();
          }
        };
        requestAnimationFrame(animate);
      });

      await new Promise(resolve => setTimeout(resolve, pauseDuration));
    }

    if (pathToEnd.value.length > 0) {
      const lastRoom = getRoomById(gameMap.value, pathToEnd.value[pathToEnd.value.length - 1]);
      if (lastRoom) {
        playerPosition.value = { x: lastRoom.x, y: lastRoom.y };
      }
    }

    currentPathIndex.value = pathToEnd.value.length - 1;
    playerAnimationProgress.value = 0;
    isPlayerMoving.value = false;
  }

  function getCurrentPlayerPosition(): { x: number; y: number } | null {
    if (!gameMap.value || !pathToEnd.value || !isPlayerMoving.value) {
      return playerPosition.value;
    }

    const idx = currentPathIndex.value;
    if (idx >= pathToEnd.value.length - 1) {
      return playerPosition.value;
    }

    const fromRoom = getRoomById(gameMap.value, pathToEnd.value[idx]);
    const toRoom = getRoomById(gameMap.value, pathToEnd.value[idx + 1]);

    if (!fromRoom || !toRoom) return playerPosition.value;

    const progress = playerAnimationProgress.value;
    return {
      x: fromRoom.x + (toRoom.x - fromRoom.x) * progress,
      y: fromRoom.y + (toRoom.y - fromRoom.y) * progress
    };
  }

  function easeOutCubic(t: number): number {
    return 1 - Math.pow(1 - t, 3);
  }

  function easeInOutCubic(t: number): number {
    return t < 0.5
      ? 4 * t * t * t
      : 1 - Math.pow(-2 * t + 2, 3) / 2;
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
    currentAnimatingFold,
    isUndoing,
    activeFoldsForRender,
    animatingFoldForRender,
    animationProgressForRender,
    playerPosition,
    playerAnimationProgress,
    isPlayerMoving,
    currentPathIndex,
    highlightedPath,
    selectLevel,
    fold,
    undo,
    reset,
    startPlayerWalk,
    getCurrentPlayerPosition
  };
});
