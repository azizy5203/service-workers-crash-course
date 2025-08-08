import { useEffect, useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

export default function DedicatedWorkerDemo() {
  const [limit, setLimit] = useState<number>(300000);
  const [progress, setProgress] = useState<number>(0);
  const [running, setRunning] = useState<boolean>(false);
  const [result, setResult] = useState<{
    count: number;
    timeMs: number;
    limit: number;
  } | null>(null);
  const workerRef = useRef<Worker | null>(null);

  useEffect(() => {
    return () => {
      if (workerRef.current) workerRef.current.terminate();
    };
  }, []);

  function start() {
    if (running) return;
    setResult(null);
    setProgress(0);
    setRunning(true);

    const worker = new Worker(
      new URL("../../workers/prime.worker.ts", import.meta.url),
      { type: "module" }
    );
    worker.onmessage = (e: MessageEvent) => {
      const data: any = e.data;
      if (data?.type === "progress") {
        setProgress(data.progress);
      } else if (data?.type === "result") {
        setResult({
          count: data.count,
          timeMs: data.timeMs,
          limit: data.limit,
        });
        setRunning(false);
        worker.terminate();
        workerRef.current = null;
      }
    };
    workerRef.current = worker;
    worker.postMessage({ type: "start", limit: Number(limit) });
  }

  function cancel() {
    if (workerRef.current) {
      workerRef.current.terminate();
      workerRef.current = null;
    }
    setRunning(false);
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Input
          type="number"
          min={10000}
          step={10000}
          value={limit}
          onChange={(e) => setLimit(Number(e.target.value))}
          className="w-40"
        />
        <Button
          onClick={start}
          disabled={running}>
          Start
        </Button>
        <Button
          variant="outline"
          onClick={cancel}
          disabled={!running}>
          Cancel
        </Button>
        <Badge variant="secondary">{running ? "Running" : "Idle"}</Badge>
      </div>
      <Progress value={progress} />
      {result && (
        <div className="text-sm text-muted-foreground">
          Found {result.count.toLocaleString()} primes ≤{" "}
          {result.limit.toLocaleString()} in {result.timeMs} ms
        </div>
      )}
    </div>
  );
}
