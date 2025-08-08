import { useState } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import "./index.css";
import DedicatedWorkerDemo from "@/components/demos/DedicatedWorkerDemo";
import SharedWorkerDemo from "@/components/demos/SharedWorkerDemo";
import ServiceWorkerDemo from "@/components/demos/ServiceWorkerDemo";
import DragDropQuiz from "@/components/quiz/DragDropQuiz";
import WorkersPlayground from "@/components/playground/WorkersPlayground";

function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [progress, setProgress] = useState(10);

  return (
    <TooltipProvider>
      <div className={darkMode ? "dark" : ""}>
        <div className="min-h-screen bg-background text-foreground">
          <header className="sticky top-0 z-10 border-b bg-background/70 backdrop-blur">
            <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
              <div className="flex items-center gap-3">
                <Badge>Crash Course</Badge>
                <h1 className="text-xl font-semibold">
                  Web Workers & Service Workers
                </h1>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <Label htmlFor="theme">Dark</Label>
                  <Switch
                    id="theme"
                    checked={darkMode}
                    onCheckedChange={setDarkMode}
                  />
                </div>
                <Button
                  variant="outline"
                  onClick={() => setProgress((p) => Math.min(100, p + 10))}>
                  +10%
                </Button>
              </div>
            </div>
          </header>

          <main className="mx-auto max-w-7xl px-4 py-6 grid gap-6 md:grid-cols-3">
            <section className="md:col-span-2 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Learning Path</CardTitle>
                  <CardDescription>
                    Micro-learning chunks with dual coding and mnemonics
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Tabs defaultValue="intro">
                    <TabsList className="flex flex-wrap">
                      <TabsTrigger value="intro">Intro</TabsTrigger>
                      <TabsTrigger value="dedicated">
                        Dedicated Workers
                      </TabsTrigger>
                      <TabsTrigger value="shared">Shared Workers</TabsTrigger>
                      <TabsTrigger value="service">Service Workers</TabsTrigger>
                      <TabsTrigger value="quiz">Quiz</TabsTrigger>
                      <TabsTrigger value="playground">Playground</TabsTrigger>
                    </TabsList>
                    <TabsContent
                      value="intro"
                      className="space-y-3">
                      <h2 className="text-lg font-medium">
                        Mental model: "Workers = Offloaders"
                      </h2>
                      <p className="text-sm text-muted-foreground">
                        Web Workers run code off the main thread. Think: Chef
                        (main thread) hires a Sous-chef (worker) to chop
                        vegetables while the Chef plates dishes.
                      </p>
                      <ul className="list-disc pl-6 text-sm">
                        <li>
                          <strong>Dedicated</strong>: one page ↔ one worker
                        </li>
                        <li>
                          <strong>Shared</strong>: many pages ↔ one worker
                        </li>
                        <li>
                          <strong>Service</strong>: network proxy & offline
                          cache
                        </li>
                      </ul>
                    </TabsContent>
                    <TabsContent value="dedicated">
                      <LessonDedicatedWorker />
                    </TabsContent>
                    <TabsContent value="shared">
                      <LessonSharedWorker />
                    </TabsContent>
                    <TabsContent value="service">
                      <LessonServiceWorker />
                    </TabsContent>
                    <TabsContent value="quiz">
                      <QuizDragDrop />
                    </TabsContent>
                    <TabsContent value="playground">
                      <PlaygroundWorkers />
                    </TabsContent>
                  </Tabs>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Memory Hacks</CardTitle>
                  <CardDescription>Mnemonics that stick</CardDescription>
                </CardHeader>
                <CardContent className="text-sm space-y-2">
                  <p>
                    <strong>DOM? Don&apos;t</strong> in workers: No access to
                    DOM. Use messages.
                  </p>
                  <p>
                    <strong>POST</strong> a <strong>MESSAGE</strong>: main ↔
                    worker via <code>postMessage</code> & <code>onmessage</code>
                    .
                  </p>
                  <p>
                    <strong>Serve to Serve</strong>: Service Worker serves
                    cached responses.
                  </p>
                </CardContent>
              </Card>
            </section>

            <aside className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Progress</CardTitle>
                  <CardDescription>Gamified dashboard</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">
                      Course completion
                    </span>
                    <span className="text-sm font-medium">{progress}%</span>
                  </div>
                  <Progress value={progress} />
                  <Separator className="my-4" />
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <Badge variant="secondary">Intro</Badge>
                    <Badge variant="secondary">Dedicated</Badge>
                    <Badge variant="secondary">Shared</Badge>
                    <Badge variant="secondary">Service</Badge>
                    <Badge variant="secondary">Quiz</Badge>
                    <Badge variant="secondary">Playground</Badge>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Tips</CardTitle>
                  <CardDescription>Dual coding: text + visuals</CardDescription>
                </CardHeader>
                <CardContent className="text-sm space-y-2">
                  <p>
                    <strong>Visual</strong>: Imagine workers as separate rooms
                    where helpers work.
                  </p>
                  <p>
                    <strong>Chunk</strong>: Learn dedicated → shared → service.
                  </p>
                </CardContent>
              </Card>
            </aside>
          </main>
        </div>
        <Toaster />
      </div>
    </TooltipProvider>
  );
}

function LessonDedicatedWorker() {
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">
        Dedicated worker demo: prime calculation without blocking UI.
      </p>
      <DedicatedWorkerDemo />
    </div>
  );
}

function LessonSharedWorker() {
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">
        Shared worker demo: multiple tabs communicate through one worker.
      </p>
      <SharedWorkerDemo />
    </div>
  );
}

function LessonServiceWorker() {
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">
        Service worker demo: offline cache and network proxy.
      </p>
      <ServiceWorkerDemo />
    </div>
  );
}

function QuizDragDrop() {
  return <DragDropQuiz />;
}

function PlaygroundWorkers() {
  return <WorkersPlayground />;
}

export default App;
