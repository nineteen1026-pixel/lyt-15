import type { Level, GameMap, Room, FoldLine } from './mapData';
import { getRoomId } from './mapData';

function createRoom(x: number, y: number, walls: { top?: boolean; right?: boolean; bottom?: boolean; left?: boolean } = {}): Room {
  return {
    id: getRoomId(x, y),
    x,
    y,
    walls: {
      top: walls.top ?? true,
      right: walls.right ?? true,
      bottom: walls.bottom ?? true,
      left: walls.left ?? true
    }
  };
}

function setWall(roomMap: Map<string, Room>, x: number, y: number, side: 'top' | 'right' | 'bottom' | 'left', hasWall: boolean) {
  const room = roomMap.get(getRoomId(x, y));
  if (room) {
    room.walls[side] = hasWall;
  }
}

function setOpenLR(roomMap: Map<string, Room>, x1: number, y1: number, x2: number, y2: number) {
  if (x1 < x2) {
    setWall(roomMap, x1, y1, 'right', false);
    setWall(roomMap, x2, y2, 'left', false);
  } else if (x1 > x2) {
    setWall(roomMap, x1, y1, 'left', false);
    setWall(roomMap, x2, y2, 'right', false);
  }
}

function setOpenUD(roomMap: Map<string, Room>, x1: number, y1: number, x2: number, y2: number) {
  if (y1 < y2) {
    setWall(roomMap, x1, y1, 'bottom', false);
    setWall(roomMap, x2, y2, 'top', false);
  } else if (y1 > y2) {
    setWall(roomMap, x1, y1, 'top', false);
    setWall(roomMap, x2, y2, 'bottom', false);
  }
}

function createLevel1(): Level {
  const width = 2;
  const height = 4;
  const rooms: Room[] = [];

  for (let x = 0; x < width; x++) {
    for (let y = 0; y < height; y++) {
      rooms.push(createRoom(x, y));
    }
  }

  const roomMap = new Map<string, Room>();
  for (const room of rooms) {
    roomMap.set(room.id, room);
  }

  setOpenLR(roomMap, 0, 0, 1, 0);
  setOpenLR(roomMap, 0, 1, 1, 1);
  setOpenLR(roomMap, 0, 2, 1, 2);
  setOpenLR(roomMap, 0, 3, 1, 3);

  setOpenUD(roomMap, 0, 0, 0, 1);
  setOpenUD(roomMap, 1, 0, 1, 1);

  setOpenUD(roomMap, 0, 2, 0, 3);
  setOpenUD(roomMap, 1, 2, 1, 3);

  setWall(roomMap, 0, 1, 'bottom', true);
  setWall(roomMap, 0, 2, 'top', true);
  setWall(roomMap, 1, 1, 'bottom', true);
  setWall(roomMap, 1, 2, 'top', true);

  setWall(roomMap, 0, 0, 'bottom', false);
  setWall(roomMap, 0, 3, 'top', true);

  setWall(roomMap, 1, 0, 'bottom', false);
  setWall(roomMap, 1, 3, 'top', false);

  const foldLines: FoldLine[] = [
    {
      id: 'fold-h-1',
      direction: 'horizontal',
      position: 1,
      foldSide: 'positive'
    }
  ];

  const map: GameMap = {
    width,
    height,
    rooms,
    foldLines,
    start: { x: 0, y: 3 },
    end: { x: 0, y: 0 }
  };

  return {
    id: 1,
    name: '第一关：初识折叠',
    description: '点击金色折痕将地图向上折叠，找到通往出口的路径',
    map
  };
}

function createLevel2(): Level {
  const width = 3;
  const height = 4;
  const rooms: Room[] = [];

  for (let x = 0; x < width; x++) {
    for (let y = 0; y < height; y++) {
      rooms.push(createRoom(x, y));
    }
  }

  const roomMap = new Map<string, Room>();
  for (const room of rooms) {
    roomMap.set(room.id, room);
  }

  setOpenLR(roomMap, 0, 0, 1, 0);
  setOpenLR(roomMap, 1, 0, 2, 0);
  setOpenLR(roomMap, 0, 1, 1, 1);
  setOpenLR(roomMap, 0, 2, 1, 2);
  setOpenLR(roomMap, 1, 2, 2, 2);
  setOpenLR(roomMap, 0, 3, 1, 3);
  setOpenLR(roomMap, 1, 3, 2, 3);

  setOpenUD(roomMap, 0, 0, 0, 1);
  setOpenUD(roomMap, 2, 0, 2, 1);

  setOpenUD(roomMap, 0, 2, 0, 3);
  setOpenUD(roomMap, 1, 2, 1, 3);
  setOpenUD(roomMap, 2, 2, 2, 3);

  setWall(roomMap, 0, 1, 'bottom', true);
  setWall(roomMap, 0, 2, 'top', true);
  setWall(roomMap, 1, 1, 'bottom', true);
  setWall(roomMap, 1, 2, 'top', true);
  setWall(roomMap, 2, 1, 'bottom', true);
  setWall(roomMap, 2, 2, 'top', true);

  setWall(roomMap, 1, 0, 'bottom', true);
  setWall(roomMap, 1, 1, 'top', true);

  setWall(roomMap, 0, 0, 'bottom', false);
  setWall(roomMap, 0, 3, 'top', true);

  setWall(roomMap, 2, 0, 'bottom', true);
  setWall(roomMap, 2, 3, 'top', false);

  setWall(roomMap, 1, 0, 'bottom', true);
  setWall(roomMap, 1, 3, 'top', false);

  const foldLines: FoldLine[] = [
    {
      id: 'fold-h-1',
      direction: 'horizontal',
      position: 1,
      foldSide: 'positive'
    },
    {
      id: 'fold-v-1',
      direction: 'vertical',
      position: 1,
      foldSide: 'positive'
    }
  ];

  const map: GameMap = {
    width,
    height,
    rooms,
    foldLines,
    start: { x: 0, y: 3 },
    end: { x: 2, y: 0 }
  };

  return {
    id: 2,
    name: '第二关：双向折叠',
    description: '尝试不同方向的折叠，找到正确的路径',
    map
  };
}

