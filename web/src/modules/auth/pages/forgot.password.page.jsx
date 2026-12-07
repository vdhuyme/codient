import { useState } from 'react'
import { Mail, ArrowRight, ChevronLeft, KeyRound, MailCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { FORGOT_PASSWORD_SCHEMA } from '../schema/forgot.password.schema'

const ForgotPasswordPage = () => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { isValid, errors }
  } = useForm({
    resolver: zodResolver(FORGOT_PASSWORD_SCHEMA)
  })

  const [isSubmitted, setIsSubmitted] = useState(false)

  const onSubmit = async () => {
    toast.error('This feature is under development')
    return
  }

  return (
    <div className="bg-background flex min-h-svh flex-col items-center justify-center gap-6 p-6 md:p-10">
      <div className="w-full max-w-md">
        <Button variant="link" asChild className="px-0">
          <Link to="/login">
            <ChevronLeft data-icon="inline-start" />
            Back to Login
          </Link>
        </Button>
      </div>

      <Card className="w-full max-w-md">
        <CardHeader className="justify-items-center text-center">
          <div className="bg-primary/10 text-primary flex size-16 items-center justify-center rounded-full">
            <KeyRound className="size-8" />
          </div>
          <CardTitle className="text-3xl font-bold">Forgot Password</CardTitle>
          <CardDescription>
            {isSubmitted ? 'Check your email for reset instructions' : "Enter your email and we'll send you a link to reset your password"}
          </CardDescription>
        </CardHeader>

        <CardContent>
          {!isSubmitted ? (
            <form onSubmit={handleSubmit(onSubmit)}>
              <FieldGroup>
                <Field data-invalid={!!errors.email}>
                  <FieldLabel htmlFor="email">Email</FieldLabel>
                  <InputGroup>
                    <InputGroupInput
                      id="email"
                      type="text"
                      placeholder="johndoe@example.com"
                      autoFocus
                      tabIndex={1}
                      aria-invalid={!!errors.email}
                      {...register('email')}
                    />
                    <InputGroupAddon>
                      <Mail />
                    </InputGroupAddon>
                  </InputGroup>
                  <FieldError errors={[errors.email]} />
                </Field>

                <Field>
                  <Button disabled={!isValid} type="submit">
                    Send Reset Link
                    <ArrowRight data-icon="inline-end" />
                  </Button>
                </Field>
              </FieldGroup>
            </form>
          ) : (
            <Alert>
              <MailCheck />
              <AlertTitle>Check Your Email</AlertTitle>
              <AlertDescription>
                <p>We&apos;ve sent a password reset link to your email</p>
                <p>
                  Didn&apos;t receive the email? Check your spam folder or{' '}
                  <Button
                    variant="link"
                    className="h-auto p-0"
                    onClick={() => {
                      setIsSubmitted(false)
                      reset()
                    }}
                  >
                    try again
                  </Button>
                </p>
              </AlertDescription>
            </Alert>
          )}
        </CardContent>

        <CardFooter className="justify-center">
          <p className="text-muted-foreground text-sm">
            Remember your password?{' '}
            <Link to="/login" className="text-primary font-medium hover:underline">
              Back to login
            </Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  )
}

export default ForgotPasswordPage
