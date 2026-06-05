import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Eye, EyeOff, Mail, Lock, ChevronRight, Sparkles, CheckCircle2, Calendar, User, ArrowLeft, Search, LogOut, Clock, Users, MapPin, ClipboardList } from 'lucide-react'

const eventOptions = [
  { id: '660c07e812d34e9ba0cd99ef', title: 'Tech Summit 2026' },
  { id: '660c07e812d34e9ba0cd99f0', title: 'Innovation Expo 2026' },
]

function LoginPage({ onLogin }) {
  const [showPassword, setShowPassword] = useState(false)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({ email: '', password: '' })

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!formData.email || !formData.password) return
    setLoading(true)
    setMessage('')
    setTimeout(() => {
      setLoading(false)
      setMessage('Login successful')
      setTimeout(() => {
        setFormData({ email: '', password: '' })
        onLogin()
      }, 300)
    }, 800)
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-4">
      <div className="absolute top-20 left-20 w-96 h-96 bg-indigo-200 rounded-full mix-blend-multiply filter blur-3xl opacity-40 animate-blob"></div>
      <div className="absolute top-40 right-20 w-96 h-96 bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl opacity-40 animate-blob animation-delay-2000"></div>
      <div className="absolute bottom-20 left-1/3 w-96 h-96 bg-pink-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-4000"></div>

      {loading && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
          <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }} className="w-10 h-10 border-4 border-white/20 border-t-white rounded-full"></motion.div>
        </motion.div>
      )}

      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="w-full max-w-md relative z-10">
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.2 }}>
          <div className="inline-flex items-center gap-3 mb-2">
            <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg shadow-purple-500/30">
              <Sparkles className="w-7 h-7 text-white" />
            </div>
            <span className="text-3xl font-bold text-slate-900 tracking-tight">EventHub</span>
          </div>
          <p className="text-slate-500 text-sm">Manage your events with ease</p>
        </motion.div>

        <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl p-8">
          <div className="mb-8 text-center">
            <h2 className="text-2xl font-bold text-slate-900 mb-1">Welcome back</h2>
            <p className="text-slate-500 text-sm">Please enter your details to sign in.</p>
          </div>

          <AnimatePresence>
            {message && (
              <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mb-6 p-4 rounded-2xl text-center bg-emerald-50 border border-emerald-200">
                <p className="font-semibold text-sm text-emerald-700"><CheckCircle2 className="w-5 h-5 inline mr-1" />{message}</p>
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="Email address" required className="w-full pl-12 pr-4 py-3.5 bg-white border border-slate-200 rounded-2xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all duration-200 text-sm" />
            </div>

            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input type={showPassword ? 'text' : 'password'} name="password" value={formData.password} onChange={handleChange} placeholder="Password" required className="w-full pl-12 pr-12 py-3.5 bg-white border border-slate-200 rounded-2xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all duration-200 text-sm" />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors">
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="w-4 h-4 rounded border-slate-300 bg-white text-indigo-600 focus:ring-indigo-500" />
                <span className="text-slate-600 text-xs">Remember me</span>
              </label>
              <a href="#" className="text-indigo-600 text-xs hover:text-indigo-700 transition-colors">Forgot password?</a>
            </div>

            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="submit" disabled={loading} className="w-full py-3.5 bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-600 text-white rounded-2xl font-semibold shadow-lg shadow-purple-500/30 hover:shadow-xl hover:shadow-purple-500/40 transition-all duration-300 flex items-center justify-center gap-2 text-sm disabled:opacity-60">
              {loading ? 'Authenticating...' : 'Sign In'}
              {!loading && <ChevronRight className="w-4 h-4" />}
            </motion.button>
          </form>
        </div>

        <p className="text-center mt-8 text-slate-400 text-xs">© 2025 EventHub. All rights reserved.</p>
      </motion.div>
    </div>
  )
}

