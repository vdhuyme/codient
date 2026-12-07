import { Github, Linkedin, Mail, Phone, MapPin, ChevronLeft } from 'lucide-react'
import avatar from '@/assets/profile.png'
import { Link } from 'react-router-dom'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import ImageGallery from '@/components/ui/image-gallery'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'

const ResumePage = () => {
  return (
    <div className="bg-background min-h-svh">
      <div className="container mx-auto flex max-w-4xl flex-col gap-12 px-4 py-12">
        <div>
          <Button variant="link" asChild className="px-0">
            <Link to="/">
              <ChevronLeft data-icon="inline-start" />
              Back to Home
            </Link>
          </Button>
        </div>

        <header className="flex flex-col gap-8">
          <div className="flex flex-col-reverse items-start justify-between gap-8 md:flex-row md:items-center">
            <div className="flex flex-1 flex-col gap-4">
              <div className="flex flex-col gap-2">
                <h1 className="text-foreground text-4xl font-bold">Vo Duc Huy</h1>
                <h2 className="text-primary text-xl font-medium">Software Engineer</h2>
              </div>

              <p className="text-muted-foreground max-w-2xl">
                I am dedicated to advancing my expertise and contributing to the development of high-performing, scalable solutions. I value
                collaboration and am committed to delivering impactful products that drive meaningful results.
              </p>

              <div className="flex flex-wrap gap-6">
                <ContactItem icon={<Mail className="size-4" />} value="mailto:vdhuy.official@gmail.com" />
                <ContactItem icon={<Phone className="size-4" />} value="tel:+84962785101" />
                <ContactItem icon={<MapPin className="size-4" />} value="Can Tho City, Vietnam" />
              </div>
            </div>

            <div className="flex flex-col items-center gap-4">
              <ImageGallery>
                <Avatar className="size-36 border">
                  <AvatarImage src={avatar} alt="Vo Duc Huy" className="object-cover" />
                  <AvatarFallback>VH</AvatarFallback>
                </Avatar>
              </ImageGallery>

              <div className="flex gap-3">
                <SocialLink icon={<Github />} label="GitHub" href="https://github.com/vdhuyme" />
                <SocialLink icon={<Linkedin />} label="LinkedIn" href="https://www.linkedin.com/in/vdhme" />
                <SocialLink icon={<Mail />} label="Email" href="mailto:vdhuy.official@gmail.com" />
              </div>
            </div>
          </div>
          <Separator />
        </header>

        <div className="flex flex-col gap-12">
          <Section title="Work Experience">
            <div className="flex flex-col gap-8">
              <ExperienceItem
                title="Software Engineer"
                company="CAN THO WATER SUPPLY - SEWERAGE JOINT STOCK COMPANY"
                period="03/2025 - Present"
                location="On site / Can Tho City, Vietnam"
                description="Build and maintain full-stack and geospatial systems with C#/.NET, Python FastAPI, and TypeScript (NestJS, Next.js). Focused on scalable backend services, AI-powered search with RAG and graph-based retrieval, and data visualization."
                techStack={['C#', '.NET', 'Python', 'FastAPI', 'TypeScript', 'NestJS', 'Next.js', 'RAG', 'Graph', 'MSSQL', 'MongoDB', 'Redis', 'WebGIS']}
                achievements={[
                  'Designed and built backend services with C# (.NET) and Python (FastAPI), and TypeScript services with NestJS for internal and external system integration',
                  'Developed frontend applications with Next.js and TypeScript, consuming REST APIs for dashboards and data visualization',
                  'Built RAG pipelines (embedding, retrieval, LLM generation) to power semantic search and knowledge retrieval over internal documents',
                  'Designed graph-based data models and retrieval (Graph RAG) to link related entities and improve answer context for complex queries',
                  'Worked with relational and NoSQL databases (MSSQL, MongoDB, Redis), focusing on data modeling and query optimization',
                  'Built WebGIS backend services for spatial data processing, tile serving, and map API endpoints'
                ]}
              />

              <ExperienceItem
                title="NodeJs Backend Developer"
                company="KATEC TECHNOLOGY JOIN STOCK COMPANY"
                period="03/2024 - 04/2025"
                location="On site / Can Tho City, Vietnam"
                description="Contributed to the full-stack development of scalable web applications using modern JavaScript technologies. Focused on designing robust backend services, optimizing API performance, and delivering responsive frontend experiences."
                techStack={[
                  'Node.js',
                  'Express.js',
                  'MySQL',
                  'MongoDB',
                  'WebSocket',
                  'Firebase',
                  'JWT',
                  'Redis',
                  'Docker',
                  'React.js',
                  'Payment gateways'
                ]}
                achievements={[
                  'Designed and developed scalable backend services using Node.js, Express.js, and MySQL',
                  'Architected and optimized RESTful APIs integrated with MySQL and MongoDB for mobile and web platforms',
                  'Implemented real-time communication using WebSocket for chat and notification systems',
                  'Integrated Firebase services for push notifications and backend event handling',
                  'Built secure authentication and authorization systems using JWT and role-based access control',
                  'Applied Redis and in-memory caching strategies to reduce latency and improve API performance',
                  'Containerized backend services using Docker for consistent development and deployment environments',
                  'Integrated multiple payment gateways (e.g., VietinBank, HDBank, VNPay) with transaction validation and error handling',
                  'Integrated and maintained e-invoicing systems in compliance with Vietnamese government regulations, including successful implementation with Viettel and VNPT platforms',
                  'Collaborated with frontend teams to deliver reliable, secure, and performant systems',
                  'Conducted code reviews, wrote technical documentation, and enforced backend coding standards and best practices'
                ]}
              />

              <ExperienceItem
                title="Freelance Full-Stack Developer"
                company="Self-employed"
                period="2023 - Present"
                location="Remote / Can Tho City, Vietnam"
                description="Worked independently with clients to design, develop, and deploy full-stack web applications using Laravel, React.js, and MySQL. Delivered user-centric solutions with a strong focus on performance, scalability, and usability."
                techStack={['Laravel', 'Inertia.js', 'React.js', 'Tailwind CSS', 'MySQL', 'Git', 'CI/CD']}
                achievements={[
                  'Built and maintained full-stack web applications using Laravel, Inertia.js, and React, enabling seamless server-driven SPA architecture',
                  'Designed interactive and responsive frontend with React.js and Tailwind CSS, following component-based best practices',
                  'Implemented authentication, form validation, and flash messaging using Laravel’s backend logic and Inertia-based frontend rendering',
                  'Deployed and maintained applications on shared and VPS hosting environments with Git-based CI/CD pipelines'
                ]}
              />

              <ExperienceItem
                title="Intern/Fresher"
                company="ARCHI ELITE TECHNOLOGY JOINT STOCK COMPANY"
                period="05/2023 - 07/2023"
                location="On site / Ho Chi Minh City, Vietnam"
                description="Developed and maintained web applications using the Laravel PHP framework with a focus on clean architecture and maintainability. Collaborated with cross-functional teams to deliver responsive and performant solutions."
                techStack={['Laravel', 'MySQL', 'Botble CMS', 'Git']}
                achievements={[
                  'Developed and maintained backend services using Laravel, focusing on scalability, maintainability, and security',
                  'Designed and optimized MySQL database schemas for high-performance data access and consistency',
                  'Integrated and extended Botble CMS to support custom content workflows and admin features'
                ]}
              />
            </div>
          </Section>

          <Section title="Skills">
            <div className="flex flex-col gap-6">
              <SkillCategory
                title="Backend Development"
                skills={[
                  { name: 'Node.js' },
                  { name: 'Express' },
                  { name: 'DotNET' },
                  { name: 'Python' },
                  { name: 'FastAPI' },
                  { name: 'PHP' },
                  { name: 'Laravel' },
                  { name: 'RESTful APIs' },
                  { name: 'MongoDB' },
                  { name: 'PostgreSQL' },
                  { name: 'SQL Server' }
                ]}
              />

              <SkillCategory
                title="Frontend Development"
                skills={[
                  { name: 'React' },
                  { name: 'Vue.js' },
                  { name: 'JavaScript/TypeScript' },
                  { name: 'HTML/CSS' },
                  { name: 'Tailwind CSS' },
                  { name: 'Bootstrap 5' }
                ]}
              />

              <SkillCategory title="Tools" skills={[{ name: 'Git/GitHub' }, { name: 'Docker' }, { name: 'Redis' }, { name: 'Ngnix' }]} />

              <div className="flex flex-col gap-3">
                <h3 className="text-foreground text-lg font-medium">Additional Skills</h3>
                <div className="flex flex-wrap gap-2">
                  {['Swagger', 'GitHub Actions', 'VPS', 'Hosting', 'OpenAI API', 'LangChain', 'RAG (Retrieval-Augmented Generation)'].map((skill) => (
                    <Badge key={skill} variant="outline" className="text-sm">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </Section>

          <Section title="Education">
            <EducationItem
              degree="Information Technology Engineers"
              institution="Can Tho University"
              period="09/2019 - 05/2024"
              location="Can tho City, Vietnam"
              description="Graduated with honors in Software Engineering, specializing in web technologies and algorithm design. Achieved a GPA of 3.24."
              courses={['Data Structures and Algorithms', 'Object-Oriented Programming', 'Database Systems', 'Web Development']}
            />
          </Section>

          <Section title="Languages">
            <div className="text-muted-foreground flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="text-foreground text-lg">Vietnamese</span>
                <span className="text-primary text-sm font-medium">Native</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-foreground text-lg">English</span>
                <span className="text-primary text-sm font-medium">TOEIC 600 (01/2024 - 01/2026)</span>
              </div>
            </div>
          </Section>
        </div>
      </div>
    </div>
  )
}

const ContactItem = ({ icon, value }) => {
  const renderValue = () => {
    if (typeof value !== 'string') return value

    if (value.startsWith('mailto:')) {
      return (
        <a href={value} className="hover:underline">
          {value.replace('mailto:', '')}
        </a>
      )
    }

    if (value.startsWith('tel:')) {
      return (
        <a href={value} className="hover:underline">
          {value.replace('tel:', '')}
        </a>
      )
    }

    if (value.startsWith('http://') || value.startsWith('https://')) {
      return (
        <a href={value} target="_blank" rel="noopener noreferrer" className="hover:underline">
          {value}
        </a>
      )
    }

    return <span>{value}</span>
  }

  return (
    <div className="text-muted-foreground flex items-center gap-2">
      <span className="text-primary">{icon}</span>
      {renderValue()}
    </div>
  )
}

const SocialLink = ({ icon, label, href }) => (
  <Button variant="outline" size="icon" className="rounded-full" asChild>
    <a href={href} aria-label={label}>
      {icon}
    </a>
  </Button>
)

const Section = ({ title, children }) => (
  <section className="flex flex-col gap-6">
    <h2 className="text-foreground text-2xl font-bold">{title}</h2>
    {children}
    <Separator />
  </section>
)

const ExperienceItem = ({ title, company, period, location, description, achievements, techStack }) => (
  <div className="border-primary/20 flex flex-col gap-4 border-l-2 pl-4">
    <div className="flex flex-col gap-2 md:flex-row md:items-baseline md:justify-between">
      <div>
        <h3 className="text-foreground text-xl font-medium">{title}</h3>
        <div className="text-primary">{company}</div>
      </div>

      <div className="text-start md:text-end">
        <div className="text-muted-foreground text-sm">{period}</div>
        <div className="text-muted-foreground text-xs">{location}</div>
      </div>
    </div>

    <p className="text-muted-foreground">{description}</p>

    {techStack && techStack.length > 0 && (
      <div className="flex flex-col gap-3">
        <h4 className="text-foreground text-sm font-medium">Tech Stack:</h4>
        <div className="flex flex-wrap gap-2">
          {techStack.map((tech, index) => (
            <Badge key={`skill-${tech}-${index}`} variant="outline" className="text-sm">
              {tech}
            </Badge>
          ))}
        </div>
      </div>
    )}

    <div className="flex flex-col gap-3">
      <h4 className="text-foreground text-sm font-medium">Key Achievements:</h4>
      <ul className="text-muted-foreground flex flex-col gap-2">
        {achievements.map((achievement, index) => (
          <li key={index} className="flex items-start gap-2">
            <span className="text-primary">•</span>
            <span>{achievement}</span>
          </li>
        ))}
      </ul>
    </div>
  </div>
)

const SkillCategory = ({ title, skills }) => (
  <div className="flex flex-col gap-3">
    <h3 className="text-foreground text-lg font-medium">{title}</h3>
    <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-3">
      {skills.map((skill, index) => (
        <div key={index} className="text-muted-foreground">
          {skill.name}
        </div>
      ))}
    </div>
  </div>
)

const EducationItem = ({ degree, institution, period, location, description, courses }) => (
  <div className="border-primary/20 flex flex-col gap-3 border-l-2 pl-4">
    <div className="flex flex-wrap items-baseline justify-between gap-2">
      <div>
        <h3 className="text-foreground text-xl font-medium">{degree}</h3>
        <div className="text-primary">{institution}</div>
      </div>
      <div className="text-right">
        <div className="text-muted-foreground text-sm">{period}</div>
        <div className="text-muted-foreground text-xs">{location}</div>
      </div>
    </div>
    <p className="text-muted-foreground">{description}</p>
    <div className="flex flex-col gap-2">
      <h4 className="text-foreground text-sm font-medium">Relevant Courses:</h4>
      <div className="flex flex-wrap gap-2">
        {courses.map((course, index) => (
          <Badge key={index} variant="outline" className="text-sm">
            {course}
          </Badge>
        ))}
      </div>
    </div>
  </div>
)

export default ResumePage
