import { Coins, Copy, History, Play, RefreshCw, Search, Swords, Users } from 'lucide-react'
import { glassPanel, neonGlowGreen, neonGlowPurple } from '../../../shared/ui'

const formatHistoryDate = (value) => new Date(value).toLocaleString()

export const FutPlayHub = ({
  profile,
  userData,
  stakeInput,
  setStakeInput,
  roomCode,
  setRoomCode,
  history,
  openRooms,
  myRooms,
  onSaveHandle,
  onQuickMatch,
  onCreateRoom,
  onJoinByCode,
  onJoinRoom,
  onResumeRoom,
  onCancelRoom,
  onRefreshRooms
}) => (
  <div className="space-y-6 md:space-y-8">
    <div className={`${glassPanel} p-5 md:p-6 border-purple-500/30 ${neonGlowPurple}`}>
      <div className="grid gap-4 md:grid-cols-[1.1fr_0.9fr] md:items-start">
        <div>
          <p className="text-[10px] md:text-xs uppercase tracking-[0.2em] text-purple-300">PVP Arena (BET)</p>
          <h3 className="text-2xl md:text-3xl font-black text-white mt-1">FutPlay Matchmaking</h3>
          <p className="text-sm text-gray-400 mt-2 md:max-w-2xl">
            Arena modular com salas persistentes, quick match, histórico de partidas e liquidação em FUT.
          </p>
        </div>

        <div className="bg-[#050505]/70 border border-white/10 rounded-2xl p-4 space-y-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.15em] text-gray-500">Seu Handle de Arena</p>
            <div className="flex gap-2 mt-2">
              <input
                defaultValue={profile.handle}
                onBlur={(event) => onSaveHandle(event.target.value)}
                className="flex-1 bg-[#050505] border border-gray-700 rounded-xl p-3 text-white focus:border-purple-500 outline-none"
              />
              <button onClick={() => onSaveHandle(profile.handle)} className="px-4 rounded-xl bg-white/5 border border-white/10 text-gray-300 hover:text-white hover:bg-white/10 transition">
                OK
              </button>
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <div className="bg-white/5 rounded-xl border border-white/10 p-3">
              <p className="text-[10px] uppercase tracking-[0.15em] text-gray-500">Saldo Arena</p>
              <p className="text-xl font-black text-purple-300 mt-1">{userData.balances.fut.toFixed(0)} FUT</p>
            </div>
            <div className="bg-white/5 rounded-xl border border-white/10 p-3">
              <p className="text-[10px] uppercase tracking-[0.15em] text-gray-500">Histórico</p>
              <p className="text-xl font-black text-green-400 mt-1">{history.length} partidas</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div className="grid gap-6 md:grid-cols-[1fr_1fr]">
      <div className={`${glassPanel} p-5 md:p-6 border-purple-500/20`}>
        <div className="flex items-center gap-2 text-white font-bold">
          <Swords size={18} className="text-purple-400" />
          Configurar duelo
        </div>

        <div className="mt-5">
          <label className="text-xs text-gray-400 block mb-2">Valor da aposta em FUT</label>
          <input
            type="number"
            min="10"
            step="1"
            value={stakeInput}
            onChange={(event) => setStakeInput(event.target.value)}
            placeholder="Ex: 100"
            className="w-full bg-[#050505] border border-gray-700 rounded-xl p-4 text-white focus:border-purple-500 outline-none"
          />
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {[10, 25, 50, 100, 250, 500].map((value) => (
            <button key={value} onClick={() => setStakeInput(String(value))} className="px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-xs font-bold text-gray-300 hover:bg-white/10 transition">
              {value} FUT
            </button>
          ))}
        </div>

        <div className="grid gap-3 md:grid-cols-2 mt-5">
          <button onClick={onQuickMatch} className={`py-4 rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white font-black ${neonGlowPurple}`}>
            <Play size={18} className="inline mr-2" /> QUICK MATCH
          </button>
          <button onClick={onCreateRoom} className={`py-4 rounded-xl bg-gradient-to-r from-green-600 to-emerald-500 text-[#050505] font-black ${neonGlowGreen}`}>
            <Users size={18} className="inline mr-2" /> CRIAR SALA
          </button>
        </div>

        <div className="mt-5 bg-[#050505]/70 border border-white/10 rounded-2xl p-4">
          <div className="flex items-center gap-2 text-white font-bold">
            <Coins size={18} className="text-green-400" />
            Resumo da economia
          </div>
          <p className="text-sm text-gray-400 mt-3">
            Cada jogador bloqueia o próprio stake. A arena retém 15% individualmente e o prêmio líquido vai para quem vencer.
          </p>
        </div>
      </div>

      <div className={`${glassPanel} p-5 md:p-6 border-blue-500/20`}>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-white font-bold">
            <Search size={18} className="text-blue-400" />
            Salas e convites
          </div>
          <button onClick={onRefreshRooms} className="px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-gray-300 hover:text-white hover:bg-white/10 transition">
            <RefreshCw size={16} />
          </button>
        </div>

        <div className="mt-4 flex gap-2">
          <input
            value={roomCode}
            onChange={(event) => setRoomCode(event.target.value.toUpperCase())}
            placeholder="Código da sala"
            className="flex-1 bg-[#050505] border border-gray-700 rounded-xl p-3 text-white focus:border-blue-500 outline-none"
          />
          <button onClick={onJoinByCode} className="px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold transition">
            ENTRAR
          </button>
        </div>

        <div className="mt-5 space-y-3">
          {openRooms.length === 0 ? (
            <div className="bg-[#050505]/70 rounded-xl border border-white/10 p-4 text-sm text-gray-500">
              Nenhuma sala pública disponível agora. O quick match cria uma sala e já tenta preencher sua partida.
            </div>
          ) : (
            openRooms.map((room) => (
              <div key={room.id} className="bg-[#050505]/70 rounded-xl border border-white/10 p-4 flex justify-between gap-3 items-center">
                <div>
                  <p className="text-white font-bold">{room.code}</p>
                  <p className="text-xs text-gray-400">{room.players[0]?.handle} • {room.stake.toFixed(0)} FUT</p>
                </div>
                <button onClick={() => onJoinRoom(room.id)} className="px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition">
                  ENTRAR
                </button>
              </div>
            ))
          )}
        </div>

        <div className="mt-5">
          <p className="text-xs uppercase tracking-[0.15em] text-gray-500 mb-3">Minhas salas</p>
          <div className="space-y-3">
            {myRooms.length === 0 ? (
              <div className="bg-[#050505]/70 rounded-xl border border-white/10 p-4 text-sm text-gray-500">
                Você ainda não criou nem entrou em salas FutPlay.
              </div>
            ) : (
              myRooms.slice(0, 4).map((room) => (
                <div key={room.id} className="bg-[#050505]/70 rounded-xl border border-white/10 p-4 flex justify-between gap-3 items-center">
                  <div>
                    <p className="text-white font-bold">{room.code}</p>
                    <p className="text-xs text-gray-400">
                      {room.status === 'waiting' ? 'Aguardando rival' : room.status === 'live' ? 'Duelo em andamento' : 'Duelo encerrado'}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => onResumeRoom(room.id)} className="px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white text-xs font-bold hover:bg-white/10 transition">
                      ABRIR
                    </button>
                    {room.status === 'waiting' && (
                      <button onClick={() => onCancelRoom(room.id)} className="px-3 py-2 rounded-lg bg-red-500/10 border border-red-500/30 text-red-300 text-xs font-bold hover:bg-red-500/20 transition">
                        CANCELAR
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>

    <div className={`${glassPanel} p-5 md:p-6 border-green-500/20`}>
      <div className="flex items-center gap-2 text-white font-bold">
        <History size={18} className="text-green-400" />
        Histórico FutPlay
      </div>

      <div className="mt-4 space-y-3">
        {history.length === 0 ? (
          <div className="bg-[#050505]/70 rounded-xl border border-white/10 p-4 text-sm text-gray-500">
            Sem partidas concluídas ainda. Assim que você fechar duelos, o extrato FUT aparece aqui.
          </div>
        ) : (
          history.map((match) => (
            <div key={match.id} className="bg-[#050505]/70 rounded-xl border border-white/10 p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
              <div>
                <p className="font-bold text-white">
                  {match.result === 'win' ? 'Vitória' : match.result === 'draw' ? 'Empate' : 'Derrota'} • {match.playerScore} x {match.opponentScore}
                </p>
                <p className="text-xs text-gray-400">{match.playerHandle} vs {match.opponentHandle} • Sala {match.code}</p>
                <p className="text-[11px] text-gray-500 mt-1">{formatHistoryDate(match.finishedAt)}</p>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <p className="text-[10px] uppercase tracking-[0.15em] text-gray-500">Crédito</p>
                  <p className={`text-lg font-black ${match.credit > 0 ? 'text-green-400' : 'text-red-300'}`}>
                    {match.credit > 0 ? '+' : ''}{match.credit.toFixed(2)} FUT
                  </p>
                </div>
                <button onClick={() => navigator.clipboard?.writeText(match.code)} className="px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-gray-300 hover:text-white hover:bg-white/10 transition">
                  <Copy size={16} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  </div>
)
