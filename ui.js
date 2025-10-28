export function Badge({ variant='default', children }){
  const map = {
    destructive: 'bg-red-100 text-red-700 ring-1 ring-red-200',
    warning: 'bg-yellow-100 text-yellow-800 ring-1 ring-yellow-200',
    success: 'bg-green-100 text-green-700 ring-1 ring-green-200',
    default: 'bg-slate-100 text-slate-700 ring-1 ring-slate-200'
  }
  return <span className={`px-2 py-0.5 rounded text-xs ${map[variant]||map.default}`}>{children}</span>
}
export function Progress({ value=0, className='' }){
  const v = Math.max(0, Math.min(100, value))
  return (
    <div className={`h-2 w-full bg-slate-200 rounded ${className}`}>
      <div className="h-2 bg-slate-800 rounded" style={{width: v + '%'}}/>
    </div>
  )
}
