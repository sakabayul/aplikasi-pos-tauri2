"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, ShoppingCart, Package, Boxes, Coins } from "lucide-react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Button } from "@/components/ui/button";


export function GlobalSearch() {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  // Handle Listener Keyboard Shortcut (Ctrl+K)
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    };

    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  const runCommand = (command: () => void) => {
    setOpen(false);
    command();
  };

  return (
    <>
      {/* Trigger Button di Topbar */}
      <Button
        onClick={() => setOpen(true)}
        className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg border border-border/60 bg-muted/30 text-xs text-muted-foreground hover:bg-muted/50 transition-colors text-left"
      >
        <Search className="h-3.5 w-3.5" />
        <span>
          Tekan{" "}
          <kbd className="font-mono bg-muted px-1.5 py-0.5 rounded border border-border text-[10px]">
            Ctrl+K
          </kbd>{" "}
          untuk pencarian cepat
        </span>
      </Button>

      {/* Modal Dialog Command Palette */}
      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput placeholder="Cari menu atau fitur POS..." />
        <CommandList>
          <CommandEmpty>Menu tidak ditemukan.</CommandEmpty>
          <CommandGroup heading="Navigasi Utama">
            <CommandItem
              onSelect={() => runCommand(() => router.push("/pos"))}
              className="gap-2 cursor-pointer"
            >
              <ShoppingCart className="h-4 w-4" />
              <span>POS Kasir</span>
            </CommandItem>
            <CommandItem
              onSelect={() => runCommand(() => router.push("/products"))}
              className="gap-2 cursor-pointer"
            >
              <Package className="h-4 w-4" />
              <span>Kelola Produk</span>
            </CommandItem>
            <CommandItem
              onSelect={() => runCommand(() => router.push("/inventory"))}
              className="gap-2 cursor-pointer"
            >
              <Boxes className="h-4 w-4" />
              <span>Stok & Inventori</span>
            </CommandItem>
            <CommandItem
              onSelect={() => runCommand(() => router.push("/expenses"))}
              className="gap-2 cursor-pointer"
            >
              <Coins className="h-4 w-4" />
              <span>Kas & Biaya Operasional</span>
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </>
  );
}