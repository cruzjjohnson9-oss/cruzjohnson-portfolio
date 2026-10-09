import "server-only";

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";
import type { VisualData } from "../visual-types";

// Loads data/visuals/<slug>.json at build time. Each schema whitelists
// exactly the fields the visual may render; zod strips everything else
// (builderNote, rules, basis, sources, cruzSlots, decisionPending and so
// on) before a component sees the data. Entries the file marks
// showOnSite:false are dropped here too.

const tag = z.enum(["VERIFIED", "CLAIMED", "INFERRED"]);
const fig = z.object({
  value: z.number(),
  tag,
  asOf: z.string(),
  approx: z.boolean().optional(),
});
const pos = z.tuple([z.number(), z.number()]);

const storeList = z.object({
  period: z.object({ start: z.string(), end: z.string() }),
  stores: z.array(
    z.object({
      order: z.number(),
      name: z.string(),
      whatItWas: z.string(),
      dates: z.array(
        z.object({ event: z.string(), date: z.string(), endDate: z.string().optional() }),
      ),
      salesOnRecord: z.boolean(),
    }),
  ),
  counts: z.object({ stores: fig, storesWithSalesOnRecord: fig }),
});

const workflowGraph = z.object({
  workflow: z.object({
    counts: z.object({
      nodes: fig,
      workingSteps: fig,
      stickyNotes: fig,
      aiSteps: fig,
      codeSteps: fig,
      draftSteps: fig,
    }),
    canvas: z.object({
      bounds: z.object({ minX: z.number(), maxX: z.number(), minY: z.number(), maxY: z.number() }),
    }),
    steps: z.array(
      z.object({ id: z.string(), name: z.string(), n8nType: z.string(), kind: z.string(), position: pos }),
    ),
    stickyNote: z.object({
      name: z.string(),
      position: pos,
      size: z.object({ width: z.number(), height: z.number() }),
      contentAsFound: z.string(),
    }),
    connections: z.array(
      z.object({ from: z.string(), to: z.string(), branch: z.string().nullable() }),
    ),
    paths: z.array(
      z.object({
        id: z.string(),
        endsAt: z.string(),
        draftStep: z.string().nullable(),
        steps: z.array(z.string()),
      }),
    ),
  }),
  replay: z.object({
    invented: z.literal(true),
    inquiry: z.object({
      subject: z.string(),
      fields: z.record(z.string(), z.union([z.string(), z.number()])),
    }),
    takesPath: z.string(),
    endsInDraft: z.string(),
    steps: z.array(z.object({ step: z.string(), shows: z.string().nullable() })),
  }),
  versionStrip: z.object({
    window: z.object({ from: z.string(), to: z.string(), days: z.number() }),
    counts: z.object({
      savedExports: fig,
      daysWithASave: fig,
      busiestDay: fig.extend({ dates: z.array(z.string()).optional() }),
      longestGapDays: fig,
    }),
    markers: z.array(
      z.object({
        id: z.string(),
        date: z.string(),
        time: z.string(),
        nodes: z.number(),
        steps: z.number(),
        file: z.string(),
        fileAnon: z.string(),
      }),
    ),
    days: z.array(z.object({ date: z.string(), exports: z.number() })),
  }),
});

const phaseStrip = z.object({
  pipeline: z.object({
    phases: z.array(
      z.object({
        number: z.number(),
        script: z.string(),
        workingLabel: z.string(),
        usesAI: z.boolean(),
      }),
    ),
    shortRun: z.object({ phases: z.array(z.number()) }),
  }),
  week1Send: z.object({
    asOf: z.string(),
    prospectsContacted: fig,
    sendingDomains: fig,
    inboxes: fig,
    meetingsBooked: fig,
  }),
  outcome: z.object({ deals: fig, salesConversations: fig }),
  end: z.object({ date: z.string() }),
});

