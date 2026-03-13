"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { ProductsTable } from "@/components/products/products-table";

export default function ProductsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Товары</h1>
        <Link href="/products/new" className={buttonVariants()}>
          <Plus className="mr-2 h-4 w-4" />
          Добавить товар
        </Link>
      </div>
      <ProductsTable />
    </div>
  );
}
