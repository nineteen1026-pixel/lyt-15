<script setup lang="ts">
import { computed, ref, watch, onMounted } from 'vue';
import { useGameStore } from '@/stores/game';
import { getMirroredPosition, isOnFoldSide } from '@/game/fold';
import type { Room, FoldLine, FoldState } from '@/game/mapData';
import { getRoomId, getRoomById } from '@/game/mapData';

const gameStore = useGameStore();
const CELL_SIZE = 80;
const WALL_THICKNESS = 4;
const FOLD_HIT_AREA = 24;

const boardWidth = computed(() => {
  if (!gameStore.gameMap) return 0;
  return gameStore.gameMap.width * CELL_SIZE;
});

const boardHeight = computed(() => {
  if (!gameStore.gameMap) return 0;
  return gameStore.gameMap.height * CELL_SIZE;
});

const rooms = computed(() => {
  return gameStore.gameMap?.rooms || [];
});

const foldLines = computed(() => {
  return gameStore.gameMap?.foldLines || [];
});

const startPos = computed(() => {
  return gameStore.gameMap?.start;
});

const endPos = computed(() => {
  return gameStore.gameMap?.end;
});

function isStartRoom(room: Room): boolean {
  return startPos.value?.x === room.x && startPos.value?.y === room.y;
}

function isEndRoom(room: Room): boolean {
  return endPos.value?.x === room.x && endPos.value?.y === room.y;
}

function isRoomInPath(room: Room): boolean {
  return gameStore.highlightedPath.includes(room.id);
}

function getRoomTransform(room: Room): string {
  let tx = room.x * CELL_SIZE;
  let ty = room.y * CELL_SIZE;

  for (const fold of gameStore.foldHistory) {
    const foldLine = gameStore.gameMap?.foldLines.find(f => f.id === fold.foldLineId);
    if (!foldLine) continue;
    if (isOnFoldSide(room.x, room.y, foldLine)) {
      const mirrored = getMirroredPosition(room.x, room.y, foldLine);
      tx += (mirrored.x - room.x) * CELL_SIZE;
      ty += (mirrored.y - room.y) * CELL_SIZE;
    }
  }

  if (gameStore.animatingFoldForRender && gameStore.isAnimating) {
    const animFold = gameStore.animatingFoldForRender;
    const foldLine = gameStore.gameMap?.foldLines.find(f => f.id === animFold.foldLineId);
    if (foldLine && isOnFoldSide(room.x, room.y, foldLine)) {
      const mirrored = getMirroredPosition(room.x, room.y, foldLine);
      const progress = gameStore.animationProgressForRender;
      tx += (mirrored.x - room.x) * CELL_SIZE * progress;
      ty += (mirrored.y - room.y) * CELL_SIZE * progress;
    }
  }

  return `translate(${tx}px, ${ty}px)`;
}

function getRoomStyle(room: Room) {
  return {
    width: `${CELL_SIZE}px`,
    height: `${CELL_SIZE}px`,
    transform: getRoomTransform(room)
  };
}

function isRoomFolded(room: Room): boolean {
  for (const fold of gameStore.foldHistory) {
    if (fold.foldedRooms.has(room.id)) {
      return true;
    }
  }
  if (gameStore.animatingFoldForRender && gameStore.isAnimating && !gameStore.isUndoing) {
    if (gameStore.animatingFoldForRender.foldedRooms.has(room.id)) {
      return true;
    }
  }
  return false;
}

function getFoldLineStyle(foldLine: FoldLine) {
  if (foldLine.direction === 'horizontal') {
    return {
      left: 0,
      top: `${(foldLine.position + 1) * CELL_SIZE - FOLD_HIT_AREA / 2}px`,
      width: `${boardWidth.value}px`,
      height: `${FOLD_HIT_AREA}px`
    };
  } else {
    return {
      left: `${(foldLine.position + 1) * CELL_SIZE - FOLD_HIT_AREA / 2}px`,
      top: 0,
      width: `${FOLD_HIT_AREA}px`,
      height: `${boardHeight.value}px`
    };
  }
}

