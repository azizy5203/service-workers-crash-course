/* eslint-disable no-restricted-globals */

self.onmessage = (e: MessageEvent) => {
    const msg: any = e.data
    if (msg?.type === 'echo') {
        ; (self as any).postMessage({ type: 'echo', value: msg.value })
    } else if (msg?.type === 'uppercase') {
        ; (self as any).postMessage({ type: 'uppercase', value: String(msg.value).toUpperCase() })
    } else if (msg?.type === 'sum') {
        const arr: number[] = Array.isArray(msg.value) ? msg.value : []
        const sum = arr.reduce((a, b) => a + b, 0)
            ; (self as any).postMessage({ type: 'sum', value: sum })
    } else if (msg?.type === 'transferCheck') {
        const len = msg.buffer?.byteLength ?? 0
            ; (self as any).postMessage({ type: 'transferCheck', bufferLength: len })
    }
}
