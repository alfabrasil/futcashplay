import { useCallback, useEffect, useMemo, useState } from 'react'
import { DEFAULT_BOT_HANDLE, DIRECTIONS, HISTORY_LIMIT, KICKS_PER_PLAYER } from './constants'
import {
  buildTurnLog,
  canJoinRoom,
  cloneRoom,
  createBaseRoom,
  createId,
  createPlayer,
  getDirectionById,
  getEarlyWinner,
  getOpponentPlayer,
  getPlayerBySession,
  getRoomEconomics,
  getRoomOutcome,
  isRoomParticipant
} from './helpers'
import { cleanupRooms, loadProfile, loadRooms, saveProfile, saveRooms } from './storage'

const getNowLabel = () => `${new Date().toLocaleDateString()} às ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`

const getRoomWinnerByScore = (room) => {
  const [firstPlayer, secondPlayer] = room.players
  if (!firstPlayer || !secondPlayer) {
    return null
  }

  const firstScore = room.scores?.[firstPlayer.sessionId] || 0
  const secondScore = room.scores?.[secondPlayer.sessionId] || 0

  if (firstScore === secondScore) {
    return null
  }

  return firstScore > secondScore ? firstPlayer.sessionId : secondPlayer.sessionId
}

const finalizeResolvedTurn = (room) => {
  const nextRoom = cloneRoom(room)
  const attacker = getPlayerBySession(nextRoom, nextRoom.attackerId)
  const defender = getPlayerBySession(nextRoom, nextRoom.defenderId)
  const attackChoice = getDirectionById(nextRoom.attackChoice, DIRECTIONS)
  const defenseChoice = getDirectionById(nextRoom.defenseChoice, DIRECTIONS)

  if (!attacker || !defender || !attackChoice || !defenseChoice) {
    return room
  }

  const isGoal = attackChoice.id !== defenseChoice.id
  const turnTs = Date.now()

  nextRoom.kicksTaken = {
    ...nextRoom.kicksTaken,
    [attacker.sessionId]: (nextRoom.kicksTaken?.[attacker.sessionId] || 0) + 1
  }

  if (isGoal) {
    nextRoom.scores = {
      ...nextRoom.scores,
      [attacker.sessionId]: (nextRoom.scores?.[attacker.sessionId] || 0) + 1
    }
  }

  nextRoom.lastTurn = {
    id: createId('turn'),
    ts: turnTs,
    attackerId: attacker.sessionId,
    defenderId: defender.sessionId,
    attackChoiceId: attackChoice.id,
    defenseChoiceId: defenseChoice.id,
    isGoal
  }

  nextRoom.logs = [
    {
      id: createId('log'),
      message: buildTurnLog({ attacker, defender, attackChoice, defenseChoice, isGoal }),
      ts: turnTs
    },
    ...(nextRoom.logs || [])
  ].slice(0, 12)

  const earlyWinner = getEarlyWinner(nextRoom)
  const totalKicksTaken = Object.values(nextRoom.kicksTaken || {}).reduce((sum, value) => sum + value, 0)
  const perPlayer = nextRoom.kicksPerPlayer || KICKS_PER_PLAYER
  const totalPossibleKicks = perPlayer * 2

  if (earlyWinner) {
    nextRoom.status = 'finished'
    nextRoom.phase = 'finished'
    nextRoom.winnerId = earlyWinner
    nextRoom.finishedAt = Date.now()
    nextRoom.updatedAt = Date.now()
    nextRoom.attackChoice = null
    nextRoom.defenseChoice = null
    return nextRoom
  }

  if (totalKicksTaken >= totalPossibleKicks) {
    const winnerByScore = getRoomWinnerByScore(nextRoom)
    if (winnerByScore) {
      nextRoom.status = 'finished'
      nextRoom.phase = 'finished'
      nextRoom.winnerId = winnerByScore
      nextRoom.finishedAt = Date.now()
      nextRoom.updatedAt = Date.now()
      nextRoom.attackChoice = null
      nextRoom.defenseChoice = null
      return nextRoom
    }

    nextRoom.kicksPerPlayer = (nextRoom.kicksPerPlayer || KICKS_PER_PLAYER) + 1
  }

  nextRoom.round += 1
  nextRoom.phase = 'attack'
  nextRoom.attackChoice = null
  nextRoom.defenseChoice = null
  nextRoom.attackerId = defender.sessionId
  nextRoom.defenderId = attacker.sessionId
  nextRoom.updatedAt = Date.now()

  return nextRoom
}

