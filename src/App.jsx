import { useEffect, useMemo, useState } from 'react'
import { Link, Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Clock3, LogOut, ShieldCheck, ShoppingBag, UploadCloud, UserRound, X } from 'lucide-react'
import { supabase } from './lib/supabase'

const money = value => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(Number(value || 0))
const today = () => new Date().toISOString().slice(0, 10)

function SetupNotice() {
  return <main className="center-page"><section className="panel setup"><div className="brand-mark">S</div><p className="eyebrow">SAI BALAJI FASHIONS</p><h1>One last setup step</h1><p>Add your Supabase project URL and publishable key to the Vercel environment variables (or local <code>.env</code>) to connect the boutique portal.</p><code>VITE_SUPABASE_URL</code><code>VITE_SUPABASE_PUBLISHABLE_KEY</code></section></main>
}

function Brand({ small = false }) {
  return <Link to="/" className={small ? 'brand small-brand' : 'brand'}><span className="brand-mark">S</span><span><b>Sai Balaji Fashions</b><small>YOUR STYLE, OUR CARE</small></span></Link>
}

function CustomerLogin() {
  const [phone, setPhone] = useState('')
  const [name, setName] = useState('')
  const [village, setVillage] = useState('')
  const [birthday, setBirthday] = useState('')
  const [otp, setOtp] = useState('')
  const [step, setStep] = useState('details')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const navigate = useNavigate()

  const sendOtp = async e => {
    e.preventDefault(); setMessage('')
    const digits = phone.replace(/\D/g, '').slice(-10)
    if (digits.length !== 10) return setMessage('Enter a valid 10-digit mobile number.')
    if (!name.trim() || !village.trim()) return setMessage('Please enter your name and village.')
    setBusy(true)
    const { error } = await supabase.auth.signInWithOtp({
      phone: '+91' + digits,
      options: { shouldCreateUser: true, data: { full_name: name.trim(), village: village.trim(), birthday: birthday || null } }
    })
    setBusy(false)
    if (error) return setMessage(error.message)
    setPhone('+91' + digits); setStep('otp'); setMessage('OTP sent. Please check your mobile.')
  }

  const verifyOtp = async e => {
    e.preventDefault(); setBusy(true); setMessage('')
    const { error } = await supabase.auth.verifyOtp({ phone, token: otp.trim(), type: 'sms' })
    setBusy(false)
    if (error) return setMessage(error.message)
    navigate('/customer')
  }

  return <main className="auth-layout">
    <section className="auth-art"><div className="art-glow"></div><Brand/><div className="art-copy"><p className="eyebrow light">A LITTLE MORE PERSONAL</p><h1>Good style.<br/><em>Great memories.</em></h1><p>Every visit matters. Keep your boutique purchases and rewards together in one place.</p></div><div className="art-bottom">Made with care for our customers.</div></section>
    <section className="auth-form-wrap"><div className="auth-form">
      <Brand small/><p className="eyebrow">CUSTOMER PORTAL</p><h2>{step === 'details' ? 'Welcome to Sai Balaji Fashions' : 'Verify your number'}</h2><p className="muted">{step === 'details' ? 'Enter your details to register or access your account.' : 'We sent a one-time code to ' + phone}</p>
      {step === 'details' ? <form onSubmit={sendOtp} className="stack">
        <label>Mobile number<div className="phone-input"><span>🇮🇳 +91</span><input value={phone} onChange={e=>setPhone(e.target.value)} inputMode="numeric" placeholder="10-digit mobile number" maxLength={10} required /></div></label>
        <label>Full name<input value={name} onChange={e=>setName(e.target.value)} placeholder="Your name" required /></label>
        <label>Village / Town<input value={village} onChange={e=>setVillage(e.target.value)} placeholder="Your village or town" required /></label>
        <label>Birthday <span className="optional">Optional</span><input type="date" value={birthday} onChange={e=>setBirthday(e.target.value)} /></label>
        <button className="btn primary" disabled={busy}>{busy ? 'Sending OTP…' : 'Continue with OTP'} <ArrowRight size={17}/></button>
      </form> : <form onSubmit={verifyOtp} className="stack">
        <label>6-digit OTP<input value={otp} onChange={e=>setOtp(e.target.value)} inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="Enter OTP" required /></label>
        <button className="btn primary" disabled={busy}>{busy ? 'Verifying…' : 'Verify & continue'} <ArrowRight size={17}/></button>
        <button type="button" className="text-button" onClick={()=>{setStep('details');setMessage('')}}>Change details / number</button>
      </form>}
      {message && <p className={message.includes('sent') ? 'notice success' : 'notice'}>{message}</p>}
      <p className="privacy-note"><ShieldCheck size={15}/> Your purchase details are private and visible only to you and the boutique admin.</p>
    </div><footer>© {new Date().getFullYear()} Sai Balaji Fashions</footer></section>
  </main>
}

