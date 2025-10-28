import React, { useMemo, useState } from 'react'
import { Badge, Progress } from './components/ui'

function Arrow({dir='up'}){
  return <span className={`inline-block text-xs ${dir==='down'?'text-red-600':'text-green-600'}`}>{dir==='down'?'▼':'▲'}</span>
}

const strategicRows = [
  { id: "ns-kr1", keyResult: "Рост доли рынка в мебели", metric: "Доля рынка, %", target: 8, current: 5.2, unit: "%", source: "BI / Sales Panel", formula: "(наша выручка / рынок)*100", period: "Q4 2025", status: "yellow", impactOn: "North Star", direction: "up" },
  { id: "ns-kr2", keyResult: "ROE > 40%", metric: "ROE", target: 40, current: 31, unit: "%", source: "Finance", formula: "Чистая прибыль / Собственный капитал * 100", period: "FY 2025", status: "yellow", impactOn: "North Star", direction: "up" },
]

const tacticalRows = [
  { id: "t1", keyResult: "Увеличить новинки", metric: "Новинки, шт/мес", target: 3, current: 2, unit: "шт", source: "PLM / Jira", formula: "Кол-во моделей", period: "Окт 2025", status: "yellow", impactOn: "NS: Доля рынка", direction: "up", ownerName: "Кирилл", ownerRole: "Коммерческий директор" },
  { id: "t2", keyResult: "Сократить дефициты", metric: "Дефицит A/B, %", target: 2, current: 8, unit: "%", source: "WMS", formula: "(OOS / SKU)*100", period: "Ноя 2025", status: "red", impactOn: "ROE", direction: "down", ownerName: "Кирилл", ownerRole: "Коммерческий директор" },
  { id: "t3", keyResult: "Повысить ROMI", metric: "ROMI", target: 2.0, current: 1.4, unit: "x", source: "Marketing BI", formula: "ROI по кампаниям", period: "Q4 2025", status: "yellow", impactOn: "ROE", direction: "up", ownerName: "Мария", ownerRole: "Директор по маркетингу" },
  { id: "t4", keyResult: "Сократить TAT решений", metric: "Median TAT", target: 48, current: 86, unit: "ч", source: "Bitrix", formula: "Среднее время согласования", period: "Окт 2025", status: "red", impactOn: "Эффективность", direction: "down", ownerName: "Виталий", ownerRole: "Исполнительный директор" },
  { id: "t5", keyResult: "6 моделей в серию", metric: "Модели", target: 6, current: 4, unit: "шт", source: "PLM", formula: "Модели в серийном производстве", period: "Q4 2025", status: "yellow", impactOn: "NS: Доля рынка", direction: "up", ownerName: "Артём", ownerRole: "Арт-директор" },
]

const operationalRows = [
  { id: "o1", keyResult: "Продажи мебели", metric: "Отгрузки", target: 2000, current: 1320, unit: "ед", source: "1C", formula: "Отгрузки мебели", period: "Окт 2025", status: "yellow", impactOn: "OKR Коммерческого", direction: "up", ownerName: "Александр", ownerRole: "РОП Повторные продажи" },
  { id: "o2", keyResult: "Новые контакты", metric: "Контакты", target: 450, current: 310, unit: "шт", source: "CRM", formula: "Новые активные контакты", period: "Окт 2025", status: "yellow", impactOn: "OKR Коммерческого", direction: "up", ownerName: "Евгений", ownerRole: "РОП Новые продажи" },
  { id: "o3", keyResult: "Претензии", metric: "Претензии, %", target: 1.5, current: 3.2, unit: "%", source: "Service Desk", formula: "Претензии/все заказы", period: "Окт 2025", status: "red", impactOn: "ROMI", direction: "down", ownerName: "Ирина", ownerRole: "Руководитель сервиса" },
  { id: "o4", keyResult: "OOS A/B", metric: "Out-of-Stock, %", target: 2, current: 8, unit: "%", source: "WMS", formula: "OOS / SKU", period: "Окт 2025", status: "red", impactOn: "Коммерция", direction: "down", ownerName: "Анна", ownerRole: "Категорийный менеджер" },
]

const levels = [
  { id: "strategic", title: "СТРАТЕГИЧЕСКИЙ УРОВЕНЬ (North Star + KR ГД)", subtitle: "Горизонт: Год | Обзор: Квартально | Владелец: ГД", rows: strategicRows },
  { id: "tactical", title: "ТАКТИЧЕСКИЙ УРОВЕНЬ (OKR ТОП-менеджеров)", subtitle: "Горизонт: Квартал | Обзор: Ежемесячно | Владельцы: ТОПы", rows: tacticalRows },
  { id: "operational", title: "ОПЕРАЦИОННЫЙ УРОВЕНЬ (KR мидл-менеджеров)", subtitle: "Горизонт: Месяц/Неделя | Обзор: Еженедельно | Владельцы: РОПы", rows: operationalRows },
]

