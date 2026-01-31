// ─── Drilldown Navigation Types ───

export interface DrilldownNode {
  id: string;
  title: string;
  description: string;
  icon?: string;
  type: "branch" | "chamber" | "politician" | "category" | "detail";
  meta?: Record<string, unknown>;
  items?: DrilldownNode[];
  legislatorId?: string;
  detailType?: string;
}

// ─── Legislator Types ───

export interface LegislatorSummary {
  bioguideId: string;
  firstName: string;
  lastName: string;
  officialFullName: string;
  party: string;
  state: string;
  district?: number;
  chamber: "senate" | "house";
  isCurrent: boolean;
  termStart: string;
  termEnd: string;
  congress: number;
  photoUrl: string;
  gender: string;
  birthday: string;
  senateClass?: number;
  stateRank?: string;
  leadershipRole?: string;
}

export interface LegislatorFull {
  bioguideId: string;
  ids: {
    thomas?: string;
    govtrack?: number;
    opensecrets?: string;
    votesmart?: number;
    fec?: string[];
    cspan?: number;
    icpsr?: number;
    wikipedia?: string;
    ballotpedia?: string;
  };
  name: {
    first: string;
    middle?: string;
    last: string;
    suffix?: string;
    nickname?: string;
    officialFull: string;
  };
  bio: {
    birthday: string;
    gender: string;
    religion?: string;
  };
  photoUrl: string;
  websiteUrl?: string;
  contactForm?: string;
  office?: string;
  phone?: string;
  terms: Term[];
  committees: CommitteeMembership[];
  leadershipRoles: LeadershipRole[];
  votingSummary?: VotingSummary;
  sponsoredBills: BillSummary[];
  cosponsoredBills: BillSummary[];
  keyVotes: KeyVote[];
  sources: {
    bioguide: string;
    congressGov: string;
    govtrack?: string;
    senate?: string;
    house?: string;
  };
}

export interface Term {
  type: "sen" | "rep";
  start: string;
  end: string;
  state: string;
  party: string;
  district?: number;
  class?: number;
  stateRank?: string;
  url?: string;
  office?: string;
  phone?: string;
  congress?: number;
}

export interface CommitteeMembership {
  committeeId: string;
  committeeName: string;
  role: string;
  chamber: "senate" | "house" | "joint";
}

export interface LeadershipRole {
  title: string;
  chamber: string;
  start: string;
  end?: string;
}

export interface VotingSummary {
  totalVotes: number;
  votesWithParty: number;
  votesAgainstParty: number;
  missedVotes: number;
  partyLoyaltyPercent: number;
  attendancePercent: number;
  nominateDim1?: number;
  nominateDim2?: number;
  congressNumber: number;
}

export interface BillSummary {
  billId: string;
  title: string;
  shortTitle?: string;
  introducedDate: string;
  latestAction: string;
  latestActionDate: string;
  congress: number;
  type: string;
  number: number;
  url: string;
}

export interface KeyVote {
  congress: number;
  chamber: "senate" | "house";
  rollNumber: number;
  date: string;
  question: string;
  billId?: string;
  billTitle?: string;
  result: string;
  memberVote: string;
  yeas: number;
  nays: number;
  url: string;
}

// ─── Search Types ───

export interface SearchEntry {
  id: string;
  n: string;
  s: string;
  p: string;
  c: "S" | "H";
  d?: number;
  cur: boolean;
}
