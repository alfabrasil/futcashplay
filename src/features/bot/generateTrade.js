const clamp = (value, min, max) => Math.max(min, Math.min(max, value))

const pickOne = (items) => items[Math.floor(Math.random() * items.length)]

const formatMoney = (value) => {
  const sign = value >= 0 ? '+' : '-'
  return `${sign}$${Math.abs(value).toFixed(2)}`
}

export const generateTrade = (capital, profile = {}) => {
  const riskScore = clamp(profile.riskScore ?? 0.5, 0, 1)
  const exposureFactor = clamp(profile.exposureFactor ?? 0.2, 0.05, 1)
  const isFutebol = Math.random() > 0.4
  const isGreyhound = !isFutebol && Math.random() > 0.5

  const minStakePct = 0.03 + riskScore * 0.03
  const maxStakePct = 0.06 + riskScore * 0.05
  const stakePct = (Math.random() * (maxStakePct - minStakePct) + minStakePct) * exposureFactor
  const stake = capital * stakePct

  const id = Date.now() + Math.random()
  const now = Date.now()

  if (isFutebol) {
    const matches = ['Real Madrid x Barcelona', 'Arsenal x Chelsea', 'Flamengo x Palmeiras', 'Boca x River', 'PSG x Lens', 'Inter x Milan']
    const markets = [
      { market: 'Match Odds', type: 'BACK', action: 'Vitória (Mandante)' },
      { market: 'Escanteios HT', type: 'TRADE', action: 'Over 4.5' },
      { market: 'Match Odds', type: 'LAY', action: 'Empate' },
      { market: 'Cartões', type: 'TRADE', action: 'Mais de 3.5' }
    ]
    const market = pickOne(markets)

    const durationSec = 90 * 60
    const tickSec = Math.floor(60 + Math.random() * 140)

    const targetProfit = stake * (0.025 + riskScore * 0.035)
    const stopLoss = stake * (0.02 + riskScore * 0.03)

    const winProbability = clamp(0.58 + riskScore * 0.07, 0.5, 0.75)
    const expectedOutcome = Math.random() < winProbability ? 'WIN' : 'LOSS'
    const expectedFinalPL = expectedOutcome === 'WIN' ? targetProfit : -stopLoss

    return {
      id,
      createdAt: now,
      sport: 'Futebol',
      match: pickOne(matches),
      ...market,
      stake,
      odd: 1.2 + Math.random() * 2.2,
      durationSec,
      tickSec,
      simulatedSec: 0,
      status: 'OPEN',
      targetProfit,
      stopLoss,
      objective: `TP ${formatMoney(targetProfit)} / SL ${formatMoney(-stopLoss)}`,
      expectedFinalPL,
      currentPL: 0
    }
  }

  const match = isGreyhound ? pickOne(['Nottingham UK - Cor. 4', 'Derby UK - Cor. 2', 'Sheffield UK - Cor. 6']) : pickOne(['Melbourne AUS - Cor. 7', 'Randwick AUS - Cor. 3', 'Ascot UK - Cor. 5'])
  const sport = isGreyhound ? 'Corrida de Galgos' : 'Corrida de Cavalos'
  const markets = [
    { market: 'Vencedor', type: 'BACK', action: isGreyhound ? 'Galgo 3' : 'Cavalo 3' },
    { market: 'Place (Top 2)', type: 'TRADE', action: isGreyhound ? 'Galgo 1' : 'Cavalo 1' },
    { market: 'Vencedor', type: 'LAY', action: isGreyhound ? 'Galgo 6' : 'Cavalo 6' }
  ]
  const market = pickOne(markets)

  const durationSec = isGreyhound ? Math.floor(55 + Math.random() * 55) : Math.floor(120 + Math.random() * 240)
  const tickSec = isGreyhound ? Math.floor(5 + Math.random() * 12) : Math.floor(8 + Math.random() * 18)

  const targetProfit = stake * (0.02 + riskScore * 0.05)
  const stopLoss = stake * (0.02 + riskScore * 0.035)

  const winProbability = clamp(0.56 + riskScore * 0.06, 0.48, 0.72)
  const expectedOutcome = Math.random() < winProbability ? 'WIN' : 'LOSS'
  const expectedFinalPL = expectedOutcome === 'WIN' ? targetProfit : -stopLoss

  return {
    id,
    createdAt: now,
    sport,
    match,
    ...market,
    stake,
    odd: 1.5 + Math.random() * 3.8,
    durationSec,
    tickSec,
    simulatedSec: 0,
    status: 'OPEN',
    targetProfit,
    stopLoss,
    objective: `TP ${formatMoney(targetProfit)} / SL ${formatMoney(-stopLoss)}`,
    expectedFinalPL,
    currentPL: 0
  }
}