function CustomerDashboard() {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [purchases, setPurchases] = useState([])
  const [amount, setAmount] = useState('')
  const [date, setDate] = useState(today())
  const [note, setNote] = useState('')
  const [bill, setBill] = useState(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    let alive = true
    supabase.auth.getSession().then(({data}) => { if (alive) setSession(data.session) })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => { if (alive) setSession(next) })
    return () => { alive = false; listener.subscription.unsubscribe() }
  }, [])

  const load = async () => {
    const [{data: p, error: pe}, {data: rows, error: re}] = await Promise.all([
      supabase.from('customer_profiles').select('*').single(),
      supabase.from('purchase_requests').select('*').order('purchase_date', {ascending:false}).order('created_at',{ascending:false})
    ])
    if (pe) setMessage(pe.message)
    else setProfile(p)
    if (re) setMessage(re.message)
    else setPurchases(rows || [])
  }

  useEffect(() => { if (session) load() }, [session?.user?.id])
  if (!session) return <Navigate to="/" replace />

  const approved = purchases.filter(p=>p.status==='approved')
  const total = approved.reduce((sum,p)=>sum+Number(p.amount),0)

  const submitPurchase = async e => {
    e.preventDefault(); setBusy(true); setMessage('')
    let billPath = null
    if (bill) {
      const ext = bill.name.split('.').pop().toLowerCase()
      const path = session.user.id + '/' + crypto.randomUUID() + '.' + ext
      const {error: uploadError} = await supabase.storage.from('purchase-bills').upload(path, bill, {contentType:bill.type, upsert:false})
      if (uploadError) { setBusy(false); return setMessage('Bill upload failed: ' + uploadError.message) }
      billPath = path
    }
    const {error} = await supabase.from('purchase_requests').insert({
      customer_id: session.user.id, amount: Number(amount), purchase_date: date,
      bill_path: billPath, customer_note: note.trim() || null, status: 'pending'
    })
    setBusy(false)
    if (error) return setMessage(error.message)
    setAmount(''); setNote(''); setBill(null); setDate(today())
    setMessage('Purchase submitted. It will appear in your approved history after admin review.')
    load()
  }

  const signOut = async () => { await supabase.auth.signOut(); navigate('/') }

  return <div className="app-shell">
    <header className="topbar"><Brand/><div className="top-actions"><span className="welcome">Hello, {profile?.full_name || 'Customer'}</span><button className="icon-btn" onClick={signOut} title="Sign out"><LogOut size={18}/></button></div></header>
    <main className="dashboard">
      <div className="welcome-block"><div><p className="eyebrow">YOUR CUSTOMER SPACE</p><h1>Welcome back{profile?.full_name ? ', ' + profile.full_name.split(' ')[0] : ''}.</h1><p className="muted">Your boutique visits, all in one place.</p></div><div className="member-chip"><UserRound size={16}/> Sai Balaji Fashions customer</div></div>
      <div className="stats-grid"><div className="stat-card"><span>Approved purchases</span><strong>{approved.length}</strong><small>Verified by boutique</small></div><div className="stat-card"><span>Total approved spend</span><strong>{money(total)}</strong><small>Based on approved entries</small></div><div className="stat-card"><span>Awaiting review</span><strong>{purchases.filter(p=>p.status==='pending').length}</strong><small>Purchase submissions</small></div></div>
      <div className="content-grid">
        <section className="panel"><div className="section-heading"><div><p className="eyebrow">NEW ENTRY</p><h2>Submit a purchase</h2></div><ShoppingBag size={21}/></div><p className="muted small">Add your purchase details. The boutique team will verify it before it is added to your history.</p>
          <form className="stack" onSubmit={submitPurchase}>
            <label>Purchase amount (₹)<input type="number" min="1" step="0.01" value={amount} onChange={e=>setAmount(e.target.value)} placeholder="e.g. 2500" required/></label>
            <label>Purchase date<input type="date" value={date} max={today()} onChange={e=>setDate(e.target.value)} required/></label>
            <label>Bill photo <span className="optional">Optional · JPG, PNG or PDF</span><input type="file" accept="image/*,application/pdf" onChange={e=>setBill(e.target.files?.[0] || null)}/></label>
            {bill && <div className="file-pill"><Check size={14}/>{bill.name}</div>}
            <label>Note <span className="optional">Optional</span><textarea rows="2" value={note} onChange={e=>setNote(e.target.value)} placeholder="Anything the boutique team should know"/></label>
            <button className="btn primary" disabled={busy}>{busy ? 'Submitting…' : 'Submit for approval'} <ArrowRight size={17}/></button>
          </form>{message && <p className="notice">{message}</p>}
        </section>
        <section className="panel history-panel"><div className="section-heading"><div><p className="eyebrow">YOUR RECORD</p><h2>Purchase history</h2></div><Clock3 size={21}/></div>
          {purchases.length === 0 ? <div className="empty"><ShoppingBag size={28}/><b>No purchases yet</b><span>Your submitted purchases will appear here.</span></div> : <div className="purchase-list">{purchases.map(p=><PurchaseRow key={p.id} item={p} />)}</div>}
        </section>
      </div>
      <p className="footer-note">Need help? Please contact the Sai Balaji Fashions team in-store.</p>
    </main>
  </div>
}

