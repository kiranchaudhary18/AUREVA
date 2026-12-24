const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const INDIAN_PIN_REGEX = /^[1-9][0-9]{5}$/
const INDIAN_PHONE_REGEX = /^[6-9][0-9]{9}$/

export function normalizeIndianPhone(raw) {
  const digits = String(raw || '').replace(/\D/g, '')
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2)
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return digits.slice(1)
  }
  return digits
}

/**
 * Reusable validator for both delivery and billing addresses.
 */
export function validateAddress(address) {
  const errors = {}

  if (!address.fullName?.trim() || address.fullName.trim().length < 2) {
    errors.fullName = 'Please enter a valid full name.'
  }

  if (!address.email?.trim()) {
    errors.email = 'Please enter an email address.'
  } else if (!EMAIL_REGEX.test(address.email.trim())) {
    errors.email = 'Please enter a valid email address.'
  }

  const normalizedPhone = normalizeIndianPhone(address.phone)
  if (!address.phone?.trim()) {
    errors.phone = 'Please enter a mobile number.'
  } else if (!INDIAN_PHONE_REGEX.test(normalizedPhone)) {
    errors.phone = 'Enter a valid 10-digit Indian mobile number.'
  }

  if (!address.building?.trim()) {
    errors.building = 'Please enter house, flat, or building details.'
  }

  if (!address.street?.trim()) {
    errors.street = 'Please enter street or area details.'
  }

  if (!address.city?.trim()) {
    errors.city = 'Please enter a city.'
  }

  if (!address.state?.trim()) {
    errors.state = 'Please select or enter a state.'
  }

  const pin = String(address.pinCode || '').trim()
  if (!pin) {
    errors.pinCode = 'Please enter a PIN code.'
  } else if (!INDIAN_PIN_REGEX.test(pin)) {
    errors.pinCode = 'Enter a valid 6-digit Indian PIN code.'
  }

  if (!address.country?.trim()) {
    errors.country = 'Please enter a country.'
  }

  return errors
}

export function generateDemoOrderReference() {
  const year = new Date().getFullYear()
  const randomSuffix = Math.floor(10000 + Math.random() * 90000)
  return `AUR-${year}-${randomSuffix}`
}
