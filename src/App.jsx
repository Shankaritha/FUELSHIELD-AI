import { useEffect, useMemo, useState } from 'react'
import {
  Activity, AlertTriangle, Bell, ChevronDown, ChevronLeft, ChevronRight,
  Cloud, Download, Droplet, Factory, Fuel, Gauge, LayoutDashboard,
  MapPin, Menu, PackageCheck, Route, Search, Settings, ShieldCheck,
  Truck, Clock3, X, CheckCircle2, Send, FileText, Wrench, User,
  Warehouse, CircleGauge, SlidersHorizontal, Navigation, BellRing
} from 'lucide-react'
import { MapContainer, TileLayer, Marker, Popup, Polyline, CircleMarker, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  ReferenceArea
} from 'recharts'
import { jsPDF } from 'jspdf'
import './App.css'

const NAV = [
  { id: 'Dashboard', icon: LayoutDashboard },
  { id: 'Live Tracking', icon: MapPin },
  { id: 'Alerts', icon: AlertTriangle },
  { id: 'Reports', icon: FileText },
  { id: 'Supply Planner', icon: PackageCheck },
  { id: 'Settings', icon: Settings },
]

const tankers = [
  { id: 'HPCL-7842', driver: 'Ramesh Kumar', speed: 42, location: 'NH48, Maharashtra', status: 'At Risk', eta: '14:45', dest: 'Pune Depot', product: 'Diesel', capacity: '20,000 L', lat: 18.7491, lng: 73.4098 },
  { id: 'HPCL-6153', driver: 'Suresh Patil', speed: 58, location: 'Mumbai Coastal Road', status: 'On Route', eta: '13:50', dest: 'Mumbai Depot', product: 'Petrol', capacity: '18,500 L', lat: 19.076, lng: 72.8777 },
  { id: 'HPCL-2219', driver: 'Arjun Nair', speed: 51, location: 'Lonavala', status: 'Delayed', eta: '15:12', dest: 'Pune Depot', product: 'Diesel', capacity: '20,000 L', lat: 18.7546, lng: 73.4067 },
  { id: 'HPCL-9031', driver: 'Kiran Rao', speed: 64, location: 'Chakan', status: 'On Route', eta: '16:05', dest: 'Chakan Depot', product: 'Petrol', capacity: '16,000 L', lat: 18.7603, lng: 73.8638 },
]

const journeyData = [
  { time: '12:30', speed: 62 }, { time: '12:45', speed: 60 },
  { time: '13:00', speed: 58 }, { time: '13:15', speed: 55 },
  { time: '13:30', speed: 24 }, { time: '13:45', speed: 8 },
  { time: '14:00', speed: 16 }, { time: '14:15', speed: 38 },
  { time: '14:30', speed: 42 },
]

const initialEvents = [
  { time: '14:28', title: 'Unexpected Stop Detected', detail: 'Location: Lonavala', tone: 'red', icon: AlertTriangle },
  { time: '14:25', title: 'Route Deviation Alert', detail: 'NH48, 1.8 km off planned route', tone: 'amber', icon: Route },
  { time: '14:20', title: 'Seal Status: Normal', detail: 'Electronic seal verified', tone: 'green', icon: ShieldCheck },
  { time: '14:15', title: 'Tanker Speed: 58 km/h', detail: 'Within normal operating range', tone: 'blue', icon: Gauge },
]

const truckIcon = L.divIcon({
  className: 'truck-marker',
  html: '<div class="truck-pin"><svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2"><path d="M3 6h11v10H3zM14 10h4l3 3v3h-7z"/><circle cx="7" cy="18" r="2"/><circle cx="18" cy="18" r="2"/></svg></div>',
  iconSize: [38, 38],
  iconAnchor: [19, 38],
})

