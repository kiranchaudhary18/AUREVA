import loginImage from '../assets/images/inspiration-living.jpg'
import { AuthLayout } from '../components/auth/AuthLayout'
import { LoginForm } from '../components/auth/LoginForm'

export function Login() {
  return (
    <AuthLayout
      imageId="login-hero"
      image={loginImage}
      imageAlt="Sunlit minimalist living room framed by a plaster archway"
      eyebrow="Client Sign In"
      heading="Welcome Back"
      subtitle="Sign in to continue your AUREVA experience."
    >
      <LoginForm />
    </AuthLayout>
  )
}
