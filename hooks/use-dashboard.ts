import * as React from "react";

import { toast } from "sonner";
import { dashboardService } from "@/services/dashboard/dashboard.service";
import type { DashboardKPIs } from "@/domain/dashboard/types";


export function useDashboardKPIs() {
  const [kpis, setKpis] = React.useState<DashboardKPIs | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    let active = true;

    async function fetchKPIs() {
      try {
        const data = await dashboardService.getDashboardKPIs();
        if (active) setKpis(data);
      } catch (err) {
        if (active) toast.error("Gagal memuat data dashboard.");
        console.error(err);
      } finally {
        if (active) setIsLoading(false);
      }
    }

    fetchKPIs();
    return () => {
      active = false;
    };
  }, []);

  return { kpis, isLoading };
}