function App() {
  const [page, setPage] = useState('Dashboard')
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [selected, setSelected] = useState(tankers[0])
  const [events, setEvents] = useState(initialEvents)
  const [alertStatus, setAlertStatus] = useState('Active')
  const [modal, setModal] = useState(null)
  const [toast, setToast] = useState('')
  const [clock, setClock] = useState(new Date())
  const [simulation, setSimulation] = useState(true)

  useEffect(() => {
    const timer = setInterval(() => setClock(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    if (!simulation) return
    const timer = setInterval(() => {
      setSelected(prev => ({ ...prev, speed: Math.max(18, prev.speed + (Math.random() * 8 - 4)) }))
      setClock(new Date())
    }, 5000)
    return () => clearInterval(timer)
  }, [simulation])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(''), 2600)
    return () => clearTimeout(timer)
  }, [toast])

  const navigate = (name) => {
    setPage(name)
    setMobileOpen(false)
  }

  const notify = (message) => setToast(message)

  return (
    <div className={`app-shell ${collapsed ? 'collapsed' : ''}`}>
      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><ShieldCheck size={22} /></div>
          <div className="brand-copy"><strong>FUELSHIELD</strong><span>AI</span></div>
        </div>
        <button className="collapse-btn" onClick={() => setCollapsed(v => !v)} aria-label="Collapse sidebar">
          {collapsed ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}
        </button>
        <nav>
          {NAV.map(item => {
            const Icon = item.icon
            return (
              <button key={item.id} className={page === item.id ? 'active' : ''} onClick={() => navigate(item.id)} title={item.id}>
                <Icon size={20} />
                <span>{item.id}</span>
                {item.id === 'Alerts' && alertStatus === 'Active' && <b>2</b>}
              </button>
            )
          })}
        </nav>
        <div className="sidebar-footer"><div className="leaf">F</div><span>Fueling a Better Tomorrow</span></div>
      </aside>
      {mobileOpen && <button className="drawer-overlay" onClick={() => setMobileOpen(false)} aria-label="Close menu" />}

      <main>
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Open menu"><Menu size={21} /></button>
          <div className="top-title">
            <strong>FUELSHIELD AI</strong>
            <span>Intelligent Tanker Integrity & Supply Continuity Platform</span>
          </div>
          <div className="top-actions">
            <div className="live"><i />LIVE</div>
            <div className="updated"><Clock3 size={15} /><div><span>Last updated</span><strong>{clock.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</strong></div></div>
            <div className="cloud"><Cloud size={17} /><div><span>Cloud</span><strong>Simulated</strong></div></div>
            <button className="profile" onClick={() => navigate('Settings')}><div>AK</div><ChevronDown size={14} /></button>
          </div>
        </header>

        <div className="page-content">
          {page === 'Dashboard' && <Dashboard selected={selected} setSelected={setSelected} events={events} setEvents={setEvents} setModal={setModal} alertStatus={alertStatus} />}
          {page === 'Live Tracking' && <LiveTracking selected={selected} setSelected={setSelected} setModal={setModal} />}
          {page === 'Alerts' && <Alerts alertStatus={alertStatus} setAlertStatus={setAlertStatus} setModal={setModal} notify={notify} />}
          {page === 'Reports' && <Reports selected={selected} notify={notify} />}
          {page === 'Supply Planner' && <SupplyPlanner selected={selected} notify={notify} />}
          {page === 'Settings' && <SettingsPage simulation={simulation} setSimulation={setSimulation} notify={notify} />}
        </div>
      </main>

      {modal === 'alert' && (
        <AlertModal
          selected={selected}
          alertStatus={alertStatus}
          onClose={() => setModal(null)}
          onAcknowledge={() => { setAlertStatus('Acknowledged'); notify('Alert acknowledged'); setModal(null) }}
          onAssign={() => notify('Investigation assigned to Operations Desk')}
          onReport={() => { setModal(null); setPage('Reports') }}
        />
      )}
      {toast && <div className="toast"><CheckCircle2 size={18} />{toast}</div>}
    </div>
  )
}

