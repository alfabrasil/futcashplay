import { useMemo, useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { glassPanel, neonGlowPurple } from '../../shared/ui'
import { FutPlayHub } from './futplay/FutPlayHub'
import { FutPlayMatchView } from './futplay/FutPlayMatchView'
import { useFutPlayArena } from './futplay/useFutPlayArena'

export const FutPlayArena = ({ userData, setUserData, onBack }) => {
  const [stakeInput, setStakeInput] = useState('')
  const [roomCode, setRoomCode] = useState('')

  const {
    profile,
    activeRoom,
    openRooms,
    myRooms,
    currentPlayer,
    opponentPlayer,
    currentOutcome,
    updateHandle,
    createRoom,
    quickMatch,
    joinRoom,
    joinByCode,
    cancelRoom,
    chooseDirection,
    setActiveRoomId,
    syncRooms
  } = useFutPlayArena({ userData, setUserData })

  const history = useMemo(() => {
    const entries = userData.arena?.futPlayHistory
    return Array.isArray(entries) ? entries : []
  }, [userData.arena?.futPlayHistory])

  const handleExitArena = () => {
    if (activeRoom?.status === 'live') {
      alert('Finalize o duelo FutPlay para sair da arena.')
      return
    }

    onBack()
  }

  const handleQuickMatch = () => quickMatch(stakeInput)
  const handleCreateRoom = () => createRoom({ stake: stakeInput })
  const handleJoinByCode = () => {
    joinByCode(roomCode)
    setRoomCode('')
  }

  const handleNewQuickMatch = () => {
    setActiveRoomId(null)
    quickMatch(stakeInput || 100)
  }

  return (
    <div className="space-y-6 md:space-y-8 animate-slideUp">
      <div className={`${glassPanel} p-5 md:p-6 border-purple-500/30 ${neonGlowPurple}`}>
        <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4">
          <div>
            <p className="text-[10px] md:text-xs uppercase tracking-[0.2em] text-purple-300">PVP Arena (BET)</p>
            <h3 className="text-2xl md:text-3xl font-black text-white mt-1">FutPlay</h3>
            <p className="text-sm text-gray-400 mt-2 md:max-w-2xl">
              Salas, quick match, histórico e liquidação em FUT com taxa individual de 15% por jogador.
            </p>
          </div>

          <button onClick={handleExitArena} className="self-start px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-sm font-bold text-gray-300 hover:text-white hover:bg-white/10 transition">
            <ArrowLeft size={16} className="inline mr-2" /> SAIR
          </button>
        </div>
      </div>

      {!activeRoom ? (
        <FutPlayHub
          profile={profile}
          userData={userData}
          stakeInput={stakeInput}
          setStakeInput={setStakeInput}
          roomCode={roomCode}
          setRoomCode={setRoomCode}
          history={history}
          openRooms={openRooms}
          myRooms={myRooms}
          onSaveHandle={updateHandle}
          onQuickMatch={handleQuickMatch}
          onCreateRoom={handleCreateRoom}
          onJoinByCode={handleJoinByCode}
          onJoinRoom={joinRoom}
          onResumeRoom={setActiveRoomId}
          onCancelRoom={cancelRoom}
          onRefreshRooms={syncRooms}
        />
      ) : (
        <FutPlayMatchView
          profile={profile}
          room={activeRoom}
          currentPlayer={currentPlayer}
          opponentPlayer={opponentPlayer}
          outcome={currentOutcome}
          onBack={() => {
            if (activeRoom.status === 'live') {
              alert('Finalize o duelo FutPlay para voltar ao lobby.')
              return
            }

            setActiveRoomId(null)
          }}
          onCancelRoom={cancelRoom}
          onChooseDirection={chooseDirection}
          onNewQuickMatch={handleNewQuickMatch}
        />
      )}
    </div>
  )
}
