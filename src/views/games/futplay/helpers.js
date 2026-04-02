import { DEFAULT_BOT_HANDLE, FEE_RATE, KICKS_PER_PLAYER } from './constants'

const randomPart = () => Math.random().toString(36).slice(2, 8)

export const createId = (prefix = 'fp') => `${prefix}_${Date.now().toString(36)}_${randomPart()}`

export const createRoomCode = () => Math.random().toString(36).slice(2, 8).toUpperCase()

export const buildDefaultHandle = () => `@fut_${Math.random().toString(36).slice(2, 6)}`

export const getRoomEconomics = (stake) => {
  const safeStake = Math.max(Math.floor(Number(stake) || 0), 0)
  const feePerPlayer = safeStake * FEE_RATE
  const prizePool = safeStake * 2 - feePerPlayer * 2
  const drawRefund = safeStake - feePerPlayer

  return {
    safeStake,
    feePerPlayer,
    prizePool,
    drawRefund
  }
}

export const createPlayer = ({ sessionId, handle, isBot = false, role = 'guest' }) => ({
  sessionId,
  handle: handle || DEFAULT_BOT_HANDLE,
  isBot,
  role,
  joinedAt: Date.now()
})

export const createBaseRoom = ({ stake, host }) => {
  const economics = getRoomEconomics(stake)

  return {
    id: createId('room'),
    code: createRoomCode(),
    createdAt: Date.now(),
    updatedAt: Date.now(),
    status: 'waiting',
    stake: economics.safeStake,
    feeRate: FEE_RATE,
    feePerPlayer: economics.feePerPlayer,
    prizePool: economics.prizePool,
    drawRefund: economics.drawRefund,
    players: [host],
    scores: { [host.sessionId]: 0 },
    kicksTaken: { [host.sessionId]: 0 },
    kicksPerPlayer: KICKS_PER_PLAYER,
    round: 1,
    phase: 'waiting',
    attackerId: null,
    defenderId: null,
    attackChoice: null,
    defenseChoice: null,
    winnerId: null,
    finishedAt: null,
    logs: []
  }
}

export const cloneRoom = (room) => JSON.parse(JSON.stringify(room))

export const getPlayerBySession = (room, sessionId) => room?.players?.find((player) => player.sessionId === sessionId) || null

export const getOpponentPlayer = (room, sessionId) => room?.players?.find((player) => player.sessionId !== sessionId) || null

export const isRoomParticipant = (room, sessionId) => Boolean(getPlayerBySession(room, sessionId))

export const canJoinRoom = (room, sessionId) => room?.status === 'waiting' && room.players.length === 1 && !isRoomParticipant(room, sessionId)

export const getShotsLeft = (room, sessionId) => {
  const taken = room?.kicksTaken?.[sessionId] || 0
  const perPlayer = room?.kicksPerPlayer || KICKS_PER_PLAYER
  return Math.max(perPlayer - taken, 0)
}

export const getEarlyWinner = (room) => {
  const [firstPlayer, secondPlayer] = room.players
  if (!firstPlayer || !secondPlayer) {
    return null
  }

  const firstScore = room.scores?.[firstPlayer.sessionId] || 0
  const secondScore = room.scores?.[secondPlayer.sessionId] || 0
  const firstLeft = getShotsLeft(room, firstPlayer.sessionId)
  const secondLeft = getShotsLeft(room, secondPlayer.sessionId)

  if (firstScore > secondScore + secondLeft) {
    return firstPlayer.sessionId
  }

  if (secondScore > firstScore + firstLeft) {
    return secondPlayer.sessionId
  }

  return null
}

export const getRoomOutcome = (room, sessionId) => {
  if (!room || room.status !== 'finished') {
    return null
  }

  const player = getPlayerBySession(room, sessionId)
  const opponent = getOpponentPlayer(room, sessionId)

  if (!player || !opponent) {
    return null
  }

  const playerScore = room.scores?.[player.sessionId] || 0
  const opponentScore = room.scores?.[opponent.sessionId] || 0
  const credit = room.winnerId === player.sessionId ? room.prizePool : room.winnerId ? 0 : room.drawRefund
  const status = room.winnerId === player.sessionId ? 'win' : room.winnerId ? 'loss' : 'draw'

  return {
    roomId: room.id,
    code: room.code,
    status,
    playerHandle: player.handle,
    opponentHandle: opponent.handle,
    playerScore,
    opponentScore,
    stake: room.stake,
    feePerPlayer: room.feePerPlayer,
    credit,
    finishedAt: room.finishedAt || room.updatedAt || Date.now()
  }
}

export const getDirectionById = (directionId, directions) => directions.find((item) => item.id === directionId)

export const buildTurnLog = ({ attacker, defender, attackChoice, defenseChoice, isGoal }) => (
  isGoal
    ? `⚽ ${attacker.handle} chutou ${attackChoice.label} e marcou. ${defender.handle} foi em ${defenseChoice.label}.`
    : `🧤 ${defender.handle} defendeu a cobrança de ${attacker.handle} em ${defenseChoice.label}.`
)
