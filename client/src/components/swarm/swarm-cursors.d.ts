export type SwarmCursorProgress = { done: number; total: number; row: number; rows: number };

export declare class SwarmCursors {
  constructor(options?: {
    target?: Element | string | null;
    background?: string;
    cursors?: number;
    speed?: number;
    sound?: boolean;
    palette?: string[];
    names?: string[];
    scale?: number;
    force?: boolean;
    restoreOnFinish?: boolean;
    restoreDelay?: number;
    startOnLoad?: boolean;
    showControlPanel?: boolean;
  });
  state: "idle" | "playing" | "done";
  play(): Promise<void>;
  replay(): void;
  stop(): void;
  setSpeed(speed: number): this;
  setSound(enabled: boolean): this;
  on(name: "start", callback: (total: number) => void): this;
  on(name: "progress", callback: (progress: SwarmCursorProgress) => void): this;
  on(name: "done" | "restored", callback: (payload?: { items?: number }) => void): this;
}
export default SwarmCursors;
