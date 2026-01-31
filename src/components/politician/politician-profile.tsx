"use client";

import type { LegislatorFull } from "@/lib/types";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PersonalInfoPanel } from "./personal-info-panel";
import { PoliticalStructurePanel } from "./political-structure-panel";
import { PoliticalInvolvementPanel } from "./political-involvement-panel";
import { TermHistoryPanel } from "./term-history-panel";
import { PartyBadge } from "@/components/shared/party-badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

interface PoliticianProfileProps {
  legislator: LegislatorFull;
}

export function PoliticianProfile({ legislator }: PoliticianProfileProps) {
  const lastTerm = legislator.terms[legislator.terms.length - 1];
  const chamber =
    lastTerm.type === "sen" ? "Senate" : "House of Representatives";

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="w-4 h-4" />
          </Button>
        </Link>
        <div>
          <p className="text-xs text-muted-foreground">
            United States / Legislative Branch / {chamber}
          </p>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold">
              {legislator.name.officialFull}
            </h1>
            <PartyBadge party={lastTerm.party} />
          </div>
        </div>
      </div>

      <Tabs defaultValue="personal" className="w-full">
        <TabsList className="w-full justify-start">
          <TabsTrigger value="personal">Personal Info</TabsTrigger>
          <TabsTrigger value="structure">Political Structure</TabsTrigger>
          <TabsTrigger value="involvement">Political Involvement</TabsTrigger>
          <TabsTrigger value="history">Term History</TabsTrigger>
        </TabsList>
        <TabsContent value="personal" className="mt-6">
          <PersonalInfoPanel legislator={legislator} />
        </TabsContent>
        <TabsContent value="structure" className="mt-6">
          <PoliticalStructurePanel legislator={legislator} />
        </TabsContent>
        <TabsContent value="involvement" className="mt-6">
          <PoliticalInvolvementPanel legislator={legislator} />
        </TabsContent>
        <TabsContent value="history" className="mt-6">
          <TermHistoryPanel legislator={legislator} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
