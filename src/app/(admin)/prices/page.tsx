"use client";

import { PricesTable } from "@/components/prices/prices-table";

export default function PricesPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Цены и скидки</h1>
      <PricesTable />
    </div>
  );
}