function Dashboard({ selected, setSelected, events, setEvents, setModal, alertStatus }) {
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      setEvents(prev => [{ time: now, title: 'GPS Sample Updated', detail: `Current speed: ${Math.round(selected.speed)} km/h`, tone: 'blue', icon: Activity }, ...prev].slice(0, 6))
    }, 12000)
    return () => clearInterval(timer)
  }, [selected.speed, setEvents])

  return (
    <>
      <div className="page-heading"><div><h1>Operations Overview</h1><p>Real-time fleet intelligence · Demonstration data</p></div><button className="outline-btn"><SlidersHorizontal size={16} /> Filters</button></div>
      <section className="kpi-grid">
        <Kpi icon={Truck} label="Total Tankers" value="24" trend="+2%" tone="blue" />
        <Kpi icon={ShieldCheck} label="On Route" value="22" trend="+4%" tone="green" />
        <Kpi icon={AlertTriangle} label="Active Alerts" value={alertStatus === 'Resolved' ? '0' : '2'} trend="+100%" tone="red" />
        <Kpi icon={Clock3} label="Avg Delivery Time" value="3.8 hrs" trend="-6%" tone="amber" />
        <Kpi icon={Droplet} label="Fuel at Risk" value="12,500 L" trend="₹9.8 Lakhs est." tone="purple" />
      </section>
      <section className="main-grid">
        <div className="card map-card">
          <CardHeader title="Live Tanker Tracking" action={<span className="simulated">SIMULATED GPS</span>} />
          <LiveMap selected={selected} />
        </div>
        <ImmediateAlert alertStatus={alertStatus} setModal={setModal} />
        <RiskGauge />
        <ImpactAssessment />
        <div className="card journey-card">
          <CardHeader title="Journey Trend" action={<button className="text-btn">Details</button>} />
          <div className="chart-wrap"><JourneyChart /></div>
        </div>
        <TankerDetails selected={selected} setSelected={setSelected} />
        <div className="card supply-card">
          <CardHeader title="Supply Chain Flow" action={<span className="status-dot"><i /> Monitored</span>} />
          <SupplyFlow />
        </div>
        <div className="card events-card">
          <CardHeader title="Recent Events" action={<button className="text-btn">View All</button>} />
          <Timeline events={events} />
        </div>
      </section>
    </>
  )
}

function Kpi({ icon: Icon, label, value, trend, tone }) {
  return <article className={`kpi ${tone}`}><div className="kpi-icon"><Icon size={20} /></div><div><span>{label}</span><strong>{value}</strong></div><small>{trend}</small></article>
}

function CardHeader({ title, action }) {
  return <div className="card-header"><h2>{title}</h2>{action}</div>
}

function FitMap({ selected }) {
  const map = useMap()
  useEffect(() => { map.setView([selected.lat, selected.lng], 9, { animate: true }) }, [map, selected])
  return null
}

function LiveMap({ selected }) {
  const route = [[19.0760,72.8777], [18.7546,73.4067], [18.5204,73.8567]]
  const greenRoute = route.slice(0, 2)
  const riskRoute = [[18.7546,73.4067], [18.7491,73.4098]]
  return (
    <div className="map-shell">
      <MapContainer center={[18.75,73.4]} zoom={9} scrollWheelZoom={true} zoomControl={true}>
        <TileLayer attribution='&copy; OpenStreetMap' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <FitMap selected={selected} />
        <Polyline positions={route} pathOptions={{ color: '#1769aa', weight: 5, opacity: 0.75 }} />
        <Polyline positions={greenRoute} pathOptions={{ color: '#20a875', weight: 7 }} />
        <Polyline positions={riskRoute} pathOptions={{ color: '#e5484d', weight: 7, dashArray: '8 8' }} />
        <CircleMarker center={[19.0760,72.8777]} radius={7} pathOptions={{ color: '#1769aa', fillColor: '#1769aa', fillOpacity: 1 }}><Popup><b>Refinery — Mumbai</b><br />Origin point</Popup></CircleMarker>
        <CircleMarker center={[18.5204,73.8567]} radius={7} pathOptions={{ color: '#102f5e', fillColor: '#102f5e', fillOpacity: 1 }}><Popup><b>Depot — Pune</b><br />Destination</Popup></CircleMarker>
        <Marker position={[selected.lat, selected.lng]} icon={truckIcon}>
          <Popup>
            <div className="map-popup"><b>{selected.id}</b><span>{selected.location}</span><div><small>Speed</small><strong>{Math.round(selected.speed)} km/h</strong></div><div><small>Destination</small><strong>{selected.dest}</strong></div><div><small>ETA</small><strong>{selected.eta}</strong></div><em>{selected.status}</em></div>
          </Popup>
        </Marker>
      </MapContainer>
      <div className="map-legend"><span><i className="green" />On Track</span><span><i className="yellow" />Delayed</span><span><i className="red" />At Risk</span></div>
    </div>
  )
}

