import * as React from "react";

import { useRouter } from "next/navigation";


export function usePosShortcut(shortcutKey = "F4") {
  const router = useRouter();

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Mencegah trigger jika user sedang mengetik di input/textarea
      const target = e.target as HTMLElement;
      if (
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable
      ) {
        return;
      }

      if (e.key === shortcutKey) {
        e.preventDefault();
        router.push("/pos");
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [router, shortcutKey]);
}