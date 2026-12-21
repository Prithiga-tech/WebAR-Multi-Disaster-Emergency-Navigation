export class NavigationGraph {
  constructor() {
    this.nodes = {
      lab120: { id: 'lab120', name: 'Web Tech & Open Source Lab (120)', pos: { x: -25, y: 0, z: 2 }, type: 'room' },
      lab119: { id: 'lab119', name: 'Software Dev & Mgt Lab (119)', pos: { x: -14, y: 0, z: 2 }, type: 'room' },
      lab121: { id: 'lab121', name: 'Multimedia Lab (121)', pos: { x: -25, y: 0, z: 14 }, type: 'room' },
      lab122: { id: 'lab122', name: 'Networking Lab (122)', pos: { x: -14, y: 0, z: 14 }, type: 'room' },
      cr115: { id: 'cr115', name: 'Classroom 115', pos: { x: -8, y: 0, z: -18 }, type: 'room' },
      cr112: { id: 'cr112', name: 'Classroom 112', pos: { x: 8, y: 0, z: -18 }, type: 'room' },
      cr101: { id: 'cr101', name: 'Classroom 101', pos: { x: 8, y: 0, z: 34 }, type: 'room' },
      cr109: { id: 'cr109', name: 'Classroom 109', pos: { x: 25, y: 0, z: -10 }, type: 'room' },
      cognizant_rd: { id: 'cognizant_rd', name: 'R&D Innovation Centre', pos: { x: -32, y: 0, z: 10 }, type: 'room' },

      west_corridor: { id: 'west_corridor', name: 'West Wing Corridor Junction', pos: { x: -20, y: 0, z: 8 }, type: 'junction' },
      central_hub: { id: 'central_hub', name: 'Central Lobby Junction', pos: { x: 0, y: 0, z: 4 }, type: 'junction' },
      south_corridor: { id: 'south_corridor', name: 'South Corridor Junction', pos: { x: 0, y: 0, z: 26 }, type: 'junction' },
      east_corridor: { id: 'east_corridor', name: 'East Wing Corridor Junction', pos: { x: 20, y: 0, z: 8 }, type: 'junction' },
      north_corridor: { id: 'north_corridor', name: 'North Wing Corridor Junction', pos: { x: 0, y: 0, z: -20 }, type: 'junction' },

      stair_west: { id: 'stair_west', name: '🚪 West Fire Escape Exit', pos: { x: -20, y: 0, z: 24 }, type: 'exit' },
      stair_south: { id: 'stair_south', name: '🚪 South Main Fire Exit', pos: { x: 0, y: 0, z: 18 }, type: 'exit' },
      stair_east: { id: 'stair_east', name: '🚪 East Fire Escape Exit', pos: { x: 32, y: 0, z: 24 }, type: 'exit' },
      stair_north_west: { id: 'stair_north_west', name: '🚪 North-West Fire Exit', pos: { x: -18, y: 0, z: -32 }, type: 'exit' },
      stair_north_east: { id: 'stair_north_east', name: '🚪 North-East Fire Exit', pos: { x: 18, y: 0, z: -32 }, type: 'exit' }
    };

    this.edges = [
      { from: 'lab120', to: 'west_corridor', dist: 8 },
      { from: 'lab119', to: 'west_corridor', dist: 7 },
      { from: 'lab121', to: 'west_corridor', dist: 9 },
      { from: 'lab122', to: 'west_corridor', dist: 8 },
      { from: 'cognizant_rd', to: 'lab121', dist: 8 },
      { from: 'west_corridor', to: 'stair_west', dist: 16 },
      { from: 'west_corridor', to: 'central_hub', dist: 20 },

      { from: 'central_hub', to: 'stair_south', dist: 14 },
      { from: 'stair_south', to: 'south_corridor', dist: 8 },
      { from: 'south_corridor', to: 'cr101', dist: 10 },
      { from: 'south_corridor', to: 'stair_west', dist: 20 },
      { from: 'south_corridor', to: 'stair_east', dist: 32 },

      { from: 'east_corridor', to: 'central_hub', dist: 20 },
      { from: 'east_corridor', to: 'cr109', dist: 8 },
      { from: 'east_corridor', to: 'stair_east', dist: 18 },
      { from: 'cr101', to: 'stair_east', dist: 24 },

      { from: 'cr115', to: 'north_corridor', dist: 10 },
      { from: 'cr112', to: 'north_corridor', dist: 10 },
      { from: 'north_corridor', to: 'central_hub', dist: 24 },
      { from: 'north_corridor', to: 'stair_north_west', dist: 18 },
      { from: 'north_corridor', to: 'stair_north_east', dist: 18 }
    ];

    this.activeHazards = new Set();
    this.emergencyMode = 'Fire';
  }

  setEmergencyMode(mode) {
    this.emergencyMode = mode;
  }

  setHazard(nodeId, isHazard = true) {
    if (isHazard) {
      this.activeHazards.add(nodeId);
    } else {
      this.activeHazards.delete(nodeId);
    }
  }

  isHazardous(nodeId) {
    return this.activeHazards.has(nodeId);
  }

  clearAllHazards() {
    this.activeHazards.clear();
  }

  findSafePath(startId, targetId) {
    if (!this.nodes[startId] || !this.nodes[targetId]) return [];

    const distances = {};
    const previous = {};
    const unvisited = new Set();

    Object.keys(this.nodes).forEach(nodeId => {
      distances[nodeId] = Infinity;
      previous[nodeId] = null;
      unvisited.add(nodeId);
    });

    distances[startId] = 0;

    while (unvisited.size > 0) {
      let current = null;
      for (const nodeId of unvisited) {
        if (current === null || distances[nodeId] < distances[current]) {
          current = nodeId;
        }
      }

      if (current === null || distances[current] === Infinity) break;
      if (current === targetId) break;

      unvisited.delete(current);

      const neighbors = this.getNeighbors(current);
      for (const neighbor of neighbors) {
        if (!unvisited.has(neighbor.id)) continue;

        if (this.isHazardous(neighbor.id) && neighbor.id !== startId && neighbor.id !== targetId) {
          continue;
        }

        const altDistance = distances[current] + neighbor.dist;
        if (altDistance < distances[neighbor.id]) {
          distances[neighbor.id] = altDistance;
          previous[neighbor.id] = current;
        }
      }
    }

    const path = [];
    let curr = targetId;
    while (curr !== null) {
      path.unshift(curr);
      curr = previous[curr];
    }

    return path[0] === startId ? path : [];
  }

  findNearestSafeExit(startId) {
    const exitNodes = Object.keys(this.nodes).filter(id => this.nodes[id].type === 'exit');
    let bestPath = [];
    let shortestDist = Infinity;

    for (const exitId of exitNodes) {
      if (this.isHazardous(exitId)) continue;
      
      const path = this.findSafePath(startId, exitId);
      if (path.length > 0) {
        const totalDist = this.calculatePathDistance(path);
        if (totalDist < shortestDist) {
          shortestDist = totalDist;
          bestPath = path;
        }
      }
    }

    return bestPath;
  }

  calculatePathDistance(path) {
    if (path.length < 2) return 0;
    let total = 0;
    for (let i = 0; i < path.length - 1; i++) {
      const fromNode = this.nodes[path[i]];
      const toNode = this.nodes[path[i + 1]];
      const edge = this.edges.find(e => 
        (e.from === fromNode.id && e.to === toNode.id) || 
        (e.from === toNode.id && e.to === fromNode.id)
      );
      if (edge) {
        total += edge.dist;
      } else {
        const dx = toNode.pos.x - fromNode.pos.x;
        const dz = toNode.pos.z - fromNode.pos.z;
        total += Math.round(Math.hypot(dx, dz));
      }
    }
    return total;
  }

  getNeighbors(nodeId) {
    const neighbors = [];
    this.edges.forEach(edge => {
      if (edge.from === nodeId) neighbors.push({ id: edge.to, dist: edge.dist });
      if (edge.to === nodeId) neighbors.push({ id: edge.from, dist: edge.dist });
    });
    return neighbors;
  }

  generateInstructions(path) {
    if (path.length < 2) {
      return [{
        action: 'ARRIVED',
        directionTitle: 'EXIT REACHED',
        directionSub: 'Follow emergency safety instructions',
        directionType: 'EXIT_REACHED',
        arrowSymbol: '✅',
        dist: 0,
        remainingDist: 0,
        toId: path[0] || ''
      }];
    }

    const instructions = [];
    const totalPathDistance = this.calculatePathDistance(path);
    let accumulatedDistance = 0;

    for (let i = 0; i < path.length - 1; i++) {
      const fromNode = this.nodes[path[i]];
      const toNode = this.nodes[path[i + 1]];
      const isLastSegment = (i === path.length - 2);

      const dx = toNode.pos.x - fromNode.pos.x;
      const dz = toNode.pos.z - fromNode.pos.z;
      const stepDist = Math.round(Math.hypot(dx, dz));

      let arrowSymbol = '⬆️';
      let directionType = 'STRAIGHT';
      let directionTitle = 'GO STRAIGHT';
      let directionSub = `${toNode.name}`;

      const angleDeg = Math.atan2(dx, dz) * (180 / Math.PI);

      if (isLastSegment && toNode.type === 'exit') {
        arrowSymbol = '🚪';
        directionType = 'EXIT_AHEAD';
        directionTitle = 'EMERGENCY EXIT';
        directionSub = `${toNode.name} Ahead`;
      } else if (angleDeg > -22.5 && angleDeg <= 22.5) {
        arrowSymbol = '⬆️';
        directionType = 'STRAIGHT';
        directionTitle = 'GO STRAIGHT';
        directionSub = `Towards ${toNode.name}`;
      } else if (angleDeg > 22.5 && angleDeg <= 67.5) {
        arrowSymbol = '↗️';
        directionType = 'SLIGHT_RIGHT';
        directionTitle = 'SLIGHT RIGHT';
        directionSub = `Towards ${toNode.name}`;
      } else if (angleDeg > 67.5 && angleDeg <= 112.5) {
        arrowSymbol = '➡️';
        directionType = 'RIGHT';
        directionTitle = 'TURN RIGHT';
        directionSub = `Towards ${toNode.name}`;
      } else if (angleDeg > 112.5 && angleDeg <= 157.5) {
        arrowSymbol = '↘️';
        directionType = 'SHARP_RIGHT';
        directionTitle = 'SHARP RIGHT';
        directionSub = `Towards ${toNode.name}`;
      } else if (angleDeg < -22.5 && angleDeg >= -67.5) {
        arrowSymbol = '↖️';
        directionType = 'SLIGHT_LEFT';
        directionTitle = 'SLIGHT LEFT';
        directionSub = `Towards ${toNode.name}`;
      } else if (angleDeg < -67.5 && angleDeg >= -112.5) {
        arrowSymbol = '⬅️';
        directionType = 'LEFT';
        directionTitle = 'TURN LEFT';
        directionSub = `Towards ${toNode.name}`;
      } else if (angleDeg < -112.5 && angleDeg >= -157.5) {
        arrowSymbol = '↙️';
        directionType = 'SHARP_LEFT';
        directionTitle = 'SHARP LEFT';
        directionSub = `Towards ${toNode.name}`;
      } else {
        arrowSymbol = '⬆️';
        directionType = 'CONTINUE';
        directionTitle = 'CONTINUE AHEAD';
        directionSub = `Towards ${toNode.name}`;
      }

      accumulatedDistance += stepDist;
      const distToExit = Math.max(0, totalPathDistance - accumulatedDistance);

      instructions.push({
        fromId: fromNode.id,
        toId: toNode.id,
        toName: toNode.name,
        directionTitle,
        directionSub,
        directionType,
        arrowSymbol,
        dist: stepDist,
        remainingDist: distToExit,
        totalPathDistance,
        targetPos: toNode.pos,
        isExit: toNode.type === 'exit'
      });
    }

    return instructions;
  }
}