function ImmediateAlert({ alertStatus, setModal }) {
  return (
    <div className={`immediate-alert ${alertStatus !== 'Active' ? 'resolved' : ''}`}>
      <div className="alert-top"><div><AlertTriangle size={18} /><span>{alertStatus === 'Active' ? 'IMMEDIATE ALERT' : alertStatus.toUpperCase()}</span></div><b>HIGH</b></div>
      <h3>{alertStatus === 'Active' ? 'Tanker HPCL-7842' : 'HPCL-7842'}</h3>
      <p>Unexpected Stop + Route Deviation + Quantity Mismatch</p>
      <div className="alert-stats">
        <div><span>Tanker ID</span><strong>HPCL-7842</strong></div>
        <div><span>Location</span><strong>NH48, MH</strong></div>
        <div><span>Delay</span><strong>47 mins</strong></div>
        <div><span>Qty Difference</span><strong className="red-text">-150 L</strong></div>
      </div>
      <button onClick={() => setModal('alert')}>View Details <ChevronRight size={17} /></button>
    </div>
  )
}

function RiskGauge() {
  const score = 92
  const rotation = -90 + (score / 100) * 180
  return (
    <div className="card risk-card">
      <CardHeader title="Risk Score" action={<span className="demo-tag">DEMO RULE</span>} />
      <div className="gauge">
        <div className="gauge-arc"><div className="gauge-mask" /><div className="gauge-needle" style={{ transform: `rotate(${rotation}deg)` }} /></div>
        <div className="gauge-value"><strong>{score}</strong><span>/100</span></div>
      </div>
      <div className="risk-status"><b>HIGH RISK</b></div>
      <p>Elevated risk due to combined route deviation, unexpected stop and quantity discrepancy signals.</p>
    </div>
  )
}

function ImpactAssessment() {
  return (
    <div className="card impact-card">
      <CardHeader title="Impact Assessment" action={<span className="down">▼ LIVE</span>} />
      <div className="impact-row"><div className="impact-icon red"><Warehouse size={19} /></div><div><strong>1</strong><span>Depot at Risk</span></div></div>
      <div className="impact-row"><div className="impact-icon amber"><Fuel size={19} /></div><div><strong>2</strong><span>Petrol Pumps Affected</span></div></div>
      <div className="impact-row"><div className="impact-icon blue"><Clock3 size={19} /></div><div><strong>~6 hrs</strong><span>Est. Stock Depletion</span></div></div>
    </div>
  )
}

function JourneyChart() {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={journeyData} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
        <CartesianGrid stroke="#edf1f7" vertical={false} />
        <XAxis dataKey="time" tick={{ fontSize: 11, fill: '#7a8799' }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fontSize: 11, fill: '#7a8799' }} axisLine={false} tickLine={false} unit=" " />
        <Tooltip contentStyle={{ border: '1px solid #e2e8f0', borderRadius: 8, fontSize: 12 }} />
        <ReferenceArea x1="13:30" x2="13:45" fill="#fde2e2" fillOpacity={0.8} />
        <Line type="monotone" dataKey="speed" name="Speed (km/h)" stroke="#1769aa" strokeWidth={3} dot={{ r: 3, fill: '#fff', strokeWidth: 2 }} activeDot={{ r: 5 }} />
      </LineChart>
    </ResponsiveContainer>
  )
}

