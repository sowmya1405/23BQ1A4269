import { useEffect, useMemo, useState } from 'react'
import {
  Alert, AppBar, Box, Button, Card, CardContent, Chip, Container,
  Dialog, DialogActions, DialogContent, DialogTitle, FormControl,
  Grid, InputLabel, MenuItem, Select, Stack, TextField,
  Toolbar, Typography,
} from '@mui/material'
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline'
import NotificationsActiveOutlinedIcon from '@mui/icons-material/NotificationsActiveOutlined'
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded'
import WorkOutlineIcon from '@mui/icons-material/WorkOutline'
import EventOutlinedIcon from '@mui/icons-material/EventOutlined'
import GradeOutlinedIcon from '@mui/icons-material/GradeOutlined'
import './App.css'

type NoticeType = 'Placement' | 'Result' | 'Event'
type Notice = { id: string; type: NoticeType; title: string; message: string; date: string }

const STORAGE_KEY = 'campus-notifications-v2'
const DEMO_EMAIL = 'admin@campus.com'
const DEMO_PASSWORD = 'admin123'
const seedNotices: Notice[] = [
  { id: '1', type: 'Placement', title: 'Placement Drive Registration', message: 'Registrations are open for the upcoming campus placement drive. Eligible students should register before the deadline.', date: new Date().toISOString() },
  { id: '2', type: 'Result', title: 'Semester Results', message: 'Semester examination results have been announced. Please check the student portal for details.', date: new Date(Date.now() - 86400000).toISOString() },
  { id: '3', type: 'Event', title: 'Technical Fest', message: 'The annual technical fest is coming soon. Students can register for events and competitions.', date: new Date(Date.now() - 2 * 86400000).toISOString() },
]

function readNotices(): Notice[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) return JSON.parse(saved) as Notice[]
  } catch { /* use starter notices */ }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(seedNotices))
  return seedNotices
}