const stageStrip = z.object({
  builtOn: z.object({ date: z.string() }),
  stages: z.array(
    z.object({
      order: z.number(),
      script: z.string(),
      workingLabel: z.string(),
      stubbed: z.boolean().optional(),
    }),
  ),
  counts: z.object({
    pythonScripts: fig,
    pythonLines: fig,
    instructionFiles: fig,
    videosProduced: fig,
    footageFilesReceived: fig,
  }),
  endState: z.object({
    ran: z.boolean(),
    lastActivity: z.object({ date: z.string() }),
  }),
});

const funnel = z.object({
  campaign: z.object({
    launched: z.object({ date: z.string() }),
    snapshot: z.object({ date: z.string() }),
  }),
  funnel: z.array(
    z.object({
      stage: z.string(),
      workingLabel: z.string(),
      value: z.number(),
      tag,
      asOf: z.string(),
    }),
  ),
  alsoReported: z.object({ autoRepliesAndOutOfOffice: fig, bounces: fig }),
  end: z.object({ decided: z.string(), stopped: z.string() }),
});

const pageMap = z.object({
  website: z.object({
    sections: z.array(z.object({ id: z.string(), workingLabel: z.string(), status: z.string() })),
    existedBy: z.object({ date: z.string() }),
    walkthroughVideoFirstViewed: z.object({ date: z.string() }),
  }),
  googleBusinessProfile: z.object({
    steps: z.array(z.object({ order: z.number(), workingLabel: z.string() })),
  }),
  timeline: z.array(z.object({ date: z.string(), event: z.string() })),
});

const scheduleDial = z.object({
  schedule: z.object({
    jobs: z.array(
      z.object({
        id: z.string(),
        workingLabel: z.string(),
        repeat: z.enum(["daily", "hourly"]),
        times: z.array(z.string()).optional(),
        minute: z.number().optional(),
      }),
    ),
    events: z.array(z.object({ id: z.string(), workingLabel: z.string() })),
  }),
  scheduleHistory: z.object({
    changes: z.array(
      z.object({ date: z.string(), change: z.string(), jobs: z.array(z.string()) }),
    ),
    jobsAtPeak: fig,
    jobsAtEnd: fig,
  }),
  outage: z.object({
    from: z.string(),
    to: z.string(),
    runsThatReportedSuccessButDidNothing: fig,
    sessionsWithoutARecap: fig,
    foundOn: z.object({ date: z.string(), tag }),
    codeFixDeployed: z.object({ date: z.string(), tag }),
  }),
  referralWeb: z.object({
    introductions: z.array(
      z
        .object({
          order: z.number(),
          date: z.string().nullable(),
          introducedType: z.string().nullable(),
          outcome: z.string().nullable(),
          showOnSite: z.boolean().optional(),
        })
        .loose(),
    ),
    counts: z.object({ introductions: fig }),
  }),
  system: z.object({
    firstCommit: z.string(),
    lastCommit: z.string(),
    suspended: z.object({ date: z.string() }),
    commits: fig,
    pythonLines: fig,
    automatedTestFunctions: fig,
  }),
});

const moduleDiagram = z.object({
  inheritedFromFirstPlatform: z.array(z.object({ id: z.string(), workingLabel: z.string() })),
  newForThisClient: z.array(z.object({ id: z.string(), workingLabel: z.string() })),
  alsoNewPerCodeListing: z.array(z.object({ id: z.string(), workingLabel: z.string() })),
  removedFromBase: z.array(z.object({ id: z.string(), workingLabel: z.string() })),
  engagement: z.object({ start: z.string(), end: z.string() }),
  liveBar: z.object({ goLive: z.string(), cancelled: z.string(), days: fig }),
});

