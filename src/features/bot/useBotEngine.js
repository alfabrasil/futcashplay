import { useEffect, useState } from 'react'
import { generateTrade } from './generateTrade'

const initialBotState = {
  initialized: false,
  dailyPL: 0,
  dailyTargetROI: 0,
  payoutPlans: [],
  metaROIs: [],
  metaIndex: 0,
  pendingCreditId: 0,
  pendingCreditAmount: 0,
  pendingCreditEvents: [],
  dayKey: null,
  plansKey: '',
  trades: []
}

const clamp = (value, min, max) => Math.max(min, Math.min(max, value))

const ENGINE_VERSION = 'perplan-v2'

const PLAN_ROIS = {
  PlayStart: 0.006,
  PlayMaster: 0.008,
  PlayPremium: 0.012
}

const getRiskScoreFromPlans = (activePlans) => {
  const safePlans = Array.isArray(activePlans) ? activePlans : []
  if (safePlans.length === 0) return 0.3

  const weights = {
    PlayStart: 0,
    PlayMaster: 0.5,
    PlayPremium: 1
  }

  let totalAmount = 0
  let weighted = 0

  safePlans.forEach((plan) => {
    const amount = parseFloat(plan.amount)
    if (Number.isNaN(amount) || amount <= 0) return
    const w = weights[plan.name] ?? 0.3
    totalAmount += amount
    weighted += amount * w
  })

  if (totalAmount <= 0) return 0.3
  return clamp(weighted / totalAmount, 0, 1)
}

const getDailyTargetROI = (riskScore) => {
  const min = 0.015
  const max = 0.05
  const base = min + riskScore * (max - min)
  const jitter = (Math.random() - 0.5) * 0.006
  return clamp(base + jitter, min, max)
}

const getDayKey = () => new Date().toISOString().slice(0, 10)

const normalizePlans = (activePlans) => {
  const safePlans = Array.isArray(activePlans) ? activePlans : []

  return safePlans
    .map((plan, index) => {
      const amount = parseFloat(plan.amount)
      if (Number.isNaN(amount) || amount <= 0) return null

      const roi = PLAN_ROIS[plan.name] ?? 0.006
      const planId = plan.id || `plan_${plan.name}_${index}_${String(plan.date || '')}_${String(plan.time || '')}`

      return {
        planId,
        name: plan.name,
        amount,
        roi,
        dailyCapUSD: amount * roi
      }
    })
    .filter(Boolean)
}

const getPlansKey = (activePlans) => {
  const plans = normalizePlans(activePlans)
  const key = plans
    .map((p) => `${p.planId}:${p.name}:${p.amount.toFixed(2)}:${p.roi}`)
    .sort()
    .join('|')

  return `${ENGINE_VERSION}|${key}`
}

const buildMetaROIs = (dailyTargetROI) => {
  const count = Math.floor(5 + Math.random() * 6)
  const weights = Array.from({ length: count }, () => 0.7 + Math.random() * 0.6)
  const totalWeight = weights.reduce((acc, w) => acc + w, 0)
  const rois = weights.map((w) => (w / totalWeight) * dailyTargetROI)

  return rois
}

const buildDayPlan = (appliedCapital, activePlans, riskScore) => {
  const normalizedPlans = normalizePlans(activePlans)
  const totalPlanCapUSD = normalizedPlans.reduce((acc, p) => acc + p.dailyCapUSD, 0)
  const planCapROI = appliedCapital > 0 ? totalPlanCapUSD / appliedCapital : 0

  const desiredBotTargetROI = clamp(planCapROI * 5, 0.015, 0.05)
  const metaROIs = buildMetaROIs(desiredBotTargetROI)
  const dailyTargetROI = Math.max(getDailyTargetROI(riskScore), desiredBotTargetROI)

  return {
    dailyTargetROI,
    metaROIs,
    payoutPlans: normalizedPlans.map((p) => ({
      planId: p.planId,
      name: p.name,
      amount: p.amount,
      roi: p.roi,
      dailyCapUSD: p.dailyCapUSD,
      payoutFraction: desiredBotTargetROI > 0 ? clamp(p.roi / desiredBotTargetROI, 0, 1) : 0,
      paidUSD: 0,
      metasCredited: 0
    }))
  }
}

