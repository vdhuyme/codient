import { useState } from 'react'
import { User, Lock, Phone, Mail, Save, EyeOff, Eye } from 'lucide-react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { PROFILE_SCHEMA, PASSWORD_SCHEMA } from '../schema/profile.schema'
import { toast } from 'sonner'
import { format, parseISO } from 'date-fns'

import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert'
import { Field, FieldGroup, FieldLabel, FieldDescription, FieldError } from '@/components/ui/field'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@/components/ui/input-group'
import { Separator } from '@/components/ui/separator'
import { Spinner } from '@/components/ui/spinner'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import FileUpload from '@/components/ui/file-upload'
import DateInput from '@/components/ui/date-input'
import { useAuthorizeStore } from '@/stores/authorize.store'
import { changePassword, updateProfile } from '@/api/auth'

const tabs = [
  {
    id: 'personal',
    label: 'Personal Information',
    icon: User,
    description: 'Update your personal details'
  },
  {
    id: 'password',
    label: 'Change Password',
    icon: Lock,
    description: 'Update your account password'
  }
]

const RequiredMark = () => <span className="text-destructive">*</span>

const ProfilePage = () => {
  const [activeTab, setActiveTab] = useState('personal')
  const user = useAuthorizeStore((s) => s.user)

  const {
    handleSubmit: handleSubmitProfile,
    control: profileControl,
    formState: { isSubmitting: isProfileSubmitting }
  } = useForm({
    resolver: zodResolver(PROFILE_SCHEMA),
    defaultValues: {
      name: user?.name || '',
      phoneNumber: user?.phoneNumber || '',
      dob: user?.dob || '',
      avatar: user?.avatar || ''
    },
    mode: 'onChange'
  })

  const {
    handleSubmit: handleSubmitPassword,
    control: passwordControl,
    formState: { isSubmitting: isPasswordSubmitting },
    reset: resetPassword
  } = useForm({
    resolver: zodResolver(PASSWORD_SCHEMA),
    defaultValues: {
      oldPassword: '',
      newPassword: '',
      confirmationPassword: ''
    },
    mode: 'onChange'
  })

  const handleUpdateProfile = async (data) => {
    try {
      const date = typeof data.dob === 'string' && data.dob ? parseISO(data.dob.slice(0, 10)) : data.dob
      const formattedDob = date ? format(date, 'yyyy-MM-dd') : null
      const payload = { ...data, dob: formattedDob }
      await updateProfile(payload)
      toast.success('Profile updated successfully')
    } catch (error) {
      toast.error(error.message || 'Failed to update profile')
    }
  }

  const handleChangePassword = async (data) => {
    try {
      await changePassword({
        oldPassword: data.oldPassword,
        newPassword: data.newPassword
      })
      resetPassword()
      toast.success('Password changed successfully')
    } catch (error) {
      toast.error(error.message || 'Failed to change password')
    }
  }

  const renderPersonalInfoTab = () => (
    <form onSubmit={handleSubmitProfile(handleUpdateProfile)} className="flex flex-col gap-8">
      <div className="flex flex-col items-center gap-4 sm:flex-row sm:gap-6">
        <Controller
          name="avatar"
          control={profileControl}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid} className="w-full sm:w-64 sm:shrink-0">
              <FieldLabel>Avatar</FieldLabel>
              <FileUpload value={field.value} onChange={field.onChange} placeholder="Upload avatar image" />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <div className="text-center sm:text-left">
          <h3 className="text-lg font-semibold">{user?.name}</h3>
          <p className="text-muted-foreground">{user?.email}</p>
          <p className="text-primary mt-2 text-sm">Click on avatar to change photo</p>
        </div>
      </div>

      <FieldGroup className="grid gap-6 sm:grid-cols-2">
        <Controller
          name="name"
          control={profileControl}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="profile-name">
                Full Name <RequiredMark />
              </FieldLabel>
              <InputGroup>
                <InputGroupInput {...field} id="profile-name" placeholder="Enter your full name" aria-invalid={fieldState.invalid} />
                <InputGroupAddon>
                  <User />
                </InputGroupAddon>
              </InputGroup>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Field data-disabled>
          <FieldLabel htmlFor="profile-email">Email Address</FieldLabel>
          <InputGroup>
            <InputGroupInput id="profile-email" value={user?.email ?? ''} disabled readOnly />
            <InputGroupAddon>
              <Mail />
            </InputGroupAddon>
          </InputGroup>
          <FieldDescription>Email cannot be changed</FieldDescription>
        </Field>

        <Controller
          name="phoneNumber"
          control={profileControl}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="profile-phone">Phone Number</FieldLabel>
              <InputGroup>
                <InputGroupInput {...field} id="profile-phone" placeholder="Enter your phone number" aria-invalid={fieldState.invalid} />
                <InputGroupAddon>
                  <Phone />
                </InputGroupAddon>
              </InputGroup>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          name="dob"
          control={profileControl}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel>Date of Birth</FieldLabel>
              <DateInput
                min="2000-01-01"
                max={new Date().toISOString().split('T')[0]}
                placeholder="Enter your date of birth"
                value={field.value}
                onChange={(e) => field.onChange(e.target.value)}
                error={fieldState.invalid}
                aria-invalid={fieldState.invalid}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </FieldGroup>

      <Separator />

      <div className="flex justify-end">
        <Button type="submit" disabled={isProfileSubmitting} className="min-w-[120px]">
          {isProfileSubmitting ? <Spinner data-icon="inline-start" /> : <Save data-icon="inline-start" />}
          Save Changes
        </Button>
      </div>
    </form>
  )

  const renderPasswordTab = () => (
    <form onSubmit={handleSubmitPassword(handleChangePassword)} className="flex flex-col gap-6">
      <Alert>
        <Lock />
        <AlertTitle>Password Security</AlertTitle>
        <AlertDescription>
          Choose a strong password with at least 8 characters, including uppercase, lowercase, numbers, and symbols.
        </AlertDescription>
      </Alert>

      <FieldGroup>
        {[
          { name: 'oldPassword', label: 'Current Password', placeholder: 'Enter your current password', autoComplete: 'current-password' },
          { name: 'newPassword', label: 'New Password', placeholder: 'Enter your new password', autoComplete: 'new-password' },
          { name: 'confirmationPassword', label: 'Confirm Password', placeholder: 'Confirm your new password', autoComplete: 'new-password' }
        ].map(({ name, label, placeholder, autoComplete }) => (
          <Controller
            key={name}
            name={name}
            control={passwordControl}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={`password-${name}`}>
                  {label} <RequiredMark />
                </FieldLabel>
                <PasswordInput
                  {...field}
                  id={`password-${name}`}
                  placeholder={placeholder}
                  autoComplete={autoComplete}
                  aria-invalid={fieldState.invalid}
                />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
        ))}
      </FieldGroup>

      <Separator />

      <div className="flex justify-end">
        <Button type="submit" disabled={isPasswordSubmitting} className="min-w-[140px]">
          {isPasswordSubmitting ? <Spinner data-icon="inline-start" /> : <Lock data-icon="inline-start" />}
          Change Password
        </Button>
      </div>
    </form>
  )

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold">Profile Settings</h1>
        <p className="text-muted-foreground mt-2">Manage your account settings and preferences</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} orientation="vertical" className="grid grid-cols-1 gap-8 lg:grid-cols-4">
        <TabsList className="flex h-fit w-full flex-col gap-2 bg-transparent p-0 lg:col-span-1">
          {tabs.map((tab) => {
            const Icon = tab.icon
            return (
              <TabsTrigger
                key={`tab-${tab.id}`}
                value={tab.id}
                className="bg-card border-border hover:bg-accent data-[state=active]:border-primary data-[state=active]:bg-primary/10 h-auto w-full justify-start gap-3 rounded-lg border p-4 text-left whitespace-normal"
              >
                <Icon />
                <div>
                  <div className="font-medium">{tab.label}</div>
                  <div className="text-muted-foreground text-sm font-normal">{tab.description}</div>
                </div>
              </TabsTrigger>
            )
          })}
        </TabsList>

        <TabsContent value="personal" className="lg:col-span-3">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl">
                <User className="text-primary size-5" />
                Personal Information
              </CardTitle>
              <CardDescription>Update your personal details and profile picture</CardDescription>
            </CardHeader>
            <CardContent>{renderPersonalInfoTab()}</CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="password" className="lg:col-span-3">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl">
                <Lock className="text-primary size-5" />
                Change Password
              </CardTitle>
              <CardDescription>Update your account password for better security</CardDescription>
            </CardHeader>
            <CardContent>{renderPasswordTab()}</CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

const PasswordInput = (props) => {
  const [showPassword, setShowPassword] = useState(false)

  return (
    <InputGroup>
      <InputGroupInput type={showPassword ? 'text' : 'password'} {...props} />
      <InputGroupAddon>
        <Lock />
      </InputGroupAddon>
      <InputGroupAddon align="inline-end">
        <InputGroupButton size="icon-xs" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(!showPassword)}>
          {showPassword ? <EyeOff /> : <Eye />}
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  )
}

export default ProfilePage