function createLevel3(): Level {
  const width = 4;
  const height = 4;
  const rooms: Room[] = [];

  for (let x = 0; x < width; x++) {
    for (let y = 0; y < height; y++) {
      rooms.push(createRoom(x, y));
    }
  }

  const roomMap = new Map<string, Room>();
  for (const room of rooms) {
    roomMap.set(room.id, room);
  }

  setOpenLR(roomMap, 0, 0, 1, 0);
  setOpenLR(roomMap, 2, 0, 3, 0);
  setOpenLR(roomMap, 0, 1, 1, 1);
  setOpenLR(roomMap, 2, 1, 3, 1);
  setOpenLR(roomMap, 0, 2, 1, 2);
  setOpenLR(roomMap, 1, 2, 2, 2);
  setOpenLR(roomMap, 2, 2, 3, 2);
  setOpenLR(roomMap, 0, 3, 1, 3);
  setOpenLR(roomMap, 1, 3, 2, 3);
  setOpenLR(roomMap, 2, 3, 3, 3);

  setOpenUD(roomMap, 0, 0, 0, 1);
  setOpenUD(roomMap, 1, 0, 1, 1);
  setOpenUD(roomMap, 3, 0, 3, 1);

  setOpenUD(roomMap, 0, 2, 0, 3);
  setOpenUD(roomMap, 3, 2, 3, 3);

  setWall(roomMap, 0, 1, 'bottom', true);
  setWall(roomMap, 0, 2, 'top', true);
  setWall(roomMap, 1, 1, 'bottom', true);
  setWall(roomMap, 1, 2, 'top', true);
  setWall(roomMap, 2, 1, 'bottom', true);
  setWall(roomMap, 2, 2, 'top', true);
  setWall(roomMap, 3, 1, 'bottom', true);
  setWall(roomMap, 3, 2, 'top', true);

  setWall(roomMap, 1, 0, 'right', true);
  setWall(roomMap, 2, 0, 'left', true);
  setWall(roomMap, 1, 1, 'right', true);
  setWall(roomMap, 2, 1, 'left', true);

  setWall(roomMap, 1, 2, 'bottom', false);
  setWall(roomMap, 1, 3, 'top', false);

  setWall(roomMap, 2, 2, 'bottom', false);
  setWall(roomMap, 2, 3, 'top', false);

  setWall(roomMap, 0, 0, 'bottom', false);
  setWall(roomMap, 0, 3, 'top', true);

  setWall(roomMap, 3, 0, 'bottom', true);
  setWall(roomMap, 3, 3, 'top', false);

  setWall(roomMap, 1, 0, 'bottom', false);
  setWall(roomMap, 1, 3, 'top', false);

  setWall(roomMap, 2, 0, 'bottom', true);
  setWall(roomMap, 2, 3, 'top', false);

  const foldLines: FoldLine[] = [
    {
      id: 'fold-h-1',
      direction: 'horizontal',
      position: 1,
      foldSide: 'positive'
    },
    {
      id: 'fold-v-1',
      direction: 'vertical',
      position: 1,
      foldSide: 'positive'
    },
    {
      id: 'fold-v-2',
      direction: 'vertical',
      position: 2,
      foldSide: 'positive'
    }
  ];

  const map: GameMap = {
    width,
    height,
    rooms,
    foldLines,
    start: { x: 0, y: 3 },
    end: { x: 3, y: 0 }
  };

  return {
    id: 3,
    name: '第三关：迷宫折叠',
    description: '利用多条折痕，在迷宫中找到通往出口的路',
    map
  };
}

export const levels: Level[] = [
  createLevel1(),
  createLevel2(),
  createLevel3()
];

export function getLevelById(id: number): Level | undefined {
  return levels.find(l => l.id === id);
}
