import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import MotionButton from '../common/MotionButton'
import { BRAND_NAME, BRAND_SIGNATURES, BRAND_TAGLINE } from '../../constants/branding'
import { supabase } from '../../lib/supabase'

const MODES = {
  LOGIN: 'login',
  SIGNUP: 'signup',
  FORGOT: 'forgot',
  OTP: 'otp',
}

const OTP_FLOW = {
  RESET_PASSWORD: 'reset-password',
  CREATE_ACCOUNT: 'create-account',
}

const panelVariants = {
  initial: { opacity: 0, y: 18, scale: 0.98 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: -16, scale: 0.98 },
}

function AuthScreen({ onAuthenticated }) {
  const [mode, setMode] = useState(MODES.LOGIN)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [statusMessage, setStatusMessage] = useState('')
  const [otp, setOtp] = useState(Array.from({ length: 6 }, () => ''))
  const [resendCountdown, setResendCountdown] = useState(0)
  const [otpFlow, setOtpFlow] = useState(OTP_FLOW.RESET_PASSWORD)
  const refs = useRef([])

  useEffect(() => {
    if (mode !== MODES.OTP || resendCountdown <= 0) {
      return
    }

    const interval = window.setInterval(() => {
      setResendCountdown((prev) => (prev <= 1 ? 0 : prev - 1))
    }, 1000)

    return () => window.clearInterval(interval)
  }, [mode, resendCountdown])

  const otpComplete = useMemo(() => otp.every((digit) => digit !== ''), [otp])

  const submitLogin = async (event) => {
    event.preventDefault()
    if (!email.trim() || !password.trim()) {
      return
    }
    setStatusMessage('Logging in...')
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password: password.trim(),
    })
    
    if (error) {
      setStatusMessage(error.message)
    } else {
      setStatusMessage('Success!')
      onAuthenticated(data.user.email)
    }
  }

  const openOtp = (flow) => {
    setOtpFlow(flow)
    setOtp(Array.from({ length: 6 }, () => ''))
    setResendCountdown(60)
    setMode(MODES.OTP)
    setTimeout(() => refs.current[0]?.focus(), 0)
  }

  const sendResetOtp = async (event) => {
    event.preventDefault()
    if (!email.trim() || !newPassword.trim()) {
      return
    }
    setStatusMessage('Sending reset email...')
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim())
    if (error) {
      setStatusMessage(error.message)
    } else {
      setStatusMessage('')
      openOtp(OTP_FLOW.RESET_PASSWORD)
    }
  }

  const sendSignupOtp = async (event) => {
    event.preventDefault()
    if (!email.trim() || !password.trim()) {
      return
    }
    setStatusMessage('Signing up...')
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password: password.trim(),
    })
    
    if (error) {
      setStatusMessage(error.message)
    } else {
      setStatusMessage('')
      openOtp(OTP_FLOW.CREATE_ACCOUNT)
    }
  }

  const verifyOtp = async (event) => {
    event.preventDefault()
    if (!otpComplete) {
      return
    }
    const token = otp.join('')
    
    if (otpFlow === OTP_FLOW.RESET_PASSWORD) {
      const { error } = await supabase.auth.verifyOtp({
        email: email.trim(),
        token,
        type: 'recovery',
      })
      if (error) {
        setStatusMessage(error.message)
        return
      }
      
      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword,
      })
      if (updateError) {
        setStatusMessage(updateError.message)
        return
      }
      
      setMode(MODES.LOGIN)
      setOtp(Array.from({ length: 6 }, () => ''))
      setResendCountdown(0)
      setPassword('')
      setNewPassword('')
      setStatusMessage('Password changed successfully')
      return
    }
    
    const { data, error } = await supabase.auth.verifyOtp({
      email: email.trim(),
      token,
      type: 'signup',
    })
    
    if (error) {
      setStatusMessage(error.message)
    } else {
      onAuthenticated(data.user?.email || email.trim())
    }
  }

  const updateOtpDigit = (index, value) => {
    const safe = value.replace(/\D/g, '').slice(-1)
    setOtp((prev) => {
      const next = [...prev]
      next[index] = safe
      return next
    })
    if (safe && index < 5) {
      refs.current[index + 1]?.focus()
    }
  }

  const handleOtpKeyDown = (index, event) => {
    if (event.key === 'Backspace' && !otp[index] && index > 0) {
      refs.current[index - 1]?.focus()
    }
  }

  const resendOtp = () => {
    if (resendCountdown > 0) {
      return
    }
    setResendCountdown(60)
  }

  return (
    <div className="relative flex h-screen items-center justify-center overflow-hidden px-4 py-4">
      <div className="pointer-events-none absolute inset-x-0 bottom-6 hidden px-6 sm:block">
        <p className="text-center text-[11px] uppercase tracking-[0.2em] text-ink-200/45">
          {BRAND_NAME} / {BRAND_TAGLINE}
        </p>
      </div>

      <motion.div
        className="surface w-full max-w-md p-6 md:p-8"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
      >
        <h1 className="mt-2 text-2xl font-semibold text-ink-100">
          {mode === MODES.SIGNUP ? 'Create Account' : 'Welcome Back'}
        </h1>
        <p className="mt-1 text-xs text-ink-200/65">{BRAND_SIGNATURES.auth}</p>

        <AnimatePresence mode="wait">
          {mode === MODES.LOGIN && (
            <motion.form
              key={MODES.LOGIN}
              className="mt-6 space-y-4"
              variants={panelVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.28 }}
              onSubmit={submitLogin}
            >
              {statusMessage && (
                <p className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200">
                  {statusMessage}
                </p>
              )}
              <input
                className="field"
                type="email"
                placeholder="Email address"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
              <input
                className="field"
                type="password"
                placeholder="Password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
              <p className="text-xs text-ink-200/65">
                Sign in to keep your chats and NLP sessions synced in one place.
              </p>
              <div className="flex items-center justify-between gap-3">
                <MotionButton
                  type="button"
                  className="text-sm text-accent-500 hover:text-accent-500/80"
                  onClick={() => {
                    setStatusMessage('')
                    setMode(MODES.FORGOT)
                  }}
                >
                  Forgot Password?
                </MotionButton>
                <MotionButton type="submit" className="btn-primary min-w-32">
                  Login
                </MotionButton>
              </div>
              <div className="pt-1 text-center text-sm text-ink-200/75">
                New here?{' '}
                <MotionButton
                  type="button"
                  className="text-accent-500 hover:text-accent-500/80"
                  onClick={() => {
                    setStatusMessage('')
                    setMode(MODES.SIGNUP)
                  }}
                >
                  Create Account
                </MotionButton>
              </div>
            </motion.form>
          )}

          {mode === MODES.SIGNUP && (
            <motion.form
              key={MODES.SIGNUP}
              className="mt-6 space-y-4"
              variants={panelVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.28 }}
              onSubmit={sendSignupOtp}
            >
              <p className="text-sm text-ink-200/80">
                Enter your details and verify with OTP to create your account.
              </p>
              <input
                className="field"
                type="email"
                placeholder="Email address"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
              <input
                className="field"
                type="password"
                placeholder="Create password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
              <div className="flex items-center justify-between gap-3">
                <MotionButton
                  type="button"
                  className="btn-ghost"
                  onClick={() => setMode(MODES.LOGIN)}
                >
                  {'<- Back to Login'}
                </MotionButton>
                <MotionButton type="submit" className="btn-primary min-w-32">
                  Send OTP
                </MotionButton>
              </div>
            </motion.form>
          )}

          {mode === MODES.FORGOT && (
            <motion.form
              key={MODES.FORGOT}
              className="mt-6 space-y-4"
              variants={panelVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.28 }}
              onSubmit={sendResetOtp}
            >
              <p className="text-sm text-ink-200/80">
                Enter your email to receive a one-time passcode.
              </p>
              <input
                className="field"
                type="email"
                placeholder="Email address"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
              <input
                className="field"
                type="password"
                placeholder="New password"
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
              />
              <div className="flex items-center justify-between gap-3">
                <MotionButton
                  type="button"
                  className="btn-ghost"
                  onClick={() => setMode(MODES.LOGIN)}
                >
                  {'<- Back'}
                </MotionButton>
                <MotionButton type="submit" className="btn-primary min-w-32">
                  Send OTP
                </MotionButton>
              </div>
            </motion.form>
          )}

          {mode === MODES.OTP && (
            <motion.form
              key={MODES.OTP}
              className="mt-6 space-y-4"
              variants={panelVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.28 }}
              onSubmit={verifyOtp}
            >
              <p className="text-sm text-ink-200/80">
                {otpFlow === OTP_FLOW.CREATE_ACCOUNT
                  ? `Verify your account with the 6-digit code sent to ${email || 'your email'}.`
                  : `We sent a 6-digit code to ${email || 'your email'} to confirm your password reset.`}
              </p>
              <div className="flex items-center justify-between gap-2">
                {otp.map((digit, index) => (
                  <input
                    key={index}
                    ref={(element) => {
                      refs.current[index] = element
                    }}
                    className="h-12 w-11 rounded-xl border border-white/15 bg-black/30 text-center text-lg font-semibold text-ink-100 outline-none transition focus:border-accent-500/60 focus:ring-2 focus:ring-accent-500/30"
                    type="text"
                    inputMode="numeric"
                    value={digit}
                    onChange={(event) => updateOtpDigit(index, event.target.value)}
                    onKeyDown={(event) => handleOtpKeyDown(index, event)}
                  />
                ))}
              </div>

              <div className="flex items-center justify-between gap-3">
                <MotionButton
                  type="button"
                  className="btn-ghost"
                  onClick={() => {
                    setOtp(Array.from({ length: 6 }, () => ''))
                    setResendCountdown(0)
                    setMode(
                      otpFlow === OTP_FLOW.CREATE_ACCOUNT ? MODES.SIGNUP : MODES.FORGOT,
                    )
                  }}
                >
                  {'<- Back'}
                </MotionButton>
                <MotionButton
                  type="button"
                  className="text-sm text-ink-200/80 disabled:cursor-not-allowed disabled:text-ink-200/40"
                  disabled={resendCountdown > 0}
                  onClick={resendOtp}
                >
                  {resendCountdown > 0
                    ? `Resend in ${resendCountdown}s`
                    : 'Resend Code'}
                </MotionButton>
                <MotionButton
                  type="submit"
                  className="btn-primary min-w-32"
                  disabled={!otpComplete}
                >
                  {otpFlow === OTP_FLOW.CREATE_ACCOUNT
                    ? 'Create Account'
                    : 'Verify OTP'}
                </MotionButton>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  )
}

export default AuthScreen