export const useBotEngine = (appliedCapital, activePlans) => {
  const [botState, setBotState] = useState(initialBotState)

  useEffect(() => {
    if (appliedCapital > 0 && !botState.initialized) {
      const riskScore = getRiskScoreFromPlans(activePlans)
      const plan = buildDayPlan(appliedCapital, activePlans, riskScore)
      const profile = { riskScore, exposureFactor: 0.2 }
      const dayKey = getDayKey()
      const plansKey = getPlansKey(activePlans)

      setBotState({
        initialized: true,
        dailyPL: 0,
        dailyTargetROI: plan.dailyTargetROI,
        payoutPlans: plan.payoutPlans,
        metaROIs: plan.metaROIs,
        metaIndex: 0,
        pendingCreditId: 0,
        pendingCreditAmount: 0,
        pendingCreditEvents: [],
        dayKey,
        plansKey,
        trades: [
          generateTrade(appliedCapital, profile),
          generateTrade(appliedCapital, profile),
          generateTrade(appliedCapital, profile),
          generateTrade(appliedCapital, profile)
        ]
      })
    }
  }, [appliedCapital, botState.initialized, activePlans])

  useEffect(() => {
    if (appliedCapital === 0 || !botState.initialized) {
      return
    }

    const interval = setInterval(() => {
      setBotState((prev) => {
        const riskScore = getRiskScoreFromPlans(activePlans)
        const profile = { riskScore, exposureFactor: 0.2 }
        const todayKey = getDayKey()
        const nextPlansKey = getPlansKey(activePlans)

        if ((prev.dayKey && prev.dayKey !== todayKey) || (prev.plansKey && prev.plansKey !== nextPlansKey)) {
          const plan = buildDayPlan(appliedCapital, activePlans, riskScore)
          return {
            initialized: true,
            dailyPL: 0,
            dailyTargetROI: plan.dailyTargetROI,
            payoutPlans: plan.payoutPlans,
            metaROIs: plan.metaROIs,
            metaIndex: 0,
            pendingCreditId: 0,
            pendingCreditAmount: 0,
            pendingCreditEvents: [],
            dayKey: todayKey,
            plansKey: nextPlansKey,
            trades: [
              generateTrade(appliedCapital, profile),
              generateTrade(appliedCapital, profile),
              generateTrade(appliedCapital, profile),
              generateTrade(appliedCapital, profile)
            ]
          }
        }

        let newDailyPL = prev.dailyPL
        let newTrades = [...prev.trades]
        const dailyTargetProfit = appliedCapital * (prev.dailyTargetROI || 0)
        let payoutPlans = Array.isArray(prev.payoutPlans) ? [...prev.payoutPlans] : []
        const metaROIs = Array.isArray(prev.metaROIs) ? prev.metaROIs : []
        let metaIndex = typeof prev.metaIndex === 'number' ? prev.metaIndex : 0
        let creditToEmit = 0
        const creditEvents = []

        newTrades = newTrades.map((trade) => {
          if (trade.status === 'WIN' || trade.status === 'LOSS') {
            const remaining = typeof trade.closeTicksRemaining === 'number' ? trade.closeTicksRemaining - 1 : 1
            return { ...trade, closeTicksRemaining: remaining }
          }

          const tickSec = typeof trade.tickSec === 'number' ? trade.tickSec : 20
          const durationSec = typeof trade.durationSec === 'number' ? trade.durationSec : 120
          const simulatedSec = typeof trade.simulatedSec === 'number' ? trade.simulatedSec : 0
          const newSimulatedSec = Math.min(simulatedSec + tickSec, durationSec)

          const targetProfit = typeof trade.targetProfit === 'number' ? trade.targetProfit : trade.stake * 0.03
          const stopLoss = typeof trade.stopLoss === 'number' ? trade.stopLoss : trade.stake * 0.03
          const expectedFinalPL = typeof trade.expectedFinalPL === 'number' ? trade.expectedFinalPL : (Math.random() > 0.4 ? targetProfit : -stopLoss)

          const currentPL = typeof trade.currentPL === 'number' ? trade.currentPL : 0
          const remainingRatio = 1 - newSimulatedSec / durationSec
          const pull = 0.18 + (1 - remainingRatio) * 0.18
          const noise = (Math.random() - 0.5) * trade.stake * (0.01 + riskScore * 0.01)
          const nextPLRaw = currentPL + (expectedFinalPL - currentPL) * pull + noise
          const profitLeft = Math.max(dailyTargetProfit - newDailyPL, 0)
          const effectiveTarget = profitLeft > 0 ? Math.min(targetProfit, profitLeft + trade.stake * 0.01) : trade.stake * 0.002
          const nextPL = clamp(nextPLRaw, -stopLoss * 1.15, effectiveTarget * 1.15)

          const shouldCloseForTarget = nextPL >= targetProfit
          const shouldCloseForStop = nextPL <= -stopLoss
          const shouldCloseForTime = newSimulatedSec >= durationSec

          if (shouldCloseForTarget || shouldCloseForStop || shouldCloseForTime) {
            const finalPLRaw = shouldCloseForStop ? -stopLoss : (shouldCloseForTarget ? targetProfit : (nextPL >= 0 ? targetProfit * 0.6 : -stopLoss * 0.6))
            const remainingProfit = dailyTargetProfit > 0 ? dailyTargetProfit - newDailyPL : finalPLRaw
            const finalPL = dailyTargetProfit > 0
              ? clamp(finalPLRaw, -stopLoss, Math.max(0, remainingProfit))
              : finalPLRaw

            const status = finalPL >= 0 ? 'WIN' : 'LOSS'
            newDailyPL = dailyTargetProfit > 0 ? Math.min(newDailyPL + finalPL, dailyTargetProfit) : newDailyPL + finalPL

            return {
              ...trade,
              simulatedSec: newSimulatedSec,
              currentPL: finalPL,
              status,
              closeTicksRemaining: 2
            }
          }

          return {
            ...trade,
            simulatedSec: newSimulatedSec,
            currentPL: nextPL
          }
        })

        newTrades = newTrades.filter((trade) => {
          if (trade.status !== 'WIN' && trade.status !== 'LOSS') return true
          return typeof trade.closeTicksRemaining === 'number' ? trade.closeTicksRemaining > 0 : false
        })

        while (newTrades.length < 4) {
          newTrades.push(generateTrade(appliedCapital, profile))
        }

        const totalPlanCapUSD = payoutPlans.reduce((acc, p) => acc + (Number(p.dailyCapUSD) || 0), 0)
        const totalPaidUSD = payoutPlans.reduce((acc, p) => acc + (Number(p.paidUSD) || 0), 0)

        if (totalPlanCapUSD > 0 && totalPaidUSD < totalPlanCapUSD && metaROIs.length > 0 && dailyTargetProfit > 0) {
          let cumulativeROI = 0
          for (let i = 0; i < metaIndex; i += 1) {
            cumulativeROI += metaROIs[i] || 0
          }

          while (metaIndex < metaROIs.length) {
            const nextROI = metaROIs[metaIndex] || 0
            const thresholdProfit = appliedCapital * (cumulativeROI + nextROI)

            if (newDailyPL + 0.000001 < thresholdProfit) {
              break
            }

            const breakdown = []
            let eventTotal = 0

            payoutPlans = payoutPlans.map((p) => {
              const cap = Number(p.dailyCapUSD) || 0
              const paid = Number(p.paidUSD) || 0
              const remaining = Math.max(cap - paid, 0)
              if (cap <= 0 || remaining <= 0) return p

              const amount = Number(p.amount) || 0
              const payoutFraction = Number(p.payoutFraction) || 0
              const creditRaw = amount * nextROI * payoutFraction
              const credit = clamp(creditRaw, 0, remaining)
              if (credit <= 0) return p

              breakdown.push({
                planId: p.planId,
                name: p.name,
                amount,
                roi: p.roi,
                creditUSD: credit,
                paidAfterUSD: paid + credit,
                capUSD: cap
              })
              eventTotal += credit

              return {
                ...p,
                paidUSD: paid + credit,
                metasCredited: (Number(p.metasCredited) || 0) + 1
              }
            })

            if (eventTotal > 0) {
              creditEvents.push({
                metaIndex,
                roi: nextROI,
                totalUSD: eventTotal,
                breakdown,
                ts: Date.now()
              })
              creditToEmit += eventTotal
            }

            cumulativeROI += nextROI
            metaIndex += 1
          }
        }

        return {
          ...prev,
          dailyPL: newDailyPL,
          payoutPlans,
          metaIndex,
          pendingCreditAmount: creditToEmit,
          pendingCreditEvents: creditEvents,
          pendingCreditId: creditEvents.length > 0 ? (prev.pendingCreditId || 0) + 1 : (prev.pendingCreditId || 0),
          dayKey: prev.dayKey || todayKey,
          plansKey: prev.plansKey || nextPlansKey,
          trades: newTrades
        }
      })
    }, 2500)

    return () => clearInterval(interval)
  }, [appliedCapital, botState.initialized, activePlans])

  return botState
}