function TankerDetails({ selected, setSelected }) {
  return (
    <div className="card tanker-card">
      <CardHeader title="Tanker Details" action={<button className="text-btn">View Journey</button>} />
      <div className="tanker-body">
        <div className="tanker-visual"><Truck size={58} /><span><i />{selected.status}</span></div>
        <div className="tanker-info">
          <button className="tank-id" onClick={() => setSelected(selected)}>{selected.id}</button>
          <span className="driver"><User size={14} /> {selected.driver}</span>
          <div className="detail-grid"><div><span>Capacity</span><strong>{selected.capacity}</strong></div><div><span>Product</span><strong>{selected.product}</strong></div><div><span>ETA</span><strong>{selected.eta} <em>Delayed</em></strong></div></div>
        </div>
      </div>
    </div>
  )
}

function SupplyFlow() {
  const stages = [
    { icon: Factory, title: 'Refinery', sub: 'Mumbai' },
    { icon: Truck, title: 'In Transit', sub: 'Tanker' },
    { icon: Warehouse, title: 'Depot', sub: 'Pune' },
    { icon: Fuel, title: 'Petrol Pump', sub: 'Shivajinagar' },
  ]
  return (
    <div className="flow">
      {stages.map((stage, i) => {
        const Icon = stage.icon
        return <div className="flow-item" key={stage.title}><div className="stage-icon"><Icon size={25} /></div><strong>{stage.title}</strong><span>{stage.sub}</span>{i < stages.length - 1 && <div className="flow-arrow"><ChevronRight size={18} /></div>}</div>
      })}
    </div>
  )
}

function Timeline({ events }) {
  return (
    <div className="timeline">
      {events.slice(0, 4).map((event, i) => {
        const Icon = event.icon
        return <div className="timeline-item" key={`${event.time}-${i}`}><time>{event.time}</time><div className={`timeline-dot ${event.tone}`}><Icon size={12} /></div><div><strong>{event.title}</strong><span>{event.detail}</span></div></div>
      })}
    </div>
  )
}

function LiveTracking({ selected, setSelected, setModal }) {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('All')
  const filtered = tankers.filter(t => t.id.toLowerCase().includes(query.toLowerCase()) && (status === 'All' || t.status === status))
  return (
    <>
      <div className="page-heading"><div><h1>Live Tracking</h1><p>Simulated fleet positions and journey status</p></div></div>
      <div className="tracking-layout">
        <div className="tracking-list card">
          <div className="search-row"><Search size={16} /><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search tanker ID" /></div>
          <select value={status} onChange={e => setStatus(e.target.value)}><option>All</option><option>On Route</option><option>Delayed</option><option>At Risk</option></select>
          <div className="tanker-list">{filtered.map(t => <button key={t.id} className={selected.id === t.id ? 'selected' : ''} onClick={() => setSelected(t)}><div className="mini-truck"><Truck size={18} /></div><div><strong>{t.id}</strong><span>{t.location}</span></div><em className={t.status.replace(' ', '-').toLowerCase()}>{t.status}</em></button>)}</div>
        </div>
        <div className="card tracking-map"><CardHeader title="Fleet Map" action={<span className="simulated">SIMULATED GPS</span>} /><LiveMap selected={selected} /></div>
        <div className="card tracking-details"><CardHeader title="Selected Tanker" /><div className="selected-summary"><div className="selected-icon"><Truck size={32} /></div><div><h3>{selected.id}</h3><span>{selected.status}</span></div></div><dl><div><dt>Driver</dt><dd>{selected.driver}</dd></div><div><dt>Destination</dt><dd>{selected.dest}</dd></div><div><dt>Product</dt><dd>{selected.product}</dd></div><div><dt>ETA</dt><dd>{selected.eta}</dd></div></dl><button className="primary-btn" onClick={() => setModal('alert')}>Open Alert Details</button></div>
      </div>
    </>
  )
}

