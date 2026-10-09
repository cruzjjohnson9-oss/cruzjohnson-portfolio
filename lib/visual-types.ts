import type { Fig } from "./types";

// Sanitized shapes for the 12 visual data files. lib/server/visuals.ts
// whitelists these fields when it parses data/visuals/<slug>.json; nothing
// else reaches a component. Strings here fall into three groups
// (data/visuals/README.md):
//   - asFound: real text from a real artifact (step names, file names,
//     checkpoint names, contentAsFound, sessionTitleAsFound). Renders as
//     given.
//   - working: a placeholder or Claude's working description
//     (workingLabel, whatItWas, event, outcome and the like). Renders only
//     styled as a working label, like a slot marker, until Cruz renames it.
//   - invented: made-up demo data, always shown with the demo tag.

export interface StoreDate {
  event: string; // working
  date: string;
  endDate?: string;
}

export interface StoreListData {
  period: { start: string; end: string };
  stores: {
    order: number;
    name: string; // asFound: Cruz's own brand names (company mode)
    whatItWas: string; // working
    dates: StoreDate[];
    salesOnRecord: boolean;
  }[];
  counts: { stores: Fig; storesWithSalesOnRecord: Fig };
}

export interface WorkflowStep {
  id: string;
  name: string; // asFound
  n8nType: string; // asFound: the step type saved in the file
  kind: string; // structural grouping only, never rendered as text
  position: [number, number];
}

export interface WorkflowGraphData {
  counts: {
    nodes: Fig;
    workingSteps: Fig;
    stickyNotes: Fig;
    aiSteps: Fig;
    codeSteps: Fig;
    draftSteps: Fig;
  };
  canvas: { bounds: { minX: number; maxX: number; minY: number; maxY: number } };
  steps: WorkflowStep[];
  stickyNote: {
    name: string; // asFound
    position: [number, number];
    size: { width: number; height: number };
    contentAsFound: string; // asFound
  };
  connections: { from: string; to: string; branch: string | null }[];
  paths: { id: string; endsAt: string; draftStep: string | null; steps: string[] }[];
  replay: {
    invented: true;
    inquiry: { subject: string; fields: Record<string, string | number> };
    takesPath: string;
    endsInDraft: string;
    steps: { step: string; shows: string | null }[];
  };
  versionStrip: {
    window: { from: string; to: string; days: number };
    counts: {
      savedExports: Fig;
      daysWithASave: Fig;
      busiestDay: Fig & { dates?: string[] };
      longestGapDays: Fig;
    };
    markers: {
      id: string;
      date: string;
      time: string;
      nodes: number;
      steps: number;
      file: string; // asFound, carries the company name
      fileAnon: string; // fallback when the node is anonymous
    }[];
    days: { date: string; exports: number }[];
  };
}

export interface PhaseStripData {
  phases: { number: number; script: string; workingLabel: string; usesAI: boolean }[];
  shortRun: { phases: number[] };
  week1Send: {
    asOf: string;
    prospectsContacted: Fig;
    sendingDomains: Fig;
    inboxes: Fig;
    meetingsBooked: Fig;
  };
  outcome: { deals: Fig; salesConversations: Fig };
  end: { date: string };
}

export interface StageStripData {
  builtOn: { date: string };
  stages: { order: number; script: string; workingLabel: string; stubbed?: boolean }[];
  counts: {
    pythonScripts: Fig;
    pythonLines: Fig;
    instructionFiles: Fig;
    videosProduced: Fig;
    footageFilesReceived: Fig;
  };
  endState: { ran: boolean; lastActivity: { date: string } };
}

export interface FunnelData {
  campaign: { launched: { date: string }; snapshot: { date: string } };
  funnel: { stage: string; workingLabel: string; value: number; tag: Fig["tag"]; asOf: string }[];
  alsoReported: { autoRepliesAndOutOfOffice: Fig; bounces: Fig };
  end: { decided: string; stopped: string };
}

export interface PageMapData {
  website: {
    sections: { id: string; workingLabel: string; status: string }[];
    existedBy: { date: string };
    walkthroughVideoFirstViewed: { date: string };
  };
  googleBusinessProfile: { steps: { order: number; workingLabel: string }[] };
  timeline: { date: string; event: string }[]; // event: working
}

