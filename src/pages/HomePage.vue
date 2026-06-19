<script setup lang="ts">
import GameBoard from '@/components/GameBoard.vue';
import ControlPanel from '@/components/ControlPanel.vue';
import LevelSelect from '@/components/LevelSelect.vue';
import { useGameStore } from '@/stores/game';
import { Sparkles } from 'lucide-vue-next';

const gameStore = useGameStore();
</script>

<template>
  <div class="game-page">
    <header class="game-header">
      <div class="title-section">
        <Sparkles class="title-icon" :size="32" />
        <h1 class="game-title">折纸机关屋</h1>
      </div>
      <LevelSelect />
    </header>

    <div class="game-description" v-if="gameStore.currentLevel">
      <p>{{ gameStore.currentLevel.description }}</p>
    </div>

    <main class="game-main">
      <div class="game-area">
        <GameBoard />
      </div>
      <aside class="game-sidebar">
        <ControlPanel />
      </aside>
    </main>

    <footer class="game-footer">
      <p>💡 提示：点击金色折痕可以折叠地图，折叠后原本不相邻的房间可能会连通</p>
    </footer>
  </div>
</template>

<style scoped>
.game-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: linear-gradient(180deg, #0f172a 0%, #1e293b 50%, #0f172a 100%);
  color: #f8fafc;
  padding: 2rem;
  box-sizing: border-box;
}

.game-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
  padding: 0 1rem;
}

.title-section {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.title-icon {
  color: #fbbf24;
  filter: drop-shadow(0 0 8px rgba(251, 191, 36, 0.5));
}

.game-title {
  font-size: 2rem;
  font-weight: bold;
  margin: 0;
  background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 50%, #d97706 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  text-shadow: 0 0 40px rgba(251, 191, 36, 0.3);
}

.game-description {
  text-align: center;
  margin-bottom: 1.5rem;
  color: #94a3b8;
  font-size: 1rem;
}

.game-description p {
  margin: 0;
  padding: 0.75rem 1.5rem;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 10px;
  display: inline-block;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.game-main {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  gap: 2rem;
  padding: 1rem;
}

.game-area {
  display: flex;
  justify-content: center;
  align-items: center;
}

.game-sidebar {
  flex-shrink: 0;
}

.game-footer {
  text-align: center;
  margin-top: 1.5rem;
  color: #64748b;
  font-size: 0.875rem;
}

.game-footer p {
  margin: 0;
}

@media (max-width: 768px) {
  .game-page {
    padding: 1rem;
  }

  .game-header {
    flex-direction: column;
    gap: 1rem;
    padding: 0;
  }

  .game-title {
    font-size: 1.5rem;
  }

  .game-main {
    flex-direction: column;
    align-items: center;
    gap: 1.5rem;
  }

  .game-sidebar {
    width: 100%;
    max-width: 320px;
  }
}
</style>