function PurchaseRow({item}) {
  const status = item.status || 'pending'
  return <article className="purchase-row"><div className="purchase-icon"><ShoppingBag size={18}/></div><div className="purchase-info"><b>{money(item.amount)}</b><span>{new Date(item.purchase_date+'T00:00:00').toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})}</span>{item.admin_note && <small>Admin note: {item.admin_note}</small>}</div><span className={'status '+status}>{status==='approved' ? <CheckCircle2 size={13}/> : status==='rejected' ? <X size={13}/> : <Clock3 size={13}/>} {status}</span></article>
}

function AdminLogin() {
  const [username,setUsername]=useState('')
  const [password,setPassword]=useState('')
  const [busy,setBusy]=useState(false)
  const [message,setMessage]=useState('')
  const navigate=useNavigate()
  const login=async e=>{
    e.preventDefault();setBusy(true);setMessage('')
    const user=username.trim().toLowerCase()
    if(!['balaji','sasi'].includes(user)){setBusy(false);return setMessage('Unknown admin username.')}
    const {data,error}=await supabase.auth.signInWithPassword({email:user+'@admin.sai-balaji-fashions.local',password})
    if(error){setBusy(false);return setMessage('Login failed. Check your username and password.')}
    const {data:admin,error:checkError}=await supabase.from('admin_users').select('user_id').eq('user_id',data.user.id).maybeSingle()
    if(checkError || !admin){await supabase.auth.signOut();setBusy(false);return setMessage('This account is not authorised as a boutique admin yet.')}
    setBusy(false);navigate('/admin/dashboard')
  }
  return <main className="center-page admin-bg"><section className="panel admin-login"><Link to="/" className="back-link"><ArrowLeft size={16}/> Customer portal</Link><div className="brand-mark admin-mark">S</div><p className="eyebrow">SAI BALAJI FASHIONS · STAFF ONLY</p><h1>Admin sign in</h1><p className="muted">Sign in with your authorised administrator username.</p><form className="stack" onSubmit={login}><label>Username<input value={username} onChange={e=>setUsername(e.target.value)} autoCapitalize="none" autoComplete="username" required placeholder="e.g. balaji"/></label><label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} autoComplete="current-password" required placeholder="Your password"/></label><button className="btn primary" disabled={busy}>{busy?'Signing in…':'Sign in securely'} <ShieldCheck size={17}/></button></form>{message&&<p className="notice">{message}</p>}<p className="privacy-note"><ShieldCheck size={15}/> Admin role is checked against the protected database.</p></section></main>
}

