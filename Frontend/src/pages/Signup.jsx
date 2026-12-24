import signupImage from '../assets/images/cat-bedroom.jpg'
import { AuthLayout } from '../components/auth/AuthLayout'
import { SignupForm } from '../components/auth/SignupForm'

export function Signup() {
  return (
    <AuthLayout
      imageId="signup-hero"
      image={signupImage}
      imageAlt="Serene minimalist bedroom with walnut slatted headboard and warm linen"
      eyebrow="Join AUREVA"
      heading="Create Your Account"
      subtitle="Join AUREVA and discover furniture that feels like home."
    >
      <SignupForm />
    </AuthLayout>
  )
}
