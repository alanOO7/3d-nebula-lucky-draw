
export interface Participant {
  id: string;
  name: string;
}

export interface WinnerAllocation {
  participant: Participant;
  prize: string;
}

export interface RoundConfig {
  id: string;
  title: string;
  prizes: string[];
}

export interface HistoryEntry {
  id: string;
  allocations: WinnerAllocation[];
  roundTitle: string;
  timestamp: number;
}

export interface AppConfig {
  bgImageUrl: string;
  primaryColor: string;
  backgroundColor: string;
}

export interface LotteryState {
  participants: Participant[];
  alreadyWonIds: string[];
  isSpinning: boolean;
  currentAllocations: WinnerAllocation[] | null;
  history: HistoryEntry[];
  rounds: RoundConfig[];
  currentRoundIndex: number;
}

export interface Point3D {
  x: number;
  y: number;
  z: number;
  s: number; // scale/size
  alpha: number; // opacity
}
