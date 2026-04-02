import { Bot, Copy, Play, Shield, Swords, Trophy, UserRound } from 'lucide-react'
import { DIRECTIONS } from './constants'
import { glassPanel, neonGlowPurple } from '../../../shared/ui'
import { FutPlayGoalScene } from './FutPlayGoalScene'

const getStatusLabel = (room) => {
  if (!room) return ''
  if (room.status === 'waiting') return 'Aguardando rival'
  if (room.status === 'finished') return 'Duelo encerrado'
  return 'Duelo ao vivo'
}

const getPhaseLabel = (room, profile) => {
  if (!room || room.status !== 'live') {
    return ''
  }

  if (room.phase === 'attack') {
    return room.attackerId === profile.sessionId ? 'Sua vez de atacar' : 'Aguardando o chute rival'
  }

  if (room.phase === 'defense') {
    return room.defenderId === profile.sessionId ? 'Sua vez de defender' : 'Aguardando a defesa rival'
  }

  return ''
}

export const FutPlayMatchView = ({
  profile,
  room,
  currentPlayer,
  opponentPlayer,
  outcome,
  onBack,
  onCancelRoom,
  onChooseDirection,
  onNewQuickMatch
}) => {
  const youAreAttacking = room?.phase === 'attack' && room.attackerId === profile.sessionId
  const youAreDefending = room?.phase === 'defense' && room.defenderId === profile.sessionId
  const canChoose = youAreAttacking || youAreDefending

  return (
    <div className="space-y-6 md:space-y-8 animate-slideUp">
      <div className={`${glassPanel} p-5 md:p-6 border-purple-500/30 ${neonGlowPurple}`}>
        <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4">
          <div>
            <p className="text-[10px] md:text-xs uppercase tracking-[0.2em] text-purple-300">Sala {room.code}</p>
            <h3 className="text-2xl md:text-3xl font-black text-white mt-1">FutPlay Arena</h3>
            <p className="text-sm text-gray-400 mt-2">
              {getStatusLabel(room)} • Stake {room.stake.toFixed(0)} FUT • Taxa individual {room.feePerPlayer.toFixed(2)} FUT
            </p>
          </div>

          <div className="flex gap-2">
            <button onClick={() => navigator.clipboard?.writeText(room.code)} className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-sm font-bold text-gray-300 hover:text-white hover:bg-white/10 transition">
              <Copy size={16} className="inline mr-2" /> COPIAR CÓDIGO
            </button>
            <button onClick={onBack} className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-sm font-bold text-gray-300 hover:text-white hover:bg-white/10 transition">
              VOLTAR
            </button>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className={`${glassPanel} p-4 border-purple-500/20`}>
          <p className="text-[10px] uppercase tracking-[0.15em] text-gray-500">Você</p>
          <p className="text-xl font-black text-white mt-2">{currentPlayer?.handle || profile.handle}</p>
          <p className="text-xs text-gray-400 mt-1">{room.scores?.[currentPlayer?.sessionId] || 0} gols</p>
        </div>
        <div className={`${glassPanel} p-4 border-blue-500/20`}>
          <p className="text-[10px] uppercase tracking-[0.15em] text-gray-500">Oponente</p>
          <p className="text-xl font-black text-white mt-2">{opponentPlayer?.handle || 'Aguardando'}</p>
          <p className="text-xs text-gray-400 mt-1">{opponentPlayer?.isBot ? 'Matchmaking local automatizado' : 'Sala PvP da arena'}</p>
        </div>
        <div className={`${glassPanel} p-4 border-green-500/20`}>
          <p className="text-[10px] uppercase tracking-[0.15em] text-gray-500">Prêmio Líquido</p>
          <p className="text-xl font-black text-green-400 mt-2">{room.prizePool.toFixed(2)} FUT</p>
          <p className="text-xs text-gray-400 mt-1">Sem empate: segue até decidir</p>
        </div>
      </div>

      {room.status === 'waiting' && (
        <div className={`${glassPanel} p-5 md:p-8 border-yellow-500/20`}>
          <div className="flex items-center gap-2 text-white font-bold">
            <UserRound size={18} className="text-yellow-400" />
            Sala aguardando rival
          </div>
          <p className="text-sm text-gray-400 mt-3">
            Compartilhe o código <span className="text-white font-bold">{room.code}</span> para outro jogador entrar. Enquanto isso, o stake fica reservado sem cobrança de taxa.
          </p>

          <div className="mt-5 flex flex-col md:flex-row gap-3">
            <button onClick={() => navigator.clipboard?.writeText(room.code)} className="flex-1 py-4 rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white font-black">
              <Copy size={18} className="inline mr-2" /> COPIAR CÓDIGO
            </button>
            <button onClick={() => onCancelRoom(room.id)} className="flex-1 py-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 font-black hover:bg-red-500/20 transition">
              CANCELAR SALA
            </button>
          </div>
        </div>
      )}

      {room.status === 'live' && (
        <div className={`${glassPanel} p-5 md:p-8 border-purple-500/30`}>
          <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-6">
            <div>
              <p className="text-[10px] uppercase tracking-[0.15em] text-gray-500">Turno {room.round} / 6</p>
              <h4 className="text-xl font-black text-white mt-1">{getPhaseLabel(room, profile)}</h4>
            </div>

            <div className="flex items-center gap-3">
              <div className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-center min-w-[100px]">
                <p className="text-[10px] text-gray-500">{currentPlayer?.handle || 'Você'}</p>
                <p className="text-2xl font-black text-white">{room.scores?.[currentPlayer?.sessionId] || 0}</p>
              </div>
              <div className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-center min-w-[100px]">
                <p className="text-[10px] text-gray-500">{opponentPlayer?.handle || 'Rival'}</p>
                <p className="text-2xl font-black text-white">{room.scores?.[opponentPlayer?.sessionId] || 0}</p>
              </div>
            </div>
          </div>

          <div className="bg-[#050505]/80 border border-white/10 rounded-2xl p-5 md:p-6">
            <div className="flex items-center justify-between gap-4 mb-5">
              <div className="flex items-center gap-2 text-sm text-gray-300">
                {youAreAttacking ? <Swords size={18} className="text-green-400" /> : youAreDefending ? <Shield size={18} className="text-blue-400" /> : <Play size={18} className="text-purple-300" />}
                <span>{youAreAttacking ? 'Escolha onde bater' : youAreDefending ? 'Escolha onde defender' : 'Aguardando a ação do outro lado'}</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-400">
                {opponentPlayer?.isBot ? <Bot size={16} className="text-purple-300" /> : <UserRound size={16} className="text-purple-300" />}
                <span>{opponentPlayer?.handle || 'Rival'}</span>
              </div>
            </div>

            <div className="mb-5">
              <FutPlayGoalScene room={room} perspectiveSessionId={profile.sessionId} />
            </div>

            <div className="grid grid-cols-3 gap-3">
              {DIRECTIONS.map((direction) => (
                <button
                  key={direction.id}
                  onClick={() => onChooseDirection(direction.id)}
                  disabled={!canChoose}
                  className={`${direction.id === 'left'
                    ? 'bg-blue-600/20 border-blue-500/40'
                    : direction.id === 'center'
                      ? 'bg-green-600/20 border-green-500/40'
                      : 'bg-purple-600/20 border-purple-500/40'
                  } border rounded-xl p-4 md:p-5 text-white font-black transition-colors ${canChoose ? 'hover:brightness-125' : 'opacity-50 cursor-not-allowed'}`}
                >
                  <div className="text-2xl mb-2">{direction.emoji}</div>
                  <div>{direction.label}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5 bg-[#050505]/70 border border-white/10 rounded-2xl p-4">
            <p className="text-xs uppercase tracking-[0.15em] text-gray-500 mb-3">Últimos lances</p>
            <div className="space-y-2">
              {room.logs?.length === 0 ? (
                <p className="text-sm text-gray-500">Aguardando o primeiro lance…</p>
              ) : (
                room.logs.map((entry) => (
                  <div key={entry.id} className="text-sm text-gray-300">{entry.message}</div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {room.status === 'finished' && outcome && (
        <div className={`${glassPanel} p-5 md:p-8 border-purple-500/30`}>
          <div className={`rounded-2xl p-5 md:p-6 border ${outcome.status === 'win'
            ? 'bg-green-500/10 border-green-500/30'
            : 'bg-red-500/10 border-red-500/30'
          }`}
          >
            <div className="flex items-center gap-3 mb-4">
              <Trophy className={outcome.status === 'win' ? 'text-green-400' : 'text-red-300'} size={24} />
              <div>
                <p className="text-[10px] uppercase tracking-[0.15em] text-gray-400">Resultado do duelo</p>
                <h4 className="text-2xl font-black text-white">
                  {outcome.status === 'win' ? 'Você venceu' : 'Você perdeu'}
                </h4>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div className="bg-[#050505]/70 rounded-xl border border-white/10 p-4">
                <p className="text-xs text-gray-500">Placar</p>
                <p className="text-xl font-black text-white mt-1">{outcome.playerScore} x {outcome.opponentScore}</p>
              </div>
              <div className="bg-[#050505]/70 rounded-xl border border-white/10 p-4">
                <p className="text-xs text-gray-500">Crédito líquido</p>
                <p className={`text-xl font-black mt-1 ${outcome.credit > 0 ? 'text-green-400' : 'text-red-300'}`}>
                  {outcome.credit > 0 ? '+' : ''}{outcome.credit.toFixed(2)} FUT
                </p>
              </div>
              <div className="bg-[#050505]/70 rounded-xl border border-white/10 p-4">
                <p className="text-xs text-gray-500">Taxa individual</p>
                <p className="text-xl font-black text-white mt-1">{outcome.feePerPlayer.toFixed(2)} FUT</p>
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-col md:flex-row gap-3">
            <button onClick={onNewQuickMatch} className={`flex-1 py-4 rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white font-black ${neonGlowPurple}`}>
              <Play size={18} className="inline mr-2" /> NOVO QUICK MATCH
            </button>
            <button onClick={onBack} className="flex-1 py-4 rounded-xl bg-white/5 border border-white/10 text-white font-black hover:bg-white/10 transition">
              VOLTAR PARA LOBBY
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