const privacyPipeline = z.object({
  stages: z.object({
    steps: z.array(
      z.object({
        order: z.number(),
        step: z.string(),
        status: z.string().nullable(),
        workingLabel: z.string(),
      }),
    ),
    statusChain: z.array(z.string()),
  }),
  gate: z.object({
    order: z.array(z.object({ id: z.string(), workingLabel: z.string() })),
    honestLimits: z.object({
      offRosterNamesCanReachTheScrubModel: z.boolean(),
      documentedResidualRisks: fig,
    }),
  }),
  redTeamCases: z.object({
    invented: z.literal(true),
    inventedRoster: z.array(z.object({ fullName: z.string(), initials: z.string() })),
    cases: z.array(
      z.object({
        id: z.string(),
        attack: z.string(),
        inputShown: z.string(),
        expected: z.string(),
        caughtBy: z.string(),
        realTest: z.string(),
      }),
    ),
  }),
  counts: z.object({ testFunctions: fig, testFiles: fig, commits: fig, realSessionsRun: fig }),
});

const sessionOutline = z.object({
  date: z.string(),
  time: z.object({
    start: z.string(),
    end: z.string().optional(),
    minutes: fig.optional(),
    plannedMinutes: fig.optional(),
  }),
  sessionTitleAsFound: z.string(),
  outline: z.object({
    items: z.array(
      z.object({
        order: z.number(),
        workingLabel: z.string(),
        systems: z
          .array(
            z.object({
              id: z.string(),
              workingLabel: z.string(),
              newSinceJuly: z.boolean().optional(),
            }),
          )
          .optional(),
      }),
    ),
  }),
  playbookAfter: z.object({ pages: fig, date: z.string() }).optional(),
  outcome: z.object({ payingClientsFromSession: fig }).nullable().optional(),
  onTheDay: z.array(z.object({ event: z.string(), tag })).optional(),
});

const checkpointReplay = z.object({
  pipeline: z.object({
    steps: z.array(
      z.object({ order: z.number(), checkpoint: z.string(), workingLabel: z.string() }),
    ),
    queue: z.object({
      claim: z.string(),
      duplicateGuard: z.string(),
      rescue: z.string(),
      giveUpAfterAttempts: z.number(),
      pollSeconds: z.number(),
      onError: z.string(),
    }),
  }),
  replay: z.object({
    invented: z.literal(true),
    failsAtStep: z.number(),
    resumesAtStep: z.number(),
    timeline: z.array(
      z
        .object({
          attempt: z.number().optional(),
          steps: z
            .array(z.object({ order: z.number(), checkpoint: z.string(), result: z.string() }))
            .optional(),
        })
        .loose(),
    ),
  }),
  counts: z.object({ testsPassedAtDeploy: fig, testFunctions: fig, pythonLines: fig, commits: fig }),
});

const fileShell = z
  .object({
    slug: z.string(),
    kind: z.string(),
    tag: z.enum(["real-structure", "invented-demo"]),
    asOf: z.string(),
    data: z.unknown(),
  })
  .loose();

// No images at all on the three anonymous nodes; the loader rejects them.
const NO_IMAGE_SLUGS = new Set([
  "farm-prototype",
  "coaching-company",
  "executive-coach-back-office",
]);

function rejectImages(slug: string, raw: unknown): void {
  const keys: string[] = [];
  const walk = (v: unknown): void => {
    if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === "object") {
      for (const [k, val] of Object.entries(v)) {
        keys.push(k);
        walk(val);
      }
    }
  };
  walk(raw);
  const hit = keys.find((k) => /image|photo|screenshot/i.test(k));
  if (hit) throw new Error(`visuals: ${slug} must carry no images (found key ${hit})`);
}

const cache = new Map<string, VisualData | null>();

/**
 * The sanitized visual data for a node, or null when the file is missing
 * (an empty frame in previews, nothing in the submitted build, and a line
 * in HANDOFF.md).
 */
