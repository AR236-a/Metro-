import { 
  ALL_SYSTEM_LINES, 
  ALL_SYSTEM_STATIONS, 
  ALL_ORDERED_STATIONS, 
  getAllStationsCombined,
  getLinesForCity 
} from '../data/metroCities';
import { MetroCityId, MetroLineId, MetroStation, RoutePlan, RouteStop } from '../types/metro';

interface GraphEdge {
  targetId: string;
  lineId: MetroLineId;
  distanceKm: number;
  timeMin: number;
}

// Build adjacency graph for all metro networks
function buildUnifiedMetroGraph(): Map<string, GraphEdge[]> {
  const graph = new Map<string, GraphEdge[]>();
  const allStations = getAllStationsCombined();

  allStations.forEach((s) => {
    graph.set(s.id, []);
  });

  // Add line connections for each city
  const cityIds: MetroCityId[] = ['delhi', 'mumbai', 'chennai'];

  cityIds.forEach((cId) => {
    const ordered = ALL_ORDERED_STATIONS[cId] || {};
    Object.entries(ordered).forEach(([lineKey, stationIds]) => {
      const lineId = lineKey as MetroLineId;
      for (let i = 0; i < stationIds.length - 1; i++) {
        const u = stationIds[i];
        const v = stationIds[i + 1];

        if (graph.has(u) && graph.has(v)) {
          const isAirport = lineId === 'airport' || lineId === 'mum_aqua_3';
          const dist = isAirport ? 3.8 : 1.35;
          const time = isAirport ? 2.2 : 2.0;

          graph.get(u)!.push({ targetId: v, lineId, distanceKm: dist, timeMin: time });
          graph.get(v)!.push({ targetId: u, lineId, distanceKm: dist, timeMin: time });
        }
      }
    });
  });

  return graph;
}

const unifiedGraph = buildUnifiedMetroGraph();

export function findStationById(id: string): MetroStation | undefined {
  const all = getAllStationsCombined();
  return all.find((s) => s.id.toLowerCase() === id.toLowerCase());
}

export function isCurrentPeakHour(): boolean {
  const now = new Date();
  const hours = now.getHours();
  const day = now.getDay(); // 0 is Sunday

  // Sunday is full off-peak
  if (day === 0) return false;

  // Morning Peak: 08:00 to 11:00
  // Evening Peak: 17:00 to 20:30
  if ((hours >= 8 && hours < 11) || (hours >= 17 && hours < 21)) {
    return true;
  }
  return false;
}

// Fare Matrix Calculation for DMRC, Mumbai Metro & Chennai Metro
export function calculateMetroFare(
  distanceKm: number, 
  isAirportLine: boolean = false,
  cityId: MetroCityId = 'delhi'
): {
  standard: number;
  smartCard: number;
  offPeakStandard: number;
  offPeakSmartCard: number;
  womenCoach: number;
  executive: number;
  isPeakHour: boolean;
  surgeMultiplier: number;
} {
  const peak = isCurrentPeakHour();
  let standardFare = 10;

  if (isAirportLine && cityId === 'delhi') {
    if (distanceKm <= 5) standardFare = 20;
    else if (distanceKm <= 12) standardFare = 40;
    else if (distanceKm <= 20) standardFare = 50;
    else standardFare = 60;
  } else if (cityId === 'mumbai') {
    // Mumbai Metro Slabs (Line 1 / 2A / 7 / 3)
    // 0-3 km: Rs 10
    // 3-12 km: Rs 20
    // 12-18 km: Rs 30
    // 18-24 km: Rs 40
    // >24 km: Rs 50
    if (distanceKm <= 3) standardFare = 10;
    else if (distanceKm <= 12) standardFare = 20;
    else if (distanceKm <= 18) standardFare = 30;
    else if (distanceKm <= 24) standardFare = 40;
    else standardFare = 50;
  } else if (cityId === 'chennai') {
    // Chennai Metro Slabs (CMRL)
    // 0-2 km: Rs 10
    // 2-4 km: Rs 20
    // 4-6 km: Rs 30
    // 6-9 km: Rs 40
    // >9 km: Rs 50
    if (distanceKm <= 2) standardFare = 10;
    else if (distanceKm <= 4) standardFare = 20;
    else if (distanceKm <= 6) standardFare = 30;
    else if (distanceKm <= 9) standardFare = 40;
    else standardFare = 50;
  } else {
    // Standard DMRC Slabs
    if (distanceKm <= 2) standardFare = 10;
    else if (distanceKm <= 5) standardFare = 20;
    else if (distanceKm <= 12) standardFare = 30;
    else if (distanceKm <= 21) standardFare = 40;
    else if (distanceKm <= 32) standardFare = 50;
    else standardFare = 60;
  }

  // City-specific smart card discount:
  // Chennai CMRL offers 20% flat discount on QR & smart card
  // DMRC offers 10% peak / 20% off-peak discount
  // Mumbai Metro offers 10% on NCMC / Mumbai 1 Card
  const cardDiscountRatio = cityId === 'chennai' ? 0.8 : 0.9;
  const smartCardFare = Math.max(8, Math.round(standardFare * cardDiscountRatio));
  const offPeakSmartCardFare = Math.max(8, Math.round(standardFare * (cityId === 'delhi' ? 0.8 : cardDiscountRatio)));

  const executiveFare = Math.round(standardFare * 1.5) + (cityId === 'delhi' ? 25 : 15);

  return {
    standard: standardFare,
    smartCard: smartCardFare,
    offPeakStandard: Math.round(standardFare * 0.95),
    offPeakSmartCard: offPeakSmartCardFare,
    womenCoach: standardFare,
    executive: executiveFare,
    isPeakHour: peak,
    surgeMultiplier: peak ? 1.0 : 0.9,
  };
}

