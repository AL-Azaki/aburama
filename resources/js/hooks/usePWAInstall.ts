import { useCallback, useEffect, useRef, useState } from 'react'
import {
  canShowInstallBanner,
  dismissInstallBanner,
  isAndroid,
  isIOS,
  isStandalone,
} from '../utils/pwa'

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>
  userChoice: Promise<{
    outcome: 'accepted' | 'dismissed'
    platform: string
  }>
}

export function usePWAInstall() {
  const deferredPrompt = useRef<BeforeInstallPromptEvent | null>(null)

  const [visible, setVisible] = useState(false)
  const [ios, setIOS] = useState(false)
  const [android, setAndroid] = useState(false)
  const [canInstall, setCanInstall] = useState(false)

  const showBanner = useCallback(() => {
    if (!canShowInstallBanner()) return
    if (isStandalone()) return

    if (isIOS() || isAndroid()) {
      setVisible(true)
      return
    }

    if (deferredPrompt.current) {
      setVisible(true)
    }
  }, [])

  useEffect(() => {
    if (isStandalone()) return

    setIOS(isIOS())
    setAndroid(isAndroid())

    const installHandler = (event: Event) => {
      event.preventDefault()

      deferredPrompt.current = event as BeforeInstallPromptEvent
      setCanInstall(true)
      setVisible(true)
    }

    // Show the iOS instructions on the first visit and keep Android
    // responsive to the native prompt event when the browser exposes it.
    let timer = window.setTimeout(showBanner, 1200)

    const scrollHandler = () => {
      if (window.scrollY > 300) {
        showBanner()
        window.removeEventListener('scroll', scrollHandler)
      }
    }

    window.addEventListener('beforeinstallprompt', installHandler)
    window.addEventListener('scroll', scrollHandler)

    return () => {
      clearTimeout(timer)

      window.removeEventListener(
        'beforeinstallprompt',
        installHandler
      )

      window.removeEventListener(
        'scroll',
        scrollHandler
      )
    }
  }, [showBanner])

  const install = async () => {
    const promptEvent = deferredPrompt.current
    if (!promptEvent) return false

    try {
      await promptEvent.prompt()
      const choice = await promptEvent.userChoice

      if (choice.outcome === 'accepted') {
        setVisible(false)
      }

      return choice.outcome === 'accepted'
    } finally {
      deferredPrompt.current = null
      setCanInstall(false)
    }
  }

  const dismiss = () => {
    dismissInstallBanner()
    setVisible(false)
  }

  return {
    visible,
    ios,
    android,
    canInstall,
    install,
    dismiss,
  }
}