export function getVisual(slug: string): VisualData | null {
  if (cache.has(slug)) return cache.get(slug) ?? null;

  const path = join(process.cwd(), "data", "visuals", `${slug}.json`);
  if (!existsSync(path)) {
    cache.set(slug, null);
    return null;
  }
  const raw: unknown = JSON.parse(readFileSync(path, "utf8"));
  const shell = fileShell.parse(raw);
  if (NO_IMAGE_SLUGS.has(slug)) rejectImages(slug, raw);

  let out: VisualData;
  switch (shell.kind) {
    case "store-list": {
      const d = storeList.parse(shell.data);
      out = { kind: "store-list", data: d };
      break;
    }
    case "workflow-graph": {
      const d = workflowGraph.parse(shell.data);
      out = {
        kind: "workflow-graph",
        data: {
          counts: d.workflow.counts,
          canvas: d.workflow.canvas,
          steps: d.workflow.steps,
          stickyNote: d.workflow.stickyNote,
          connections: d.workflow.connections,
          paths: d.workflow.paths,
          replay: d.replay,
          versionStrip: d.versionStrip,
        },
      };
      break;
    }
    case "phase-strip": {
      const d = phaseStrip.parse(shell.data);
      out = {
        kind: "phase-strip",
        data: {
          phases: d.pipeline.phases,
          shortRun: d.pipeline.shortRun,
          week1Send: d.week1Send,
          outcome: d.outcome,
          end: d.end,
        },
      };
      break;
    }
    case "stage-strip": {
      const d = stageStrip.parse(shell.data);
      out = { kind: "stage-strip", data: d };
      break;
    }
    case "funnel": {
      const d = funnel.parse(shell.data);
      out = { kind: "funnel", data: d };
      break;
    }
    case "page-map": {
      const d = pageMap.parse(shell.data);
      out = { kind: "page-map", data: d };
      break;
    }
    case "schedule-dial": {
      const d = scheduleDial.parse(shell.data);
      // Introduction 1 is held back until Q15: showOnSite false means the
      // site shows nothing about it, not even its date. It still counts in
      // the 5. The paying-client count is held back the same way.
      const introductions = d.referralWeb.introductions
        .filter((i) => i.showOnSite !== false)
        .map((i) => ({
          order: i.order,
          date: i.date ?? "",
          introducedType: i.introducedType ?? "",
          outcome: i.outcome ?? "",
        }))
        .filter((i) => i.date !== "" && i.introducedType !== "");
      out = {
        kind: "schedule-dial",
        data: {
          jobs: d.schedule.jobs,
          events: d.schedule.events,
          scheduleHistory: d.scheduleHistory,
          outage: d.outage,
          referralWeb: { introductions, count: d.referralWeb.counts.introductions },
          system: d.system,
        },
      };
      break;
    }
    case "module-diagram": {
      const d = moduleDiagram.parse(shell.data);
      out = { kind: "module-diagram", data: d };
      break;
    }
    case "privacy-pipeline": {
      const d = privacyPipeline.parse(shell.data);
      out = {
        kind: "privacy-pipeline",
        data: {
          steps: d.stages.steps,
          statusChain: d.stages.statusChain,
          gate: d.gate,
          redTeamCases: d.redTeamCases,
          counts: d.counts,
        },
      };
      break;
    }
    case "session-outline": {
      const d = sessionOutline.parse(shell.data);
      out = {
        kind: "session-outline",
        data: {
          date: d.date,
          time: d.time,
          sessionTitleAsFound: d.sessionTitleAsFound,
          outline: d.outline.items,
          playbookAfter: d.playbookAfter,
          outcome: d.outcome ?? undefined,
          onTheDay: d.onTheDay,
        },
      };
      break;
    }
    case "checkpoint-replay": {
      const d = checkpointReplay.parse(shell.data);
      const attempts = d.replay.timeline
        .filter(
          (t): t is { attempt: number; steps: { order: number; checkpoint: string; result: string }[] } =>
            typeof t.attempt === "number" && Array.isArray(t.steps),
        )
        .map((t) => ({ attempt: t.attempt, steps: t.steps }));
      out = {
        kind: "checkpoint-replay",
        data: {
          pipeline: d.pipeline,
          replay: {
            invented: true,
            failsAtStep: d.replay.failsAtStep,
            resumesAtStep: d.replay.resumesAtStep,
            attempts,
          },
          counts: d.counts,
        },
      };
      break;
    }
    default:
      throw new Error(`visuals: unknown kind ${shell.kind} in ${slug}`);
  }

  cache.set(slug, out);
  return out;
}