// Backward compatibility alias
export const calculateDMRCFare = calculateMetroFare;

interface PathNode {
  stationId: string;
  lineId: MetroLineId;
  totalTime: number;
  totalDist: number;
  interchangePenalty: number;
  prev: PathNode | null;
}

// Shortest Path Finder (Dijkstra weighted by Time + Interchange penalty)
export function calculateShortestRoute(originId: string, destId: string): RoutePlan | null {
  const originStation = findStationById(originId);
  const destStation = findStationById(destId);

  if (!originStation || !destStation) return null;

  const targetCity: MetroCityId = originStation.cityId || 'delhi';

  if (originId === destId) {
    return {
      origin: originStation,
      destination: destStation,
      stops: [
        {
          station: originStation,
          line: originStation.lines[0],
          platform: 1,
          timeFromStartMin: 0,
          distanceKm: 0,
        },
      ],
      totalStops: 1,
      totalDistanceKm: 0,
      totalDurationMin: 0,
      interchangeCount: 0,
      interchanges: [],
      fares: calculateMetroFare(0, false, targetCity),
    };
  }

  // Dijkstra Priority Queue Simulation
  const queue: PathNode[] = [];
  const visited = new Map<string, number>();

  originStation.lines.forEach((line) => {
    queue.push({
      stationId: originId,
      lineId: line,
      totalTime: 0,
      totalDist: 0,
      interchangePenalty: 0,
      prev: null,
    });
  });

  let bestDestNode: PathNode | null = null;

  while (queue.length > 0) {
    queue.sort(
      (a, b) => a.totalTime + a.interchangePenalty - (b.totalTime + b.interchangePenalty)
    );
    const current = queue.shift()!;

    const visitKey = `${current.stationId}_${current.lineId}`;
    if (visited.has(visitKey) && visited.get(visitKey)! <= current.totalTime) {
      continue;
    }
    visited.set(visitKey, current.totalTime);

    if (current.stationId === destId) {
      if (!bestDestNode || current.totalTime < bestDestNode.totalTime) {
        bestDestNode = current;
        break;
      }
    }

    const neighbors = unifiedGraph.get(current.stationId) || [];
    for (const edge of neighbors) {
      const isLineChange = edge.lineId !== current.lineId;
      const walkTime = isLineChange ? 4.5 : 0;
      const penalty = isLineChange ? 6 : 0;

      const nextNode: PathNode = {
        stationId: edge.targetId,
        lineId: edge.lineId,
        totalTime: current.totalTime + edge.timeMin + walkTime,
        totalDist: current.totalDist + edge.distanceKm,
        interchangePenalty: current.interchangePenalty + penalty,
        prev: current,
      };

      queue.push(nextNode);
    }
  }

  if (!bestDestNode) return null;

  const pathChain: PathNode[] = [];
  let curr: PathNode | null = bestDestNode;
  while (curr) {
    pathChain.unshift(curr);
    curr = curr.prev;
  }

  const stops: RouteStop[] = [];
  const interchanges: RoutePlan['interchanges'] = [];
  let containsAirport = false;

  for (let i = 0; i < pathChain.length; i++) {
    const node = pathChain[i];
    const station = findStationById(node.stationId)!;
    if (node.lineId === 'airport' || node.lineId === 'mum_aqua_3') containsAirport = true;

    const isNextInterchange = i < pathChain.length - 1 && pathChain[i + 1].lineId !== node.lineId;

    stops.push({
      station,
      line: node.lineId,
      platform: 1,
      timeFromStartMin: Math.round(node.totalTime),
      distanceKm: Number(node.totalDist.toFixed(1)),
      isInterchangePoint: isNextInterchange,
      changeToLine: isNextInterchange ? pathChain[i + 1].lineId : undefined,
      walkingTimeMin: isNextInterchange ? 4 : undefined,
    });

    if (isNextInterchange) {
      interchanges.push({
        station,
        fromLine: node.lineId,
        toLine: pathChain[i + 1].lineId,
        walkTimeMin: 4,
        platform: 2,
      });
    }
  }

  const totalDistance = Number(bestDestNode.totalDist.toFixed(1));
  const totalDuration = Math.round(bestDestNode.totalTime);

  return {
    origin: originStation,
    destination: destStation,
    stops,
    totalStops: stops.length,
    totalDistanceKm: totalDistance,
    totalDurationMin: totalDuration,
    interchangeCount: interchanges.length,
    interchanges,
    fares: calculateMetroFare(totalDistance, containsAirport, targetCity),
  };
}

export function getLineMetadata(lineId: MetroLineId, cityId: MetroCityId = 'delhi') {
  const cityLines = getLinesForCity(cityId);
  const found = cityLines.find((l) => l.id === lineId);
  if (found) return found;

  // Search across all cities
  const allLines = [
    ...ALL_SYSTEM_LINES.delhi,
    ...ALL_SYSTEM_LINES.mumbai,
    ...ALL_SYSTEM_LINES.chennai,
  ];
  return allLines.find((l) => l.id === lineId) || allLines[0];
}