function Alerts({ alertStatus, setAlertStatus, setModal, notify }) {
  const [filter, setFilter] = useState('All')
  return (
    <>
      <div className="page-heading"><div><h1>Alert Management</h1><p>Investigate and manage transportation anomalies</p></div></div>
      <div className="filter-tabs">{['All','High','Medium','Low'].map(f => <button key={f} className={filter === f ? 'active' : ''} onClick={() => setFilter(f)}>{f}</button>)}</div>
      <div className="alerts-table card">
        <div className="table-head"><span>Priority</span><span>Tanker</span><span>Alert Type</span><span>Detected</span><span>Status</span><span>Action</span></div>
        {[
          { priority:'High', tank:'HPCL-7842', type:'Stop + Deviation + Quantity', time:'14:28', status:alertStatus },
          { priority:'Medium', tank:'HPCL-2219', type:'Route Delay', time:'13:52', status:'Active' },
        ].map((a,i) => <div className="table-row" key={a.tank}><span><b className={`priority ${a.priority.toLowerCase()}`}>{a.priority}</b></span><strong>{a.tank}</strong><span>{a.type}</span><span>{a.time}</span><span><b className={`status-badge ${a.status.toLowerCase()}`}>{a.status}</b></span><span><button className="icon-btn" onClick={() => i === 0 ? setModal('alert') : notify('Alert details opened')}><ChevronRight size={17} /></button></span></div>)}
      </div>
      {alertStatus !== 'Resolved' && <button className="secondary-btn resolve-btn" onClick={() => { setAlertStatus('Resolved'); notify('Alert marked as resolved') }}>Mark Primary Alert Resolved</button>}
    </>
  )
}

function Reports({ selected, notify }) {
  const [type, setType] = useState('Journey Report')
  const download = () => {
    const pdf = new jsPDF()
    pdf.setFillColor(16,47,94); pdf.rect(0,0,210,28,'F')
    pdf.setTextColor(255,255,255); pdf.setFontSize(16); pdf.text('FUELSHIELD AI — Demonstration Report',14,18)
    pdf.setTextColor(21,43,77); pdf.setFontSize(11)
    pdf.text(`Report type: ${type}`,14,40); pdf.text(`Tanker: ${selected.id}`,14,48)
    pdf.text(`Journey: Mumbai Refinery to Pune Depot`,14,56); pdf.text(`Anomaly: Unexpected stop, route deviation, quantity mismatch`,14,64)
    pdf.text(`Dispatch: 19,850 L | Received: 19,700 L | Difference: 150 L`,14,72)
    pdf.text(`Simulated risk score: 92/100 (demonstration rule)`,14,80)
    pdf.text('Recommended actions:',14,92); pdf.text('1. Verify seal and unloading records.',14,100)
    pdf.text('2. Confirm meter calibration and measurement tolerances.',14,108)
    pdf.text('3. Review GPS and sensor availability with the operations team.',14,116)
    pdf.setFontSize(9); pdf.setTextColor(108,123,145); pdf.text('Simulated data. Not an official HPCL document or operational determination.',14,130)
    pdf.save(`FuelShield-${type.replaceAll(' ','-')}.pdf`)
    notify('Sample PDF report downloaded')
  }
  return (
    <>
      <div className="page-heading"><div><h1>Reports</h1><p>Generate structured tanker investigation reports</p></div></div>
      <div className="report-layout">
        <div className="card report-form"><CardHeader title="Report Configuration" /><label>Report Type<select value={type} onChange={e=>setType(e.target.value)}><option>Journey Report</option><option>Route Deviation Report</option><option>Quantity Reconciliation Report</option><option>Supply Continuity Report</option></select></label><label>Tanker<select><option>{selected.id}</option><option>HPCL-6153</option><option>HPCL-2219</option></select></label><div className="date-row"><label>From<input type="date" defaultValue="2026-12-13" /></label><label>To<input type="date" defaultValue="2026-12-13" /></label></div><button className="primary-btn" onClick={download}><Download size={16} /> Generate & Download PDF</button></div>
        <div className="card report-list"><CardHeader title="Available Report Templates" action={<span className="count">6</span>} />{['Tanker Journey','Route Deviation','Unexpected Stop','Seal Event','Quantity Reconciliation','Supply Continuity'].map((r,i)=><button key={r} onClick={()=>setType(r+' Report')}><div className="report-icon"><FileText size={18} /></div><div><strong>{r}</strong><span>Updated today · Demo template</span></div><ChevronRight size={17} /></button>)}</div>
      </div>
    </>
  )
}

