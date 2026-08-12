import { useEffect, useRef, useState } from 'react'
import type { LanyardData } from '../lib/lanyard'
import { fetchLanyard } from '../lib/lanyard'

const SOCKET_URL = 'wss://api.lanyard.rest/socket?encoding=json'

type SocketMessage =
  | { op: 1; d: { heartbeat_interval: number } }
  | { op: 0; t: 'INIT_STATE'; d: LanyardData | Record<string, LanyardData> }
  | { op: 0; t: 'PRESENCE_UPDATE'; d: LanyardData }

export function useLanyard(discordId: string): {
  data: LanyardData | null
  connected: boolean
} {
  const [data, setData] = useState<LanyardData | null>(null)
  const [connected, setConnected] = useState(false)
  const idRef = useRef(discordId)
  idRef.current = discordId

  useEffect(() => {
    if (!discordId || discordId === 'YOUR_DISCORD_ID') return

    let socket: WebSocket | null = null
    let heartbeat: ReturnType<typeof setInterval> | null = null
    let helloTimer: ReturnType<typeof setTimeout> | null = null
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null
    let attempts = 0
    let closedByUs = false
    let cancelled = false

    const seed = async () => {
      const rest = await fetchLanyard(idRef.current)
      if (!cancelled) setData((prev) => prev ?? rest)
    }
    seed()

    const clearTimers = () => {
      if (heartbeat) {
        clearInterval(heartbeat)
        heartbeat = null
      }
      if (helloTimer) {
        clearTimeout(helloTimer)
        helloTimer = null
      }
    }

    const connect = () => {
      clearTimers()
      socket = new WebSocket(SOCKET_URL)

      socket.onopen = () => {
        setConnected(true)
        attempts = 0
        helloTimer = setTimeout(() => socket?.close(), 8000)
      }

      socket.onmessage = (event) => {
        const msg = JSON.parse(event.data as string) as SocketMessage
        if (msg.op === 1) {
          if (helloTimer) {
            clearTimeout(helloTimer)
            helloTimer = null
          }
          const interval = msg.d.heartbeat_interval
          if (heartbeat) clearInterval(heartbeat)
          heartbeat = setInterval(() => {
            socket?.send(JSON.stringify({ op: 3 }))
          }, interval)
          socket?.send(JSON.stringify({ op: 2, d: { subscribe_to_id: idRef.current } }))
        } else if (msg.op === 0 && (msg.t === 'INIT_STATE' || msg.t === 'PRESENCE_UPDATE')) {
          const presence = (msg.d as { discord_user?: unknown }).discord_user
            ? (msg.d as LanyardData)
            : (msg.d as Record<string, LanyardData>)[idRef.current]
          if (presence) setData(presence)
        }
      }

      socket.onclose = () => {
        setConnected(false)
        clearTimers()
        if (!closedByUs && !cancelled) {
          const delay = Math.min(1000 * 2 ** Math.min(attempts, 5), 30000)
          attempts += 1
          reconnectTimer = setTimeout(connect, delay)
        }
      }

      socket.onerror = () => {
        socket?.close()
      }
    }

    connect()

    return () => {
      cancelled = true
      closedByUs = true
      clearTimers()
      if (reconnectTimer) clearTimeout(reconnectTimer)
      socket?.close()
    }
  }, [discordId])

  return { data, connected }
}