function getFoldLineInnerStyle(foldLine: FoldLine) {
  if (foldLine.direction === 'horizontal') {
    return {
      left: 0,
      top: `${FOLD_HIT_AREA / 2 - WALL_THICKNESS / 2}px`,
      width: '100%',
      height: `${WALL_THICKNESS}px`
    };
  } else {
    return {
      left: `${FOLD_HIT_AREA / 2 - WALL_THICKNESS / 2}px`,
      top: 0,
      width: `${WALL_THICKNESS}px`,
      height: '100%'
    };
  }
}

function isFoldLineAvailable(foldLine: FoldLine): boolean {
  return gameStore.availableFoldLines.some(f => f.id === foldLine.id);
}

function isFoldLineUsed(foldLine: FoldLine): boolean {
  return gameStore.foldHistory.some(f => f.foldLineId === foldLine.id);
}

function handleFoldClick(foldLine: FoldLine) {
  if (isFoldLineAvailable(foldLine) && !gameStore.isAnimating && !gameStore.isPlayerMoving) {
    gameStore.fold(foldLine.id);
  }
}

function getWallClasses(room: Room) {
  return {
    'wall-top': room.walls.top,
    'wall-right': room.walls.right,
    'wall-bottom': room.walls.bottom,
    'wall-left': room.walls.left
  };
}

const playerPositionStyle = computed(() => {
  const pos = gameStore.getCurrentPlayerPosition();
  if (!pos) return { display: 'none' };

  let px = pos.x * CELL_SIZE + CELL_SIZE / 2;
  let py = pos.y * CELL_SIZE + CELL_SIZE / 2;

  for (const fold of gameStore.foldHistory) {
    const foldLine = gameStore.gameMap?.foldLines.find(f => f.id === fold.foldLineId);
    if (!foldLine) continue;
    if (isOnFoldSide(pos.x, pos.y, foldLine)) {
      const mirrored = getMirroredPosition(pos.x, pos.y, foldLine);
      px += (mirrored.x - pos.x) * CELL_SIZE;
      py += (mirrored.y - pos.y) * CELL_SIZE;
    }
  }

  if (gameStore.animatingFoldForRender && gameStore.isAnimating) {
    const animFold = gameStore.animatingFoldForRender;
    const foldLine = gameStore.gameMap?.foldLines.find(f => f.id === animFold.foldLineId);
    if (foldLine && isOnFoldSide(pos.x, pos.y, foldLine)) {
      const mirrored = getMirroredPosition(pos.x, pos.y, foldLine);
      const progress = gameStore.animationProgressForRender;
      px += (mirrored.x - pos.x) * CELL_SIZE * progress;
      py += (mirrored.y - pos.y) * CELL_SIZE * progress;
    }
  }

  return {
    left: `${px}px`,
    top: `${py}px`,
    transform: 'translate(-50%, -50%)'
  };
});

const pathLines = computed(() => {
  if (!gameStore.gameMap || gameStore.highlightedPath.length < 2) return [];

  const lines: { x1: number; y1: number; x2: number; y2: number; key: string }[] = [];

  for (let i = 0; i < gameStore.highlightedPath.length - 1; i++) {
    const roomA = getRoomById(gameStore.gameMap, gameStore.highlightedPath[i]);
    const roomB = getRoomById(gameStore.gameMap, gameStore.highlightedPath[i + 1]);

    if (!roomA || !roomB) continue;

    let ax = roomA.x * CELL_SIZE + CELL_SIZE / 2;
    let ay = roomA.y * CELL_SIZE + CELL_SIZE / 2;
    let bx = roomB.x * CELL_SIZE + CELL_SIZE / 2;
    let by = roomB.y * CELL_SIZE + CELL_SIZE / 2;

    for (const fold of gameStore.foldHistory) {
      const foldLine = gameStore.gameMap?.foldLines.find(f => f.id === fold.foldLineId);
      if (!foldLine) continue;

      if (isOnFoldSide(roomA.x, roomA.y, foldLine)) {
        const mirroredA = getMirroredPosition(roomA.x, roomA.y, foldLine);
        ax += (mirroredA.x - roomA.x) * CELL_SIZE;
        ay += (mirroredA.y - roomA.y) * CELL_SIZE;
      }
      if (isOnFoldSide(roomB.x, roomB.y, foldLine)) {
        const mirroredB = getMirroredPosition(roomB.x, roomB.y, foldLine);
        bx += (mirroredB.x - roomB.x) * CELL_SIZE;
        by += (mirroredB.y - roomB.y) * CELL_SIZE;
      }
    }

    lines.push({ x1: ax, y1: ay, x2: bx, y2: by, key: `path-${i}` });
  }

  return lines;
});
</script>

