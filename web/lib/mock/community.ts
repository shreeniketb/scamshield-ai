import { ic3ElderFraud2025 } from "../data/ic3ElderFraud2025";
import type {
  Campaign,
  CircleHealthWeek,
  CommunitySummary,
  MapZip,
  MutationPoint,
  ScamTypeTotal,
  StateStat,
  WarningNetwork,
} from "../types";

function mulberry32(seed: number) {
  return function next() {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hourlyTrend(seed: number, hours: number, peak: number) {
  const rand = mulberry32(seed);
  const rate = 1.8 + rand() * 0.6;
  const lift = 0.08 + rand() * 0.45;
  return Array.from({ length: hours }, (_, i) => {
    const t = i / (hours - 1);
    const base = peak * (1 - Math.exp(-rate * t));
    const late = t > 0.62 ? peak * lift * ((t - 0.62) / 0.38) : 0;
    const wobble = Math.sin(t * Math.PI * 4) * peak * 0.035;
    return Math.max(0, Math.round(base + late + wobble + rand() * Math.max(1, peak * 0.05)));
  });
}

export const atlantaZips: MapZip[] = [
  { zip: "30318", lat: 33.79, lon: -84.44, reports_24h: 6, neighborhood: "West Midtown" },
  { zip: "30309", lat: 33.798, lon: -84.388, reports_24h: 5, neighborhood: "Midtown" },
  { zip: "30308", lat: 33.771, lon: -84.377, reports_24h: 4, neighborhood: "Old Fourth Ward" },
  { zip: "30306", lat: 33.786, lon: -84.351, reports_24h: 3, neighborhood: "Virginia-Highland" },
  { zip: "30307", lat: 33.768, lon: -84.337, reports_24h: 4, neighborhood: "Inman Park" },
  { zip: "30312", lat: 33.746, lon: -84.378, reports_24h: 3, neighborhood: "Grant Park" },
  { zip: "30316", lat: 33.73, lon: -84.34, reports_24h: 5, neighborhood: "East Atlanta" },
  { zip: "30317", lat: 33.75, lon: -84.32, reports_24h: 2, neighborhood: "Kirkwood" },
  { zip: "30319", lat: 33.87, lon: -84.34, reports_24h: 2, neighborhood: "Brookhaven" },
  { zip: "30324", lat: 33.82, lon: -84.36, reports_24h: 3, neighborhood: "Morningside" },
  { zip: "30305", lat: 33.83, lon: -84.39, reports_24h: 2, neighborhood: "Buckhead" },
  { zip: "30326", lat: 33.85, lon: -84.36, reports_24h: 1, neighborhood: "Lenox" },
  { zip: "30342", lat: 33.88, lon: -84.38, reports_24h: 1, neighborhood: "North Buckhead" },
  { zip: "30328", lat: 33.93, lon: -84.39, reports_24h: 2, neighborhood: "Sandy Springs" },
  { zip: "30327", lat: 33.86, lon: -84.42, reports_24h: 1, neighborhood: "Northwest Atlanta" },
  { zip: "30339", lat: 33.89, lon: -84.47, reports_24h: 3, neighborhood: "Vinings" },
  { zip: "30331", lat: 33.72, lon: -84.57, reports_24h: 4, neighborhood: "Southwest Atlanta" },
  { zip: "30311", lat: 33.73, lon: -84.47, reports_24h: 3, neighborhood: "West End" },
  { zip: "30310", lat: 33.73, lon: -84.42, reports_24h: 2, neighborhood: "Pittsburgh" },
  { zip: "30315", lat: 33.71, lon: -84.38, reports_24h: 3, neighborhood: "South Atlanta" },
  { zip: "30303", lat: 33.755, lon: -84.39, reports_24h: 2, neighborhood: "Downtown" },
  { zip: "30313", lat: 33.77, lon: -84.4, reports_24h: 2, neighborhood: "Georgia Tech" },
  { zip: "30332", lat: 33.776, lon: -84.4, reports_24h: 1, neighborhood: "Georgia Tech campus" },
  { zip: "30314", lat: 33.754, lon: -84.41, reports_24h: 2, neighborhood: "AUC" },
  { zip: "30344", lat: 33.68, lon: -84.44, reports_24h: 3, neighborhood: "East Point" },
];

export const campaigns: Campaign[] = [
  {
    id: "camp_grandparent_voice",
    name: "Grandparent voice-clone call",
    channels: ["call", "voice"],
    reports_24h: 11,
    trend: hourlyTrend(11, 72, 8),
    first_seen: "2026-09-25T09:10:00Z",
    areas: ["30318", "30309", "30316"],
    example_redacted: "Grandma it's me, I need bail money, please don't tell Mom…",
    how_to_spot: "A 'grandson' on a new number, rushed, asking you to keep it secret — then gift cards.",
    severity: "critical",
    variant_names: [
      "Variant A — bail money",
      "Variant B — adds urgency deadline",
      "Variant C — hospital bill",
    ],
  },
  {
    id: "camp_georgia_power",
    name: "Fake Georgia Power shutoff",
    channels: ["sms", "whatsapp"],
    reports_24h: 14,
    trend: hourlyTrend(22, 72, 10),
    first_seen: "2026-09-24T08:00:00Z",
    areas: ["30318", "30311", "30331"],
    example_redacted: "Your service will be disconnected TODAY. Pay at gpwr-bill[.]net…",
    how_to_spot: "Georgia Power does not collect over WhatsApp. Look at a paper bill.",
    severity: "warning",
    variant_names: ["Same-day shutoff", "Storm restoration fee"],
  },
  {
    id: "camp_medicare",
    name: "Fake Medicare card call",
    channels: ["call"],
    reports_24h: 9,
    trend: hourlyTrend(33, 72, 6),
    first_seen: "2026-09-20T12:00:00Z",
    areas: ["30305", "30319", "30328"],
    example_redacted: "Your Medicare card is cancelled unless you confirm your Social Security number…",
    how_to_spot: "Medicare will not cold-call for your SSN.",
    severity: "critical",
    variant_names: ["Card cancelled", "New card fee"],
  },
  {
    id: "camp_bank_fraud",
    name: "Fake bank freeze text",
    channels: ["sms"],
    reports_24h: 18,
    trend: hourlyTrend(44, 72, 12),
    first_seen: "2026-09-18T07:30:00Z",
    areas: ["30309", "30308", "30303", "30324"],
    example_redacted: "We froze a $1,940 charge. Confirm now: chase-secure[.]help/…",
    how_to_spot: "Open the bank app you already have. Never tap a texted link.",
    severity: "warning",
    variant_names: ["Frozen charge", "Unusual login"],
  },
  {
    id: "camp_peach_pass",
    name: "Fake Peach Pass toll",
    channels: ["sms"],
    reports_24h: 7,
    trend: hourlyTrend(55, 72, 5),
    first_seen: "2026-09-16T06:15:00Z",
    areas: ["30339", "30327", "30318"],
    example_redacted: "Unpaid toll $91.50. Avoid collections: peachpass-pay[.]co",
    how_to_spot: "Pay Peach Pass only on the account you already set up.",
    severity: "warning",
    variant_names: ["Unpaid toll", "Collections threat"],
  },
  {
    id: "camp_delivery",
    name: "Package notice noise",
    channels: ["sms"],
    reports_24h: 4,
    trend: hourlyTrend(66, 72, 3),
    first_seen: "2026-09-14T10:00:00Z",
    areas: ["30307", "30317"],
    example_redacted: "Your package is waiting. Pay a $2.95 redelivery fee at…",
    how_to_spot: "Carriers do not ask for a redelivery fee by text.",
    severity: "info",
    variant_names: ["Redelivery fee", "Customs hold"],
  },
  {
    id: "camp_irs_refund",
    name: "Fake IRS refund call",
    channels: ["call", "sms"],
    reports_24h: 6,
    trend: hourlyTrend(77, 72, 4),
    first_seen: "2026-09-13T14:20:00Z",
    areas: ["30315", "30310", "30344"],
    example_redacted: "You have a $2,400 IRS refund waiting. Confirm your routing number…",
    how_to_spot: "The IRS does not call about refunds on WhatsApp.",
    severity: "warning",
    variant_names: ["Refund waiting", "Audit threat"],
  },
];

// One list of rewordings per variant. Later variants start later in the 72-hour window
// so the Mutation Map can show the scam branching.
const variantScripts: Record<string, string[][]> = {
  camp_grandparent_voice: [
    [
      "Grandma it's me. I need bail money. Please don't tell Mom.",
      "Grandma, it's me — I'm locked up and I need bail money. Don't tell Mom yet.",
      "It's me, Grandma. I need bail money tonight. Please keep this between us.",
      "Grandma I'm in trouble. Bail money is due today. Don't tell Mom.",
    ],
    [
      "It's your grandson. Buy gift cards before 5pm and don't call anyone.",
      "I'm on a friend's phone. I need Apple gift cards before 5pm. Please don't tell Mom.",
      "Don't call anyone yet. Send Target cards before 5pm.",
      "Grandma please hurry. Gift cards before 5pm. Don't tell anyone.",
    ],
    [
      "There was an accident. The hospital needs a deposit. Read me the gift-card codes.",
      "I was in a wreck. They want a hospital deposit tonight. I'll tell you the cards to buy.",
      "Grandma I'm hurt. The hospital bill is due now. Buy the cards and read the codes.",
      "The hospital won't treat me until the deposit is paid. Read me the codes.",
    ],
  ],
  camp_georgia_power: [
    [
      "Your service will be disconnected today. Pay at gpwr-bill[.]net",
      "Georgia Power: pay today or the lights go off. gpwr-bill[.]net",
      "Final notice. Same-day shutoff unless you pay at gpwr-bill[.]net",
    ],
    [
      "Storm restoration fee due today. Pay at gpwr-restore[.]net to keep power.",
      "A storm fee is unpaid. Service shuts off unless you pay at gpwr-restore[.]net",
      "Restoration after the storm is not complete until the fee is paid.",
    ],
  ],
  camp_medicare: [
    [
      "Your Medicare card is cancelled unless you confirm your Social Security number.",
      "Medicare: your card is no longer valid. Confirm the number on this call.",
      "We are cancelling the Medicare card today unless you verify the number.",
    ],
    [
      "A new Medicare card has a fee. Read the card number so we can mail it.",
      "There is a charge for the replacement Medicare card. Confirm the account.",
      "Pay the new-card fee on this call or the card will not be issued.",
    ],
  ],
  camp_bank_fraud: [
    [
      "We froze a charge. Confirm now at chase-secure[.]help",
      "A charge was frozen on the card. Open chase-secure[.]help to release it.",
      "Bank alert: a charge is on hold. Confirm it was you at chase-secure[.]help",
    ],
    [
      "Unusual login on the account. Verify at chase-secure[.]help or the card locks.",
      "Someone signed in from a new device. Confirm at chase-secure[.]help",
      "We will lock the account after an unusual login unless you verify now.",
    ],
  ],
  camp_peach_pass: [
    [
      "Unpaid toll. Avoid a late fee at peachpass-pay[.]co",
      "Peach Pass toll is unpaid. Pay at peachpass-pay[.]co today.",
      "A toll is still open. Settle it at peachpass-pay[.]co",
    ],
    [
      "Unpaid toll is now in collections. Pay at peachpass-pay[.]co",
      "Collections notice for a Peach Pass toll. Pay at peachpass-pay[.]co",
      "A collector will call about the unpaid toll unless you pay at peachpass-pay[.]co",
    ],
  ],
  camp_delivery: [
    [
      "Your package is waiting. Pay a redelivery fee at the link in this text.",
      "Delivery failed. A small redelivery fee releases the package.",
      "The driver left. Pay the redelivery fee to schedule another attempt.",
    ],
    [
      "Customs is holding the package. Pay the hold fee to release it.",
      "A customs charge is due before the package can move.",
      "The package is in a customs hold. Pay the fee in this text.",
    ],
  ],
  camp_irs_refund: [
    [
      "You have an IRS refund waiting. Confirm the routing number.",
      "A tax refund is ready. We need the bank routing number to send it.",
      "IRS refund is on hold until the routing number is confirmed.",
    ],
    [
      "The IRS is auditing the return. Confirm the routing number to stop it.",
      "An audit starts today unless the refund account is confirmed.",
      "Audit notice: confirm the bank account or the refund is cancelled.",
    ],
  ],
};

function centroids(count: number) {
  if (count <= 1) return [{ x: 0, y: 0 }];
  if (count === 2) return [
    { x: -0.58, y: 0.08 },
    { x: 0.58, y: -0.06 },
  ];
  if (count === 3) return [
    { x: -0.64, y: 0.4 },
    { x: 0.62, y: 0.38 },
    { x: 0.02, y: -0.62 },
  ];
  return [
    { x: -0.55, y: 0.48 },
    { x: 0.55, y: 0.48 },
    { x: -0.55, y: -0.48 },
    { x: 0.55, y: -0.48 },
  ];
}

function scriptsFor(campaign: Campaign) {
  const written = variantScripts[campaign.id];
  if (written && written.length === campaign.variant_names.length) return written;
  return campaign.variant_names.map((name) => [
    campaign.example_redacted,
    `${name}. ${campaign.example_redacted}`,
    `${name}. ${campaign.how_to_spot}`,
  ]);
}

export function mutationPointsFor(campaign: Campaign): MutationPoint[] {
  const rand = mulberry32(campaign.id.split("").reduce((sum, char) => sum + char.charCodeAt(0), 1));
  const scripts = scriptsFor(campaign);
  const centers = centroids(scripts.length);
  const start = Date.parse(campaign.first_seen);
  const windowMs = 72 * 60 * 60 * 1000;
  const total = 78 + Math.floor(rand() * 28);
  const weights = centers.map((_, index) => 1.2 - index * 0.15);
  const weightSum = weights.reduce((sum, weight) => sum + weight, 0);
  let remaining = total;
  const counts = weights.map((weight, index) => {
    if (index === weights.length - 1) return Math.max(16, remaining);
    const count = Math.max(16, Math.round((weight / weightSum) * total));
    remaining -= count;
    return count;
  });

  const points: MutationPoint[] = [];
  counts.forEach((count, variant) => {
    const appear = start + (variant / Math.max(1, counts.length - 1)) * windowMs * 0.62;
    const span = Math.max(60 * 60 * 1000, start + windowMs - appear);
    const lines = scripts[variant];
    const center = centers[variant];
    for (let i = 0; i < count; i += 1) {
      const angle = rand() * Math.PI * 2;
      const radius = 0.05 + rand() * 0.16;
      const zip = campaign.areas[Math.floor(rand() * Math.max(1, campaign.areas.length))] ?? "30318";
      const text = lines[i % lines.length];
      points.push({
        x: center.x + Math.cos(angle) * radius,
        y: center.y + Math.sin(angle) * radius,
        variant,
        text_redacted: text.replace(/\$\d[\d,]*/g, "$#").replace(/\b\d{3,}\b/g, "###"),
        first_seen: new Date(appear + ((i + rand() * 0.35) / count) * span * 0.92).toISOString(),
        zip,
      });
    }
  });

  return points.sort((a, b) => Date.parse(a.first_seen) - Date.parse(b.first_seen));
}

export function warningNetworkFor(campaign: Campaign): WarningNetwork {
  const nodes: WarningNetwork["nodes"] = [
    { id: "first", ring: 0, status: "first", label: `First report · ${campaign.areas[0]}` },
  ];
  const edges: WarningNetwork["edges"] = [];
  for (let i = 0; i < 12; i += 1) {
    const id = `w${i}`;
    nodes.push({ id, ring: 1, status: "warned", label: `Circle warned ${i + 1}` });
    edges.push({ from: "first", to: id });
  }
  for (let i = 0; i < 28; i += 1) {
    const id = `e${i}`;
    const status = i < 18 ? "before" : i < 24 ? "after" : "outside";
    nodes.push({ id, ring: 2, status, label: `Family ${i + 1}` });
    edges.push({ from: `w${i % 12}`, to: id });
  }
  return {
    campaign_id: campaign.id,
    insight: "1 report protected 38 families within 2 hours.",
    nodes,
    edges,
  };
}

export const stateStats: StateStat[] = ic3ElderFraud2025.map(({ state, losses_usd, complaints }) => ({
  state,
  losses_usd,
  complaints,
}));

export const communitySummary: CommunitySummary = {
  active_campaigns_24h: 7,
  circles_warned_before_exposure: 38,
  payments_held: 12,
  dollars_protected: 8400,
  voice_clones_caught: 5,
  data_label: "Demo data",
};

export const scamTypeTotals: ScamTypeTotal[] = [
  { type: "Grandparent / family emergency", reports: 22 },
  { type: "Bank impersonation", reports: 18 },
  { type: "Utility shutoff", reports: 14 },
  { type: "Medicare / health", reports: 9 },
  { type: "Toll / Peach Pass", reports: 7 },
  { type: "IRS refund", reports: 6 },
  { type: "Delivery fee", reports: 4 },
];

export const circleHealthWeeks: CircleHealthWeek[] = [
  { week_label: "W1", calls: 1 },
  { week_label: "W2", calls: 0 },
  { week_label: "W3", calls: 2 },
  { week_label: "W4", calls: 1 },
  { week_label: "W5", calls: 0 },
  { week_label: "W6", calls: 1 },
  { week_label: "W7", calls: 0 },
  { week_label: "W8", calls: 1 },
];
