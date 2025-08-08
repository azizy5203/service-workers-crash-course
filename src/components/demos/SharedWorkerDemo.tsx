import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

export default function SharedWorkerDemo() {
  const workerRef = useRef<SharedWorker | null>(null);
  const portRef = useRef<MessagePort | null>(null);
  const [connected, setConnected] = useState(false);
  const [clients, setClients] = useState(1);
  const [text, setText] = useState("");
  const [feed, setFeed] = useState<{ time: number; text: string }[]>([]);

  useEffect(() => {
    try {
      const w = new SharedWorker(
        new URL("../../workers/shared.worker.ts", import.meta.url),
        {
          name: "ww-crash-shared",
        }
      );
      workerRef.current = w;
      portRef.current = w.port;
      w.port.start();
      w.port.onmessage = (e: MessageEvent) => {
        const msg: any = (e as any).data;
        if (msg?.type === "welcome") {
          setConnected(true);
          setClients(msg.clients ?? clients);
        } else if (msg?.type === "message") {
          setFeed((prev) =>
            [{ time: msg.time, text: msg.text }, ...prev].slice(0, 20)
          );
        } else if (msg?.type === "goodbye") {
          setClients(msg.clients ?? clients);
        }
      };
    } catch (err) {
      console.error("SharedWorker not supported", err);
    }

    return () => {
      if (portRef.current) {
        portRef.current.postMessage({ type: "disconnect" });
        portRef.current.close();
      }
    };
  }, []);

  function send() {
    if (!portRef.current || !text.trim()) return;
    portRef.current.postMessage({ type: "broadcast", text });
    setText("");
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type a message and broadcast across tabs"
        />
        <Button onClick={send}>Send</Button>
        <Badge variant="secondary">
          {connected ? "Connected" : "Not connected"}
        </Badge>
        <Badge>Peers {clients}</Badge>
      </div>
      <Separator />
      <div className="space-y-1 max-h-40 overflow-auto text-sm">
        {feed.length === 0 ? (
          <p className="text-muted-foreground">
            Open another tab of this app to see cross-tab messages.
          </p>
        ) : null}
        {feed.map((m, idx) => (
          <div
            key={idx}
            className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">
              {new Date(m.time).toLocaleTimeString()}
            </span>
            <span>{m.text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
