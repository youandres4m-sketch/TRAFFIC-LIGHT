export type TrafficLightStatus = 'green' | 'orange' | 'red';

export type AppView = 'management' | 'dashboard';

export interface Student {
  id: string;
  name: string;
  status: TrafficLightStatus;
  points: number;
}

export interface ClassStats {
  total: number;
  greenCount: number;
  orangeCount: number;
  redCount: number;
  totalPoints: number;
}

export interface ParseResult {
  names: string[];
  emptyLinesIgnored: number;
  duplicatesRemoved: number;
}
