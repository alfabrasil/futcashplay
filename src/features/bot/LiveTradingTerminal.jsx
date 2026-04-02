import { glassPanel } from '../../shared/ui'

const clamp = (value, min, max) => Math.max(min, Math.min(max, value))

const formatRaceTime = (seconds) => {
  const safe = Math.max(0, Math.floor(seconds))
  const m = Math.floor(safe / 60)
  const s = String(safe % 60).padStart(2, '0')
  return `${m}:${s}`
}

export const LiveTradingTerminal = ({ appliedCapital, botState }) => {
  if (!botState.initialized || botState.trades.length === 0) {
    return null
  }

  const currentFloatingPL = botState.trades.reduce((acc, curr) => acc + (curr.currentPL || 0), 0)
  const totalPL = botState.dailyPL + currentFloatingPL
  const dailyTargetProfit = appliedCapital * (botState.dailyTargetROI || 0)
  const cappedTotalPL = dailyTargetProfit > 0 ? Math.min(totalPL, dailyTargetProfit) : totalPL
  const dailyGoalPercentage = ((cappedTotalPL / appliedCapital) * 100).toFixed(2)
  const dailyTargetPercentage = botState.dailyTargetROI ? (botState.dailyTargetROI * 100).toFixed(2) : null

  return (
    <div className={`${glassPanel} p-4 md:p-6 relative overflow-hidden border-purple-500/30 animate-fadeIn`}>
      <div className="absolute top-0 right-0 w-full h-1 bg-gradient-to-r from-transparent via-purple-500 to-transparent opacity-50"></div>

      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-3">
          <div className="relative flex items-center justify-center">
            <span className="absolute w-4 h-4 bg-green-500 rounded-full animate-ping opacity-75"></span>
            <span className="relative w-2 h-2 bg-green-500 rounded-full"></span>
          </div>
          <div>
            <h2 className="text-sm md:text-lg font-bold text-white leading-tight">BOT Operando Ao Vivo</h2>
            <p className="text-[10px] md:text-xs text-green-400">Capital Ativo: ${appliedCapital.toFixed(2)}</p>
          </div>
        </div>
        <div className="text-right bg-[#050505]/50 p-2 rounded-lg border border-white/5 shadow-[inset_0_0_10px_rgba(0,0,0,0.5)]">
          <p className="text-[10px] text-gray-400">Lucro do Dia (BOT){dailyTargetPercentage ? ` • Meta ${dailyTargetPercentage}%` : ''}</p>
          <p className={`font-black text-sm md:text-lg ${cappedTotalPL >= 0 ? 'text-green-400' : 'text-red-400'}`}>
            {cappedTotalPL >= 0 ? '+' : ''}${cappedTotalPL.toFixed(2)} <span className="text-xs font-normal">({dailyGoalPercentage}%)</span>
          </p>
        </div>
      </div>

      <div className="overflow-x-auto pb-2 scrollbar-hide">
        <div className="min-w-[450px]">
          <div className="grid grid-cols-12 gap-2 text-[10px] text-gray-500 mb-2 px-2 uppercase tracking-wider">
            <div className="col-span-2 text-center">Tempo</div>
            <div className="col-span-4">Mercado / Jogo</div>
            <div className="col-span-2 text-center">Tipo</div>
            <div className="col-span-1 text-center">Odd</div>
            <div className="col-span-3 text-right">L&P Atual</div>
          </div>

          <div className="space-y-2">
            {botState.trades.map((trade) => {
              const isClosing = trade.status === 'WIN' || trade.status === 'LOSS'
              const bgStyle = isClosing
                ? trade.status === 'WIN'
                  ? 'bg-green-500/20 border-green-500/50'
                  : 'bg-red-500/20 border-red-500/50'
                : 'bg-[#0a0a0a]/80 border-white/5 hover:bg-white/5'

              let timeDisplay

              if (isClosing) {
                timeDisplay = 'FINAL'
              } else {
                const durationSec = typeof trade.durationSec === 'number' ? trade.durationSec : 120
                const simulatedSec = typeof trade.simulatedSec === 'number' ? trade.simulatedSec : 0
                const progressPct = clamp(simulatedSec / durationSec, 0, 1)

                if (trade.sport === 'Futebol') {
                  timeDisplay = `${Math.floor(progressPct * 90)}'`
                } else {
                  timeDisplay = formatRaceTime(durationSec - simulatedSec)
                }
              }

              return (
                <div key={trade.id} className={`grid grid-cols-12 gap-2 items-center p-2 rounded-lg border transition-colors duration-300 text-xs md:text-sm ${bgStyle}`}>
                  <div className="col-span-2 flex items-center justify-center gap-1">
                    {!isClosing && trade.sport !== 'Futebol' && <span className="w-1.5 h-1.5 bg-yellow-500 rounded-full animate-pulse"></span>}
                    <span className={`font-mono text-[10px] ${isClosing ? 'text-white font-bold' : 'text-gray-400'}`}>{timeDisplay}</span>
                  </div>

                  <div className="col-span-4 truncate">
                    <p className="font-bold text-white truncate">{trade.action}</p>
                    <p className="text-[9px] md:text-[10px] text-gray-500 truncate">{trade.market} • {trade.match}{trade.objective ? ` • ${trade.objective}` : ''}</p>
                  </div>

                  <div className="col-span-2 flex justify-center">
                    {isClosing ? (
                      <span className={`px-2 py-1 text-[9px] font-black rounded text-white ${trade.status === 'WIN' ? 'bg-green-500' : 'bg-red-500'}`}>
                        {trade.status}
                      </span>
                    ) : (
                      <span className={`px-2 py-1 text-[9px] font-bold rounded flex items-center gap-1 ${trade.type === 'BACK'
                        ? 'bg-[#2185d0]/20 text-[#2185d0] border border-[#2185d0]/30'
                        : trade.type === 'LAY'
                          ? 'bg-[#e05272]/20 text-[#e05272] border border-[#e05272]/30'
                          : 'bg-purple-500/20 text-purple-400 border border-purple-500/30'}`}
                      >
                        {trade.type}
                      </span>
                    )}
                  </div>

                  <div className="col-span-1 flex justify-center">
                    <div className="px-2 py-1 rounded text-[10px] font-bold bg-gray-800 text-white">
                      {trade.odd.toFixed(2)}
                    </div>
                  </div>

                  <div className={`col-span-3 text-right font-bold transition-all duration-300 ${trade.currentPL >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {trade.currentPL >= 0 ? '+' : ''}${trade.currentPL.toFixed(2)}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
