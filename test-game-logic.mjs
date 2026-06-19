import { levels } from './src/game/levels';
import { computeFoldState, getEffectiveRoomId } from './src/game/fold';
import { canReachEnd, findPath, getAllConnectedRooms } from './src/game/connectivity';
import type { FoldState } from './src/game/mapData';
import { getRoomId, getRoomByPosition } from './src/game/mapData';

function testLevel1() {
  console.log('=== 测试第一关 ===');
  const level = levels[0];
  const map = level.map;
  
  console.log('地图大小:', map.width, 'x', map.height);
  console.log('起点:', map.start, '出口:', map.end);
  console.log('折痕数量:', map.foldLines.length);
  
  console.log('\n初始状态:');
  console.log('是否可达出口:', canReachEnd(map, []));
  
  const startRoom = getRoomByPosition(map, map.start.x, map.start.y);
  if (startRoom) {
    const connected = getAllConnectedRooms(map, startRoom.id, []);
    console.log('起点连通的房间数:', connected.size);
    console.log('起点连通的房间:', Array.from(connected));
  }
  
  console.log('\n折叠水平折痕后:');
  const foldLine = map.foldLines[0];
  const foldState = computeFoldState(map, foldLine.id);
  
  if (foldState) {
    console.log('折叠的房间数量:', foldState.foldedRooms.size);
    console.log('折叠映射:');
    foldState.foldedRooms.forEach((target, source) => {
      console.log('  ', source, '->', target);
    });
    
    console.log('产生的连通:', foldState.connections.length);
    foldState.connections.forEach(conn => {
      console.log('  ', conn.originalId, '<->', conn.targetId, '共享墙:', conn.sharedWall);
    });
    
    const foldHistory: FoldState[] = [foldState];
    console.log('折叠后是否可达出口:', canReachEnd(map, foldHistory));
    
    const path = findPath(map, map.start, map.end, foldHistory);
    console.log('路径:', path);
  }
  
  console.log('\n');
}

function testLevel2() {
  console.log('=== 测试第二关 ===');
  const level = levels[1];
  const map = level.map;
  
  console.log('地图大小:', map.width, 'x', map.height);
  console.log('起点:', map.start, '出口:', map.end);
  console.log('折痕数量:', map.foldLines.length);
  
  console.log('\n初始状态:');
  console.log('是否可达出口:', canReachEnd(map, []));
  
  console.log('\n依次折叠所有折痕:');
  const foldHistory: FoldState[] = [];
  
  for (const foldLine of map.foldLines) {
    const foldState = computeFoldState(map, foldLine.id);
    if (foldState) {
      foldHistory.push(foldState);
      console.log(`折叠 ${foldLine.id} (${foldLine.direction}):`);
      console.log('  折叠房间数:', foldState.foldedRooms.size);
      console.log('  新连通数:', foldState.connections.length);
      console.log('  是否可达出口:', canReachEnd(map, foldHistory));
    }
  }
  
  console.log('\n');
}

function testLevel3() {
  console.log('=== 测试第三关 ===');
  const level = levels[2];
  const map = level.map;
  
  console.log('地图大小:', map.width, 'x', map.height);
  console.log('起点:', map.start, '出口:', map.end);
  console.log('折痕数量:', map.foldLines.length);
  
  console.log('\n初始状态:');
  console.log('是否可达出口:', canReachEnd(map, []));
  
  console.log('\n依次折叠所有折痕:');
  const foldHistory: FoldState[] = [];
  
  for (const foldLine of map.foldLines) {
    const foldState = computeFoldState(map, foldLine.id);
    if (foldState) {
      foldHistory.push(foldState);
      console.log(`折叠 ${foldLine.id} (${foldLine.direction}):`);
      console.log('  折叠房间数:', foldState.foldedRooms.size);
      console.log('  新连通数:', foldState.connections.length);
      console.log('  是否可达出口:', canReachEnd(map, foldHistory));
    }
  }
  
  console.log('\n');
}

console.log('折纸机关屋 - 游戏逻辑测试\n');

testLevel1();
testLevel2();
testLevel3();

console.log('测试完成');