export const useFutPlayArena = ({ userData, setUserData }) => {
  const [profile, setProfile] = useState(() => loadProfile())
  const [rooms, setRooms] = useState(() => cleanupRooms(loadRooms()))
  const [activeRoomId, setActiveRoomId] = useState(null)

  const syncRooms = useCallback(() => {
    const nextRooms = cleanupRooms(loadRooms())
    saveRooms(nextRooms)
    setRooms(nextRooms)
    return nextRooms
  }, [])

  const commitRooms = useCallback((updater) => {
    const currentRooms = cleanupRooms(loadRooms())
    const nextRooms = cleanupRooms(updater(currentRooms))
    saveRooms(nextRooms)
    setRooms(nextRooms)
    return nextRooms
  }, [])

  const appendWalletEntry = useCallback((entry) => {
    setUserData((prev) => {
      const arenaState = prev.arena || {}
      const processedSettlementIds = arenaState.processedSettlementIds || []
      const futPlayHistory = arenaState.futPlayHistory || []

      return {
        ...prev,
        balances: entry.balanceUpdater ? entry.balanceUpdater(prev.balances) : prev.balances,
        notifications: entry.notification
          ? [{ id: Date.now(), message: entry.notification, date: getNowLabel() }, ...(prev.notifications || [])]
          : (prev.notifications || []),
        transactions: entry.transaction
          ? [{ id: Date.now() + 1, ...entry.transaction }, ...(prev.transactions || [])]
          : (prev.transactions || []),
        arena: entry.historyEntry || entry.processedSettlementId
          ? {
            ...arenaState,
            processedSettlementIds: entry.processedSettlementId
              ? [entry.processedSettlementId, ...processedSettlementIds].slice(0, HISTORY_LIMIT * 3)
              : processedSettlementIds,
            futPlayHistory: entry.historyEntry
              ? [entry.historyEntry, ...futPlayHistory].slice(0, HISTORY_LIMIT)
              : futPlayHistory
          }
          : arenaState
      }
    })
  }, [setUserData])

  useEffect(() => {
    const handleStorage = (event) => {
      if (!event.key || event.key.includes('futcash_futplay_')) {
        syncRooms()
      }
    }

    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [syncRooms])

  useEffect(() => {
    syncRooms()
  }, [syncRooms])

  const activeRoom = useMemo(
    () => rooms.find((room) => room.id === activeRoomId) || null,
    [rooms, activeRoomId]
  )

  const openRooms = useMemo(
    () => rooms.filter((room) => canJoinRoom(room, profile.sessionId)).sort((a, b) => b.createdAt - a.createdAt),
    [rooms, profile.sessionId]
  )

  const myRooms = useMemo(
    () => rooms.filter((room) => isRoomParticipant(room, profile.sessionId)).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0)),
    [rooms, profile.sessionId]
  )

  const ensureStakeAvailable = useCallback((stake) => {
    const economics = getRoomEconomics(stake)

    if (!Number.isFinite(economics.safeStake) || economics.safeStake < 10) {
      alert('A aposta mínima do FutPlay é 10 FUT.')
      return null
    }

    if (economics.safeStake > userData.balances.fut) {
      alert('Saldo FUT insuficiente para entrar na arena.')
      return null
    }

    return economics
  }, [userData.balances.fut])

  const updateHandle = useCallback((handleValue) => {
    const normalized = handleValue.trim().replace(/\s+/g, '')
    const nextHandle = normalized.startsWith('@') ? normalized : `@${normalized}`

    if (nextHandle.length < 4) {
      alert('Defina um username com pelo menos 3 caracteres.')
      return
    }

    const nextProfile = {
      ...profile,
      handle: nextHandle.toLowerCase()
    }

    saveProfile(nextProfile)
    setProfile(nextProfile)
  }, [profile])

  const createRoom = useCallback(({ stake, fillWithBot = false }) => {
    const economics = ensureStakeAvailable(stake)
    if (!economics) {
      return
    }

    const host = createPlayer({
      sessionId: profile.sessionId,
      handle: profile.handle,
      role: 'host'
    })

    const room = createBaseRoom({
      stake: economics.safeStake,
      host
    })

    appendWalletEntry({
      balanceUpdater: (balances) => ({ ...balances, fut: balances.fut - economics.safeStake }),
      notification: `🎟️ Entrada confirmada no FutPlay. ${economics.safeStake.toFixed(0)} FUT bloqueados na sala ${room.code}.`,
      transaction: {
        type: 'futplay_entry',
        title: `Entrada FutPlay • Sala ${room.code}`,
        amount: economics.safeStake,
        date: getNowLabel(),
        positive: false,
        currency: 'FUT'
      }
    })

    const nextRooms = commitRooms((currentRooms) => {
      const baseRooms = currentRooms.filter((currentRoom) => currentRoom.id !== room.id)
      return [room, ...baseRooms]
    })

    setActiveRoomId(room.id)

    if (fillWithBot) {
      const botPlayer = createPlayer({
        sessionId: `${room.id}_bot`,
        handle: DEFAULT_BOT_HANDLE,
        isBot: true,
        role: 'guest'
      })

      commitRooms((currentRooms) => currentRooms.map((currentRoom) => {
        if (currentRoom.id !== room.id || currentRoom.status !== 'waiting') {
          return currentRoom
        }

        return {
          ...currentRoom,
          status: 'live',
          phase: 'attack',
          updatedAt: Date.now(),
          players: [...currentRoom.players, botPlayer],
          scores: { ...currentRoom.scores, [botPlayer.sessionId]: 0 },
          kicksTaken: { ...currentRoom.kicksTaken, [botPlayer.sessionId]: 0 },
          attackerId: currentRoom.players[0].sessionId,
          defenderId: botPlayer.sessionId
        }
      }))
    } else {
      setRooms(nextRooms)
    }
  }, [appendWalletEntry, commitRooms, ensureStakeAvailable, profile.handle, profile.sessionId])

  const joinRoom = useCallback((roomId) => {
    const targetRoom = rooms.find((room) => room.id === roomId)
    if (!targetRoom || !canJoinRoom(targetRoom, profile.sessionId)) {
      alert('Essa sala não está mais disponível.')
      syncRooms()
      return
    }

    const economics = ensureStakeAvailable(targetRoom.stake)
    if (!economics) {
      return
    }

    appendWalletEntry({
      balanceUpdater: (balances) => ({ ...balances, fut: balances.fut - economics.safeStake }),
      notification: `⚔️ Você entrou na sala ${targetRoom.code} e travou ${economics.safeStake.toFixed(0)} FUT para o duelo.`,
      transaction: {
        type: 'futplay_entry',
        title: `Entrada FutPlay • Sala ${targetRoom.code}`,
        amount: economics.safeStake,
        date: getNowLabel(),
        positive: false,
        currency: 'FUT'
      }
    })

    commitRooms((currentRooms) => currentRooms.map((currentRoom) => {
      if (currentRoom.id !== roomId || !canJoinRoom(currentRoom, profile.sessionId)) {
        return currentRoom
      }

      const guest = createPlayer({
        sessionId: profile.sessionId,
        handle: profile.handle,
        role: 'guest'
      })

      return {
        ...currentRoom,
        status: 'live',
        phase: 'attack',
        updatedAt: Date.now(),
        players: [...currentRoom.players, guest],
        scores: { ...currentRoom.scores, [guest.sessionId]: 0 },
        kicksTaken: { ...currentRoom.kicksTaken, [guest.sessionId]: 0 },
        attackerId: currentRoom.players[0].sessionId,
        defenderId: guest.sessionId
      }
    }))

    setActiveRoomId(roomId)
  }, [appendWalletEntry, ensureStakeAvailable, profile.handle, profile.sessionId, rooms, syncRooms, commitRooms])

  const joinByCode = useCallback((codeValue) => {
    const code = codeValue.trim().toUpperCase()
    const room = rooms.find((item) => item.code === code)

    if (!room) {
      alert('Sala não encontrada.')
      return
    }

    joinRoom(room.id)
  }, [joinRoom, rooms])

  const quickMatch = useCallback((stake) => {
    const economics = ensureStakeAvailable(stake)
    if (!economics) {
      return
    }

    const availableRoom = openRooms.find((room) => room.stake === economics.safeStake)

    if (availableRoom) {
      joinRoom(availableRoom.id)
      return
    }

    createRoom({ stake: economics.safeStake, fillWithBot: true })
  }, [createRoom, ensureStakeAvailable, joinRoom, openRooms])

  const cancelRoom = useCallback((roomId) => {
    const room = rooms.find((item) => item.id === roomId)
    if (!room || room.status !== 'waiting' || !isRoomParticipant(room, profile.sessionId)) {
      return
    }

    appendWalletEntry({
      balanceUpdater: (balances) => ({ ...balances, fut: balances.fut + room.stake }),
      notification: `↩️ Sala ${room.code} cancelada. ${room.stake.toFixed(0)} FUT devolvidos integralmente.`,
      transaction: {
        type: 'futplay_refund',
        title: `Cancelamento FutPlay • Sala ${room.code}`,
        amount: room.stake,
        date: getNowLabel(),
        positive: true,
        currency: 'FUT'
      }
    })

    commitRooms((currentRooms) => currentRooms.filter((currentRoom) => currentRoom.id !== roomId))

    if (activeRoomId === roomId) {
      setActiveRoomId(null)
    }
  }, [activeRoomId, appendWalletEntry, commitRooms, profile.sessionId, rooms])

  const chooseDirection = useCallback((directionId) => {
    if (!activeRoom) {
      return
    }

    commitRooms((currentRooms) => currentRooms.map((currentRoom) => {
      if (currentRoom.id !== activeRoom.id || currentRoom.status !== 'live') {
        return currentRoom
      }

      const nextRoom = cloneRoom(currentRoom)

      if (nextRoom.phase === 'attack' && nextRoom.attackerId === profile.sessionId && !nextRoom.attackChoice) {
        nextRoom.phase = 'defense'
        nextRoom.attackChoice = directionId
        nextRoom.updatedAt = Date.now()
        return nextRoom
      }

      if (nextRoom.phase === 'defense' && nextRoom.defenderId === profile.sessionId && !nextRoom.defenseChoice) {
        nextRoom.defenseChoice = directionId
        return finalizeResolvedTurn(nextRoom)
      }

      return currentRoom
    }))
  }, [activeRoom, commitRooms, profile.sessionId])

  useEffect(() => {
    if (!activeRoom || activeRoom.status !== 'live') {
      return
    }

    const botPlayer = activeRoom.players.find((player) => player.isBot)

    if (!botPlayer) {
      return
    }

    const timer = window.setTimeout(() => {
      commitRooms((currentRooms) => currentRooms.map((currentRoom) => {
        if (currentRoom.id !== activeRoom.id || currentRoom.status !== 'live') {
          return currentRoom
        }

        const nextRoom = cloneRoom(currentRoom)

        if (nextRoom.phase === 'attack' && nextRoom.attackerId === botPlayer.sessionId && !nextRoom.attackChoice) {
          nextRoom.phase = 'defense'
          nextRoom.attackChoice = DIRECTIONS[Math.floor(Math.random() * DIRECTIONS.length)].id
          nextRoom.updatedAt = Date.now()
          return nextRoom
        }

        if (nextRoom.phase === 'defense' && nextRoom.defenderId === botPlayer.sessionId && !nextRoom.defenseChoice) {
          nextRoom.defenseChoice = DIRECTIONS[Math.floor(Math.random() * DIRECTIONS.length)].id
          return finalizeResolvedTurn(nextRoom)
        }

        return currentRoom
      }))
    }, 900)

    return () => window.clearTimeout(timer)
  }, [activeRoom, commitRooms])

  useEffect(() => {
    if (!activeRoom || activeRoom.status !== 'finished') {
      return
    }

    const settlementKey = `${activeRoom.id}:${profile.sessionId}`
    const processedSettlementIds = userData.arena?.processedSettlementIds || []

    if (processedSettlementIds.includes(settlementKey)) {
      return
    }

    const outcome = getRoomOutcome(activeRoom, profile.sessionId)
    if (!outcome) {
      return
    }

    const resultMessage = outcome.status === 'win'
      ? `🏆 Vitória no FutPlay contra ${outcome.opponentHandle}. Crédito líquido de ${outcome.credit.toFixed(2)} FUT.`
      : outcome.status === 'draw'
        ? `🤝 Empate no FutPlay contra ${outcome.opponentHandle}. Retorno líquido de ${outcome.credit.toFixed(2)} FUT.`
        : `❌ Derrota no FutPlay contra ${outcome.opponentHandle}.`

    appendWalletEntry({
      balanceUpdater: (balances) => ({
        ...balances,
        fut: balances.fut + outcome.credit
      }),
      notification: resultMessage,
      transaction: outcome.credit > 0
        ? {
          type: 'futplay_result',
          title: outcome.status === 'win' ? `Vitória FutPlay • Sala ${outcome.code}` : `Empate FutPlay • Sala ${outcome.code}`,
          amount: outcome.credit,
          date: getNowLabel(),
          positive: true,
          currency: 'FUT'
        }
        : null,
      processedSettlementId: settlementKey,
      historyEntry: {
        id: settlementKey,
        roomId: outcome.roomId,
        code: outcome.code,
        result: outcome.status,
        playerHandle: outcome.playerHandle,
        opponentHandle: outcome.opponentHandle,
        playerScore: outcome.playerScore,
        opponentScore: outcome.opponentScore,
        stake: outcome.stake,
        feePerPlayer: outcome.feePerPlayer,
        credit: outcome.credit,
        currency: 'FUT',
        finishedAt: outcome.finishedAt
      }
    })
  }, [activeRoom, appendWalletEntry, profile.sessionId, userData.arena?.processedSettlementIds])

  const currentPlayer = activeRoom ? getPlayerBySession(activeRoom, profile.sessionId) : null
  const opponentPlayer = activeRoom ? getOpponentPlayer(activeRoom, profile.sessionId) : null
  const currentOutcome = activeRoom ? getRoomOutcome(activeRoom, profile.sessionId) : null

  return {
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
  }
}
