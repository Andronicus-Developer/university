"use client";

import React, { useEffect, useState } from "react";
import { AdminNoticeManager } from "@/components/notices/AdminNoticeManager";
import { UserNoticeFeed } from "@/components/notices/UserNoticeFeed";
import { Card } from "@/components/ui/card";
import { Loader2 } from "lucide-react";

export function NoticeBoard() {
  const [isSystemAdmin, setIsSystemAdmin] = useState<boolean | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/notices", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active) return;
        setIsSystemAdmin(Boolean(data?.viewer?.isSystemAdmin));
      })
      .catch(() => {
        if (active) setIsSystemAdmin(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (isSystemAdmin === null) {
    return (
      <Card className="p-10 text-center">
        <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin text-[#3882F6]" />
          <span>Loading notice board...</span>
        </div>
      </Card>
    );
  }

  return isSystemAdmin ? <AdminNoticeManager /> : <UserNoticeFeed />;
}
