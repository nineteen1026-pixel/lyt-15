## 1. 架构设计

```mermaid
graph TD
    A["Vue3 视图层"] --> B["Pinia 状态管理"]
    B --> C["折叠逻辑模块"]
    B --> D["连通性判定模块"]
    B --> E["地图数据模块"]
    E --> F["关卡配置"]
    C --> D
    A --> G["渲染组件层"]
    G --> H["GameBoard 组件"]
    G --> I["ControlPanel 组件"]
    G --> J["LevelSelect 组件"]
```

## 2. 技术描述
- **前端框架**：Vue 3 + TypeScript + Vite
- **状态管理**：Pinia
- **样式方案**：Tailwind CSS 3
- **初始化工具**：vite-init
- **后端**：无（纯前端游戏）
- **数据**：本地关卡配置数据

## 3. 目录结构
```
src/
├── stores/          # Pinia 状态管理
│   └── game.ts      # 游戏状态 store
├── game/            # 游戏核心逻辑（独立模块）
│   ├── mapData.ts   # 地图数据类型定义
│   ├── levels.ts    # 关卡配置数据
│   ├── fold.ts      # 折叠逻辑
│   └── connectivity.ts # 连通性判定
├── components/      # Vue 组件
│   ├── GameBoard.vue    # 游戏地图渲染
│   ├── ControlPanel.vue # 控制面板
│   └── LevelSelect.vue  # 关卡选择
├── App.vue          # 主应用组件
└── main.ts          # 入口文件
```

## 4. 核心模块设计

### 4.1 地图数据模块 (mapData.ts)
- 定义网格坐标类型 `Position { x, y }`
- 定义房间类型 `Room { id, position, walls[] }`
- 定义折痕类型 `FoldLine { id, direction, position, rooms[] }`
- 定义地图类型 `GameMap { width, height, rooms, foldLines, start, end }`

### 4.2 折叠逻辑模块 (fold.ts)
- `foldMap(map, foldLineId)`：执行折叠操作
- `unfoldMap(map, foldHistory)`：撤销折叠
- 折叠后房间位置坐标变换
- 折叠后贴合房间的墙体重合处理

### 4.3 连通性判定模块 (connectivity.ts)
- `areConnected(roomA, roomB, foldedMap)`：判断两个房间是否连通
- `findPath(start, end, foldedMap)`：寻路算法（BFS）
- 考虑墙壁阻挡和折叠产生的新通路

### 4.4 Pinia 状态管理 (game.ts)
- `currentLevel`：当前关卡
- `foldedMap`：折叠后的地图状态
- `foldHistory`：折叠历史记录（用于撤销）
- `playerPosition`：角色位置
- `isWin`：是否通关
- Actions: `selectLevel`, `fold`, `undo`, `reset`

## 5. 数据模型

### 5.1 关卡数据结构
```typescript
interface Level {
  id: number;
  name: string;
  description: string;
  map: GameMap;
}

interface GameMap {
  width: number;
  height: number;
  rooms: Room[];
  foldLines: FoldLine[];
  start: Position;
  end: Position;
}

interface Room {
  id: string;
  x: number;
  y: number;
  walls: { top?: boolean; right?: boolean; bottom?: boolean; left?: boolean };
}

interface FoldLine {
  id: string;
  direction: 'horizontal' | 'vertical';
  position: number; // 折痕所在的行/列索引
  rooms: string[]; // 参与折叠的房间ID
}
```
