import type { CardData } from '../types'

export async function fetchCard(signal?: AbortSignal): Promise<CardData | null> {
  try {
    const res = await fetch('/api/card', { signal })
    if (!res.ok) return null
    return (await res.json()) as CardData
  } catch {
    return null
  }
}
