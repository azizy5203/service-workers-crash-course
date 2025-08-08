/* eslint-disable no-restricted-globals */

const ports: MessagePort[] = []

function broadcast(data: any) {
    for (const p of ports) {
        try {
            p.postMessage(data)
        } catch (err) {
            // ignore
        }
    }
}

; (self as any).onconnect = (event: MessageEvent) => {
    const port: MessagePort = (event as any).ports[0]
    ports.push(port)
    port.start()
    port.postMessage({ type: 'welcome', clients: ports.length, time: Date.now() })

    port.onmessage = (e: MessageEvent) => {
        const msg: any = (e as any).data
        if (msg?.type === 'broadcast') {
            broadcast({ type: 'message', text: msg.text, time: Date.now() })
        } else if (msg?.type === 'disconnect') {
            const idx = ports.indexOf(port)
            if (idx >= 0) ports.splice(idx, 1)
            port.postMessage({ type: 'goodbye', clients: ports.length })
        } else if (msg?.type === 'ping') {
            port.postMessage({ type: 'pong', time: Date.now() })
        }
    }
}
