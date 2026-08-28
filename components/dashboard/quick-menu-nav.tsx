import * as React from "react";
import Link from "next/link";
import { Package, Boxes, Coins, FileSpreadsheet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const QuickMenuNav = React.memo(function QuickMenuNav() {
  return (
    <Card className="border-border/60 shadow-xs">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-bold">Menu Cepat</CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-1 xl:grid-cols-2 gap-2">
        <Link href="/products">
          <Button variant="outline" className="w-full justify-start text-xs gap-2 h-9">
            <Package className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Produk</span>
          </Button>
        </Link>
        <Link href="/inventory">
          <Button variant="outline" className="w-full justify-start text-xs gap-2 h-9">
            <Boxes className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Inventori</span>
          </Button>
        </Link>
        <Link href="/expenses">
          <Button variant="outline" className="w-full justify-start text-xs gap-2 h-9">
            <Coins className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Kas & Biaya</span>
          </Button>
        </Link>
        <Link href="/reports">
          <Button variant="outline" className="w-full justify-start text-xs gap-2 h-9">
            <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Laporan</span>
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
});