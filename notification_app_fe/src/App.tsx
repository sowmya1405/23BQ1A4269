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

type Notice = {
  id: string
  type: NoticeType
  title: string
  message: string
  date: string
}

type User = {
  id: number
  name: string
  email: string
  role: 'student' | 'admin'
}

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

function App() {

  // Authentication state
  const [user, setUser] = useState<User | null>(() => {
    try {
      const saved = localStorage.getItem('campus-user')
      return saved ? JSON.parse(saved) : null
    } catch {
      return null
    }
  })

  const [token, setToken] = useState(
    () => localStorage.getItem('campus-token') || ''
  )

  const [isRegister, setIsRegister] = useState(false)

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const [authError, setAuthError] = useState('')
  const [loading, setLoading] = useState(false)

  // Notification state
  const [notices, setNotices] = useState<Notice[]>([])
  const [noticesLoading, setNoticesLoading] = useState(false)
  const [noticesError, setNoticesError] = useState('')

  const [filter, setFilter] = useState('All')
  const [open, setOpen] = useState(false)

  const [type, setType] = useState<NoticeType>('Placement')
  const [title, setTitle] = useState('')
  const [message, setMessage] = useState('')
  const [formError, setFormError] = useState('')
  const [publishing, setPublishing] = useState(false)

  // Load published notifications from the backend for the signed-in user.
  useEffect(() => {
    if (!token) {
      setNotices([])
      return
    }

    const controller = new AbortController()

    const fetchNotices = async () => {
      setNoticesLoading(true)
      setNoticesError('')

      try {
        const response = await fetch(`${API_URL}/api/notifications`, {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal
        })
        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || 'Unable to load notifications')
        }

        const loadedNotices: Notice[] = (data.notifications || []).map(
          (item: { id: number | string; title: string; message: string; category: NoticeType; created_at: string }) => ({
            id: String(item.id),
            title: item.title,
            message: item.message,
            type: item.category,
            date: item.created_at
          })
        )

        setNotices(loadedNotices)
      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') return
        setNoticesError(
          error instanceof Error ? error.message : 'Unable to load notifications'
        )
      } finally {
        if (!controller.signal.aborted) setNoticesLoading(false)
      }
    }

    fetchNotices()
    return () => controller.abort()
  }, [token])

  // Filter notifications
  const visibleNotices = useMemo(
    () =>
      notices
        .filter(n => filter === 'All' || n.type === filter)
        .sort(
          (a, b) =>
            new Date(b.date).getTime() -
            new Date(a.date).getTime()
        ),
    [notices, filter]
  )

  // Registration and login
  const handleAuthentication = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault()

    setAuthError('')
    setLoading(true)

    try {
      const endpoint = isRegister
        ? '/api/auth/register'
        : '/api/auth/login'

      const payload = isRegister
        ? { name, email, password }
        : { email, password }

      const response = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Authentication failed')
      }

      // Registration successful
      if (isRegister) {
        setIsRegister(false)
        setName('')
        setPassword('')
        setAuthError('Registration successful! Please sign in.')
        return
      }

      // Login successful
      localStorage.setItem('campus-token', data.token)
      localStorage.setItem('campus-user', JSON.stringify(data.user))

      setToken(data.token)
      setUser(data.user)

      setEmail('')
      setPassword('')

    } catch (error) {
      setAuthError(
        error instanceof Error
          ? error.message
          : 'Something went wrong'
      )
    } finally {
      setLoading(false)
    }
  }

  // Logout
  const logout = () => {
    localStorage.removeItem('campus-token')
    localStorage.removeItem('campus-user')

    setToken('')
    setUser(null)

    setPassword('')
    setEmail('')
  }

  // Publish a notification through the backend API.
  const addNotice = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault()

    if (!title.trim() || !message.trim()) {
      setFormError('Please enter both a title and message.')
      return
    }

    setFormError('')
    setPublishing(true)

    try {
      const response = await fetch(`${API_URL}/api/notifications`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          title: title.trim(),
          message: message.trim(),
          category: type
        })
      })

      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.message || 'Unable to publish notification')
      }

      const item = data.notification
      const newNotice: Notice = {
        id: String(item.id),
        title: item.title,
        message: item.message,
        type: item.category,
        date: item.created_at
      }

      setNotices(current => [newNotice, ...current])
      setTitle('')
      setMessage('')
      setType('Placement')
      setOpen(false)
      setFilter('All')
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : 'Unable to publish notification'
      )
    } finally {
      setPublishing(false)
    }
  }

  // Login and registration screen
  if (!user || !token) {
    return (
      <Box className="login-page">

        <Card className="login-card" elevation={0}>

          <Box className="login-icon">
            <NotificationsActiveOutlinedIcon />
          </Box>

          <Typography variant="h4" className="login-title">
            Campus Connect
          </Typography>

          <Typography className="muted" sx={{ mb: 3 }}>
            {isRegister
              ? 'Create your student account'
              : 'Sign in to your campus notification portal'}
          </Typography>

          <Box
            component="form"
            onSubmit={handleAuthentication}
          >

            <Stack spacing={2}>

              {isRegister && (
                <TextField
                  label="Full name"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  fullWidth
                  required
                />
              )}

              <TextField
                label="Email address"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                fullWidth
                required
              />

              <TextField
                label="Password"
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                fullWidth
                required
                inputProps={{ minLength: 8 }}
              />

              {authError && (
                <Alert
                  severity={
                    authError.includes('successful')
                      ? 'success'
                      : 'error'
                  }
                >
                  {authError}
                </Alert>
              )}

              <Button
                type="submit"
                variant="contained"
                size="large"
                fullWidth
                disabled={loading}
              >
                {loading
                  ? 'Please wait...'
                  : isRegister
                    ? 'Create account'
                    : 'Sign in'}
              </Button>

            </Stack>

          </Box>

          <Typography
            sx={{ mt: 3, textAlign: 'center' }}
          >
            {isRegister
              ? 'Already have an account?'
              : "Don't have an account?"}

            {' '}

            <Button
              onClick={() => {
                setIsRegister(!isRegister)
                setAuthError('')
                setPassword('')
              }}
            >
              {isRegister ? 'Sign in' : 'Register'}
            </Button>

          </Typography>

          <Typography
            variant="caption"
            className="muted"
            display="block"
            sx={{ mt: 2, textAlign: 'center' }}
          >
            Campus Connect · Student and Administrator Portal
          </Typography>

        </Card>

      </Box>
    )
  }

  // Role-based dashboard
  const isAdmin = user.role === 'admin'

  return (

    <Box className="app-shell">

      {/* Header */}

      <AppBar
        position="static"
        elevation={0}
        className="topbar"
      >

        <Toolbar className="toolbar">

          <Stack
            direction="row"
            spacing={1.5}
            alignItems="center"
          >

            <Box className="brand-icon">
              <NotificationsActiveOutlinedIcon />
            </Box>

            <Box>
              <Typography className="brand-name">
                Campus Connect
              </Typography>

              <Typography className="brand-caption">
                NOTIFICATION PORTAL
              </Typography>
            </Box>

          </Stack>

          <Stack
            direction="row"
            spacing={1}
            alignItems="center"
          >

            <Chip
              label={isAdmin ? 'Administrator' : 'Student'}
              className="admin-chip"
            />

            <Button
              color="inherit"
              startIcon={<LogoutRoundedIcon />}
              onClick={logout}
            >
              Logout
            </Button>

          </Stack>

        </Toolbar>

      </AppBar>

      {/* Main dashboard */}

      <Container
        maxWidth="lg"
        sx={{ py: { xs: 4, md: 6 } }}
      >

        <Box className="welcome-row">

          <Box>

            <Typography className="eyebrow">
              CAMPUS UPDATES
            </Typography>

            <Typography
              variant="h3"
              className="page-title"
            >
              Notifications
            </Typography>

            <Typography className="muted">
              Welcome, {user.name}. Stay informed about campus updates.
            </Typography>

          </Box>

          {isAdmin && (
            <Button
              variant="contained"
              size="large"
              startIcon={<AddCircleOutlineIcon />}
              onClick={() => setOpen(true)}
            >
              Add notification
            </Button>
          )}

        </Box>

        {/* Statistics */}

        <Grid
          container
          spacing={2}
          sx={{ mb: 3 }}
        >

          <Grid size={{ xs: 12, sm: 4 }}>
            <Card className="stat-card">
              <CardContent>

                <Typography className="stat-label">
                  TOTAL NOTIFICATIONS
                </Typography>

                <Typography className="stat-number">
                  {notices.length}
                </Typography>

              </CardContent>
            </Card>
          </Grid>

          <Grid size={{ xs: 12, sm: 4 }}>
            <Card className="stat-card">
              <CardContent>

                <Typography className="stat-label">
                  PLACEMENT UPDATES
                </Typography>

                <Typography className="stat-number">
                  {notices.filter(
                    n => n.type === 'Placement'
                  ).length}
                </Typography>

              </CardContent>
            </Card>
          </Grid>

          <Grid size={{ xs: 12, sm: 4 }}>
            <Card className="stat-card">
              <CardContent>

                <Typography className="stat-label">
                  RESULTS & EVENTS
                </Typography>

                <Typography className="stat-number">
                  {notices.filter(
                    n => n.type !== 'Placement'
                  ).length}
                </Typography>

              </CardContent>
            </Card>
          </Grid>

        </Grid>

        {/* Notification filters */}

        <Box className="list-heading">

          <Box>

            <Typography
              variant="h5"
              fontWeight={750}
            >
              Latest updates
            </Typography>

            <Typography className="muted">
              {visibleNotices.length} notification
              {visibleNotices.length === 1 ? '' : 's'} shown
            </Typography>

          </Box>

          <FormControl
            size="small"
            sx={{ minWidth: 190 }}
          >

            <InputLabel id="filter-label">
              Filter by type
            </InputLabel>

            <Select
              labelId="filter-label"
              label="Filter by type"
              value={filter}
              onChange={e => setFilter(e.target.value)}
            >

              <MenuItem value="All">
                All notifications
              </MenuItem>

              <MenuItem value="Placement">
                Placement
              </MenuItem>

              <MenuItem value="Result">
                Result
              </MenuItem>

              <MenuItem value="Event">
                Event
              </MenuItem>

            </Select>

          </FormControl>

        </Box>

        {/* Notification list */}

        <Stack spacing={2}>

          {noticesLoading && (
            <Alert severity="info">Loading notifications...</Alert>
          )}

          {noticesError && (
            <Alert severity="error">{noticesError}</Alert>
          )}

          {visibleNotices.map(notice => (

            <Card
              key={notice.id}
              className="notice-card"
              elevation={0}
            >

              <CardContent className="notice-content">

                <Box
                  className={`notice-icon ${notice.type.toLowerCase()}`}
                >

                  {notice.type === 'Placement'
                    ? <WorkOutlineIcon />
                    : notice.type === 'Result'
                      ? <GradeOutlinedIcon />
                      : <EventOutlinedIcon />}

                </Box>

                <Box
                  sx={{ flex: 1, minWidth: 0 }}
                >

                  <Stack
                    direction="row"
                    spacing={1}
                    alignItems="center"
                    flexWrap="wrap"
                  >

                    <Chip
                      size="small"
                      label={notice.type}
                      className={`type-chip ${notice.type.toLowerCase()}`}
                    />

                    <Typography className="notice-date">
                      {new Date(notice.date).toLocaleString(
                        'en-IN',
                        {
                          dateStyle: 'medium',
                          timeStyle: 'short'
                        }
                      )}
                    </Typography>

                  </Stack>

                  <Typography
                    variant="h6"
                    className="notice-title"
                  >
                    {notice.title}
                  </Typography>

                  <Typography className="notice-message">
                    {notice.message}
                  </Typography>

                </Box>

              </CardContent>

            </Card>

          ))}

          {!noticesLoading && !noticesError && visibleNotices.length === 0 && (

            <Card
              className="empty-state"
              elevation={0}
            >

              <CardContent>

                <NotificationsActiveOutlinedIcon />

                <Typography variant="h6">
                  No notifications found
                </Typography>

                <Typography className="muted">
                  Try another filter or check back later.
                </Typography>

              </CardContent>

            </Card>

          )}

        </Stack>

        <Typography className="footer-note">
          Campus Connect · Keeping the campus community informed
        </Typography>

      </Container>

      {/* Admin notification creation dialog */}

      {isAdmin && (

        <Dialog
          open={open}
          onClose={() => setOpen(false)}
          fullWidth
          maxWidth="sm"
        >

          <Box
            component="form"
            onSubmit={addNotice}
          >

            <DialogTitle sx={{ fontWeight: 800 }}>
              Create a notification
            </DialogTitle>

            <DialogContent>

              <Stack
                spacing={2.5}
                sx={{ pt: 1 }}
              >

                <FormControl fullWidth>

                  <InputLabel id="type-label">
                    Notification type
                  </InputLabel>

                  <Select
                    labelId="type-label"
                    label="Notification type"
                    value={type}
                    onChange={e =>
                      setType(e.target.value as NoticeType)
                    }
                  >

                    <MenuItem value="Placement">
                      Placement
                    </MenuItem>

                    <MenuItem value="Result">
                      Result
                    </MenuItem>

                    <MenuItem value="Event">
                      Event
                    </MenuItem>

                  </Select>

                </FormControl>

                <TextField
                  label="Notification title"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  fullWidth
                  required
                  inputProps={{ maxLength: 90 }}
                />

                <TextField
                  label="Message"
                  value={message}
                  onChange={e => setMessage(e.target.value)}
                  fullWidth
                  required
                  multiline
                  minRows={4}
                />

                {formError && (
                  <Alert severity="error">
                    {formError}
                  </Alert>
                )}

              </Stack>

            </DialogContent>

            <DialogActions
              sx={{ px: 3, pb: 2 }}
            >

              <Button
                onClick={() => setOpen(false)}
                color="inherit"
              >
                Cancel
              </Button>

              <Button
                type="submit"
                variant="contained"
                disabled={publishing}
              >
                {publishing ? 'Publishing...' : 'Publish notification'}
              </Button>

            </DialogActions>

          </Box>

        </Dialog>

      )}

    </Box>

  )
}

export default App