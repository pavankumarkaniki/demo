export interface TelemetryData {
  time: string;
  rpm: number;
  fuelFlow: number;
  coreTemp: number;
  pressure: number;
}

export interface SystemState {
  isDiagnosticRunning: boolean;
  isCompleted: boolean;
  valves: {
    mv101: 'OPEN' | 'CLOSED';
    bv302: 'OPEN' | 'CLOSED';
  };
  pumps: {
    bp201: 'ON' | 'OFF';
  };
  logs: {
    timestamp: string;
    message: string;
    type: 'info' | 'warning' | 'success' | 'system';
  }[];
  activeChecklistIndex: number;
}

export interface ChecklistStep {
  id: string;
  label: string;
  description: string;
  isDone: boolean;
}

export type ApplicationTheme = 'cad-paper' | 'dark-tactical';
export type ActiveView =
  | 'landing'
  | 'dashboard'
  | 'chapter_viewer'
  | 'workspace'
  | 'playground'
  | 'diagram'
  | 'assembly'
  | 'terminal';