function EventsPage({ onLogout, onGoToDashboard, onGoToRegister }) {
  const [search, setSearch] = useState('')
  const [registeredEvents, setRegisteredEvents] = useState([])

  const events = [
    { id: '660c07e812d34e9ba0cd99ef', title: 'Tech Summit 2026', date: 'Oct 10, 2026', time: '9:00 AM – 5:00 PM', location: 'Silicon Valley Center', organizer: 'TechConf', seats: 150, price: '$49', image: '🚀', category: 'Technology', description: 'A technology conference covering AI, Web Development, Cloud Computing, and Cybersecurity.' },
    { id: '660c07e812d34e9ba0cd99f0', title: 'Innovation Expo 2026', date: 'Nov 15, 2026', time: '10:00 AM – 6:00 PM', location: 'Hyderabad Convention Hall', organizer: 'InnovateHub', seats: 200, price: '$29', image: '💡', category: 'Innovation', description: 'An innovation and startup exhibition showcasing emerging technologies and student projects.' },
  ]

  const filteredEvents = events.filter(ev =>
    ev.title.toLowerCase().includes(search.toLowerCase()) ||
    ev.category.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50 to-purple-50">
      <nav className="sticky top-0 z-40 bg-white/70 backdrop-blur-xl border-b border-white/50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/20">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">EventHub</span>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={onGoToDashboard} className="bg-white/70 hover:bg-white text-slate-700 border border-slate-200 px-4 py-2 rounded-xl text-sm font-medium transition-all hover:shadow-md flex items-center gap-2">
              <ClipboardList className="w-4 h-4" />
              <span className="hidden sm:inline">Dashboard</span>
            </button>
            <button onClick={onLogout} className="bg-white/70 hover:bg-white text-slate-700 border border-slate-200 px-4 py-2 rounded-xl text-sm font-medium transition-all hover:shadow-md">Logout</button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-10">
          <h1 className="text-4xl font-bold text-slate-900 mb-3">Discover Events</h1>
          <p className="text-slate-500 max-w-xl mx-auto">Browse and register for upcoming tech conferences, workshops, hackathons and more.</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="max-w-2xl mx-auto mb-10">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input type="text" placeholder="Search events by name or category..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full pl-12 pr-4 py-4 bg-white/80 backdrop-blur-xl border border-white rounded-2xl shadow-lg shadow-indigo-100/50 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-300 transition-all text-sm text-slate-700 placeholder:text-slate-400" />
          </div>
        </motion.div>

        <AnimatePresence>
          {registeredEvents.length > 0 && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="max-w-2xl mx-auto mb-8 p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-3">
              <CheckCircle2 className="w-6 h-6 text-emerald-500 flex-shrink-0" />
              <div>
                <p className="text-emerald-800 font-semibold text-sm">Registered for {registeredEvents.length} event{registeredEvents.length > 1 ? 's' : ''}!</p>
                <p className="text-emerald-600 text-xs">Check your email for confirmation details</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
          {filteredEvents.map((event, idx) => {
            const isRegistered = registeredEvents.includes(event.id)
            return (
              <motion.div key={event.id} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.1 }} whileHover={{ y: -6 }} className="bg-white/80 backdrop-blur-xl rounded-2xl border border-white shadow-lg shadow-indigo-100/30 overflow-hidden hover:shadow-xl hover:shadow-indigo-200/40 transition-all duration-300">
                <div className="h-40 bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-6xl relative">
                  {event.image}
                  <span className="absolute top-4 right-4 bg-white/20 backdrop-blur-md text-white text-xs font-medium px-3 py-1 rounded-full">{event.category}</span>
                </div>
                <div className="p-6">
                  <h3 className="text-lg font-bold text-slate-900 mb-3">{event.title}</h3>
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-xs text-slate-500"><Calendar className="w-4 h-4 text-indigo-400" /> {event.date}</div>
                    <div className="flex items-center gap-2 text-xs text-slate-500"><Clock className="w-4 h-4 text-indigo-400" /> {event.time}</div>
                    <div className="flex items-center gap-2 text-xs text-slate-500"><MapPin className="w-4 h-4 text-indigo-400" /> {event.location}</div>
                    <div className="flex items-center gap-2 text-xs text-slate-500"><Users className="w-4 h-4 text-indigo-400" /> {event.organizer} · {event.seats} seats</div>
                  </div>
                  <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                    <span className="text-sm font-bold text-slate-900">{event.price === 'Free' ? <span className="text-emerald-600">Free</span> : event.price}</span>
                    {isRegistered ? (
                      <span className="px-4 py-2 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-xl text-xs font-semibold">Registered</span>
                     ) : (
                      <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} onClick={() => onGoToRegister(event.id)} className="px-5 py-2.5 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl text-xs font-semibold shadow-lg shadow-purple-500/20 hover:shadow-xl hover:shadow-purple-500/30 transition-all">Register Now</motion.button>
                    )}
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>

        {filteredEvents.length === 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20">
            <Search className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500 text-lg">No events found</p>
            <p className="text-slate-400 text-sm">Try a different search term</p>
          </motion.div>
        )}
      </div>
    </div>
  )
}

const eventsList = [
  { id: '660c07e812d34e9ba0cd99ef', title: 'Tech Summit 2026', date: 'Oct 10, 2026', time: '9:00 AM – 5:00 PM', location: 'Silicon Valley Center', organizer: 'TechConf', seats: 150, price: '$49', image: '🚀', category: 'Technology', description: 'A technology conference covering AI, Web Development, Cloud Computing, and Cybersecurity.' },
  { id: '660c07e812d34e9ba0cd99f0', title: 'Innovation Expo 2026', date: 'Nov 15, 2026', time: '10:00 AM – 6:00 PM', location: 'Hyderabad Convention Hall', organizer: 'InnovateHub', seats: 200, price: '$29', image: '💡', category: 'Innovation', description: 'An innovation and startup exhibition showcasing emerging technologies and student projects.' },
]

function RegistrationPage({ preSelectedEventId, onRegistered, onBack }) {
  const [formData, setFormData] = useState({ name: '', email: '', eventId: preSelectedEventId || '' })
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    setSubmitted(true)
    setTimeout(() => {
      onRegistered(formData.eventId)
    }, 1500)
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50 to-purple-50">
      <nav className="sticky top-0 z-40 bg-white/70 backdrop-blur-xl border-b border-white/50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/20">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">EventHub</span>
          </div>
          <button onClick={onBack} className="bg-white/70 hover:bg-white text-slate-700 border border-slate-200 px-4 py-2 rounded-xl text-sm font-medium transition-all hover:shadow-md flex items-center gap-2">
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
        </div>
      </nav>

      <div className="max-w-2xl mx-auto px-6 py-12">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-10">
          <h1 className="text-4xl font-bold text-slate-900 mb-3">Event Registration</h1>
          <p className="text-slate-500 max-w-xl mx-auto">Fill in your details to register for the event.</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white/80 backdrop-blur-xl rounded-2xl border border-white shadow-xl p-8">
          {!submitted ? (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Full Name</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input type="text" name="name" value={formData.name} onChange={handleChange} placeholder="Enter your full name" required className="w-full pl-12 pr-4 py-3.5 bg-white border border-slate-200 rounded-2xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="you@example.com" required className="w-full pl-12 pr-4 py-3.5 bg-white border border-slate-200 rounded-2xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Select Event</label>
                <div className="relative">
                  <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <select name="eventId" value={formData.eventId} onChange={handleChange} required className="w-full pl-12 pr-4 py-3.5 bg-white border border-slate-200 rounded-2xl text-sm text-slate-900 focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all appearance-none cursor-pointer">
                    <option value="">Choose an event...</option>
                    {eventOptions.map((ev) => (
                      <option key={ev.id} value={ev.id}>{ev.title}</option>
                    ))}
                  </select>
                </div>
              </div>

              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="submit" className="w-full py-4 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-2xl font-semibold shadow-lg shadow-purple-500/20 hover:shadow-xl transition-all flex items-center justify-center gap-2 text-sm">
                Submit Registration
                <ChevronRight className="w-4 h-4" />
              </motion.button>
            </form>
          ) : (
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-12">
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', duration: 0.5 }} className="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 className="w-12 h-12 text-emerald-500" />
              </motion.div>
              <h3 className="text-2xl font-bold text-slate-900 mb-2">Registration Successful!</h3>
              <p className="text-slate-500 text-sm mb-6">You have been registered for the event. Check your email for confirmation.</p>
              <button onClick={onBack} className="px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-2xl font-semibold shadow-lg shadow-purple-500/20 hover:shadow-xl transition-all text-sm">
                Go to My Page
              </button>
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  )
}

function UserPage({ registeredEvents, onLogout, onBackToEvents }) {
  return (
    <div className="min-h-screen bg-white">
      <nav className="sticky top-0 z-40 bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-bold text-slate-900">EventHub</span>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={onBackToEvents} className="px-4 py-2 text-slate-600 hover:text-slate-900 text-sm font-medium transition-colors">Events</button>
            <button onClick={onLogout} className="px-4 py-2 bg-slate-900 text-white rounded-xl text-sm font-medium hover:bg-slate-800 transition-colors">Logout</button>
          </div>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-6 py-10">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900 mb-1">User Dashboard</h1>
          <p className="text-slate-500 text-sm">Welcome back! Here are your event registrations.</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6">
          <h2 className="text-base font-bold text-slate-900 mb-4">My Registrations</h2>
          {registeredEvents.length === 0 ? (
            <div className="text-center py-10">
              <Calendar className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <p className="text-slate-500 text-sm">No registrations yet</p>
              <button onClick={onBackToEvents} className="mt-3 px-4 py-2 bg-indigo-500 text-white rounded-xl text-sm font-medium hover:bg-indigo-600 transition-colors">Browse Events</button>
            </div>
          ) : (
            <div className="space-y-3">
              {registeredEvents.map((eventId) => {
                const ev = eventsList.find(e => e.id === eventId)
                if (!ev) return null
                return (
                  <div key={eventId} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">{ev.title}</h3>
                      <p className="text-xs text-slate-500">{ev.date} · {ev.location}</p>
                    </div>
                    <span className="px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg text-xs font-semibold">Registered</span>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function App() {
  const [page, setPage] = useState('login')
  const [registeredEvents, setRegisteredEvents] = useState([])
  const [preSelectedEventId, setPreSelectedEventId] = useState(null)

  const handleLogin = () => setPage('events')

  const handleLogout = () => {
    setRegisteredEvents([])
    setPreSelectedEventId(null)
    setPage('login')
  }

  const handleGoToRegister = (eventId) => {
    setPreSelectedEventId(eventId)
    setPage('register')
  }

  const handleRegistered = (eventId) => {
    setRegisteredEvents([...registeredEvents, eventId])
  }

  const handleGoToUser = () => {
    setPreSelectedEventId(null)
    setPage('user')
  }

  return (
    <div>
      {page === 'login' && (
        <LoginPage onLogin={handleLogin} />
      )}
      {page === 'events' && (
        <EventsPage onLogout={handleLogout} onGoToDashboard={handleGoToUser} onGoToRegister={handleGoToRegister} />
      )}
      {page === 'register' && (
        <RegistrationPage
          preSelectedEventId={preSelectedEventId}
          onRegistered={handleRegistered}
          onBack={() => { setPreSelectedEventId(null); setPage('events') }}
          onGoToUser={handleGoToUser}
        />
      )}
      {page === 'user' && (
        <UserPage registeredEvents={registeredEvents} onLogout={handleLogout} onBackToEvents={() => setPage('events')} />
      )}
    </div>
  )
}

export default App