function App() {
  const [loggedIn, setLoggedIn] = useState(() => sessionStorage.getItem('campus-admin') === 'yes')
  const [email, setEmail] = useState(DEMO_EMAIL)
  const [password, setPassword] = useState('')
  const [loginError, setLoginError] = useState('')
  const [notices, setNotices] = useState<Notice[]>(readNotices)
  const [filter, setFilter] = useState('All')
  const [open, setOpen] = useState(false)
  const [type, setType] = useState<NoticeType>('Placement')
  const [title, setTitle] = useState('')
  const [message, setMessage] = useState('')
  const [formError, setFormError] = useState('')

  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(notices)) }, [notices])

  const visibleNotices = useMemo(() => notices
    .filter(n => filter === 'All' || n.type === filter)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()), [notices, filter])

  const handleLogin = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (email.trim().toLowerCase() === DEMO_EMAIL && password === DEMO_PASSWORD) {
      sessionStorage.setItem('campus-admin', 'yes')
      setLoggedIn(true)
      setLoginError('')
    } else setLoginError('Invalid email or password. Use the demo credentials shown below.')
  }

  const addNotice = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!title.trim() || !message.trim()) { setFormError('Please enter both a title and message.'); return }
    setNotices(current => [{ id: crypto.randomUUID(), type, title: title.trim(), message: message.trim(), date: new Date().toISOString() }, ...current])
    setTitle(''); setMessage(''); setType('Placement'); setFormError(''); setOpen(false); setFilter('All')
  }

  const logout = () => { sessionStorage.removeItem('campus-admin'); setLoggedIn(false); setPassword('') }

  if (!loggedIn) return (
    <Box className="login-page">
      <Card className="login-card" elevation={0}>
        <Box className="login-icon"><NotificationsActiveOutlinedIcon /></Box>
        <Typography variant="h4" className="login-title">Campus Connect</Typography>
        <Typography className="muted" sx={{ mb: 3 }}>Sign in to manage campus notifications</Typography>
        <Box component="form" onSubmit={handleLogin}>
          <Stack spacing={2}>
            <TextField label="Email address" type="email" value={email} onChange={e => setEmail(e.target.value)} fullWidth required />
            <TextField label="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} fullWidth required />
            {loginError && <Alert severity="error">{loginError}</Alert>}
            <Button type="submit" variant="contained" size="large" fullWidth>Sign in</Button>
          </Stack>
        </Box>
        <Alert severity="info" sx={{ mt: 3, textAlign: 'left' }}>
          <strong>Demo login</strong><br />Email: {DEMO_EMAIL}<br />Password: {DEMO_PASSWORD}
        </Alert>
        <Typography variant="caption" className="muted" display="block" sx={{ mt: 2 }}>Demo only — credentials are not connected to a secure backend.</Typography>
      </Card>
    </Box>
  )

  return (
    <Box className="app-shell">
      <AppBar position="static" elevation={0} className="topbar">
        <Toolbar className="toolbar">
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Box className="brand-icon"><NotificationsActiveOutlinedIcon /></Box>
            <Box><Typography className="brand-name">Campus Connect</Typography><Typography className="brand-caption">NOTIFICATION PORTAL</Typography></Box>
          </Stack>
          <Stack direction="row" spacing={1} alignItems="center">
            <Chip label="Administrator" className="admin-chip" />
            <Button color="inherit" startIcon={<LogoutRoundedIcon />} onClick={logout}>Logout</Button>
          </Stack>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }}>
        <Box className="welcome-row">
          <Box><Typography className="eyebrow">CAMPUS UPDATES</Typography><Typography variant="h3" className="page-title">Notifications</Typography><Typography className="muted">Stay informed about placements, results and campus events.</Typography></Box>
          <Button variant="contained" size="large" startIcon={<AddCircleOutlineIcon />} onClick={() => setOpen(true)}>Add notification</Button>
        </Box>

        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid size={{ xs: 12, sm: 4 }}><Card className="stat-card"><CardContent><Typography className="stat-label">TOTAL NOTIFICATIONS</Typography><Typography className="stat-number">{notices.length}</Typography></CardContent></Card></Grid>
          <Grid size={{ xs: 12, sm: 4 }}><Card className="stat-card"><CardContent><Typography className="stat-label">PLACEMENT UPDATES</Typography><Typography className="stat-number">{notices.filter(n => n.type === 'Placement').length}</Typography></CardContent></Card></Grid>
          <Grid size={{ xs: 12, sm: 4 }}><Card className="stat-card"><CardContent><Typography className="stat-label">RESULTS & EVENTS</Typography><Typography className="stat-number">{notices.filter(n => n.type !== 'Placement').length}</Typography></CardContent></Card></Grid>
        </Grid>

        <Box className="list-heading"><Box><Typography variant="h5" fontWeight={750}>Latest updates</Typography><Typography className="muted">{visibleNotices.length} notification{visibleNotices.length === 1 ? '' : 's'} shown</Typography></Box>
          <FormControl size="small" sx={{ minWidth: 190 }}><InputLabel id="filter-label">Filter by type</InputLabel><Select labelId="filter-label" label="Filter by type" value={filter} onChange={e => setFilter(e.target.value)}><MenuItem value="All">All notifications</MenuItem><MenuItem value="Placement">Placement</MenuItem><MenuItem value="Result">Result</MenuItem><MenuItem value="Event">Event</MenuItem></Select></FormControl>
        </Box>

        <Stack spacing={2}>
          {visibleNotices.map(notice => <Card key={notice.id} className="notice-card" elevation={0}><CardContent className="notice-content">
            <Box className={`notice-icon ${notice.type.toLowerCase()}`}>{notice.type === 'Placement' ? <WorkOutlineIcon /> : notice.type === 'Result' ? <GradeOutlinedIcon /> : <EventOutlinedIcon />}</Box>
            <Box sx={{ flex: 1, minWidth: 0 }}><Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap"><Chip size="small" label={notice.type} className={`type-chip ${notice.type.toLowerCase()}`} /><Typography className="notice-date">{new Date(notice.date).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</Typography></Stack><Typography variant="h6" className="notice-title">{notice.title}</Typography><Typography className="notice-message">{notice.message}</Typography></Box>
          </CardContent></Card>)}
          {visibleNotices.length === 0 && <Card className="empty-state" elevation={0}><CardContent><NotificationsActiveOutlinedIcon /><Typography variant="h6">No notifications found</Typography><Typography className="muted">Try another filter or add a new notification.</Typography></CardContent></Card>}
        </Stack>
        <Typography className="footer-note">Campus Connect · Keeping the campus community informed</Typography>
      </Container>

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm"><Box component="form" onSubmit={addNotice}><DialogTitle sx={{ fontWeight: 800 }}>Create a notification</DialogTitle><DialogContent><Stack spacing={2.5} sx={{ pt: 1 }}>
        <FormControl fullWidth><InputLabel id="type-label">Notification type</InputLabel><Select labelId="type-label" label="Notification type" value={type} onChange={e => setType(e.target.value as NoticeType)}><MenuItem value="Placement">Placement</MenuItem><MenuItem value="Result">Result</MenuItem><MenuItem value="Event">Event</MenuItem></Select></FormControl>
        <TextField label="Notification title" value={title} onChange={e => setTitle(e.target.value)} fullWidth required inputProps={{ maxLength: 90 }} />
        <TextField label="Message" value={message} onChange={e => setMessage(e.target.value)} fullWidth required multiline minRows={4} />
        {formError && <Alert severity="error">{formError}</Alert>}
      </Stack></DialogContent><DialogActions sx={{ px: 3, pb: 2 }}><Button onClick={() => setOpen(false)} color="inherit">Cancel</Button><Button type="submit" variant="contained">Publish notification</Button></DialogActions></Box></Dialog>
    </Box>
  )
}

export default App