function SupplyPlanner({ selected, notify }) {
  const [approved, setApproved] = useState(false)
  const [plan, setPlan] = useState(false)
  const generate = () => { setPlan(true); notify('Recovery plan generated') }
  const approve = () => { setApproved(true); notify('Recommendation approved as a simulated operator decision') }
  return (
    <>
      <div className="page-heading"><div><h1>Supply Continuity Planner</h1><p>Scenario-based recovery recommendations · No real-world dispatch actions</p></div></div>
      <div className="planner-layout">
        <div className="card stock-card"><CardHeader title="Pune Depot Stock" action={<span className="warning-badge">SHORTAGE WATCH</span>} /><div className="stock-value"><strong>38%</strong><span>of target coverage</span></div><div className="progress"><i style={{width:'38%'}} /></div><div className="stock-metrics"><div><span>Coverage</span><strong>6 hrs</strong></div><div><span>Daily demand</span><strong>4,800 L</strong></div><div><span>Expected arrival</span><strong>{selected.eta}</strong></div></div></div>
        <div className="card warning-card"><AlertTriangle size={24} /><div><span>Potential downstream impact</span><h3>Depot Pune may experience a shortage</h3><p>{selected.id} is delayed; estimated 2 petrol pumps may face restricted supply.</p></div></div>
        <div className="card recommendations"><CardHeader title="Recovery Recommendations" action={<button className="primary-btn" onClick={generate}><Wrench size={15} /> Generate Recovery Plan</button>} />
          <div className="recommendation">
            <div className="rec-score">A</div><div className="rec-main"><div className="rec-head"><strong>Reassign available tanker HPCL-6153</strong><b>Best fit</b></div><p>Compatible diesel load currently routing to Mumbai Depot.</p><div className="rec-meta"><span><small>Est. arrival</small><strong>15:25</strong></span><span><small>Available quantity</small><strong>18,500 L</strong></span><span><small>Coverage gain</small><strong>+8 hrs</strong></span></div><small className="constraints">Constraints: product compatibility confirmed · Route capacity available · Pending delivery remains unaffected</small></div>
          </div>
          {plan && <div className="plan-note"><CheckCircle2 size={17} /> Recovery plan generated using demonstration rules.</div>}
          <button className={`approve-btn ${approved ? 'approved' : ''}`} onClick={approve} disabled={approved}>{approved ? <><CheckCircle2 size={16} /> Recommendation Approved</> : 'Approve Recommendation'}</button>
        </div>
      </div>
    </>
  )
}