<template>
  <div class="game-board-container">
    <div 
      class="game-board"
      :style="{
        width: boardWidth + 'px',
        height: boardHeight + 'px'
      }"
    >
      <svg class="path-svg" :width="boardWidth" :height="boardHeight">
        <line
          v-for="line in pathLines"
          :key="line.key"
          :x1="line.x1"
          :y1="line.y1"
          :x2="line.x2"
          :y2="line.y2"
          class="path-line"
          stroke="#fbbf24"
          stroke-width="4"
          stroke-linecap="round"
          stroke-dasharray="8 4"
        />
      </svg>

      <div
        v-for="room in rooms"
        :key="room.id"
        class="room"
        :class="{
          'room-start': isStartRoom(room),
          'room-end': isEndRoom(room),
          'room-folded': isRoomFolded(room),
          'room-in-path': isRoomInPath(room)
        }"
        :style="getRoomStyle(room)"
      >
        <div 
          class="room-inner"
          :class="getWallClasses(room)"
        >
          <div v-if="isEndRoom(room)" class="exit">
            <div class="exit-icon">🚪</div>
          </div>
        </div>
      </div>

      <div
        v-for="foldLine in foldLines"
        :key="foldLine.id"
        class="fold-line"
        :class="{
          'fold-line-available': isFoldLineAvailable(foldLine),
          'fold-line-used': isFoldLineUsed(foldLine),
          'fold-line-disabled': gameStore.isAnimating || gameStore.isPlayerMoving,
          'fold-line-horizontal': foldLine.direction === 'horizontal',
          'fold-line-vertical': foldLine.direction === 'vertical'
        }"
        :style="getFoldLineStyle(foldLine)"
        @click="handleFoldClick(foldLine)"
      >
        <div 
          class="fold-line-inner"
          :class="{
            'fold-line-inner-horizontal': foldLine.direction === 'horizontal',
            'fold-line-inner-vertical': foldLine.direction === 'vertical'
          }"
          :style="getFoldLineInnerStyle(foldLine)"
        >
          <div 
            v-if="isFoldLineAvailable(foldLine)" 
            class="fold-label"
            :class="{
              'fold-label-horizontal': foldLine.direction === 'horizontal',
              'fold-label-vertical': foldLine.direction === 'vertical'
            }"
          >
            折
          </div>
        </div>
      </div>

      <div class="player" :style="playerPositionStyle">
        <div class="player-dot"></div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.game-board-container {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 2rem;
}

.game-board {
  position: relative;
  background: linear-gradient(135deg, #1e3a5f 0%, #0f2744 100%);
  border-radius: 12px;
  box-shadow: 
    0 25px 50px -12px rgba(0, 0, 0, 0.5),
    inset 0 1px 0 rgba(255, 255, 255, 0.1);
  overflow: hidden;
}

.path-svg {
  position: absolute;
  top: 0;
  left: 0;
  pointer-events: none;
  z-index: 3;
}

.path-line {
  animation: pathGlow 1.5s ease-in-out infinite;
}

@keyframes pathGlow {
  0%, 100% {
    opacity: 0.6;
    filter: drop-shadow(0 0 4px rgba(251, 191, 36, 0.5));
  }
  50% {
    opacity: 1;
    filter: drop-shadow(0 0 12px rgba(251, 191, 36, 0.8));
  }
}

.room {
  position: absolute;
  top: 0;
  left: 0;
  box-sizing: border-box;
  z-index: 1;
}

.room-inner {
  position: absolute;
  top: 2px;
  left: 2px;
  right: 2px;
  bottom: 2px;
  background: linear-gradient(145deg, #3b82f6 0%, #1d4ed8 100%);
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: inset 0 2px 4px rgba(255, 255, 255, 0.2);
  transition: box-shadow 0.3s ease;
}

.room-in-path .room-inner {
  box-shadow: 
    inset 0 2px 4px rgba(255, 255, 255, 0.2),
    0 0 20px rgba(251, 191, 36, 0.4);
}

.wall-top::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: #1f2937;
  border-radius: 2px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
}

.wall-bottom::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: #1f2937;
  border-radius: 2px;
  box-shadow: 0 -2px 4px rgba(0, 0, 0, 0.3);
}

