<script setup lang="ts">
import { useGameStore } from '@/stores/game';
import { levels } from '@/game/levels';
import { ChevronDown } from 'lucide-vue-next';
import { ref } from 'vue';

const gameStore = useGameStore();
const isOpen = ref(false);

function selectLevel(levelId: number) {
  gameStore.selectLevel(levelId);
  isOpen.value = false;
}

function toggleDropdown() {
  isOpen.value = !isOpen.value;
}
</script>

<template>
  <div class="level-select">
    <button class="level-select-trigger" @click="toggleDropdown">
      <span class="level-name">{{ gameStore.currentLevel?.name || '选择关卡' }}</span>
      <ChevronDown 
        class="dropdown-icon" 
        :size="20" 
        :class="{ 'rotate': isOpen }"
      />
    </button>

    <div v-if="isOpen" class="level-dropdown">
      <div
        v-for="level in levels"
        :key="level.id"
        class="level-option"
        :class="{ 'level-option-active': level.id === gameStore.currentLevelId }"
        @click="selectLevel(level.id)"
      >
        <div class="level-option-name">{{ level.name }}</div>
        <div class="level-option-desc">{{ level.description }}</div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.level-select {
  position: relative;
}

.level-select-trigger {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1.25rem;
  background: linear-gradient(135deg, #334155 0%, #1e293b 100%);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 10px;
  color: #f8fafc;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

.level-select-trigger:hover {
  background: linear-gradient(135deg, #475569 0%, #334155 100%);
  transform: translateY(-1px);
}

.level-name {
  white-space: nowrap;
}

.dropdown-icon {
  transition: transform 0.2s ease;
  color: #94a3b8;
}

.dropdown-icon.rotate {
  transform: rotate(180deg);
}

.level-dropdown {
  position: absolute;
  top: calc(100% + 8px);
  left: 0;
  right: 0;
  background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.4);
  z-index: 100;
  min-width: 280px;
}

.level-option {
  padding: 0.875rem 1.25rem;
  cursor: pointer;
  transition: background 0.2s ease;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.level-option:last-child {
  border-bottom: none;
}

.level-option:hover {
  background: rgba(255, 255, 255, 0.08);
}

.level-option-active {
  background: linear-gradient(135deg, rgba(59, 130, 246, 0.2) 0%, rgba(37, 99, 235, 0.2) 100%);
  border-left: 3px solid #3b82f6;
}

.level-option-name {
  color: #f8fafc;
  font-weight: 600;
  font-size: 0.95rem;
  margin-bottom: 0.25rem;
}

.level-option-desc {
  color: #94a3b8;
  font-size: 0.8rem;
  line-height: 1.4;
}
</style>