const fmt = (v, u='') => `${v}${u}`
const calcProgress = (r) => r.direction==='down'
  ? Math.max(0, Math.min(100, ((r.target / Math.max(r.current, 0.001))*100)))
  : Math.max(0, Math.min(100, ((r.current / Math.max(r.target, 0.001))*100)))

const StatusBadge = ({s}) => {
  const map = { red: ['destructive','Проблема'], yellow: ['warning','Риск'], green: ['success','В норме'] }
  const [variant, txt] = map[s] || ['default','']
  return <Badge variant={variant}>{txt}</Badge>
}

export default function App(){
  const [active, setActive] = useState('strategic')
  const [query, setQuery] = useState('')
  const [owner, setOwner] = useState('')
  const [riskOnly, setRiskOnly] = useState(false)

  const current = useMemo(()=>levels.find(l=>l.id===active),[active])

  const owners = useMemo(()=>{
    return Array.from(new Set(current.rows.map(r=>[r.ownerRole,r.ownerName].filter(Boolean).join(' — ')))).filter(Boolean)
  },[current])

  const rows = useMemo(()=>{
    const q = query.toLowerCase()
    return current.rows.filter(r=>{
      const match = !q || r.keyResult.toLowerCase().includes(q) || r.metric.toLowerCase().includes(q) || r.source.toLowerCase().includes(q) || r.impactOn.toLowerCase().includes(q)
      const ownerOk = !owner || ([r.ownerRole,r.ownerName].filter(Boolean).join(' — ')===owner)
      const riskOk = !riskOnly || r.status!=='green'
      return match && ownerOk && riskOk
    })
  },[current, query, owner, riskOnly])

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex items-center gap-3">
        <h1 className="text-2xl font-semibold">OKR Dashboard — 3 уровня (матрёшка)</h1>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        {levels.map(l=>(
          <div key={l.id}
               onClick={()=>setActive(l.id)}
               className={`cursor-pointer p-4 rounded border bg-white ${active===l.id?'ring-2 ring-slate-800':''}`}>
            <div className="text-base font-medium">{l.title}</div>
            <div className="text-sm text-slate-500">{l.subtitle}</div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-3 items-center">
        <input className="border rounded px-3 py-2 text-sm w-72" placeholder="Поиск: KR, метрика, источник…" value={query} onChange={e=>setQuery(e.target.value)} />
        <button onClick={()=>setRiskOnly(!riskOnly)} className={`px-3 py-2 rounded text-sm border ${riskOnly?'bg-red-600 text-white border-red-700':'bg-white'}`}>{riskOnly?'Только риски':'Все'}</button>
        {active!=='strategic' && (
          <div className="flex items-center gap-2">
            <label className="text-sm">Владелец</label>
            <select className="border rounded px-2 py-2 text-sm" value={owner} onChange={e=>setOwner(e.target.value)}>
              <option value="">Все</option>
              {owners.map(o=><option key={o} value={o}>{o}</option>)}
            </select>
            {owner && <button onClick={()=>setOwner('')} className="text-sm underline">Сброс</button>}
          </div>
        )}
      </div>

      <div className="border rounded bg-white">
        <div className="p-4 border-b">
          <div className="text-lg font-medium">{current.title}</div>
          <p className="text-sm text-slate-500">Клик по строке — перейти на уровень ниже.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-slate-50">
                <th className="text-left p-3">Key Result</th>
                <th className="text-left p-3">Метрика</th>
                <th className="text-left p-3">Цель</th>
                <th className="text-left p-3">Факт</th>
                <th className="text-left p-3">Прогресс</th>
                <th className="text-left p-3">Источник</th>
                <th className="text-left p-3">Формула</th>
                <th className="text-left p-3">Период</th>
                <th className="text-left p-3">Статус</th>
                <th className="text-left p-3">Владелец</th>
                <th className="text-left p-3">Влияние</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(r=>{
                const p = calcProgress(r)
                const ownerTxt = [r.ownerRole,r.ownerName].filter(Boolean).join(' — ')
                return (
                  <tr key={r.id}
                      className="border-b hover:bg-slate-50 cursor-pointer"
                      onClick={()=>{ if(active==='strategic') setActive('tactical'); else if(active==='tactical') setActive('operational'); }}>
                    <td className="p-3">{r.keyResult}</td>
                    <td className="p-3">{r.metric}</td>
                    <td className="p-3">{fmt(r.target, r.unit)}</td>
                    <td className="p-3 flex items-center gap-1">{fmt(r.current, r.unit)} <Arrow dir={r.direction}/></td>
                    <td className="p-3">
                      <div className="flex items-center gap-2"><div className="w-32"><Progress value={p}/></div><span>{Math.round(p)}%</span></div>
                    </td>
                    <td className="p-3">{r.source}</td>
                    <td className="p-3">{r.formula}</td>
                    <td className="p-3">{r.period}</td>
                    <td className="p-3"><StatusBadge s={r.status}/></td>
                    <td className="p-3">{ownerTxt}</td>
                    <td className="p-3">{r.impactOn}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="text-xs text-slate-500">Подключите BI/API для живых данных (1C/CRM/Finance).</div>
    </div>
  )
}