.wall-left {
  box-shadow: 
    inset 4px 0 0 #1f2937,
    inset 0 2px 4px rgba(255, 255, 255, 0.2);
}

.wall-right {
  box-shadow: 
    inset -4px 0 0 #1f2937,
    inset 0 2px 4px rgba(255, 255, 255, 0.2);
}

.wall-left.wall-right {
  box-shadow: 
    inset 4px 0 0 #1f2937,
    inset -4px 0 0 #1f2937,
    inset 0 2px 4px rgba(255, 255, 255, 0.2);
}

.room-start .room-inner {
  background: linear-gradient(145deg, #22c55e 0%, #15803d 100%);
}

.room-end .room-inner {
  background: linear-gradient(145deg, #f59e0b 0%, #d97706 100%);
}

.room-folded .room-inner {
  opacity: 0.6;
  filter: brightness(0.8);
}

.player {
  position: absolute;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 5;
  pointer-events: none;
  animation: playerBounce 2s ease-in-out infinite;
}

.player-dot {
  width: 28px;
  height: 28px;
  background: radial-gradient(circle at 30% 30%, #86efac, #22c55e);
  border-radius: 50%;
  box-shadow: 
    0 4px 12px rgba(34, 197, 94, 0.6),
    inset 0 2px 4px rgba(255, 255, 255, 0.4);
}

@keyframes playerBounce {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-4px);
  }
}

.exit {
  font-size: 28px;
  animation: exitPulse 1.5s ease-in-out infinite;
}

@keyframes exitPulse {
  0%, 100% {
    transform: scale(1);
    filter: drop-shadow(0 0 8px rgba(245, 158, 11, 0.6));
  }
  50% {
    transform: scale(1.1);
    filter: drop-shadow(0 0 16px rgba(245, 158, 11, 0.8));
  }
}

.fold-line {
  position: absolute;
  cursor: pointer;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: center;
}

.fold-line-inner {
  position: relative;
  pointer-events: none;
}

.fold-line-available .fold-line-inner {
  background: repeating-linear-gradient(
    90deg,
    #d4af37 0px,
    #d4af37 8px,
    transparent 8px,
    transparent 16px
  );
  box-shadow: 0 0 12px rgba(212, 175, 55, 0.6);
  transition: all 0.3s ease;
}

.fold-line-vertical.fold-line-available .fold-line-inner {
  background: repeating-linear-gradient(
    0deg,
    #d4af37 0px,
    #d4af37 8px,
    transparent 8px,
    transparent 16px
  );
}

.fold-line-available:hover:not(.fold-line-disabled) .fold-line-inner {
  background: repeating-linear-gradient(
    90deg,
    #ffd700 0px,
    #ffd700 8px,
    transparent 8px,
    transparent 16px
  );
  box-shadow: 0 0 24px rgba(255, 215, 0, 0.9);
}

.fold-line-vertical.fold-line-available:hover:not(.fold-line-disabled) .fold-line-inner {
  background: repeating-linear-gradient(
    0deg,
    #ffd700 0px,
    #ffd700 8px,
    transparent 8px,
    transparent 16px
  );
}

.fold-line-disabled.fold-line-available {
  cursor: not-allowed;
  opacity: 0.5;
}

.fold-line-disabled.fold-line-available .fold-line-inner {
  animation: foldPulse 1s ease-in-out infinite;
}

@keyframes foldPulse {
  0%, 100% {
    opacity: 0.5;
  }
  50% {
    opacity: 0.8;
  }
}

.fold-line-used .fold-line-inner {
  background: rgba(100, 100, 100, 0.3);
}

.fold-line-used {
  cursor: default;
}

.fold-label {
  position: absolute;
  background: #d4af37;
  color: #1f2937;
  font-size: 12px;
  font-weight: bold;
  padding: 4px 8px;
  border-radius: 4px;
  pointer-events: none;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
}

.fold-label-vertical {
  transform: translate(-50%, -50%) rotate(90deg);
}
</style>
