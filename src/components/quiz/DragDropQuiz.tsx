import { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

const terms = [
  "Dedicated Worker",
  "Shared Worker",
  "Service Worker",
  "Transferable",
] as const;

type Term = (typeof terms)[number];

type ZoneKey = "dedicated" | "shared" | "service" | "transferable";

const definitions: Record<ZoneKey, string> = {
  dedicated: "One page ↔ one worker for background compute",
  shared: "Multiple tabs ↔ one worker via MessagePort",
  service: "Network proxy with offline cache",
  transferable: "Zero-copy pass of ArrayBuffer between threads",
};

const correct: Record<ZoneKey, Term> = {
  dedicated: "Dedicated Worker",
  shared: "Shared Worker",
  service: "Service Worker",
  transferable: "Transferable",
};

export default function DragDropQuiz() {
  const shuffled = useMemo(
    () => [...terms].sort(() => Math.random() - 0.5),
    []
  );
  const [answers, setAnswers] = useState<Partial<Record<ZoneKey, Term>>>({});
  const { toast } = useToast();

  function onDragStart(e: React.DragEvent, term: Term) {
    e.dataTransfer.setData("text/plain", term);
  }

  function onDrop(e: React.DragEvent, key: ZoneKey) {
    e.preventDefault();
    const term = e.dataTransfer.getData("text/plain") as Term;
    if (!term) return;
    setAnswers((prev) => ({ ...prev, [key]: term }));
  }

  function onDragOver(e: React.DragEvent) {
    e.preventDefault();
  }

  function reset() {
    setAnswers({});
  }

  function check() {
    const keys = Object.keys(definitions) as ZoneKey[];
    const total = keys.length;
    const correctCount = keys.reduce(
      (acc, k) => (answers[k] === correct[k] ? acc + 1 : acc),
      0
    );
    toast({
      title: `Score: ${correctCount}/${total}`,
      description: mnemonic(correctCount, total),
    });
  }

  function mnemonic(score: number, total: number) {
    if (score === total)
      return "Perfect! Remember: DOM? Don't in workers; Serve to Serve (Service Worker).";
    if (score >= 2)
      return "Nice! Chunk the trio: dedicated → shared → service.";
    return "Tip: Dedicated = one page helper; Shared = group chat; Service = network butler.";
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Drag these terms</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {shuffled.map((t) => (
            <Badge
              key={t}
              draggable
              onDragStart={(e) => onDragStart(e, t)}
              className="cursor-grab select-none">
              {t}
            </Badge>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Drop onto the correct definition</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {(Object.keys(definitions) as ZoneKey[]).map((key) => {
            const picked = answers[key];
            const isCorrect = picked && picked === correct[key];
            const isWrong = picked && picked !== correct[key];
            return (
              <div
                key={key}
                onDrop={(e) => onDrop(e, key)}
                onDragOver={onDragOver}
                className={`rounded-md border p-3 min-h-[56px] flex items-center justify-between ${
                  isCorrect
                    ? "border-green-500"
                    : isWrong
                    ? "border-red-500"
                    : "border-border"
                }`}>
                <div>
                  <div className="text-sm font-medium">{definitions[key]}</div>
                  <div className="text-xs text-muted-foreground">{key}</div>
                </div>
                <div>
                  {picked ? (
                    <Badge variant={isCorrect ? "default" : "destructive"}>
                      {picked}
                    </Badge>
                  ) : null}
                </div>
              </div>
            );
          })}

          <div className="flex items-center gap-2 pt-2">
            <Button onClick={check}>Check answers</Button>
            <Button
              variant="outline"
              onClick={reset}>
              Reset
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
