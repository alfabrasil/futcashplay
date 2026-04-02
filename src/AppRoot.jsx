import React, { useEffect, useState } from 'react'
import {
  Home,
  Gamepad2,
  Wallet,
  Menu,
  User,
  Bell,
  ChevronRight,
  Users,
  Headphones,
  Settings,
  Globe,
  Shield,
  Activity,
  Zap
} from 'lucide-react'
import { glassPanel, neonGlowGreen, neonGlowPurple } from './shared/ui'
import { useLocalStorage } from './hooks/useLocalStorage'
import { useBotEngine } from './features/bot/useBotEngine'
import { BotFutCashPanel } from './features/bot/BotFutCashPanel'
import { GameView } from './views/GameView'
import { WalletView } from './views/WalletView'
import { TeamView } from './views/menu/TeamView'
import { SupportView } from './views/menu/SupportView'

const TopHeader = ({ userData, setUserData, showNotifications, setShowNotifications, setActiveTab, setActiveSubMenu, showFUT, setShowFUT }) => {
  const isBotActive = userData.investments.applied > 0

  return (
    <div className="sticky top-0 z-50 bg-[#050505]/90 backdrop-blur-lg border-b border-white/10 p-4 md:px-8 flex justify-between items-center">
      <div className="flex items-center gap-2">
        <div className={`w-8 h-8 rounded-lg bg-gradient-to-br from-purple-600 to-green-400 flex items-center justify-center ${neonGlowPurple}`}>
          <Zap size={18} className="text-white" />
        </div>
        <span className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-green-400 text-lg md:text-xl tracking-wider">
          FutCashPlay
        </span>
      </div>
      <div className="flex items-center gap-4">
        <button
          onClick={() => setShowFUT(!showFUT)}
          className={`px-3 py-1.5 rounded-full border text-xs font-black tracking-wide transition ${showFUT ? 'bg-purple-600/30 border-purple-500/40 text-purple-200' : 'bg-white/5 border-white/10 text-gray-300 hover:text-white hover:bg-white/10'}`}
        >
          {showFUT ? 'FUT' : 'USD'}
        </button>
        <div className="relative">
          <Bell size={20} className="text-gray-400 cursor-pointer hover:text-white transition" onClick={() => setShowNotifications(!showNotifications)} />
          {userData.notifications?.length > 0 && (
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse shadow-[0_0_8px_#22c55e]"></span>
          )}

          {showNotifications && (
            <div className="absolute top-8 right-0 w-64 md:w-80 bg-[#0a0a0a] border border-white/10 rounded-xl shadow-2xl z-50 p-2 overflow-hidden animate-slideUp">
              <div className="flex justify-between items-center p-2 border-b border-white/10 mb-2">
                <h3 className="text-sm font-bold text-white">Notificações</h3>
                <button onClick={() => setUserData({ ...userData, notifications: [] })} className="text-[10px] text-gray-500 hover:text-red-400 transition-colors">Limpar</button>
              </div>
              <div className="max-h-60 overflow-y-auto pr-1">
                {!userData.notifications || userData.notifications.length === 0 ? (
                  <p className="text-xs text-gray-500 p-2 text-center">Nenhuma notificação recente</p>
                ) : (
                  [...userData.notifications].reverse().map((notification) => (
                    <div key={notification.id} className="p-3 border-b border-white/5 last:border-0 hover:bg-white/5 rounded-lg transition-colors mb-1 bg-white/5">
                      <p className="text-xs text-white leading-tight">{notification.message}</p>
                      <p className="text-[9px] text-green-400 mt-1">{notification.date}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
        <div className="relative flex items-center">
          <div className={`w-3 h-3 rounded-full mr-2 transition-colors duration-500 ${isBotActive ? 'bg-green-500 shadow-[0_0_8px_#22c55e]' : 'bg-red-500 shadow-[0_0_8px_#ef4444]'}`}></div>
          <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-gray-800 border border-purple-500 flex items-center justify-center cursor-pointer overflow-hidden hover:brightness-110 transition" onClick={() => { setActiveTab('menu'); setActiveSubMenu('configuracoes') }}>
            <User size={16} className="text-purple-300 md:w-5 md:h-5" />
          </div>
        </div>
      </div>
    </div>
  )
}

const NavBtn = ({ id, icon, label, activeTab, setActiveTab, setActiveSubMenu }) => {
  const isActive = activeTab === id

  return (
    <div onClick={() => { setActiveTab(id); setActiveSubMenu(null) }} className={`flex flex-col items-center gap-1 cursor-pointer w-16 md:w-24 transition-colors ${isActive ? 'text-purple-400' : 'text-gray-500 hover:text-gray-300'}`}>
      <div className={`${isActive ? `${neonGlowPurple} bg-purple-500/10 p-2 md:p-3 rounded-xl` : 'p-2 md:p-3'}`}>
        {icon}
      </div>
      <span className="text-[10px] md:text-xs font-medium">{label}</span>
    </div>
  )
}

const BottomNav = ({ activeTab, setActiveTab, setActiveSubMenu, t }) => (
  <div className="fixed bottom-0 w-full max-w-5xl left-1/2 -translate-x-1/2 z-50 bg-[#0a0a0a]/95 backdrop-blur-xl border-t border-white/10 pb-safe pt-3 px-4 md:px-12 flex justify-between items-center pb-4 md:rounded-t-2xl">
    <NavBtn id="home" icon={<Home size={22} />} label={t.home} activeTab={activeTab} setActiveTab={setActiveTab} setActiveSubMenu={setActiveSubMenu} />
    <NavBtn id="game" icon={<Gamepad2 size={22} />} label={t.game} activeTab={activeTab} setActiveTab={setActiveTab} setActiveSubMenu={setActiveSubMenu} />
    <div className="relative -top-6 flex flex-col items-center cursor-pointer group" onClick={() => { setActiveTab('pool'); setActiveSubMenu(null) }}>
      <div className={`w-16 h-16 md:w-20 md:h-20 rounded-full bg-gradient-to-tr from-purple-600 to-green-500 flex items-center justify-center border-4 border-[#050505] shadow-[0_0_25px_rgba(34,197,94,0.6)] transform transition-transform group-hover:scale-110 ${activeTab === 'pool' ? 'scale-110' : ''}`}>
        <Activity size={28} className="text-white md:w-8 md:h-8" />
      </div>
      <span className="text-xs md:text-sm font-bold text-green-400 mt-1 md:mt-2 shadow-green-500 drop-shadow-lg">POOL</span>
    </div>
    <NavBtn id="wallet" icon={<Wallet size={22} />} label={t.wallet} activeTab={activeTab} setActiveTab={setActiveTab} setActiveSubMenu={setActiveSubMenu} />
    <NavBtn id="menu" icon={<Menu size={22} />} label={t.menu} activeTab={activeTab} setActiveTab={setActiveTab} setActiveSubMenu={setActiveSubMenu} />
  </div>
)

const BalanceCard = ({ title, usd, fut, highlight, showFUT, setShowFUT }) => (
  <div onClick={() => setShowFUT(!showFUT)} className={`${glassPanel} p-3 md:p-6 flex flex-col justify-center items-center cursor-pointer transition-transform hover:bg-white/10 active:scale-95 ${highlight ? 'border-green-500/30 shadow-[0_0_10px_rgba(34,197,94,0.1)]' : ''}`}>
    <span className="text-[10px] md:text-sm text-gray-400 text-center leading-tight mb-1 md:mb-2">{title}</span>
    {showFUT ? (
      <span className="text-purple-400 font-bold text-sm md:text-xl">{fut.toLocaleString(undefined, { maximumFractionDigits: 0 })} <span className="text-[9px] md:text-xs">FUT</span></span>
    ) : (
      <span className={`font-bold text-sm md:text-xl ${highlight ? 'text-green-400' : 'text-white'}`}>$ {usd.toFixed(2)}</span>
    )}
  </div>
)

const PlanCard = ({ name, roi, color, onInvest, isPremium }) => {
  const [isInvesting, setIsInvesting] = useState(false)
  const [amount, setAmount] = useState('')

  const gradients = { blue: 'from-blue-600 to-blue-900', purple: 'from-purple-600 to-purple-900', green: 'from-green-500 to-emerald-900' }
  const glows = { blue: 'shadow-[0_0_15px_rgba(59,130,246,0.3)]', purple: neonGlowPurple, green: neonGlowGreen }

  const handleConfirm = () => {
    const value = parseFloat(amount)

    if (isNaN(value) || value < 10 || value > 100000) {
      return alert('Por favor, insira um valor válido entre $10 e $100.000 dólares.')
    }

    onInvest(value, name)
    setIsInvesting(false)
    setAmount('')
  }

  return (
    <div className={`relative rounded-2xl overflow-hidden border transition-all hover:-translate-y-1 ${isPremium ? 'border-green-400' : 'border-white/10'} ${glows[color]}`}>
      <div className={`absolute inset-0 bg-gradient-to-br ${gradients[color]} opacity-20`}></div>
      <div className="relative p-5 md:p-6 bg-[#0a0a0a]/80 backdrop-blur-sm h-full flex flex-col justify-between min-h-[160px]">
        <div className="flex justify-between items-start mb-4">
          <h3 className="text-lg md:text-xl font-bold text-white">{name}</h3>
          <div className={`px-3 py-1 rounded-full text-xs font-bold bg-${color}-500/20 text-${color}-400 border border-${color}-500/50`}>
            {roi} / Dia
          </div>
        </div>
        {isInvesting ? (
          <div className="mt-4 pt-4 border-t border-white/10 animate-slideUp">
            <div className="flex justify-between items-center mb-2"><span className="text-[10px] md:text-xs text-gray-400">Valor USD</span><span className="text-[9px] text-gray-500">Mín $10 | Máx $100k</span></div>
            <div className="relative mb-3"><span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">$</span><input type="number" value={amount} onChange={(event) => setAmount(event.target.value)} className="w-full bg-[#050505] border border-gray-700 rounded-lg py-2 pl-8 pr-3 text-white text-sm focus:border-green-500 outline-none" placeholder="0.00" /></div>
            <div className="flex flex-wrap gap-1.5 md:gap-2 mb-4">{[10, 50, 100, 500, 1000, 10000].map((value) => (<button key={value} onClick={() => setAmount(value)} className="px-2 py-1 bg-white/5 hover:bg-white/10 rounded-md text-[10px] text-gray-300 border border-white/10 transition-colors">${value}</button>))}</div>
            <div className="flex gap-2">
              <button onClick={() => { setIsInvesting(false); setAmount('') }} className="flex-1 py-2 rounded-xl bg-gray-800 text-white text-xs font-bold hover:bg-gray-700 transition-colors">Cancelar</button>
              <button onClick={handleConfirm} className={`flex-1 py-2 rounded-xl bg-gradient-to-r ${gradients[color].replace('900', '500')} text-white text-xs font-bold hover:brightness-110 shadow-[0_0_10px_rgba(255,255,255,0.1)] transition-all`}>Confirmar</button>
            </div>
          </div>
        ) : (
          <div className="flex justify-end mt-4">
            <button onClick={() => setIsInvesting(true)} className={`bg-gradient-to-r ${gradients[color].replace('900', '500')} text-white px-6 py-2 md:py-3 rounded-xl font-bold text-sm transition-transform active:scale-95 hover:brightness-110`}>Aplicar</button>
          </div>
        )}
      </div>
    </div>
  )
}

const MenuCard = ({ icon, title, onClick }) => (
  <div onClick={onClick} className={`${glassPanel} p-6 md:p-8 flex flex-col items-center justify-center gap-3 md:gap-4 cursor-pointer hover:bg-white/10 hover:-translate-y-1 transition-all`}>
    <div className="text-gray-300">{React.cloneElement(icon, { size: 28, className: 'md:w-10 md:h-10' })}</div>
    <span className="text-sm md:text-base font-medium text-white">{title}</span>
  </div>
)

const HomeView = ({ userData, setUserData, getNowStr, showFUT, setShowFUT, setActiveTab, botState }) => {
  const handleClaim = () => {
    if (userData.investments.earnings < 1) {
      return alert('O mínimo para coleta é de $1.00')
    }

    const amount = userData.investments.earnings

    setUserData((prev) => ({
      ...prev,
      balances: { ...prev.balances, usd: prev.balances.usd + amount },
      investments: { ...prev.investments, earnings: 0 },
      notifications: [{ id: Date.now(), message: `✅ Lucro de $${amount.toFixed(2)} coletado para a carteira!`, date: getNowStr() }, ...(prev.notifications || [])],
      transactions: [{ id: Date.now(), type: 'claim', title: 'Coleta de Rendimentos', amount, date: getNowStr(), positive: true }, ...(prev.transactions || [])]
    }))
    setActiveTab('wallet')
  }

  return (
    <div className="space-y-6 md:space-y-8 animate-fadeIn pb-32 md:pb-40">
      <div className="w-full bg-purple-900/30 border-y border-purple-500/30 py-1 md:py-2 overflow-hidden relative">
        <div className="whitespace-nowrap animate-[marquee_20s_linear_infinite] inline-block text-xs md:text-sm text-purple-200">
          🔥 NOVO TORNEIO PVP HOJE AS 20H! • 🚀 PLAYPREMIUM RENDENDO 1.2% AO DIA • ⚽ LIVERPOOL X ARSENAL TRADING ABERTO • 💎 SWAP TAXA ZERO PARA COMPRA DE FUT
        </div>
      </div>

      <div className="px-4 md:px-8 grid grid-cols-3 gap-3 md:gap-6">
        <BalanceCard title="Depositado" usd={userData.balances.usd + userData.investments.applied} fut={(userData.balances.usd + userData.investments.applied) * 100} showFUT={showFUT} setShowFUT={setShowFUT} />
        <BalanceCard title="Aplicado" usd={userData.investments.applied} fut={userData.investments.applied * 100} showFUT={showFUT} setShowFUT={setShowFUT} />
        <BalanceCard title="Livre (Saque)" usd={userData.balances.usd + userData.investments.earnings} fut={(userData.balances.usd + userData.investments.earnings) * 100} highlight showFUT={showFUT} setShowFUT={setShowFUT} />
      </div>

      {userData.investments.earnings >= 1 && (
        <div className="px-4 md:px-8 animate-slideUp mb-6">
          <div className="bg-gradient-to-r from-green-900/40 to-[#050505] border border-green-500/30 rounded-xl p-4 flex justify-between items-center shadow-[0_0_15px_rgba(34,197,94,0.1)]">
            <div>
              <p className="text-[10px] md:text-xs text-green-400 font-bold uppercase tracking-wider mb-1">Lucro Liberado</p>
              <p className="text-lg md:text-2xl font-black text-white">+ ${userData.investments.earnings.toFixed(4)}</p>
            </div>
            <button onClick={handleClaim} className="bg-green-500 hover:bg-green-400 text-black text-xs md:text-sm font-bold px-5 py-2.5 rounded-lg transition-all hover:scale-105 shadow-[0_0_15px_rgba(34,197,94,0.4)]">
              Coletar
            </button>
          </div>
        </div>
      )}

      <div className="px-4 md:px-8">
        <BotFutCashPanel appliedCapital={userData.investments.applied} botState={botState} setActiveTab={setActiveTab} />
      </div>

      <div className="text-center text-[10px] md:text-xs text-gray-600">
        Último Login: {userData.lastLogin}
      </div>
    </div>
  )
}

const PoolView = ({ userData, setUserData, botState }) => {
  const handleInvest = (amount, planName) => {
    if (userData.balances.usd < amount) {
      return alert('Saldo USD insuficiente para essa aplicação.')
    }

    const now = new Date()
    const dateStr = now.toLocaleDateString()
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

    setUserData((prev) => ({
      ...prev,
      balances: { ...prev.balances, usd: prev.balances.usd - amount },
      investments: { ...prev.investments, applied: prev.investments.applied + amount },
      activePlans: [...(prev.activePlans || []), { id: Date.now(), name: planName, amount, date: dateStr, time: timeStr, status: 'Rendendo' }],
      notifications: [...(prev.notifications || []), { id: Date.now() + 1, message: `✅ Nova aplicação de $${parseFloat(amount).toFixed(2)} confirmada no plano ${planName}.`, date: `${dateStr} às ${timeStr}` }]
    }))
  }

  return (
    <div className="space-y-6 md:space-y-8 animate-fadeIn pb-32 md:pb-40 px-4 md:px-8 mt-4 md:mt-8">
      <div className="text-center mb-6 md:mb-10">
        <h1 className="text-2xl md:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-purple-500 tracking-wider" style={{ textShadow: '0 0 20px rgba(34,197,94,0.4)' }}>
          FUTCASH POOL
        </h1>
        <p className="text-sm md:text-base text-gray-400 mt-2">Renda passiva diária automatizada</p>
      </div>

      <div className={`${glassPanel} p-4 md:p-6 grid grid-cols-3 gap-2 md:gap-6 divide-x divide-gray-800 md:max-w-3xl md:mx-auto`}>
        <div className="text-center px-1">
          <p className="text-[10px] md:text-sm text-gray-400 mb-1">Depositado</p>
          <p className="font-bold text-white text-sm md:text-xl">${(userData.balances.usd + userData.investments.applied).toFixed(2)}</p>
        </div>
        <div className="text-center px-1">
          <p className="text-[10px] md:text-sm text-gray-400 mb-1">Aplicado</p>
          <p className="font-bold text-purple-400 text-sm md:text-xl">${userData.investments.applied.toFixed(2)}</p>
        </div>
        <div className="text-center px-1">
          <p className="text-[10px] md:text-sm text-gray-400 mb-1">Restante Livre</p>
          <p className="font-bold text-green-400 text-sm md:text-xl">${(userData.balances.usd + userData.investments.earnings).toFixed(2)}</p>
        </div>
      </div>

      <div className="space-y-4 md:space-y-0 md:grid md:grid-cols-3 md:gap-6">
        <PlanCard name="PlayStart" roi="0.6%" color="blue" onInvest={handleInvest} />
        <PlanCard name="PlayMaster" roi="0.8%" color="purple" onInvest={handleInvest} />
        <PlanCard name="PlayPremium" roi="1.2%" color="green" onInvest={handleInvest} isPremium />
      </div>

      {Array.isArray(botState?.payoutPlans) && botState.payoutPlans.length > 0 && (
        <div className="mt-8 md:mt-12 md:max-w-4xl md:mx-auto animate-slideUp">
          <h2 className="text-lg md:text-xl font-bold text-white mb-4 flex items-center gap-2">
            <Activity className="text-purple-400" size={20} /> Payout do Bot por Pacote (Hoje)
          </h2>

          <div className={`${glassPanel} p-5 md:p-6 border border-white/10`}>
            {(() => {
              const totalCap = botState.payoutPlans.reduce((acc, p) => acc + (Number(p.dailyCapUSD) || 0), 0)
              const totalPaid = botState.payoutPlans.reduce((acc, p) => acc + (Number(p.paidUSD) || 0), 0)
              const remaining = Math.max(totalCap - totalPaid, 0)
              const latestLedger = Array.isArray(userData.investments?.payoutLedger) ? userData.investments.payoutLedger[0] : null

              return (
                <>
                  <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3 mb-4">
                    <div>
                      <p className="text-xs text-gray-400">Pago hoje (earnings)</p>
                      <p className="text-xl md:text-2xl font-black text-green-400">+ ${totalPaid.toFixed(4)}</p>
                    </div>
                    <div className="flex gap-3 text-right">
                      <div className="px-3 py-2 rounded-lg bg-white/5 border border-white/10">
                        <p className="text-[10px] text-gray-400">Limite (somado)</p>
                        <p className="text-sm font-bold text-white">${totalCap.toFixed(4)}</p>
                      </div>
                      <div className="px-3 py-2 rounded-lg bg-white/5 border border-white/10">
                        <p className="text-[10px] text-gray-400">Restante</p>
                        <p className="text-sm font-bold text-purple-300">${remaining.toFixed(4)}</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    {botState.payoutPlans.map((plan) => {
                      const capUSD = Number(plan.dailyCapUSD) || 0
                      const paidUSD = Number(plan.paidUSD) || 0
                      const remUSD = Math.max(capUSD - paidUSD, 0)
                      const pct = capUSD > 0 ? Math.min((paidUSD / capUSD) * 100, 100) : 0

                      return (
                        <div key={plan.planId} className="bg-[#050505]/60 border border-white/10 rounded-xl p-4">
                          <div className="flex justify-between items-start gap-4">
                            <div>
                              <p className="text-sm font-bold text-white">{plan.name}</p>
                              <p className="text-[10px] text-gray-400">Aplicado: ${Number(plan.amount || 0).toFixed(2)} • ROI: {(Number(plan.roi || 0) * 100).toFixed(2)}%/dia • Parcelas: {Number(plan.metasCredited || 0)}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-[10px] text-gray-400">Pago / Limite</p>
                              <p className="text-sm font-bold text-white">${paidUSD.toFixed(4)} / ${capUSD.toFixed(4)}</p>
                              <p className="text-[10px] text-purple-300">Restante: ${remUSD.toFixed(4)}</p>
                            </div>
                          </div>

                          <div className="mt-3 w-full h-2 bg-gray-900 rounded-full overflow-hidden border border-white/5">
                            <div className="h-full bg-gradient-to-r from-purple-600 to-green-500" style={{ width: `${pct}%` }}></div>
                          </div>
                        </div>
                      )
                    })}
                  </div>

                  {latestLedger && (
                    <div className="mt-4 text-[10px] md:text-xs text-gray-400">
                      Último crédito registrado: ${Number(latestLedger.totalUSD || 0).toFixed(4)} • Eventos: {Array.isArray(latestLedger.events) ? latestLedger.events.length : 0}
                    </div>
                  )}
                </>
              )
            })()}
          </div>
        </div>
      )}

      {userData.activePlans?.length > 0 && (
        <div className="mt-8 md:mt-12 md:max-w-4xl md:mx-auto animate-slideUp">
          <h2 className="text-lg md:text-xl font-bold text-white mb-4 flex items-center gap-2">
            <Activity className="text-green-400" size={20} /> Histórico de Aplicações
          </h2>
          <div className="space-y-3">
            {[...userData.activePlans].reverse().map((plan) => (
              <div key={plan.id} className={`${glassPanel} p-4 md:p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-3 border-l-4 ${plan.name === 'PlayStart' ? 'border-l-blue-500' : plan.name === 'PlayMaster' ? 'border-l-purple-500' : 'border-l-green-500'}`}>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-white text-sm md:text-base">{plan.name}</h4>
                    <span className="text-[9px] md:text-[10px] bg-white/10 px-2 py-0.5 rounded text-gray-300">{plan.date} • {plan.time}</span>
                  </div>
                  <p className="text-xs text-gray-400 mt-1">Ganhos diários automatizados ativados.</p>
                </div>
                <div className="flex items-center justify-between w-full md:w-auto md:gap-8 mt-1 md:mt-0 pt-3 border-t border-white/5 md:border-t-0 md:pt-0">
                  <div className="text-left md:text-right">
                    <p className="text-[10px] text-gray-500 uppercase tracking-wider mb-0.5">Valor Aplicado</p>
                    <p className="font-black text-white text-lg">${parseFloat(plan.amount).toFixed(2)}</p>
                  </div>
                  <div className="px-3 py-1.5 bg-green-500/10 border border-green-500/30 text-green-400 text-xs font-bold rounded-lg flex items-center gap-1.5 shadow-[0_0_10px_rgba(34,197,94,0.1)]">
                    <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"></span>
                    Rendendo
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

const LanguageView = ({ onBack, userData, setUserData }) => {
  const langs = [
    { id: 'pt', name: 'Português (Brasil/Portugal)', flag: '🇧🇷/🇵🇹' },
    { id: 'en', name: 'English', flag: '🇺🇸/🇬🇧' },
    { id: 'es', name: 'Español', flag: '🇪🇸' }
  ]

  return (
    <div className="space-y-4 md:space-y-6 animate-fadeIn pb-32 md:pb-40 px-4 md:px-8 mt-4 md:mt-8">
      <div className="md:max-w-4xl md:mx-auto">
        <button onClick={onBack} className="text-purple-400 hover:text-purple-300 text-sm md:text-base flex items-center mb-4 md:mb-8 transition"><ChevronRight className="rotate-180" size={18} /> Voltar</button>
        <h2 className="text-xl md:text-3xl font-bold text-white mb-6 md:mb-10">Idioma da Interface</h2>
        <div className="space-y-3 md:space-y-0 md:grid md:grid-cols-3 md:gap-6">
          {langs.map((lang) => {
            const isActive = userData.language === lang.id

            return (
              <div key={lang.id} onClick={() => setUserData({ ...userData, language: lang.id })} className={`p-5 md:p-6 rounded-2xl flex items-center justify-between cursor-pointer transition-all duration-300 hover:-translate-y-1 ${isActive ? `bg-gradient-to-r from-purple-900/50 to-green-900/50 border border-green-500/50 ${neonGlowGreen}` : 'bg-[#0a0a0a] border border-white/10 hover:border-white/30'}`}>
                <div className="flex items-center gap-4">
                  <span className="text-3xl md:text-4xl">{lang.flag}</span>
                  <span className={`font-medium md:text-lg ${isActive ? 'text-white font-bold' : 'text-gray-400'}`}>{lang.name}</span>
                </div>
                {isActive && <div className="w-3 h-3 md:w-4 md:h-4 rounded-full bg-green-400 shadow-[0_0_10px_#4ade80]"></div>}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

const SettingsView = ({ onBack, userData }) => (
  <div className="space-y-6 md:space-y-8 animate-fadeIn pb-32 md:pb-40 px-4 md:px-8 mt-4 md:mt-8">
    <div className="md:max-w-4xl md:mx-auto">
      <button onClick={onBack} className="text-purple-400 hover:text-purple-300 text-sm md:text-base flex items-center mb-4 md:mb-8 transition"><ChevronRight className="rotate-180" size={18} /> Voltar</button>
      <div className="flex items-center gap-4 md:gap-6 mb-8">
        <div className="w-16 h-16 md:w-24 md:h-24 rounded-full bg-gradient-to-r from-purple-500 to-green-500 p-0.5 shadow-[0_0_20px_rgba(168,85,247,0.3)]">
          <div className="w-full h-full bg-[#050505] rounded-full flex items-center justify-center relative overflow-hidden group">
            <User size={30} className="text-gray-400 md:w-10 md:h-10" />
            <div className="absolute bottom-0 w-full bg-black/80 text-[10px] md:text-xs font-bold text-center py-1.5 cursor-pointer hover:bg-purple-500/80 transition-colors">ALTERAR</div>
          </div>
        </div>
        <div>
          <h2 className="text-xl md:text-3xl font-bold text-white">@user99</h2>
          <p className="text-xs md:text-sm text-gray-400">user99@email.com</p>
          <div className="inline-flex items-center gap-1.5 mt-2 bg-purple-500/10 border border-purple-500/20 px-3 py-1 rounded-full">
            <Shield size={12} className="text-purple-400" />
            <span className="text-[10px] md:text-xs text-purple-300 font-medium">Patrocinador: @admin_futcash</span>
          </div>
        </div>
      </div>
      <div className="space-y-4 md:space-y-6">
        <div className={`${glassPanel} p-5 md:p-8`}>
          <h3 className="text-sm md:text-lg font-bold text-white mb-4 md:mb-6 flex items-center gap-2"><Shield size={18} className="text-green-400" /> Segurança do Perfil</h3>
          <div className="space-y-4 md:space-y-6">
            <div>
              <label className="text-xs md:text-sm text-gray-400 block mb-1.5">Senha Financeira (PIN de Saque)</label>
              <div className="flex gap-2">
                <input type="password" value="********" disabled className="bg-[#050505] border border-gray-800 rounded-lg p-3 text-gray-500 w-full cursor-not-allowed" />
                <button className="bg-white/10 px-6 rounded-lg text-xs md:text-sm font-bold hover:bg-white/20 transition hover:text-white">EDITAR</button>
              </div>
            </div>
            <div>
              <label className="text-xs md:text-sm text-gray-400 block mb-1.5">Username da Rede</label>
              <div className="flex gap-2">
                <input type="text" value="@user99" disabled className="bg-[#050505] border border-gray-800 rounded-lg p-3 text-gray-500 w-full cursor-not-allowed" />
                <button onClick={() => alert('Para alterar o Username, solicite um código de liberação ao Suporte.')} className="bg-white/10 px-6 rounded-lg text-xs md:text-sm font-bold hover:bg-white/20 transition hover:text-white">ALTERAR</button>
              </div>
            </div>
          </div>
        </div>
        <div className={`${glassPanel} p-5 md:p-8 border-purple-500/20 shadow-[0_0_15px_rgba(168,85,247,0.1)]`}>
          <h3 className="text-sm md:text-lg font-bold text-white mb-2 flex items-center gap-2"><Wallet size={18} className="text-purple-400" /> Minhas Carteiras</h3>
          <p className="text-[10px] md:text-xs text-gray-500 mb-6 md:max-w-2xl">Cadastre suas carteiras para recebimento de saques. Por segurança, alterar uma carteira já salva exigirá confirmação via e-mail.</p>
          <div className="space-y-4 md:space-y-6">
            <div>
              <label className="text-xs md:text-sm text-gray-400 block mb-1.5">Endereço USDT (BEP-20 / TRC-20 / Polygon)</label>
              <input type="text" placeholder="Cole seu endereço de USDT aqui..." className="bg-[#050505] border border-gray-700 rounded-lg p-4 text-white w-full text-sm focus:border-purple-500 outline-none transition-colors" />
            </div>
            <div>
              <label className="text-xs md:text-sm text-gray-400 block mb-1.5">Endereço USDC (Arbitrum / BEP-20)</label>
              <input type="text" placeholder="Cole seu endereço de USDC aqui..." className="bg-[#050505] border border-gray-700 rounded-lg p-4 text-white w-full text-sm focus:border-purple-500 outline-none transition-colors" />
            </div>
            <button onClick={() => alert('Carteiras salvas com sucesso!')} className="w-full md:w-auto md:px-12 py-4 bg-gradient-to-r from-purple-600 to-purple-800 hover:brightness-110 rounded-xl text-sm font-bold transition-all shadow-[0_0_15px_rgba(168,85,247,0.4)] mt-2">SALVAR CARTEIRAS</button>
          </div>
        </div>
      </div>
    </div>
  </div>
)

const MenuView = ({ activeSubMenu, setActiveSubMenu, userData, setUserData }) => {
  if (activeSubMenu === 'equipe') return <TeamView onBack={() => setActiveSubMenu(null)} />
  if (activeSubMenu === 'idiomas') return <LanguageView onBack={() => setActiveSubMenu(null)} userData={userData} setUserData={setUserData} />
  if (activeSubMenu === 'configuracoes') return <SettingsView onBack={() => setActiveSubMenu(null)} userData={userData} />
  if (activeSubMenu === 'suporte') return <SupportView onBack={() => setActiveSubMenu(null)} />

  return (
    <div className="space-y-6 md:space-y-8 animate-fadeIn pb-32 md:pb-40 px-4 md:px-8 mt-4 md:mt-8">
      <div className={`${glassPanel} p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 md:max-w-4xl md:mx-auto`}>
        <div>
          <p className="text-xs md:text-sm text-gray-400 mb-1">Seu link de indicação</p>
          <p className="text-sm md:text-lg font-medium text-purple-400 truncate w-64 md:w-auto">futcashplay.com/ref/user99</p>
        </div>
        <button className="w-full md:w-auto bg-purple-500/20 hover:bg-purple-500/40 text-purple-300 px-6 py-3 rounded-lg text-xs md:text-sm font-bold transition">COPIAR LINK</button>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 md:max-w-4xl md:mx-auto">
        <MenuCard icon={<Users />} title="Equipe" onClick={() => setActiveSubMenu('equipe')} />
        <MenuCard icon={<Headphones />} title="Suporte Online" onClick={() => setActiveSubMenu('suporte')} />
        <MenuCard icon={<Globe />} title="Idiomas" onClick={() => setActiveSubMenu('idiomas')} />
        <MenuCard icon={<Settings />} title="Configurações" onClick={() => setActiveSubMenu('configuracoes')} />
      </div>
    </div>
  )
}

export default function AppRoot() {
  const [activeTab, setActiveTab] = useState('home')
  const [activeSubMenu, setActiveSubMenu] = useState(null)
  const [showFUT, setShowFUT] = useState(false)
  const [showNotifications, setShowNotifications] = useState(false)
  const pathname = typeof window !== 'undefined' ? window.location.pathname : ''
  const isAnimalPenaltyStandalone = pathname === '/animal-penalty' || pathname === '/animal-penalty/'

  const [userData, setUserData] = useLocalStorage('futcash_user_data_v3', {
    lastLogin: new Date().toLocaleString(),
    language: 'pt',
    balances: { usd: 0, fut: 0 },
    investments: { applied: 0, earnings: 0, payoutLedger: [] },
    activePlans: [],
    notifications: [],
    transactions: [],
    isActive: true
  })

  const getNowStr = () => {
    const now = new Date()
    return `${now.toLocaleDateString()} às ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
  }

  const t = {
    pt: { home: 'Início', game: 'Jogos', pool: 'Pool', wallet: 'Carteira', menu: 'Menu' },
    en: { home: 'Home', game: 'Games', pool: 'Pool', wallet: 'Wallet', menu: 'Menu' },
    es: { home: 'Inicio', game: 'Juegos', pool: 'Pool', wallet: 'Cartera', menu: 'Menú' }
  }[userData.language]

  const appliedCapital = userData.investments.applied
  const botState = useBotEngine(appliedCapital, userData.activePlans)
  const [lastCreditId, setLastCreditId] = useState(0)

  useEffect(() => {
    if (!botState?.pendingCreditId || botState.pendingCreditId === lastCreditId) {
      return
    }

    const credit = typeof botState.pendingCreditAmount === 'number' ? botState.pendingCreditAmount : 0
    if (credit <= 0) {
      setLastCreditId(botState.pendingCreditId)
      return
    }

    setUserData((prev) => ({
      ...prev,
      investments: {
        ...prev.investments,
        earnings: prev.investments.earnings + credit,
        payoutLedger: [
          {
            id: botState.pendingCreditId,
            ts: Date.now(),
            totalUSD: credit,
            events: Array.isArray(botState.pendingCreditEvents) ? botState.pendingCreditEvents : []
          },
          ...((prev.investments.payoutLedger || []).slice(0, 49))
        ]
      }
    }))
    setLastCreditId(botState.pendingCreditId)
  }, [botState?.pendingCreditId, botState?.pendingCreditAmount, botState?.pendingCreditEvents, lastCreditId, setUserData])

  if (isAnimalPenaltyStandalone) {
    const handleReturn = () => {
      if (window.history.length > 1) {
        window.history.back()
        return
      }

      window.location.assign('/')
    }

    return (
      <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-purple-500/30">
        <style dangerouslySetInnerHTML={{ __html: `
          @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
          .animate-fadeIn { animation: fadeIn 0.4s ease-out forwards; }
          ::-webkit-scrollbar { display: none; }
        ` }}
        />

        <div className="min-h-screen w-full flex flex-col">
          <div className="sticky top-0 z-50 bg-[#050505]/95 backdrop-blur-lg border-b border-white/10 px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button onClick={handleReturn} className="px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm font-bold hover:bg-white/10 transition">
                Voltar
              </button>
              <div>
                <p className="text-xs text-gray-400">Modo Standalone</p>
                <p className="font-bold text-white leading-tight">Animal Penalty</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-[10px] text-gray-500">Saldo (FUT)</p>
              <p className="text-sm font-bold text-purple-300">{userData.balances.fut.toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
            </div>
          </div>

          <div className="flex-1 animate-fadeIn">
            <iframe
              src="/AnimalPenalty/dist/index.html?embedded=1&mode=local&standalone=1"
              title="Animal Penalty"
              className="w-full h-[calc(100vh-56px)] bg-[#050505]"
            />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-purple-500/30">
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes marquee { 0% { transform: translateX(100%); } 100% { transform: translateX(-150%); } }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fadeIn { animation: fadeIn 0.4s ease-out forwards; }
        .animate-slideUp { animation: slideUp 0.3s ease-out forwards; }
        .pb-safe { padding-bottom: env(safe-area-inset-bottom, 20px); }
        ::-webkit-scrollbar { display: none; }
      ` }}
      />

      <div className="w-full max-w-5xl mx-auto min-h-screen bg-[#050505] md:shadow-[0_0_80px_rgba(0,0,0,0.6)] relative overflow-hidden flex flex-col md:border-x md:border-white/5">
        <TopHeader
          userData={userData}
          setUserData={setUserData}
          showNotifications={showNotifications}
          setShowNotifications={setShowNotifications}
          setActiveTab={setActiveTab}
          setActiveSubMenu={setActiveSubMenu}
          showFUT={showFUT}
          setShowFUT={setShowFUT}
        />

        <div className="flex-1 overflow-y-auto w-full scroll-smooth">
          {activeTab === 'home' && <HomeView userData={userData} setUserData={setUserData} getNowStr={getNowStr} showFUT={showFUT} setShowFUT={setShowFUT} setActiveTab={setActiveTab} botState={botState} />}
          {activeTab === 'pool' && <PoolView userData={userData} setUserData={setUserData} botState={botState} />}
          {activeTab === 'game' && <GameView userData={userData} setUserData={setUserData} showFUT={showFUT} setShowFUT={setShowFUT} />}
          {activeTab === 'wallet' && <WalletView userData={userData} setUserData={setUserData} getNowStr={getNowStr} showFUT={showFUT} setShowFUT={setShowFUT} />}
          {activeTab === 'menu' && <MenuView activeSubMenu={activeSubMenu} setActiveSubMenu={setActiveSubMenu} userData={userData} setUserData={setUserData} />}
        </div>

        <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} setActiveSubMenu={setActiveSubMenu} t={t} />
      </div>
    </div>
  )
}
