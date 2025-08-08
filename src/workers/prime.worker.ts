/* eslint-disable no-restricted-globals */

type StartMessage = { type: 'start'; limit: number }

type WorkerMessage = StartMessage

type ProgressMessage = { type: 'progress'; progress: number }

type ResultMessage = { type: 'result'; limit: number; count: number; timeMs: number }

function countPrimesUpTo(limit: number, onProgress: (p: number) => void): number {
    const visited = new Uint8Array(limit + 1)
    let count = 0
    for (let i = 2; i <= limit; i++) {
        if (visited[i] === 0) {
            count++
            for (let j = i * 2; j <= limit; j += i) {
                visited[j] = 1
            }
        }
        if (i % Math.max(10_000, Math.floor(limit / 100)) === 0) {
            onProgress(Math.round((i / limit) * 100))
        }
    }
    onProgress(100)
    return count
}

self.onmessage = (event: MessageEvent<WorkerMessage>) => {
    const data = event.data
    if (data.type === 'start') {
        const start = performance.now()
        const limit = Math.min(Math.max(10_000, data.limit), 5_000_000)
        const count = countPrimesUpTo(limit, (p) => {
            ; (self as any).postMessage({ type: 'progress', progress: p } as ProgressMessage)
        })
        const end = performance.now()
        const result: ResultMessage = { type: 'result', limit, count, timeMs: Math.round(end - start) }
            ; (self as any).postMessage(result)
    }
}
