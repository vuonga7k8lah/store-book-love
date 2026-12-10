import { useCallback, useEffect, useRef, useState } from 'react'

export type MusicController = {
  playing: boolean
  notice: string
  play: () => Promise<void>
  pause: () => void
  toggle: () => void
  pickLocalFile: (file: File) => Promise<void>
  clearNotice: () => void
}

const MISSING_MP3_NOTICE =
  'Chưa tìm thấy public/music/mot-doi.mp3 — bạn có thể chọn file nhạc Một Đời (.mp3) trên máy để phát ngay.'

export function useMusic(defaultSrc = '/music/mot-doi.mp3'): MusicController {
  const [playing, setPlaying] = useState(false)
  const [notice, setNotice] = useState('')
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const blobUrlRef = useRef<string | null>(null)
  const srcRef = useRef(defaultSrc)

  const getAudio = useCallback(() => {
    if (!audioRef.current) {
      const a = new Audio()
      a.loop = true
      a.preload = 'none'
      a.addEventListener('error', () => {
        setPlaying(false)
        setNotice(MISSING_MP3_NOTICE)
      })
      audioRef.current = a
    }
    return audioRef.current
  }, [])

  const play = useCallback(async () => {
    const a = getAudio()
    if (!a.src) a.src = srcRef.current
    try {
      await a.play()
      setPlaying(true)
      setNotice('')
    } catch {
      setPlaying(false)
      setNotice(MISSING_MP3_NOTICE)
    }
  }, [getAudio])

  const pause = useCallback(() => {
    if (audioRef.current && !audioRef.current.paused) {
      try { audioRef.current.pause() } catch {}
    }
    setPlaying(false)
  }, [])

  const toggle = useCallback(() => {
    if (playing) pause()
    else void play()
  }, [playing, pause, play])

  const pickLocalFile = useCallback(async (file: File) => {
    if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current)
    const nextUrl = URL.createObjectURL(file)
    blobUrlRef.current = nextUrl
    srcRef.current = nextUrl
    const a = getAudio()
    a.src = nextUrl
    await play()
  }, [getAudio, play])

  const clearNotice = useCallback(() => setNotice(''), [])

  useEffect(() => () => {
    if (audioRef.current && !audioRef.current.paused) {
      try { audioRef.current.pause() } catch {}
    }
    if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current)
  }, [])

  return { playing, notice, play, pause, toggle, pickLocalFile, clearNotice }
}
