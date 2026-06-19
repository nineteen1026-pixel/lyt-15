<script setup lang="ts">
import { useGameStore } from '@/stores/game';
import { RotateCcw, Undo2, Trophy } from 'lucide-vue-next';

const gameStore = useGameStore();

function handleReset() {
  gameStore.reset();
}

function handleUndo() {
  gameStore.undo();
}
</script>

<template>
  <div class="control-panel">
    <div class="stats">
      <div class="stat-item">
        <span class="stat-label">折叠次数</span>
        <span class="stat-value">{{ gameStore.foldCount }}</span>
      </div>
    </div>

    <div class="buttons">
      <button 
        class="btn btn-undo"
        :disabled="!gameStore.canUndo || gameStore.isAnimating"
        @click="handleUndo"
      >
        <Undo2 class="btn-icon" :size="20" />
        <span>撤销</span>
      </button>

      <button 
        class="btn btn-reset"
        :disabled="gameStore.isAnimating"
        @click="handleReset"
      >
        <RotateCcw class="btn-icon" :size="20" />
        <span>重置</span>
      </button>
    </div>

    <div v-if="gameStore.isWin" class="win-message">
      <Trophy class="win-icon" :size="32" />
      <span>恭喜通关！</span>
    </div>
  </div>
</template>

<style scoped>
.control-panel {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.5rem;
  padding: 1.5rem;
  background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
  border-radius: 16px;
  box-shadow: 
    0 10px 40px rgba(0, 0, 0, 0.3),
    inset 0 1px 0 rgba(255, 255, 255, 0.1);
  min-width: 200px;
}

.stats {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  width: 100%;
}

.stat-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 1rem;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.stat-label {
  color: #94a3b8;
  font-size: 0.875rem;
}

.stat-value {
  color: #f8fafc;
  font-size: 1.25rem;
  font-weight: bold;
}

.buttons {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  width: 100%;
}

.btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.875rem 1.25rem;
  border: none;
  border-radius: 10px;
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.btn-icon {
  flex-shrink: 0;
}

.btn-undo {
  background: linear-gradient(135deg, #6366f1 0%, #4f46e5 100%);
  color: white;
  box-shadow: 0 4px 14px rgba(99, 102, 241, 0.4);
}

.btn-undo:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(99, 102, 241, 0.5);
}

.btn-undo:active:not(:disabled) {
  transform: translateY(0);
}

.btn-reset {
  background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
  color: white;
  box-shadow: 0 4px 14px rgba(239, 68, 68, 0.4);
}

.btn-reset:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(239, 68, 68, 0.5);
}

.btn-reset:active:not(:disabled) {
  transform: translateY(0);
}

.win-message {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1rem 1.25rem;
  background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%);
  color: #1f2937;
  border-radius: 12px;
  font-weight: bold;
  font-size: 1.125rem;
  animation: winPulse 1s ease-in-out infinite;
  box-shadow: 0 8px 24px rgba(251, 191, 36, 0.5);
}

.win-icon {
  color: #92400e;
}

@keyframes winPulse {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.05);
  }
}
</style>
