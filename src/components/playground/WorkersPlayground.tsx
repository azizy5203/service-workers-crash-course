import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

export default function WorkersPlayground() {
  const workerRef = useRef<Worker | null>(null);
  const [message, setMessage] = useState("Hello, Worker!");
  const [logs, setLogs] = useState<string[]>([]);
  const [bufferSizeMb, setBufferSizeMb] = useState(4);
  const [afterSendBytes, setAfterSendBytes] = useState<number | null>(null);

  useEffect(() => {
    const w = new Worker(
      new URL("../../workers/echo.worker.ts", import.meta.url),
      { type: "module" }
    );
    w.onmessage = (e: MessageEvent) => {
      const msg: any = e.data;
      setLogs((prev) => [JSON.stringify(msg), ...prev].slice(0, 20));
    };
    workerRef.current = w;
    return () => {
      w.terminate();
      workerRef.current = null;
    };
  }, []);

  function send(type: "echo" | "uppercase") {
    workerRef.current?.postMessage({ type, value: message });
  }

  function sendTransferable() {
    // Create a buffer and transfer ownership to the worker
    const bytes = Math.max(1, bufferSizeMb) * 1024 * 1024;
    const buffer = new ArrayBuffer(bytes);
    const view = new Uint8Array(buffer);
    for (let i = 0; i < view.length; i += 4096) {
      view[i] = 255; // touch pages to actually allocate
    }
    workerRef.current?.postMessage({ type: "transferCheck", buffer }, [buffer]);
    setAfterSendBytes(buffer.byteLength); // becomes 0 after transfer
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Input
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
        <Button onClick={() => send("echo")}>Echo</Button>
        <Button
          variant="outline"
          onClick={() => send("uppercase")}>
          Uppercase
        </Button>
      </div>
      <Separator />
      <div className="flex items-center gap-2">
        <Label htmlFor="size">Transfer ArrayBuffer (MB)</Label>
        <Input
          id="size"
          type="number"
          className="w-28"
          value={bufferSizeMb}
          min={1}
          max={64}
          onChange={(e) => setBufferSizeMb(Number(e.target.value))}
        />
        <Button
          variant="secondary"
          onClick={sendTransferable}>
          Send buffer (transfer)
        </Button>
        {afterSendBytes !== null && (
          <span className="text-sm text-muted-foreground">
            buffer bytes after send: {afterSendBytes}
          </span>
        )}
      </div>
      <Separator />
      <div className="text-xs max-h-40 overflow-auto space-y-1">
        {logs.map((l, i) => (
          <div
            key={i}
            className="font-mono">
            {l}
          </div>
        ))}
      </div>
    </div>
  );
}
