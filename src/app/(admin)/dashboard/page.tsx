"use client";

import { StatsCards } from "@/components/dashboard/stats-cards";

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Дашборд</h1>
      <StatsCards />
    </div>
  );
}
