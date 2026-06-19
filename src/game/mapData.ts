export interface Position {
  x: number;
  y: number;
}

export interface Walls {
  top?: boolean;
  right?: boolean;
  bottom?: boolean;
  left?: boolean;
}

export interface Room {
  id: string;
  x: number;
  y: number;
  walls: Walls;
}

export type FoldDirection = 'horizontal' | 'vertical';

export type FoldSide = 'positive' | 'negative';

export interface FoldLine {
  id: string;
  direction: FoldDirection;
  position: number;
  foldSide: FoldSide;
}

export interface GameMap {
  width: number;
  height: number;
  rooms: Room[];
  foldLines: FoldLine[];
  start: Position;
  end: Position;
}

export interface FoldedRoomMapping {
  originalId: string;
  targetId: string;
  sharedWall: 'top' | 'right' | 'bottom' | 'left';
}

export interface FoldState {
  foldLineId: string;
  foldedRooms: Map<string, string>;
  connections: FoldedRoomMapping[];
}

export interface Level {
  id: number;
  name: string;
  description: string;
  map: GameMap;
}

export function getRoomId(x: number, y: number): string {
  return `room_${x}_${y}`;
}

export function getRoomByPosition(map: GameMap, x: number, y: number): Room | undefined {
  return map.rooms.find(r => r.x === x && r.y === y);
}

export function getRoomById(map: GameMap, id: string): Room | undefined {
  return map.rooms.find(r => r.id === id);
}
