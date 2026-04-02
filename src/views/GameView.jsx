import { useEffect, useState } from 'react'
import { Gamepad2, Trophy, Play } from 'lucide-react'
import { glassPanel, neonGlowGreen, neonGlowPurple } from '../shared/ui'
import { FutPlayArena } from './games/FutPlayArena'

const experiences = {
  animalPenalty: {
    title: 'Animal Penalty',
    description: 'Acesso completo ao jogo oficial conectado pela pasta AnimalPenalty.',
    badge: 'JOGO OFICIAL',
    cardClass: `border-green-500/30 ${neonGlowGreen} bg-gradient-to-br from-[#0a0a0a] to-green-900/20`,
    buttonClass: 'bg-green-500 hover:bg-green-400 text-[#050505]',
    icon: Gamepad2,
    src: '/AnimalPenalty/dist/index.html?embedded=1&mode=local'
  },
  pvpArena: {
    title: 'PVP Arena (BET)',
    description: 'Arena 1x1 liberada com o primeiro jogo FutPlay valendo FUT.',
    badge: 'FUTPLAY AO VIVO',
    cardClass: `border-purple-500/30 ${neonGlowPurple} bg-gradient-to-br from-[#0a0a0a] to-purple-900/30`,
    buttonClass: 'bg-purple-600 hover:bg-purple-500 text-white',
    icon: Trophy
  }
}

export const GameView = ({ userData, setUserData, showFUT, setShowFUT }) => {
  const [selectedArenaGame, setSelectedArenaGame] = useState(null)
  const [bridgeStatus, setBridgeStatus] = useState({
    session: null,
    route: null,
    lastBalanceSyncAt: null,
    lastMatch: null
  })

  useEffect(() => {
    const handleBridgeMessage = (event) => {
      if (!event?.data || typeof event.data.type !== 'string') return
      if (event.origin && event.origin !== window.location.origin) return

      if (event.data.type === 'animal-penalty-balance-sync' && event.data.balances) {
        const nextUsd = Number(event.data.balances.usd)
        const nextFut = Number(event.data.balances.fut)

        setUserData((prev) => ({
          ...prev,
          balances: {
            ...prev.balances,
            usd: Number.isFinite(nextUsd) ? nextUsd : prev.balances.usd,
            fut: Number.isFinite(nextFut) ? nextFut : prev.balances.fut
          }
        }))

        setBridgeStatus((prev) => ({
          ...prev,
          lastBalanceSyncAt: Date.now()
        }))
      }

      if (event.data.type === 'animal-penalty-session' && event.data.session) {
        setBridgeStatus((prev) => ({
          ...prev,
          session: event.data.session
        }))
      }

      if (event.data.type === 'animal-penalty-route' && event.data.route) {
        setBridgeStatus((prev) => ({
          ...prev,
          session: event.data.session || prev.session,
          route: event.data.route
        }))
      }

      if (event.data.type === 'animal-penalty-match-finished' && event.data.match) {
        setBridgeStatus((prev) => ({
          ...prev,
          session: event.data.session || prev.session,
          lastMatch: event.data
        }))
      }
    }

    window.addEventListener('message', handleBridgeMessage)
    return () => window.removeEventListener('message', handleBridgeMessage)
  }, [setUserData])

  if (selectedArenaGame === 'futplay') {
    return (
      <div className="pb-32 md:pb-40 px-4 md:px-8 mt-4 md:mt-8">
        <div className="md:max-w-5xl md:mx-auto">
          <FutPlayArena
            userData={userData}
            setUserData={setUserData}
            onBack={() => setSelectedArenaGame(null)}
          />
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 md:space-y-8 animate-fadeIn pb-32 md:pb-40 px-4 md:px-8 mt-4 md:mt-8">
      <div
        onClick={() => setShowFUT(!showFUT)}
        className={`${glassPanel} p-4 md:p-6 flex justify-between items-center md:max-w-4xl md:mx-auto cursor-pointer hover:bg-white/5 transition`}
      >
        {showFUT ? (
          <>
            <div>
              <p className="text-xs md:text-sm text-gray-400">Saldo Game (FUT)</p>
              <p className="text-2xl md:text-4xl font-black text-purple-400" style={{ textShadow: '0 0 10px rgba(168,85,247,0.5)' }}>
                {userData.balances.fut.toLocaleString(undefined, { maximumFractionDigits: 0 })}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs md:text-sm text-gray-400">Equivalente USD</p>
              <p className="text-lg md:text-2xl font-bold text-white">${(userData.balances.fut / 100).toFixed(2)}</p>
            </div>
          </>
        ) : (
          <>
            <div>
              <p className="text-xs md:text-sm text-gray-400">Saldo Game (USD)</p>
              <p className="text-2xl md:text-4xl font-black text-green-400" style={{ textShadow: '0 0 10px rgba(34,197,94,0.35)' }}>
                ${(userData.balances.fut / 100).toFixed(2)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs md:text-sm text-gray-400">Equivalente FUT</p>
              <p className="text-lg md:text-2xl font-bold text-white">{userData.balances.fut.toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
            </div>
          </>
        )}
      </div>

      <div className={`${glassPanel} p-4 md:p-5 border-purple-500/20 md:max-w-4xl md:mx-auto`}>
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <p className="text-[10px] md:text-xs uppercase tracking-[0.2em] text-purple-300">PVP Arena (BET)</p>
            <h3 className="text-lg md:text-2xl font-black text-white mt-1">FutPlay inaugurando a arena</h3>
            <p className="text-xs md:text-sm text-gray-400 mt-2 md:max-w-2xl">
              Primeiro jogo jogável da arena: duelo 1x1 de pênaltis com aposta em FUT, taxa individual de 15% por jogador e prêmio líquido automático.
            </p>
          </div>
          <button
            onClick={() => setSelectedArenaGame('futplay')}
            className="px-5 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white font-black tracking-wide hover:scale-[1.01] active:scale-[0.99] transition"
          >
            JOGAR FUTPLAY
          </button>
        </div>
      </div>

      <div className="grid gap-4 md:gap-8 md:grid-cols-2 md:max-w-4xl md:mx-auto">
        {Object.entries(experiences).map(([key, config]) => {
          const Icon = config.icon
          const isDisabled = Boolean(config.disabled)

          return (
            <div key={key} className={`relative rounded-2xl overflow-hidden border p-6 flex flex-col justify-between ${config.cardClass}`}>
              <div className="absolute top-2 right-2 px-2 py-1 bg-white/10 text-white text-[10px] rounded border border-white/10">{config.badge}</div>
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 md:w-16 md:h-16 rounded-xl bg-white/10 flex items-center justify-center">
                  <Icon className="text-white md:w-8 md:h-8" size={28} />
                </div>
                <div>
                  <h3 className="text-xl md:text-2xl font-bold text-white">{config.title}</h3>
                  <p className="text-xs md:text-sm text-gray-300 mt-1">{config.description}</p>
                </div>
              </div>
              {key === 'animalPenalty' ? (
                <a
                  href="/animal-penalty"
                  className={`w-full py-3 md:py-4 rounded-xl font-black tracking-wide flex justify-center items-center gap-2 transition-colors md:text-lg ${config.buttonClass}`}
                >
                  <Play size={20} /> ABRIR AGORA
                </a>
              ) : (
                <button
                  onClick={() => setSelectedArenaGame('futplay')}
                  disabled={isDisabled}
                  className={`w-full py-3 md:py-4 rounded-xl font-black tracking-wide flex justify-center items-center gap-2 transition-colors md:text-lg ${config.buttonClass}`}
                >
                  <Play size={20} /> JOGAR AGORA
                </button>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