function AdminDashboard() {
  const [user,setUser]=useState(null)
  const [rows,setRows]=useState([])
  const [profiles,setProfiles]=useState({})
  const [filter,setFilter]=useState('pending')
  const [busyId,setBusyId]=useState('')
  const [message,setMessage]=useState('')
  const [allowed,setAllowed]=useState(false)
  const navigate=useNavigate()

  useEffect(()=>{
    supabase.auth.getSession().then(async ({data})=>{
      if(!data.session){navigate('/admin',{replace:true});return}
      setUser(data.session.user)
      const {data:admin}=await supabase.from('admin_users').select('user_id').eq('user_id',data.session.user.id).maybeSingle()
      if(!admin){await supabase.auth.signOut();navigate('/admin',{replace:true});return}
      setAllowed(true)
    })
  },[])

  const load=async()=>{
    const {data,error}=await supabase.from('purchase_requests').select('*').order('created_at',{ascending:false})
    if(error){setMessage(error.message);return}
    setRows(data||[])
    const ids=[...new Set((data||[]).map(x=>x.customer_id))]
    if(ids.length){
      const {data:people}=await supabase.from('customer_profiles').select('user_id,full_name,phone,village').in('user_id',ids)
      setProfiles(Object.fromEntries((people||[]).map(p=>[p.user_id,p])))
    }
  }
  useEffect(()=>{if(allowed)load()},[allowed])
  if(!allowed)return <main className="center-page"><div className="spinner">Checking admin access…</div></main>

  const review=async (row,status)=>{
    setBusyId(row.id);setMessage('')
    const {error}=await supabase.from('purchase_requests').update({status,admin_note:row._note||null}).eq('id',row.id).eq('status','pending')
    setBusyId('')
    if(error)setMessage(error.message);else {setMessage('Purchase '+status+'.');load()}
  }
  const openBill=async path=>{
    const {data,error}=await supabase.storage.from('purchase-bills').createSignedUrl(path,60)
    if(error)setMessage(error.message);else window.open(data.signedUrl,'_blank','noopener,noreferrer')
  }
  const logout=async()=>{await supabase.auth.signOut();navigate('/admin')}
  const shown=filter==='all'?rows:rows.filter(r=>r.status===filter)
  const pending=rows.filter(r=>r.status==='pending').length
  const approved=rows.filter(r=>r.status==='approved').length
  return <div className="app-shell admin-shell"><header className="topbar"><Brand/><div className="top-actions"><span className="admin-label"><ShieldCheck size={15}/> ADMIN</span><button className="icon-btn" onClick={logout}><LogOut size={18}/></button></div></header><main className="dashboard">
    <div className="welcome-block"><div><p className="eyebrow">BOUTIQUE MANAGEMENT</p><h1>Admin dashboard</h1><p className="muted">Review customer submissions and manage verified purchase records.</p></div></div>
    <div className="stats-grid"><div className="stat-card"><span>Total submissions</span><strong>{rows.length}</strong></div><div className="stat-card"><span>Pending review</span><strong>{pending}</strong></div><div className="stat-card"><span>Approved</span><strong>{approved}</strong></div></div>
    <section className="panel admin-table-panel"><div className="section-heading"><div><p className="eyebrow">CUSTOMER ACTIVITY</p><h2>Purchase requests</h2></div><select className="filter-select" value={filter} onChange={e=>setFilter(e.target.value)}><option value="pending">Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option><option value="all">All requests</option></select></div>
      {message&&<p className="notice">{message}</p>}
      {shown.length===0?<div className="empty"><CheckCircle2 size={28}/><b>Nothing to review</b><span>There are no {filter==='all'?'':filter} purchase requests.</span></div>:<div className="admin-list">{shown.map(row=>{
        const person=profiles[row.customer_id]||{}
        return <article className="admin-request" key={row.id}><div className="request-top"><div><b>{person.full_name||'Customer'}</b><span>{person.phone||'Phone not available'} · {person.village||'Village not available'}</span></div><span className={'status '+row.status}>{row.status}</span></div><div className="request-details"><strong>{money(row.amount)}</strong><span>Purchase: {new Date(row.purchase_date+'T00:00:00').toLocaleDateString('en-IN')}</span><span>Submitted: {new Date(row.created_at).toLocaleDateString('en-IN')}</span></div>{row.customer_note&&<p className="customer-note">“{row.customer_note}”</p>}{row.bill_path&&<button className="text-button bill-link" onClick={()=>openBill(row.bill_path)}><UploadCloud size={15}/> View bill attachment</button>}
          {row.status==='pending'&&<><textarea rows="2" placeholder="Optional note to customer" onChange={e=>setRows(prev=>prev.map(x=>x.id===row.id?{...x,_note:e.target.value}:x))}/><div className="review-actions"><button className="btn approve" disabled={busyId===row.id} onClick={()=>review(row,'approved')}><Check size={16}/> Approve</button><button className="btn reject" disabled={busyId===row.id} onClick={()=>review(row,'rejected')}><X size={16}/> Reject</button></div></>}</article>
      })}</div>}
    </section><p className="footer-note">All reviews are recorded in the purchase audit log.</p>
  </main></div>
}

export default function App(){
  if(!supabase)return <SetupNotice/>
  return <Routes>
    <Route path="/" element={<CustomerLogin/>}/>
    <Route path="/customer" element={<CustomerDashboard/>}/>
    <Route path="/admin" element={<AdminLogin/>}/>
    <Route path="/admin/dashboard" element={<AdminDashboard/>}/>
    <Route path="*" element={<Navigate to="/" replace/>}/>
  </Routes>
}
