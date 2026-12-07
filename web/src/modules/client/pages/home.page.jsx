import { Github, Twitter, Facebook, Instagram, FileText, ExternalLink, FolderCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import avatar from '@/assets/profile.png'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import ImageGallery from '@/components/ui/image-gallery'
import { Button } from '@/components/ui/button'

const SOCIAL_LINKS = [
  { icon: FileText, label: 'Resume', href: '/resume' },
  { icon: Github, label: 'GitHub', href: 'https://github.com/vdhuyme' },
  { icon: Twitter, label: 'Twitter', href: 'https://x.com/vdh_me' },
  { icon: Facebook, label: 'Facebook', href: 'https://www.facebook.com/vdhuy.me' },
  { icon: Instagram, label: 'Instagram', href: 'https://www.instagram.com/vd.huy' }
]

const HomePage = () => {
  return (
    <div className="bg-background relative min-h-svh">
      <div className="container mx-auto flex min-h-svh flex-col items-center justify-center gap-10 px-4 py-20 md:flex-row md:justify-between md:gap-12 lg:px-8">
        <div className="md:flex md:w-2/5 md:justify-center">
          <ImageGallery>
            <Avatar className="size-48 border md:size-72">
              <AvatarImage src={avatar} alt="Vo Duc Huy" className="object-cover" />
              <AvatarFallback>VH</AvatarFallback>
            </Avatar>
          </ImageGallery>
        </div>

        <div className="flex flex-col gap-6 text-center md:w-3/5 md:text-left">
          <div>
            <h2 className="text-primary text-lg font-light tracking-wide">
              Hi, I&apos;m{' '}
              <span role="img" aria-label="wave">
                👋
              </span>
            </h2>
            <h1 className="text-foreground text-5xl font-bold tracking-tight md:text-6xl lg:text-7xl">Vo Duc Huy</h1>
          </div>

          <h3 className="text-foreground text-xl font-medium">
            I&apos;m a{' '}
            <span className="text-primary decoration-primary/30 font-semibold underline decoration-4 underline-offset-4">Software Engineer</span>
          </h3>

          <div className="text-muted-foreground flex flex-col gap-4 text-lg">
            <p className="leading-relaxed">
              I specialize in building robust web applications with a focus on backend systems — leveraging Node.js, TypeScript, and modern
              frameworks.
            </p>
            <p className="leading-relaxed">
              Passionate about scalable architecture, clean APIs, and developer experience. Always eager to learn and bring real value through code.
            </p>
          </div>

          <div className="mt-4 flex flex-wrap justify-center gap-3 md:justify-start">
            {SOCIAL_LINKS.map((social) => (
              <SocialButton key={social.label} {...social} />
            ))}
          </div>

          <div className="mt-4 flex flex-col justify-center gap-4 sm:flex-row md:justify-start">
            <Button asChild>
              <Link to="/posts">
                Read My Thoughts
                <ExternalLink data-icon="inline-end" />
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link to="/projects">
                Things I’ve Built
                <FolderCheck data-icon="inline-end" />
              </Link>
            </Button>
          </div>
        </div>
      </div>

      <footer className="text-muted-foreground text-center text-sm md:pointer-events-auto md:fixed md:bottom-0 md:left-0 md:z-[9999] md:w-full">
        <p>
          Built by{' '}
          <Link to="/admin/stats" className="hover:text-primary relative z-10 font-medium transition-colors">
            Vo Duc Huy
          </Link>
          — &copy; {new Date().getFullYear()} All rights reserved.
        </p>
      </footer>
    </div>
  )
}

const SocialButton = ({ icon: Icon, label, href }) => {
  const isExternal = href?.startsWith('http')

  return (
    <Button variant="outline" className="rounded-full" asChild>
      {isExternal ? (
        <a href={href} target="_blank" rel="noopener noreferrer">
          <Icon data-icon="inline-start" />
          {label}
        </a>
      ) : (
        <Link to={href}>
          <Icon data-icon="inline-start" />
          {label}
        </Link>
      )}
    </Button>
  )
}

export default HomePage