function SettingsPage({ simulation, setSimulation, notify }) {
  return (
    <>
      <div className="page-heading"><div><h1>Settings</h1><p>Configure operator preferences and demonstration behavior</p></div></div>
      <div className="settings-layout">
        <div className="card settings-card"><CardHeader title="Operator Profile" /><div className="profile-row"><div className="big-avatar">AK</div><div><strong>Ananya Kapoor</strong><span>Operations Controller</span></div><button className="outline-btn">Edit Profile</button></div></div>
        <div className="card settings-card"><CardHeader title="Notifications" /><Toggle label="Critical anomaly alerts" defaultChecked /><Toggle label="Delivery delay forecasts" defaultChecked /><Toggle label="Daily operations summary" /></div>
        <div className="card settings-card"><CardHeader title="Simulation Mode" /><div className="simulation-row"><div><strong>Enable simulated telemetry</strong><span>Updates tankers, events and stock coverage locally</span></div><Toggle checked={simulation} onChange={()=>{setSimulation(v=>!v);notify(simulation?'Simulation paused':'Simulation resumed')}} /></div></div>
        <div className="card settings-card"><CardHeader title="Alert Thresholds" /><RangeRow label="Risk score threshold" value="80" /><RangeRow label="Unexpected stop duration" value="30 min" /><RangeRow label="Quantity mismatch" value="100 L" /></div>
      </div>
    </>
  )
}

function Toggle({ label, checked, defaultChecked, onChange }) {
  const [local,setLocal]=useState(defaultChecked || false)
  const value = typeof checked === 'boolean' ? checked : local
  return <div className="toggle-row">{label && <span>{label}</span>}<button className={`toggle ${value?'on':''}`} onClick={()=>{typeof checked==='boolean'?onChange?.():setLocal(v=>!v)}} aria-label={label || 'Toggle'}><i /></button></div>
}

function RangeRow({ label, value }) {
  return <div className="range-row"><span>{label}</span><strong>{value}</strong></div>
}

function AlertModal({ selected, alertStatus, onClose, onAcknowledge, onAssign, onReport }) {
  return (
    <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header"><div><span>ALERT DETAILS</span><h2>{selected.id} — Investigation Required</h2></div><button onClick={onClose}><X size={20} /></button></div>
        <div className="modal-body">
          <div className="modal-warning"><AlertTriangle size={22} /><div><strong>High-priority combined anomaly</strong><p>Route deviation, unexpected stop and quantity mismatch require verification.</p></div></div>
          <div className="modal-grid">
            <section><h3>Journey Information</h3><dl><div><dt>Route</dt><dd>Mumbai Refinery → Pune Depot</dd></div><div><dt>Deviation</dt><dd>NH48 · 1.8 km off route</dd></div><div><dt>Unexpected stop</dt><dd>47 min at Lonavala</dd></div></dl></section>
            <section><h3>Quantity Reconciliation</h3><dl><div><dt>Dispatch</dt><dd>19,850 L</dd></div><div><dt>Received</dt><dd>19,700 L</dd></div><div><dt>Difference</dt><dd className="red-text">-150 L</dd></div></dl></section>
            <section><h3>Seal & Access Events</h3><p><ShieldCheck size={15} /> 14:20 — Seal status normal</p><p><Clock3 size={15} /> 13:42 — Depot seal access not yet recorded</p></section>
            <section><h3>AI Demonstration Explanation</h3><p>Combined signals produce a 92/100 simulated risk score. This is not proof of fuel theft.</p></section>
          </div>
          <div className="note-box"><strong>Verification guidance</strong><p>Check unloading records, measure calibration tolerances and sensor availability before drawing conclusions.</p></div>
          <div className="recommended"><strong>Recommended actions</strong><ul><li>Verify electronic seal and authorized access history</li><li>Confirm tank and flow meter calibration</li><li>Review route and unloading records</li></ul></div>
        </div>
        <div className="modal-actions"><button className="outline-btn" onClick={onAcknowledge}>{alertStatus === 'Acknowledged' ? 'Acknowledge Again' : 'Acknowledge Alert'}</button><button className="secondary-btn" onClick={onAssign}><Send size={15} /> Assign Investigation</button><button className="primary-btn" onClick={onReport}><FileText size={15} /> View Full Report</button></div>
      </div>
    </div>
  )
}

export default App
