import { useCallback, useEffect, useState } from 'react'

const MAX_TILT = 8

export interface TiltState {
  rotateX: number
  rotateY: number
  glareX: number
  glareY: number
  scale: number
  active: boolean
}

const RESET: TiltState = {
  rotateX: 0,
  rotateY: 0,
  glareX: 50,
  glareY: 50,
  scale: 1,
  active: false,
}

interface DeviceOrientationEventiOS extends DeviceOrientationEvent {
  requestPermission?: () => Promise<'granted' | 'denied'>
}

type TiltSource = 'mouse' | 'device' | null

export function useTilt() {
  const [tilt, setTilt] = useState<TiltState>(RESET)
  const [source, setSource] = useState<TiltSource>(null)
  const [deviceSupported, setDeviceSupported] = useState(false)

  useEffect(() => {
    const evt = typeof window !== 'undefined'
      ? (window.DeviceOrientationEvent as unknown as DeviceOrientationEventiOS | undefined)
      : undefined
    setDeviceSupported(!!evt)
  }, [])

  const onMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (source === 'device') return
    const rect = e.currentTarget.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width
    const py = (e.clientY - rect.top) / rect.height
    setSource('mouse')
    setTilt({
      rotateY: (px - 0.5) * 2 * MAX_TILT,
      rotateX: -(py - 0.5) * 2 * MAX_TILT,
      glareX: px * 100,
      glareY: py * 100,
      scale: 1.02,
      active: true,
    })
  }, [source])

  const onMouseLeave = useCallback(() => {
    if (source === 'device') return
    setSource(null)
    setTilt(RESET)
  }, [source])

  const onDeviceOrientation = useCallback(
    (e: DeviceOrientationEvent) => {
      if (source === 'mouse') return
      const beta = e.beta ?? 0
      const gamma = e.gamma ?? 0
      const betaNorm = Math.max(-45, Math.min(45, beta - 45)) / 45
      const gammaNorm = Math.max(-45, Math.min(45, gamma)) / 45
      setSource('device')
      setTilt({
        rotateX: -betaNorm * MAX_TILT,
        rotateY: gammaNorm * MAX_TILT,
        glareX: (gammaNorm + 1) * 50,
        glareY: (1 - betaNorm) * 50,
        scale: 1,
        active: true,
      })
    },
    [source],
  )

  const requestDeviceOrientation = useCallback(async () => {
    const evt = typeof window !== 'undefined'
      ? (window.DeviceOrientationEvent as unknown as DeviceOrientationEventiOS | undefined)
      : undefined
    if (!evt) return false
    if (typeof evt.requestPermission === 'function') {
      try {
        const result = await evt.requestPermission()
        if (result !== 'granted') return false
      } catch {
        return false
      }
    }
    window.addEventListener('deviceorientation', onDeviceOrientation, true)
    return true
  }, [onDeviceOrientation])

  const stopDeviceOrientation = useCallback(() => {
    window.removeEventListener('deviceorientation', onDeviceOrientation, true)
    setSource(null)
    setTilt(RESET)
  }, [onDeviceOrientation])

  useEffect(() => {
    return () => {
      window.removeEventListener('deviceorientation', onDeviceOrientation, true)
    }
  }, [onDeviceOrientation])

  return {
    tilt,
    source,
    deviceSupported,
    onMouseMove,
    onMouseLeave,
    requestDeviceOrientation,
    stopDeviceOrientation,
  }
}
