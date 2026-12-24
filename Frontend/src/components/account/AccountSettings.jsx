import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Lock, LogOut } from 'lucide-react'
import { extractApiError } from '../../services/api'
import {
  fetchAccountSettings,
  updateAccountSettings,
} from '../../services/accountService'
import {
  loadNotificationPrefs,
  saveNotificationPrefs,
} from '../../utils/accountStorage'

const PREF_OPTIONS = [
  {
    key: 'orderUpdates',
    title: 'Order Updates',
    description: 'Notifications about order status and delivery scheduling.',
  },
  {
    key: 'newArrivals',
    title: 'New Collection Releases',
    description: 'Quiet announcements when new Aureva pieces arrive.',
  },
  {
    key: 'designJournal',
    title: 'Design Journal Notes',
    description: 'Occasional essays on architecture and serene living.',
  },
  {
    key: 'smsDelivery',
    title: 'SMS Delivery Reminders',
    description: 'Delivery window reminders on your mobile number.',
  },
]

export function AccountSettings({ user, onLogout, onNotify }) {
  const [prefs, setPrefs] = useState(loadNotificationPrefs)
  const [isSavingPref, setIsSavingPref] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    let active = true

    async function loadSettings() {
      try {
        const res = await fetchAccountSettings({ signal: controller.signal })
        if (!active) return
        if (res?.data?.settings) {
          setPrefs(res.data.settings)
          saveNotificationPrefs(res.data.settings)
        }
      } catch {
        // Keep local preference fallback
      }
    }

    loadSettings()
    return () => {
      active = false
      controller.abort()
    }
  }, [])

  const handleToggle = async (key) => {
    if (isSavingPref) return
    const nextValue = !prefs[key]
    const optimistic = { ...prefs, [key]: nextValue }
    setPrefs(optimistic)
    saveNotificationPrefs(optimistic)

    setIsSavingPref(true)
    try {
      const res = await updateAccountSettings({ [key]: nextValue })
      if (res?.data?.settings) {
        setPrefs(res.data.settings)
        saveNotificationPrefs(res.data.settings)
      }
      onNotify?.('Preference saved to your account')
    } catch (err) {
      setPrefs(prefs)
      saveNotificationPrefs(prefs)
      onNotify?.(extractApiError(err, 'Unable to save preference.'))
    } finally {
      setIsSavingPref(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-8 border border-charcoal/12 bg-beige/20 p-6 sm:p-9"
    >
      <div className="border-b border-charcoal/12 pb-6">
        <p className="font-sans text-[10.5px] font-medium uppercase tracking-[0.22em] text-walnut">
          Preferences
        </p>
        <h2 className="mt-1 font-serif text-[1.95rem] font-normal text-charcoal">
          Account Settings
        </h2>
      </div>

      {/* Contact Info Summary */}
      <section className="grid grid-cols-1 gap-5 border-b border-charcoal/10 pb-8 sm:grid-cols-2">
        <div>
          <p className="font-sans text-[10.5px] uppercase tracking-[0.2em] text-walnut">
            Registered Email
          </p>
          <p className="mt-1.5 font-sans text-[14px] text-charcoal">
            {user?.email}
          </p>
        </div>
        <div>
          <p className="font-sans text-[10.5px] uppercase tracking-[0.2em] text-walnut">
            Mobile Number
          </p>
          <p className="mt-1.5 font-sans text-[14px] text-charcoal">
            {user?.phone || 'Not provided'}
          </p>
        </div>
      </section>

      {/* Notification Preferences */}
      <section className="border-b border-charcoal/10 pb-8">
        <h3 className="font-serif text-[1.45rem] font-normal text-charcoal">
          Notification Preferences
        </h3>
        <p className="mt-1 font-sans text-[12.5px] text-charcoal/62">
          Frontend demo toggles persisted in your browser.
        </p>

        <div className="mt-5 divide-y divide-charcoal/10 border border-charcoal/12 bg-cream">
          {PREF_OPTIONS.map((option) => {
            const enabled = Boolean(prefs[option.key])
            return (
              <div
                key={option.key}
                className="flex items-center justify-between gap-4 px-5 py-4"
              >
                <div>
                  <p className="font-sans text-[13.5px] font-medium text-charcoal">
                    {option.title}
                  </p>
                  <p className="mt-0.5 font-sans text-[12px] text-charcoal/62">
                    {option.description}
                  </p>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={enabled}
                  aria-label={`Toggle ${option.title}`}
                  onClick={() => handleToggle(option.key)}
                  className={`relative h-6 w-11 shrink-0 cursor-pointer border transition-colors duration-300 ${
                    enabled
                      ? 'border-deep-walnut bg-deep-walnut'
                      : 'border-charcoal/25 bg-beige/40'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 h-4 w-4 bg-cream transition-transform duration-300 ${
                      enabled ? 'left-[22px]' : 'left-0.5'
                    }`}
                  />
                </button>
              </div>
            )
          })}
        </div>
      </section>

      {/* Change Password Demo Placeholder */}
      <section className="border border-charcoal/12 bg-cream p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Lock className="h-4 w-4 text-deep-walnut" strokeWidth={1.45} />
            <h3 className="font-serif text-[1.4rem] font-normal text-charcoal">
              Change Password
            </h3>
          </div>
          <span className="bg-beige px-2.5 py-0.5 font-sans text-[9.5px] font-medium uppercase tracking-[0.18em] text-deep-walnut">
            Demo / Coming Soon
          </span>
        </div>
        <p className="mt-2.5 max-w-xl font-sans text-[13px] leading-relaxed text-charcoal/72">
          Secure password updates require backend authentication. No plaintext
          passwords are stored in your browser. You can preview the validation
          UI on the demo reset screen.
        </p>
        <Link
          to="/reset-password"
          className="mt-4 inline-flex font-sans text-[11px] font-medium uppercase tracking-[0.18em] text-deep-walnut underline underline-offset-4 hover:text-charcoal"
        >
          Preview Reset Password UI
        </Link>
      </section>

      {/* Sign Out */}
      <div className="pt-1">
        <button
          type="button"
          onClick={onLogout}
          className="inline-flex cursor-pointer items-center gap-2 bg-charcoal px-7 py-3 font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-cream transition-colors hover:bg-deep-walnut"
        >
          <LogOut className="h-3.5 w-3.5" strokeWidth={1.5} />
          <span>Sign Out</span>
        </button>
      </div>
    </motion.div>
  )
}
