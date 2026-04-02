import { useEffect, useMemo, useRef, useState } from 'react'
import { DIRECTIONS } from './constants'

const clamp = (value, min, max) => Math.max(min, Math.min(max, value))
const lerp = (from, to, t) => from + (to - from) * t
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3)
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

const buildTarget = (directionId) => {
  const xMap = { left: 28, center: 50, right: 72 }
  const yMap = { left: 22, center: 18, right: 22 }
  const x = xMap[directionId] ?? 50
  const y = yMap[directionId] ?? 20
  return { x, y }
}

const buildKeeperTarget = (directionId) => {
  const xMap = { left: 34, center: 50, right: 66 }
  const x = xMap[directionId] ?? 50
  return { x, y: 26 }
}

export const FutPlayGoalScene = ({ room, perspectiveSessionId }) => {
  const lastTurn = room?.lastTurn
  const lastTurnTs = lastTurn?.ts || 0
  const lastProcessedRef = useRef(0)
  const rafRef = useRef(null)
  const didImpactRef = useRef(false)

  const [ball, setBall] = useState({ x: 50, y: 86, scale: 1 })
  const [keeper, setKeeper] = useState({ x: 50, y: 26, rotate: 0, dive: false })
  const [stage, setStage] = useState('idle')
  const [impact, setImpact] = useState(false)
  const [flash, setFlash] = useState(null)
  const [fxKey, setFxKey] = useState(0)

  const attackerLabel = useMemo(() => {
    const attacker = room?.players?.find((player) => player.sessionId === lastTurn?.attackerId)
    return attacker?.handle || ''
  }, [lastTurn?.attackerId, room?.players])

  const defenderLabel = useMemo(() => {
    const defender = room?.players?.find((player) => player.sessionId === lastTurn?.defenderId)
    return defender?.handle || ''
  }, [lastTurn?.defenderId, room?.players])

  const hint = useMemo(() => {
    if (!room || room.status !== 'live') return null
    if (room.phase === 'attack') return room.attackerId === perspectiveSessionId ? 'Escolha o canto do chute' : 'Rival vai chutar…'
    if (room.phase === 'defense') return room.defenderId === perspectiveSessionId ? 'Adivinhe o canto da defesa' : 'Rival vai defender…'
    return null
  }, [perspectiveSessionId, room])

  useEffect(() => {
    if (!lastTurnTs || lastTurnTs <= lastProcessedRef.current) {
      return
    }

    lastProcessedRef.current = lastTurnTs

    const attackChoiceId = lastTurn.attackChoiceId
    const defenseChoiceId = lastTurn.defenseChoiceId
    const isGoal = Boolean(lastTurn.isGoal)

    const shotTarget = buildTarget(attackChoiceId)
    const keeperTarget = buildKeeperTarget(defenseChoiceId)

    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }

    setFxKey((prev) => prev + 1)
    setStage('animating')
    setImpact(false)
    setFlash(null)
    didImpactRef.current = false
    setBall({ x: 50, y: 86, scale: 1 })
    setKeeper({ x: 50, y: 26, rotate: 0, dive: false })

    const startTs = performance.now()
    const totalMs = 1100
    const flightMs = 620

    const step = () => {
      const now = performance.now()
      const elapsed = now - startTs
      const raw = clamp(elapsed / totalMs, 0, 1)
      const flightT = clamp(elapsed / flightMs, 0, 1)
      const easedFlight = easeOutCubic(flightT)

      const keeperArc = Math.sin(Math.PI * clamp(elapsed / (flightMs * 0.95), 0, 1))
      const keeperX = lerp(50, keeperTarget.x, easeInOutCubic(clamp(elapsed / (flightMs * 0.9), 0, 1)))
      const keeperY = 26 - keeperArc * 6
      const keeperRotate = clamp((keeperTarget.x - 50) * 1.35, -34, 34) * easeInOutCubic(clamp(elapsed / (flightMs * 0.95), 0, 1))

      let ballX = lerp(50, shotTarget.x, easedFlight)
      let ballY = lerp(86, shotTarget.y, easedFlight)
      let ballScale = lerp(1, 0.84, easedFlight)

      const hasImpact = elapsed >= flightMs

      if (hasImpact) {
        const afterT = clamp((elapsed - flightMs) / (totalMs - flightMs), 0, 1)
        const easedAfter = easeOutCubic(afterT)

        if (isGoal) {
          const netX = clamp(shotTarget.x, 18, 82)
          ballX = lerp(shotTarget.x, netX, easedAfter)
          ballY = lerp(shotTarget.y, 14, easedAfter)
          ballScale = lerp(0.84, 0.7, easedAfter)
        } else {
          const reboundX = clamp(shotTarget.x + (shotTarget.x >= 50 ? 16 : -16), 12, 88)
          ballX = lerp(shotTarget.x, reboundX, easedAfter)
          ballY = lerp(shotTarget.y, 62, easedAfter)
          ballScale = lerp(0.84, 0.95, easedAfter)
        }
      }

      setKeeper({
        x: keeperX,
        y: keeperY,
        rotate: keeperRotate,
        dive: elapsed >= flightMs * 0.25
      })

      setBall({
        x: ballX,
        y: ballY,
        scale: ballScale
      })

      if (elapsed >= flightMs && !didImpactRef.current) {
        didImpactRef.current = true
        setImpact(true)
        setFlash(isGoal ? 'goal' : 'save')
      }

      if (raw >= 1) {
        window.setTimeout(() => {
          setStage('idle')
          setImpact(false)
          setFlash(null)
          setBall({ x: 50, y: 86, scale: 1 })
          setKeeper({ x: 50, y: 26, rotate: 0, dive: false })
        }, 480)
        rafRef.current = null
        return
      }

      rafRef.current = window.requestAnimationFrame(step)
    }

    rafRef.current = window.requestAnimationFrame(step)

    return () => {
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current)
        rafRef.current = null
      }
    }
  }, [lastTurn, lastTurnTs])

  const label = useMemo(() => {
    if (!lastTurn || stage === 'idle') return null

    const attack = DIRECTIONS.find((item) => item.id === lastTurn.attackChoiceId)?.label || 'MEIO'
    const defense = DIRECTIONS.find((item) => item.id === lastTurn.defenseChoiceId)?.label || 'MEIO'

    return {
      title: lastTurn.isGoal ? 'GOOOL' : 'DEFESA',
      subtitle: `${attackerLabel || 'Atacante'}: ${attack} • ${defenderLabel || 'Goleiro'}: ${defense}`
    }
  }, [attackerLabel, defenderLabel, lastTurn, stage])

  return (
    <div className="relative w-full h-[240px] md:h-[280px] rounded-2xl overflow-hidden border border-white/10 bg-[#050505]">
      <style
        dangerouslySetInnerHTML={{
          __html: `
          @keyframes futplayNetRipple { 0% { transform: scale(1); opacity: 0.35; } 45% { transform: scale(1.06); opacity: 0.55; } 100% { transform: scale(1); opacity: 0.2; } }
          @keyframes futplayBallSpin { 0% { transform: translate(-50%, -50%) rotate(0deg); } 100% { transform: translate(-50%, -50%) rotate(360deg); } }
          @keyframes futplayKeeperShake { 0% { transform: translate(-50%, -50%) rotate(var(--rot)); } 30% { transform: translate(calc(-50% + 2px), calc(-50% - 1px)) rotate(calc(var(--rot) - 4deg)); } 60% { transform: translate(calc(-50% - 2px), calc(-50% + 1px)) rotate(calc(var(--rot) + 4deg)); } 100% { transform: translate(-50%, -50%) rotate(var(--rot)); } }
        `
        }}
      />

      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `
            radial-gradient(circle at 30% 18%, rgba(168,85,247,0.25), transparent 60%),
            radial-gradient(circle at 78% 22%, rgba(34,197,94,0.20), transparent 60%),
            repeating-linear-gradient(90deg, rgba(16,185,129,0.12) 0px, rgba(16,185,129,0.12) 24px, rgba(34,197,94,0.06) 24px, rgba(34,197,94,0.06) 48px),
            linear-gradient(180deg, rgba(12,18,30,0.92) 0%, rgba(5,5,5,0.94) 42%, rgba(6,20,12,0.94) 100%)
          `
        }}
      />

      <div className="absolute left-1/2 -translate-x-1/2 top-6 w-[74%] h-[78px] md:h-[86px]">
        <div className={`absolute inset-0 rounded-xl border-2 border-white/70 ${impact ? 'shadow-[0_0_18px_rgba(255,255,255,0.22)]' : ''}`} />
        <div className="absolute inset-[6px] rounded-lg border border-white/20" />
        <div
          className={`absolute inset-[10px] rounded-md opacity-55 ${impact ? 'opacity-75' : ''}`}
          style={{
            backgroundImage: 'linear-gradient(90deg, rgba(255,255,255,0.18) 1px, transparent 1px), linear-gradient(rgba(255,255,255,0.16) 1px, transparent 1px)',
            backgroundSize: '14px 14px'
          }}
        />
        <div className="absolute left-0 right-0 bottom-[-6px] h-[2px] bg-white/70" />
        {flash === 'goal' && (
          <div key={`net-${fxKey}`} className="absolute inset-[10px] rounded-md" style={{ animation: 'futplayNetRipple 650ms ease-out' }} />
        )}
      </div>

      <div className="absolute left-1/2 -translate-x-1/2 top-[112px] md:top-[122px] w-[82%] h-[118px] md:h-[134px] border border-white/8 rounded-2xl" />
      <div className="absolute left-1/2 -translate-x-1/2 top-[128px] md:top-[138px] w-[62%] h-[88px] md:h-[98px] border border-white/8 rounded-2xl" />
      <div className="absolute left-1/2 -translate-x-1/2 top-[168px] md:top-[184px] w-14 md:w-16 h-10 md:h-12 border border-white/8 rounded-full" />

      <div className="absolute left-0 right-0 bottom-10 md:bottom-12 h-[2px] bg-white/15" />

      <div
        className="absolute w-11 h-11 rounded-full bg-white/10 border border-white/25 flex items-center justify-center"
        style={{
          left: `${keeper.x}%`,
          top: `${keeper.y}%`,
          ['--rot']: `${keeper.rotate}deg`,
          transform: `translate(-50%, -50%) rotate(${keeper.rotate}deg)`,
          transition: stage === 'idle' ? 'transform 240ms ease, left 240ms ease, top 240ms ease' : 'none',
          boxShadow: '0 0 14px rgba(168,85,247,0.15)',
          animation: flash === 'save' && impact ? 'futplayKeeperShake 260ms ease-out' : 'none'
        }}
      >
        <div className="flex flex-col items-center leading-none select-none">
          <span className="text-lg">{keeper.dive ? '🧤' : '🧍'}</span>
          <span className="text-[10px] text-white/60 mt-[-2px]">GK</span>
        </div>
      </div>

      <div
        className="absolute w-5 h-5 rounded-full bg-white"
        style={{
          left: `${ball.x}%`,
          top: `${ball.y}%`,
          transform: `translate(-50%, -50%) scale(${ball.scale})`,
          transition: stage === 'idle' ? 'transform 220ms ease, left 220ms ease, top 220ms ease' : 'none',
          boxShadow: flash === 'save' && impact ? '0 0 18px rgba(59,130,246,0.25)' : '0 0 16px rgba(255,255,255,0.25)'
        }}
      />
      <div
        className="absolute w-5 h-5 rounded-full border border-black/25"
        style={{
          left: `${ball.x}%`,
          top: `${ball.y}%`,
          transform: `translate(-50%, -50%) scale(${ball.scale})`,
          opacity: stage === 'idle' ? 0 : 0.22,
          animation: stage === 'idle' ? 'none' : 'futplayBallSpin 420ms linear infinite',
          pointerEvents: 'none'
        }}
      />

      <div className="absolute left-1/2 -translate-x-1/2 bottom-4 md:bottom-5 flex flex-col items-center gap-2">
        <div className="w-2 h-2 rounded-full bg-white/40" />
        <div className="text-[10px] uppercase tracking-[0.2em] text-gray-400">marca do pênalti</div>
      </div>

      <div className={`absolute inset-0 pointer-events-none transition-opacity ${flash ? 'opacity-100' : 'opacity-0'}`}>
        <div className={`absolute inset-0 ${flash === 'goal' ? 'bg-green-500/8' : 'bg-blue-500/8'}`} />
      </div>

      {label ? (
        <div className="absolute left-4 right-4 top-4 flex flex-col md:flex-row md:items-center md:justify-between gap-2">
          <div className={`px-3 py-2 rounded-xl border ${label.title === 'GOOOL' ? 'bg-green-500/10 border-green-500/30 text-green-300' : 'bg-blue-500/10 border-blue-500/30 text-blue-200'}`}>
            <div className="text-xs font-black tracking-[0.2em]">{label.title}</div>
            <div className="text-[11px] text-white/80 mt-0.5">{label.subtitle}</div>
          </div>
          <div className="text-[10px] text-gray-400 uppercase tracking-[0.2em]">{room.status === 'finished' ? 'Fim de jogo' : stage === 'idle' ? '' : 'Lance resolvido'}</div>
        </div>
      ) : hint ? (
        <div className="absolute left-4 right-4 top-4">
          <div className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-gray-300">
            <span className="text-white/80">⚽</span>
            <span>{hint}</span>
          </div>
        </div>
      ) : null}
    </div>
  )
}
