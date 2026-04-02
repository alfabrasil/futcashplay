import React, { useState } from 'react'
import { ArrowRightLeft, Download, Upload, Send, Activity, Swords, Zap } from 'lucide-react'
import { glassPanel, neonGlowPurple } from '../shared/ui'

const WalletBtn = ({ icon, label, color, onClick }) => {
  const colorMap = {
    green: 'text-green-400 bg-green-500/10 hover:bg-green-500/20 border-green-500/30',
    red: 'text-red-400 bg-red-500/10 hover:bg-red-500/20 border-red-500/30',
    purple: 'text-purple-400 bg-purple-500/10 hover:bg-purple-500/20 border-purple-500/30',
    blue: 'text-blue-400 bg-blue-500/10 hover:bg-blue-500/20 border-blue-500/30'
  }

  return (
    <div onClick={onClick} className={`flex flex-col items-center justify-center p-4 md:p-6 rounded-xl border cursor-pointer transition-all hover:-translate-y-1 ${colorMap[color]}`}>
      {React.cloneElement(icon, { size: 24, className: 'mb-2 md:w-8 md:h-8' })}
      <span className="text-[10px] md:text-sm font-medium">{label}</span>
    </div>
  )
}

export const WalletView = ({ userData, setUserData, getNowStr, showFUT, setShowFUT }) => {
  const [action, setAction] = useState(null)
  const [amount, setAmount] = useState('')
  const [transferUser, setTransferUser] = useState('')

  const executeSwap = () => {
    const val = parseFloat(amount)

    if (isNaN(val) || val <= 0) {
      return
    }

    if (action === 'swap_buy') {
      if (userData.balances.usd >= val) {
        setUserData((prev) => ({
          ...prev,
          balances: { ...prev.balances, usd: prev.balances.usd - val, fut: prev.balances.fut + val * 100 },
          notifications: [{ id: Date.now(), message: `🔄 Swap: $${val.toFixed(2)} convertido para ${val * 100} FUT.`, date: getNowStr() }, ...(prev.notifications || [])],
          transactions: [{ id: Date.now() + 1, type: 'swap', title: 'Compra de FUT (Swap)', amount: val, date: getNowStr(), positive: false }, ...(prev.transactions || [])]
        }))
        setAmount('')
        setAction(null)
        alert('Swap realizado com sucesso!')
      } else {
        alert('Saldo insuficiente')
      }

      return
    }

    if (action === 'swap_sell') {
      if (userData.balances.fut >= val) {
        const usdValue = val / 100
        const fee = usdValue * 0.02
        const finalUsd = usdValue - fee

        setUserData((prev) => ({
          ...prev,
          balances: { ...prev.balances, fut: prev.balances.fut - val, usd: prev.balances.usd + finalUsd },
          notifications: [{ id: Date.now(), message: `🔄 Swap: ${val} FUT vendido por $${finalUsd.toFixed(2)} (Taxa: $${fee.toFixed(2)}).`, date: getNowStr() }, ...(prev.notifications || [])],
          transactions: [{ id: Date.now() + 1, type: 'swap', title: 'Venda de FUT (Swap)', amount: finalUsd, date: getNowStr(), positive: true }, ...(prev.transactions || [])]
        }))
        setAmount('')
        setAction(null)
        alert(`Venda realizada! Taxa 2%: $${fee.toFixed(2)}. Recebido: $${finalUsd.toFixed(2)}`)
      } else {
        alert('Saldo insuficiente')
      }
    }
  }

  const handleDeposit = () => {
    const val = parseFloat(amount)

    if (isNaN(val) || val < 5) {
      return alert('O depósito mínimo é de $5.00')
    }

    setUserData((prev) => ({
      ...prev,
      balances: { ...prev.balances, usd: prev.balances.usd + val },
      notifications: [{ id: Date.now(), message: `💰 Depósito de $${val.toFixed(2)} processado com sucesso!`, date: getNowStr() }, ...(prev.notifications || [])],
      transactions: [{ id: Date.now() + 1, type: 'deposit', title: 'Depósito (USDT/PIX)', amount: val, date: getNowStr(), positive: true }, ...(prev.transactions || [])]
    }))

    setAmount('')
    setAction(null)
    alert(`Depósito de $${val.toFixed(2)} simulado com sucesso!`)
  }

  const handleWithdraw = () => {
    const val = parseFloat(amount)

    if (isNaN(val) || val < 10) {
      return alert('O saque mínimo é de $10.00')
    }

    if (val > userData.balances.usd) {
      return alert('Saldo insuficiente para este saque.')
    }

    setUserData((prev) => ({
      ...prev,
      balances: { ...prev.balances, usd: prev.balances.usd - val },
      notifications: [{ id: Date.now(), message: `💸 Saque de $${(val * 0.95).toFixed(2)} solicitado. (Taxa de 5% aplicada)`, date: getNowStr() }, ...(prev.notifications || [])],
      transactions: [{ id: Date.now() + 1, type: 'withdraw', title: 'Saque de Fundos', amount: val, date: getNowStr(), positive: false }, ...(prev.transactions || [])]
    }))

    setAmount('')
    setAction(null)
    alert(`Saque de $${(val * 0.95).toFixed(2)} processado com sucesso! (Taxa de 5% aplicada)`)
  }

  const handleTransfer = () => {
    const val = parseFloat(amount)

    if (!transferUser.includes('@') || transferUser.length < 3) {
      return alert('Insira um username válido (Ex: @joao)')
    }

    if (isNaN(val) || val < 10) {
      return alert('Transferência mínima é de $10.00')
    }

    const totalDeducted = val * 1.02

    if (totalDeducted > userData.balances.usd) {
      return alert('Saldo insuficiente para cobrir o valor + taxa de 2%.')
    }

    setUserData((prev) => ({
      ...prev,
      balances: { ...prev.balances, usd: prev.balances.usd - totalDeducted },
      notifications: [{ id: Date.now(), message: `📤 Transferência de $${val.toFixed(2)} enviada para ${transferUser} (Taxa: $${(val * 0.02).toFixed(2)}).`, date: getNowStr() }, ...(prev.notifications || [])],
      transactions: [{ id: Date.now() + 1, type: 'transfer', title: `Transferência para ${transferUser}`, amount: totalDeducted, date: getNowStr(), positive: false }, ...(prev.transactions || [])]
    }))

    setAmount('')
    setTransferUser('')
    setAction(null)
    alert(`Transferência de $${val.toFixed(2)} enviada para ${transferUser} com sucesso!`)
  }

  return (
    <div className="space-y-6 md:space-y-8 animate-fadeIn pb-32 md:pb-40 px-4 md:px-8 mt-4 md:mt-8 relative">
      <div
        onClick={() => setShowFUT(!showFUT)}
        className={`${glassPanel} p-6 md:p-8 flex flex-col md:flex-row md:justify-around items-center justify-center gap-4 md:gap-8 md:max-w-4xl md:mx-auto cursor-pointer hover:bg-white/5 transition`}
      >
        {showFUT ? (
          <>
            <div className="text-center">
              <p className="text-sm md:text-base text-gray-400 mb-1">Saldo Disponível (FUT)</p>
              <p className="text-4xl md:text-5xl font-black text-purple-400 tracking-tight" style={{ textShadow: '0 0 15px rgba(168,85,247,0.3)' }}>
                {userData.balances.fut.toLocaleString(undefined, { maximumFractionDigits: 0 })} FUT
              </p>
            </div>
            <div className="w-full h-px md:h-16 md:w-px bg-white/10"></div>
            <div className="text-center">
              <p className="text-xs md:text-sm text-gray-500 mb-1">Equivalente USD</p>
              <p className="text-xl md:text-3xl font-bold text-green-400">
                $ {userData.balances.usd.toFixed(2)}
              </p>
            </div>
          </>
        ) : (
          <>
            <div className="text-center">
              <p className="text-sm md:text-base text-gray-400 mb-1">Saldo Disponível (USD)</p>
              <p className="text-4xl md:text-5xl font-black text-green-400 tracking-tight" style={{ textShadow: '0 0 15px rgba(34,197,94,0.3)' }}>
                $ {userData.balances.usd.toFixed(2)}
              </p>
            </div>
            <div className="w-full h-px md:h-16 md:w-px bg-white/10"></div>
            <div className="text-center">
              <p className="text-xs md:text-sm text-gray-500 mb-1">Saldo Token (FUT)</p>
              <p className="text-xl md:text-3xl font-bold text-purple-400">
                {userData.balances.fut.toLocaleString(undefined, { maximumFractionDigits: 0 })} FUT
              </p>
            </div>
          </>
        )}
      </div>

      <div className="grid grid-cols-4 gap-2 md:gap-6 md:max-w-4xl md:mx-auto">
        <WalletBtn icon={<Download />} label="Depositar" color="green" onClick={() => setAction('deposit')} />
        <WalletBtn icon={<Upload />} label="Sacar" color="red" onClick={() => setAction('withdraw')} />
        <WalletBtn icon={<ArrowRightLeft />} label="Swap" color="purple" onClick={() => setAction('swap_buy')} />
        <WalletBtn icon={<Send />} label="Interno" color="blue" onClick={() => setAction('transfer')} />
      </div>

      {action === 'deposit' && (
        <div className={`${glassPanel} p-5 md:p-8 animate-slideUp md:max-w-xl md:mx-auto`}>
          <h3 className="font-bold text-white mb-4 text-lg">Adicionar Fundos</h3>
          <input type="number" value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="Valor em USD (Min $5)" className="w-full bg-[#050505] border border-gray-700 rounded-lg p-3 md:p-4 text-white mb-3 focus:border-green-500 outline-none" />
          <div className="flex gap-2 mb-6 overflow-x-auto pb-2 scrollbar-hide">
            {[5, 10, 50, 100, 500, 1000].map((value) => (
              <button key={value} onClick={() => setAmount(value)} className="px-4 py-2 rounded-lg bg-gray-800 text-sm whitespace-nowrap hover:bg-green-500/20 border border-transparent hover:border-green-500 transition-colors">${value}</button>
            ))}
          </div>
          <p className="text-xs text-gray-400 mb-2">Rede / Método:</p>
          <select className="w-full bg-[#050505] border border-gray-700 rounded-lg p-3 md:p-4 text-white mb-6">
            <option>USDT (BEP-20)</option>
            <option>USDT (TRC-20)</option>
            <option>USDT (Polygon)</option>
            <option>PIX (BRL)</option>
          </select>
          <button onClick={handleDeposit} className="w-full bg-green-500 hover:bg-green-400 text-black font-bold py-4 rounded-xl transition-colors">Confirmar Depósito</button>
        </div>
      )}

      {action === 'withdraw' && (
        <div className={`${glassPanel} p-5 md:p-8 animate-slideUp md:max-w-xl md:mx-auto border-red-500/30 shadow-[0_0_15px_rgba(239,68,68,0.2)]`}>
          <h3 className="font-bold text-white mb-2 text-lg">Sacar Fundos (USD)</h3>
          <p className="text-xs text-gray-400 mb-4">Taxa de 5% • Mínimo de $10.00</p>
          <div className="relative mb-4">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">$</span>
            <input type="number" value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="0.00" className="w-full bg-[#050505] border border-gray-700 rounded-lg py-3 md:py-4 pl-8 pr-3 text-white focus:border-red-500 outline-none text-lg" />
            <button onClick={() => setAmount(userData.balances.usd)} className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold bg-red-500/20 text-red-400 px-3 py-1.5 rounded hover:bg-red-500/40 transition">MAX</button>
          </div>
          <p className="text-xs text-gray-400 mb-2">Rede de Saque:</p>
          <select className="w-full bg-[#050505] border border-gray-700 rounded-lg p-3 md:p-4 text-white mb-4">
            <option>USDT (BEP-20)</option>
            <option>USDT (Polygon)</option>
            <option>USDT (TRC-20)</option>
            <option>USDT (Arbitrum)</option>
            <option>USDC (Arbitrum)</option>
            <option>USDC (BEP-20)</option>
          </select>
          <div className="bg-[#050505] p-4 rounded-lg border border-white/5 mb-6 flex justify-between items-center text-sm md:text-base">
            <span className="text-gray-400">Você receberá:</span>
            <span className="text-green-400 font-bold">${amount && amount >= 10 ? (amount * 0.95).toFixed(2) : '0.00'}</span>
          </div>
          <button onClick={handleWithdraw} className="w-full bg-red-500 hover:bg-red-400 text-white font-bold py-4 rounded-xl transition-colors shadow-[0_0_15px_rgba(239,68,68,0.4)]">Solicitar Saque</button>
        </div>
      )}

      {action === 'transfer' && (
        <div className={`${glassPanel} p-5 md:p-8 animate-slideUp md:max-w-xl md:mx-auto border-blue-500/30 shadow-[0_0_15px_rgba(59,130,246,0.2)]`}>
          <h3 className="font-bold text-white mb-2 text-lg">Transferência Interna</h3>
          <p className="text-xs text-gray-400 mb-4">Envie saldo USD para outro usuário • Taxa de 2% • Mín $10</p>
          <input type="text" value={transferUser} onChange={(event) => setTransferUser(event.target.value)} placeholder="@username do recebedor" className="w-full bg-[#050505] border border-gray-700 rounded-lg p-3 md:p-4 text-white mb-4 focus:border-blue-500 outline-none" />
          <div className="relative mb-6">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">$</span>
            <input type="number" value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="Valor a enviar (USD)" className="w-full bg-[#050505] border border-gray-700 rounded-lg py-3 md:py-4 pl-8 pr-3 text-white focus:border-blue-500 outline-none text-lg" />
            <button onClick={() => setAmount(userData.balances.usd / 1.02)} className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold bg-blue-500/20 text-blue-400 px-3 py-1.5 rounded hover:bg-blue-500/40 transition">MAX</button>
          </div>
          <div className="bg-[#050505] p-4 rounded-lg border border-white/5 mb-6 flex justify-between items-center text-sm md:text-base">
            <span className="text-gray-400">Total a deduzir (c/ taxa 2%):</span>
            <span className="text-white font-bold">${amount && amount >= 10 ? (parseFloat(amount) + parseFloat(amount) * 0.02).toFixed(2) : '0.00'}</span>
          </div>
          <button onClick={handleTransfer} className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-xl transition-colors shadow-[0_0_15px_rgba(59,130,246,0.4)]">Transferir Saldo</button>
        </div>
      )}

      {action?.startsWith('swap') && (
        <div className={`${glassPanel} p-5 md:p-8 animate-slideUp border-purple-500/50 ${neonGlowPurple} md:max-w-xl md:mx-auto`}>
          <div className="flex justify-between mb-6 bg-[#050505] p-1 rounded-lg">
            <button onClick={() => setAction('swap_buy')} className={`flex-1 py-3 text-sm md:text-base rounded-md ${action === 'swap_buy' ? 'bg-purple-600 text-white font-bold' : 'text-gray-400 hover:text-white transition'}`}>COMPRAR FUT (0%)</button>
            <button onClick={() => setAction('swap_sell')} className={`flex-1 py-3 text-sm md:text-base rounded-md ${action === 'swap_sell' ? 'bg-gray-800 text-white font-bold' : 'text-gray-400 hover:text-white transition'}`}>VENDER FUT (2%)</button>
          </div>
          <div className="relative mb-4">
            <input type="number" value={amount} onChange={(event) => setAmount(event.target.value)} placeholder={action === 'swap_buy' ? 'Valor em USD' : 'Valor em FUT'} className="w-full bg-[#050505] border border-purple-500/30 rounded-lg p-4 md:p-5 text-white text-lg focus:border-purple-500 outline-none" />
            <button className="absolute right-3 top-5 text-xs font-bold bg-purple-500/20 text-purple-300 px-3 py-1.5 rounded hover:bg-purple-500/40 transition">MAX</button>
          </div>
          <div className="text-center py-2"><ArrowRightLeft className="inline text-gray-500" /></div>
          <div className="w-full bg-[#050505] border border-gray-800 rounded-lg p-4 md:p-5 text-gray-400 text-lg md:text-xl text-center mt-4">
            {amount ? (action === 'swap_buy' ? `${amount * 100} FUT` : `$${((amount / 100) * 0.98).toFixed(2)} USD (c/ taxa)`) : '0.00'}
          </div>
          <button onClick={executeSwap} className="w-full mt-6 bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:brightness-110 text-white font-bold py-4 rounded-xl shadow-[0_0_15px_rgba(168,85,247,0.5)] transition-all">
            Confirmar Swap
          </button>
        </div>
      )}

      <div className="mt-8 md:mt-12 md:max-w-4xl md:mx-auto animate-slideUp">
        <h3 className="text-sm md:text-lg font-bold text-white mb-4 flex items-center gap-2"><Activity size={18} className="text-purple-400" /> Histórico de Transações</h3>
        <div className="space-y-3">
          {!userData.transactions || userData.transactions.length === 0 ? (
            <div className={`${glassPanel} p-6 text-center text-gray-500 text-sm`}>Nenhuma transação financeira recente.</div>
          ) : (
            userData.transactions.map((tx) => {
              const isFutCurrency = tx.currency === 'FUT' || String(tx.type || '').startsWith('futplay_')
              const amountLabel = isFutCurrency
                ? `${tx.positive ? '+' : '-'}${Number(tx.amount).toLocaleString(undefined, { maximumFractionDigits: 0 })} FUT`
                : `${tx.positive ? '+' : '-'}$${tx.amount.toFixed(2)}`

              return (
              <div key={tx.id} className={`${glassPanel} p-4 flex justify-between items-center hover:bg-white/5 transition-colors`}>
                <div className="flex items-center gap-3 md:gap-4">
                  <div className={`p-2 rounded-lg ${tx.positive ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
                    {tx.type === 'deposit' && <Download size={18} />}
                    {tx.type === 'withdraw' && <Upload size={18} />}
                    {tx.type === 'transfer' && <Send size={18} />}
                    {tx.type === 'swap' && <ArrowRightLeft size={18} />}
                    {tx.type === 'claim' && <Zap size={18} />}
                    {String(tx.type || '').startsWith('futplay_') && <Swords size={18} />}
                  </div>
                  <div>
                    <p className="font-bold text-white text-xs md:text-sm">{tx.title}</p>
                    <p className="text-[9px] md:text-[10px] text-gray-400">{tx.date}</p>
                  </div>
                </div>
                <div className={`font-black text-sm md:text-base ${tx.positive ? 'text-green-400' : 'text-white'}`}>{amountLabel}</div>
              </div>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}
