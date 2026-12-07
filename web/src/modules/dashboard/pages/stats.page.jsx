import { useMemo, useState } from 'react'
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from '@/components/ui/card'
import { Users, Eye } from 'lucide-react'
import { ComposableMap, Geographies, Geography, ZoomableGroup } from 'react-simple-maps'
import { Tooltip } from 'react-tooltip'
import { format, startOfYear } from 'date-fns'
import { useGA4s } from '@/hooks/use.stats'
import DateInput from '@/components/ui/date-input'
import { Field, FieldLabel } from '@/components/ui/field'

const geoUrl = 'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json'

const StatsPage = () => {
  const [dateRange, setDateRange] = useState({
    from: format(startOfYear(new Date()), 'yyyy-MM-dd'),
    to: format(new Date(), 'yyyy-MM-dd')
  })

  const ga4Params = useMemo(
    () => ({
      startAt: dateRange.from,
      endAt: dateRange.to
    }),
    [dateRange]
  )

  const { data: stats = [] } = useGA4s(ga4Params)
  const data = stats.map((stat) => {
    if (stat.country === 'United States') {
      return { ...stat, country: 'United States of America' }
    }
    return stat
  })

  const totalActiveUsers = data.reduce((sum, stat) => sum + stat.activeUsers, 0)
  const totalPageViews = data.reduce((sum, stat) => sum + stat.pageViews, 0)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Analytics Dashboard</h1>
          <p className="text-muted-foreground mt-2">View your website analytics and statistics</p>
        </div>

        <div className="grid w-full grid-cols-1 gap-2 sm:w-auto sm:grid-cols-2">
          <Field className="sm:w-44">
            <FieldLabel>From</FieldLabel>
            <DateInput
              min="2019-01-01"
              max={dateRange.to}
              value={dateRange.from}
              onChange={(e) => setDateRange((prev) => ({ ...prev, from: e.target.value }))}
            />
          </Field>
          <Field className="sm:w-44">
            <FieldLabel>To</FieldLabel>
            <DateInput
              min={dateRange.from}
              max={format(new Date(), 'yyyy-MM-dd')}
              value={dateRange.to}
              onChange={(e) => setDateRange((prev) => ({ ...prev, to: e.target.value }))}
            />
          </Field>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {[
          { label: 'Total Active Users', value: totalActiveUsers, icon: Users },
          { label: 'Total Page Views', value: totalPageViews, icon: Eye }
        ].map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.label}>
              <CardContent className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm font-medium">{stat.label}</p>
                  <p className="mt-1 text-2xl font-bold">{stat.value}</p>
                </div>
                <div className="bg-primary/10 flex size-12 items-center justify-center rounded-lg">
                  <Icon className="text-primary size-6" />
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>User Distribution</CardTitle>
          <CardDescription>View user distribution across countries</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="relative w-full pb-[60%]">
            <div className="absolute inset-0">
              <ComposableMap
                projection="geoMercator"
                projectionConfig={{ scale: 130 }}
                width={undefined}
                height={undefined}
                style={{ width: '100%', height: '100%' }}
              >
                <ZoomableGroup>
                  <Geographies geography={geoUrl}>
                    {({ geographies }) =>
                      geographies?.map((geo) => {
                        const stat = data.find((s) => s.country === geo.properties.name)
                        return (
                          <Geography
                            key={geo.rsmKey}
                            geography={geo}
                            strokeWidth={0.5}
                            style={{
                              default: { fill: stat ? 'var(--chart-1)' : 'var(--muted)', stroke: 'var(--border)', outline: 'none' },
                              hover: { fill: 'var(--chart-2)', stroke: 'var(--border)', outline: 'none' },
                              pressed: { fill: 'var(--chart-2)', stroke: 'var(--border)', outline: 'none' }
                            }}
                            data-tooltip-id={`tooltip-${geo.rsmKey}`}
                          >
                            <title>
                              {geo.properties.name}
                              {stat ? ` - ${stat.pageViews} page view(s) - ${stat.activeUsers} active user(s)` : ' - No data'}
                            </title>
                          </Geography>
                        )
                      })
                    }
                  </Geographies>
                </ZoomableGroup>
              </ComposableMap>
              <Tooltip id="tooltip" />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default StatsPage
