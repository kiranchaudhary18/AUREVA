import { useRef, useState } from 'react'
import { Camera, Trash2, User } from 'lucide-react'
import { validateProfileUpdate } from '../../utils/authValidation'

const MAX_AVATAR_BYTES = 1.5 * 1024 * 1024 // 1.5 MB for safe localStorage demo persistence

export function ProfileForm({ user, onSave, onCancel }) {
  const [fullName, setFullName] = useState(user?.fullName || '')
  const [phone, setPhone] = useState(user?.phone || '')
  const [avatar, setAvatar] = useState(user?.avatar || null)
  const [errors, setErrors] = useState({})
  const [avatarError, setAvatarError] = useState('')
  const fileInputRef = useRef(null)

  const handleFileChange = (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      setAvatarError('Please select a valid image file (PNG, JPG, or WebP).')
      return
    }

    if (file.size > MAX_AVATAR_BYTES) {
      setAvatarError('Please choose an image smaller than 1.5 MB.')
      return
    }

    setAvatarError('')
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAvatar(reader.result)
      }
    }
    reader.readAsDataURL(file)
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const validationErrors = validateProfileUpdate({ fullName, phone })
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }
    setErrors({})
    onSave({ fullName, phone, avatar })
  }

  const inputClass = (field) =>
    `mt-1.5 h-11 w-full border bg-white px-3.5 font-sans text-[13.5px] text-charcoal placeholder:text-charcoal/40 transition-colors focus:border-deep-walnut focus:outline-none ${
      errors[field] ? 'border-deep-walnut' : 'border-charcoal/22'
    }`

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {/* Avatar Preview Upload */}
      <div className="flex flex-wrap items-center gap-5 border-b border-charcoal/10 pb-6">
        <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden border border-walnut/35 bg-beige/45 text-deep-walnut">
          {avatar ? (
            <img
              src={avatar}
              alt="Profile preview"
              className="h-full w-full object-cover"
            />
          ) : (
            <User className="h-8 w-8" strokeWidth={1.2} />
          )}
        </div>

        <div className="space-y-2">
          <p className="font-sans text-[11px] uppercase tracking-[0.18em] text-charcoal/65">
            Profile Photo <span className="text-charcoal/45">(Local Preview)</span>
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="sr-only"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex cursor-pointer items-center gap-2 border border-charcoal/25 px-4 py-2 font-sans text-[10.5px] font-medium uppercase tracking-[0.18em] text-charcoal transition-colors hover:border-charcoal hover:bg-cream"
            >
              <Camera className="h-3.5 w-3.5" strokeWidth={1.45} />
              <span>{avatar ? 'Change Photo' : 'Upload Photo'}</span>
            </button>

            {avatar && (
              <button
                type="button"
                onClick={() => {
                  setAvatar(null)
                  setAvatarError('')
                  if (fileInputRef.current) fileInputRef.current.value = ''
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 font-sans text-[11px] uppercase tracking-[0.16em] text-charcoal/60 transition-colors hover:text-deep-walnut"
              >
                <Trash2 className="h-3.5 w-3.5" strokeWidth={1.45} />
                <span>Remove</span>
              </button>
            )}
          </div>
          {avatarError && (
            <p role="alert" className="font-sans text-[11.5px] text-deep-walnut">
              {avatarError}
            </p>
          )}
        </div>
      </div>

      {/* Form Inputs */}
      <div className="grid max-w-2xl grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label
            htmlFor="edit-fullName"
            className="block font-sans text-[10.5px] font-medium uppercase tracking-[0.18em] text-charcoal/70"
          >
            Full Name *
          </label>
          <input
            id="edit-fullName"
            type="text"
            value={fullName}
            onChange={(e) => {
              setFullName(e.target.value)
              if (errors.fullName) setErrors((p) => ({ ...p, fullName: '' }))
            }}
            className={inputClass('fullName')}
          />
          {errors.fullName && (
            <p role="alert" className="mt-1.5 font-sans text-[11.5px] text-deep-walnut">
              {errors.fullName}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="edit-email"
            className="block font-sans text-[10.5px] font-medium uppercase tracking-[0.18em] text-charcoal/70"
          >
            Email Address
          </label>
          <input
            id="edit-email"
            type="email"
            value={user?.email || ''}
            disabled
            className="mt-1.5 h-11 w-full cursor-not-allowed border border-charcoal/14 bg-beige/40 px-3.5 font-sans text-[13.5px] text-charcoal/60"
          />
        </div>

        <div>
          <label
            htmlFor="edit-phone"
            className="block font-sans text-[10.5px] font-medium uppercase tracking-[0.18em] text-charcoal/70"
          >
            Mobile Number *
          </label>
          <input
            id="edit-phone"
            type="tel"
            inputMode="tel"
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value)
              if (errors.phone) setErrors((p) => ({ ...p, phone: '' }))
            }}
            className={inputClass('phone')}
          />
          {errors.phone && (
            <p role="alert" className="mt-1.5 font-sans text-[11.5px] text-deep-walnut">
              {errors.phone}
            </p>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap gap-3 pt-2">
        <button
          type="submit"
          className="cursor-pointer bg-charcoal px-7 py-3 font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-cream transition-colors duration-300 hover:bg-deep-walnut"
        >
          Save Changes
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="cursor-pointer border border-charcoal/25 px-6 py-3 font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-charcoal transition-colors hover:border-charcoal"
        >
          Cancel
        </button>
      </div>
    </form>
  )
}
