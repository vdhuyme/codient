import { zodResolver } from '@hookform/resolvers/zod'
import { Mail, User, Lock, Eye, EyeOff, ArrowRight, ChevronLeft, UserPlus } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldSeparator } from '@/components/ui/field'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@/components/ui/input-group'
import { Spinner } from '@/components/ui/spinner'
import GoogleOAuth2 from './google.oauth2'
import { REGISTER_SCHEMA } from '../schema/register.schema'
import { register as registerAccount } from '@/api/auth'
import { useAuthStore } from '@/stores/auth.store'

const RegisterPage = () => {
  const {
    register,
    handleSubmit,
    formState: { isValid, errors }
  } = useForm({
    resolver: zodResolver(REGISTER_SCHEMA)
  })

  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [allowCondition, setAllowCondition] = useState(true)
  const navigate = useNavigate()
  const setAuthToken = useAuthStore((s) => s.setAuthToken)

  const onSubmit = async (data) => {
    setIsLoading(true)
    try {
      const { accessToken, refreshToken } = await registerAccount(data)
      setAuthToken({ accessToken, refreshToken })
      navigate('/')
    } catch (error) {
      toast.error(error?.data?.message || 'An error occurred during register')
      console.error('Fail to register:', error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="bg-background flex min-h-svh flex-col items-center justify-center gap-6 p-6 md:p-10">
      <div className="w-full max-w-4xl">
        <Button variant="link" asChild className="px-0">
          <Link to="/">
            <ChevronLeft data-icon="inline-start" />
            Back to Home
          </Link>
        </Button>
      </div>

      <Card className="w-full max-w-4xl overflow-hidden p-0">
        <CardContent className="grid p-0 md:grid-cols-2">
          <form onSubmit={handleSubmit(onSubmit)} className="p-6 md:p-8">
            <FieldGroup>
              <div className="flex flex-col gap-2">
                <h1 className="text-foreground text-3xl font-bold">Create an Account</h1>
                <p className="text-muted-foreground">Join our community and get started today</p>
              </div>

              <Field data-invalid={!!errors.name}>
                <FieldLabel htmlFor="name">Full name</FieldLabel>
                <InputGroup>
                  <InputGroupInput
                    id="name"
                    type="text"
                    placeholder="John Doe"
                    autoFocus
                    tabIndex={1}
                    aria-invalid={!!errors.name}
                    {...register('name')}
                  />
                  <InputGroupAddon>
                    <User />
                  </InputGroupAddon>
                </InputGroup>
                <FieldError errors={[errors.name]} />
              </Field>

              <Field data-invalid={!!errors.email}>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <InputGroup>
                  <InputGroupInput
                    id="email"
                    type="text"
                    placeholder="johndoe@example.com"
                    tabIndex={2}
                    aria-invalid={!!errors.email}
                    {...register('email')}
                  />
                  <InputGroupAddon>
                    <Mail />
                  </InputGroupAddon>
                </InputGroup>
                <FieldError errors={[errors.email]} />
              </Field>

              <Field data-invalid={!!errors.password}>
                <FieldLabel htmlFor="password">Password</FieldLabel>
                <InputGroup>
                  <InputGroupInput
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    tabIndex={3}
                    aria-invalid={!!errors.password}
                    {...register('password')}
                  />
                  <InputGroupAddon>
                    <Lock />
                  </InputGroupAddon>
                  <InputGroupAddon align="inline-end">
                    <InputGroupButton
                      size="icon-xs"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      onClick={() => setShowPassword((value) => !value)}
                    >
                      {showPassword ? <EyeOff /> : <Eye />}
                    </InputGroupButton>
                  </InputGroupAddon>
                </InputGroup>
                <FieldDescription>Password must be at least 8 characters long and include a number and a special character.</FieldDescription>
                <FieldError errors={[errors.password]} />
              </Field>

              <Field orientation="horizontal">
                <Checkbox
                  id="terms"
                  name="terms"
                  tabIndex={4}
                  required
                  checked={allowCondition}
                  onCheckedChange={(checked) => setAllowCondition(checked === true)}
                />
                <FieldLabel htmlFor="terms" className="font-normal">
                  <span>
                    I agree to the{' '}
                    <Link to="/terms" className="text-primary hover:underline">
                      Terms of Service
                    </Link>{' '}
                    and{' '}
                    <Link to="/privacy" className="text-primary hover:underline">
                      Privacy Policy
                    </Link>
                  </span>
                </FieldLabel>
              </Field>

              <Field>
                <Button tabIndex={5} type="submit" disabled={isLoading || !allowCondition || !isValid}>
                  {isLoading && <Spinner data-icon="inline-start" />}
                  Create Account
                  {!isLoading && <ArrowRight data-icon="inline-end" />}
                </Button>
              </Field>

              <FieldSeparator className="*:data-[slot=field-separator-content]:bg-card">Or sign in with</FieldSeparator>

              <Field>
                <GoogleOAuth2 />
              </Field>
            </FieldGroup>
          </form>

          <div className="bg-muted hidden flex-col items-center justify-center gap-8 p-12 md:flex">
            <div className="flex flex-col items-center gap-4 text-center">
              <div className="bg-primary/10 text-primary flex size-16 items-center justify-center rounded-full">
                <UserPlus className="size-8" />
              </div>
              <h2 className="text-foreground text-2xl font-bold">Join Our Community</h2>
              <p className="text-muted-foreground">Create an account to access exclusive features and personalized content.</p>
            </div>

            <p className="text-muted-foreground text-center text-sm">We value your privacy and are committed to protecting your personal data.</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default RegisterPage