export interface ScheduleDialData {
  jobs: {
    id: string;
    workingLabel: string;
    repeat: "daily" | "hourly";
    times?: string[];
    minute?: number;
  }[];
  events: { id: string; workingLabel: string }[];
  scheduleHistory: {
    changes: { date: string; change: string; jobs: string[] }[]; // working
    jobsAtPeak: Fig;
    jobsAtEnd: Fig;
  };
  outage: {
    from: string;
    to: string;
    runsThatReportedSuccessButDidNothing: Fig;
    sessionsWithoutARecap: Fig;
    foundOn: { date: string; tag: Fig["tag"] };
    codeFixDeployed: { date: string; tag: Fig["tag"] };
  };
  referralWeb: {
    introductions: { order: number; date: string; introducedType: string; outcome: string }[]; // working
    count: Fig;
  };
  system: {
    firstCommit: string;
    lastCommit: string;
    suspended: { date: string };
    commits: Fig;
    pythonLines: Fig;
    automatedTestFunctions: Fig;
  };
}

export interface ModuleDiagramData {
  inheritedFromFirstPlatform: { id: string; workingLabel: string }[];
  newForThisClient: { id: string; workingLabel: string }[];
  alsoNewPerCodeListing: { id: string; workingLabel: string }[];
  removedFromBase: { id: string; workingLabel: string }[];
  engagement: { start: string; end: string };
  liveBar: { goLive: string; cancelled: string; days: Fig };
}

export interface PrivacyPipelineData {
  steps: { order: number; step: string; status: string | null; workingLabel: string }[];
  statusChain: string[]; // asFound: status values from the code
  gate: {
    order: { id: string; workingLabel: string }[];
    honestLimits: {
      offRosterNamesCanReachTheScrubModel: boolean;
      documentedResidualRisks: Fig;
    };
  };
  redTeamCases: {
    invented: true;
    inventedRoster: { fullName: string; initials: string }[];
    cases: {
      id: string;
      attack: string; // working
      inputShown: string; // invented demo content
      expected: string; // invented demo content
      caughtBy: string; // working
      realTest: string; // asFound: test name from a real file
    }[];
  };
  counts: { testFunctions: Fig; testFiles: Fig; commits: Fig; realSessionsRun: Fig };
}

export interface SessionOutlineData {
  date: string;
  time: { start: string; end?: string; minutes?: Fig; plannedMinutes?: Fig };
  sessionTitleAsFound: string; // asFound
  outline: {
    order: number;
    workingLabel: string;
    systems?: { id: string; workingLabel: string; newSinceJuly?: boolean }[];
  }[];
  playbookAfter?: { pages: Fig; date: string };
  outcome?: { payingClientsFromSession: Fig };
  onTheDay?: { event: string; tag: Fig["tag"] }[]; // event: working
}

export interface CheckpointReplayData {
  pipeline: {
    steps: { order: number; checkpoint: string; workingLabel: string }[]; // checkpoint: asFound
    queue: {
      claim: string; // working
      duplicateGuard: string; // working
      rescue: string; // working
      giveUpAfterAttempts: number;
      pollSeconds: number;
      onError: string; // working
    };
  };
  replay: {
    invented: true;
    failsAtStep: number;
    resumesAtStep: number;
    attempts: {
      attempt: number;
      steps: { order: number; checkpoint: string; result: string }[]; // result: invented demo
    }[];
  };
  counts: { testsPassedAtDeploy: Fig; testFunctions: Fig; pythonLines: Fig; commits: Fig };
}

export type VisualData =
  | { kind: "store-list"; data: StoreListData }
  | { kind: "workflow-graph"; data: WorkflowGraphData }
  | { kind: "phase-strip"; data: PhaseStripData }
  | { kind: "stage-strip"; data: StageStripData }
  | { kind: "funnel"; data: FunnelData }
  | { kind: "page-map"; data: PageMapData }
  | { kind: "schedule-dial"; data: ScheduleDialData }
  | { kind: "module-diagram"; data: ModuleDiagramData }
  | { kind: "privacy-pipeline"; data: PrivacyPipelineData }
  | { kind: "session-outline"; data: SessionOutlineData }
  | { kind: "checkpoint-replay"; data: CheckpointReplayData };
