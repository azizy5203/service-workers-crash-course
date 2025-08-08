import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function ServiceWorkerDemo() {
  const [registered, setRegistered] = useState(false);
  const [version, setVersion] = useState<string | null>(null);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .getRegistration()
        .then((reg) => setRegistered(!!reg));
      caches
        .keys()
        .then((keys) =>
          setVersion(keys.find((k) => k.startsWith("ww-crash")) ?? null)
        )
        .catch(() => null);
    }
  }, []);

  async function register() {
    if (!("serviceWorker" in navigator)) return;
    try {
      await navigator.serviceWorker.register("/sw.js");
      setRegistered(true);
      const keys = await caches.keys();
      setVersion(keys.find((k) => k.startsWith("ww-crash")) ?? null);
    } catch (err) {
      console.error("SW register error", err);
    }
  }

  async function unregister() {
    const regs = await navigator.serviceWorker.getRegistrations();
    await Promise.all(regs.map((r) => r.unregister()));
    setRegistered(false);
    setVersion(null);
  }

  async function clearCaches() {
    const keys = await caches.keys();
    await Promise.all(keys.map((k) => caches.delete(k)));
    setVersion(null);
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Button
          onClick={register}
          disabled={registered}>
          Register SW
        </Button>
        <Button
          variant="outline"
          onClick={unregister}
          disabled={!registered}>
          Unregister
        </Button>
        <Button
          variant="secondary"
          onClick={clearCaches}>
          Clear caches
        </Button>
        <Badge variant="secondary">
          {registered ? "Registered" : "Not registered"}
        </Badge>
        {version && <Badge>Cache {version}</Badge>}
      </div>
      <p className="text-sm text-muted-foreground">
        Register the Service Worker to enable offline caching and network
        fallback.
      </p>
    </div>
  );
}
