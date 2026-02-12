'use client'

import { useState, useEffect } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Loader2 } from 'lucide-react'
import { FiStar, FiGitBranch, FiRefreshCw, FiGithub, FiClock, FiCheck, FiAlertCircle } from 'react-icons/fi'

const THEME_VARS = {
  '--background': '215 28% 9%',
  '--foreground': '210 14% 83%',
  '--card': '215 28% 12%',
  '--card-foreground': '210 14% 83%',
  '--popover': '215 28% 15%',
  '--popover-foreground': '210 14% 83%',
  '--primary': '210 14% 93%',
  '--primary-foreground': '215 28% 12%',
  '--secondary': '215 24% 16%',
  '--secondary-foreground': '210 14% 83%',
  '--accent': '212 92% 45%',
  '--accent-foreground': '0 0% 100%',
  '--destructive': '0 72% 45%',
  '--destructive-foreground': '0 0% 100%',
  '--muted': '215 22% 20%',
  '--muted-foreground': '210 10% 55%',
  '--border': '215 22% 18%',
  '--input': '215 22% 24%',
  '--ring': '212 92% 45%',
} as React.CSSProperties

const AGENT_ID = '698d9e399bedf36d52f8462f'

interface Repository {
  name: string
  description: string
  visibility: string
  stars: number
  forks: number
  language: string
  updatedAt: string
}

interface ResponseData {
  result?: {
    repositories?: Repository[]
  }
  metadata?: {
    total_count?: number
    fetch_timestamp?: string
  }
}

const SAMPLE_DATA: ResponseData = {
  result: {
    repositories: [
      {
        name: 'awesome-react-components',
        description: 'A curated list of awesome React components and libraries for building modern web applications',
        visibility: 'public',
        stars: 2547,
        forks: 342,
        language: 'TypeScript',
        updatedAt: '2026-02-10T14:30:00Z'
      },
      {
        name: 'ml-pipeline-toolkit',
        description: 'Production-ready machine learning pipeline toolkit with automated training and deployment',
        visibility: 'private',
        stars: 89,
        forks: 12,
        language: 'Python',
        updatedAt: '2026-02-11T09:15:00Z'
      },
      {
        name: 'data-visualization-library',
        description: 'High-performance data visualization library built on D3.js and Canvas',
        visibility: 'public',
        stars: 1823,
        forks: 215,
        language: 'JavaScript',
        updatedAt: '2026-02-09T16:45:00Z'
      },
      {
        name: 'mobile-app-template',
        description: 'Cross-platform mobile app template with navigation, authentication, and state management',
        visibility: 'public',
        stars: 456,
        forks: 78,
        language: 'Dart',
        updatedAt: '2026-02-08T11:20:00Z'
      },
      {
        name: 'api-gateway-service',
        description: 'Scalable API gateway with rate limiting, authentication, and monitoring capabilities',
        visibility: 'private',
        stars: 34,
        forks: 5,
        language: 'Go',
        updatedAt: '2026-02-12T08:00:00Z'
      },
      {
        name: 'design-system',
        description: 'Comprehensive design system with components, tokens, and documentation for consistent UIs',
        visibility: 'public',
        stars: 3241,
        forks: 567,
        language: 'TypeScript',
        updatedAt: '2026-02-11T18:30:00Z'
      }
    ]
  },
  metadata: {
    total_count: 6,
    fetch_timestamp: '2026-02-12T10:30:00Z'
  }
}

function getRelativeTime(dateString: string): string {
  if (!dateString) return 'Unknown'

  try {
    const date = new Date(dateString)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 1) return 'Just now'
    if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`
    if (diffDays < 30) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`

    const diffMonths = Math.floor(diffDays / 30)
    if (diffMonths < 12) return `${diffMonths} month${diffMonths > 1 ? 's' : ''} ago`

    const diffYears = Math.floor(diffDays / 365)
    return `${diffYears} year${diffYears > 1 ? 's' : ''} ago`
  } catch (error) {
    return dateString
  }
}

function RepositoryCard({ repo }: { repo: Repository }) {
  const isPublic = repo?.visibility?.toLowerCase() === 'public'

  return (
    <Card className="bg-card border-border hover:border-accent/50 transition-all duration-300 hover:shadow-lg hover:shadow-accent/10">
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-lg font-semibold text-foreground line-clamp-1">
            {repo?.name ?? 'Untitled Repository'}
          </CardTitle>
          <Badge
            variant={isPublic ? 'default' : 'secondary'}
            className={isPublic ? 'bg-green-600 text-white hover:bg-green-700' : 'bg-amber-600 text-white hover:bg-amber-700'}
          >
            {repo?.visibility ?? 'Unknown'}
          </Badge>
        </div>
        <CardDescription className="text-muted-foreground text-sm line-clamp-2 min-h-[2.5rem]">
          {repo?.description ?? 'No description available'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <FiStar className="w-4 h-4" />
              <span className="font-medium">{repo?.stars ?? 0}</span>
            </div>
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <FiGitBranch className="w-4 h-4" />
              <span className="font-medium">{repo?.forks ?? 0}</span>
            </div>
            {repo?.language && (
              <Badge variant="outline" className="text-xs border-border text-foreground">
                {repo.language}
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <FiClock className="w-3.5 h-3.5" />
            <span>Updated {getRelativeTime(repo?.updatedAt ?? '')}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function SkeletonCard() {
  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <div className="space-y-2">
          <div className="h-5 bg-muted rounded animate-pulse w-3/4" />
          <div className="h-4 bg-muted rounded animate-pulse w-full" />
          <div className="h-4 bg-muted rounded animate-pulse w-5/6" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className="flex gap-4">
            <div className="h-4 bg-muted rounded animate-pulse w-12" />
            <div className="h-4 bg-muted rounded animate-pulse w-12" />
            <div className="h-4 bg-muted rounded animate-pulse w-16" />
          </div>
          <div className="h-3 bg-muted rounded animate-pulse w-32" />
        </div>
      </CardContent>
    </Card>
  )
}

export default function Home() {
  const [responseData, setResponseData] = useState<ResponseData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [useSampleData, setUseSampleData] = useState(false)

  useEffect(() => {
    if (useSampleData) {
      setResponseData(SAMPLE_DATA)
      setError(null)
    } else {
      setResponseData(null)
      setError(null)
    }
  }, [useSampleData])

  const fetchRepositories = async () => {
    if (useSampleData) return

    setLoading(true)
    setError(null)

    try {
      const result = await callAIAgent('Fetch all my GitHub repositories', AGENT_ID)

      if (result.success && result.response) {
        const agentData = result?.response?.result
        setResponseData({
          result: {
            repositories: Array.isArray(agentData?.repositories) ? agentData.repositories : []
          },
          metadata: agentData?.metadata ?? {}
        })
      } else {
        setError(result.error ?? 'Failed to fetch repositories')
      }
    } catch (err) {
      setError('An unexpected error occurred')
    } finally {
      setLoading(false)
    }
  }

  const repositories = Array.isArray(responseData?.result?.repositories)
    ? responseData.result.repositories
    : []

  const filteredRepositories = repositories.filter((repo) => {
    if (!searchQuery.trim()) return true
    const query = searchQuery.toLowerCase()
    return (
      repo?.name?.toLowerCase().includes(query) ||
      repo?.description?.toLowerCase().includes(query) ||
      repo?.language?.toLowerCase().includes(query)
    )
  })

  const totalCount = responseData?.metadata?.total_count ?? repositories.length
  const fetchTimestamp = responseData?.metadata?.fetch_timestamp ?? ''
  const hasData = repositories.length > 0

  return (
    <div style={THEME_VARS} className="min-h-screen bg-background text-foreground">
      <div className="flex flex-col h-screen">
        {/* Fixed Header */}
        <header className="sticky top-0 z-10 bg-card border-b border-border">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <FiGithub className="w-8 h-8 text-foreground" />
                <div>
                  <h1 className="text-2xl font-bold text-foreground">GitHub Repos</h1>
                  <p className="text-sm text-muted-foreground">
                    {hasData ? `${totalCount} ${totalCount === 1 ? 'repository' : 'repositories'}` : 'Repository Dashboard'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                {hasData && !loading && (
                  <div className="flex items-center gap-2 text-sm">
                    <FiCheck className="w-4 h-4 text-green-500" />
                    <span className="text-muted-foreground">Connected</span>
                  </div>
                )}

                {error && (
                  <div className="flex items-center gap-2 text-sm">
                    <FiAlertCircle className="w-4 h-4 text-destructive" />
                    <span className="text-destructive">Error</span>
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <Switch
                    id="sample-data"
                    checked={useSampleData}
                    onCheckedChange={setUseSampleData}
                  />
                  <Label htmlFor="sample-data" className="text-sm text-muted-foreground cursor-pointer">
                    Sample Data
                  </Label>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <ScrollArea className="flex-1">
          <div className="container mx-auto px-4 py-6">
            {/* Action Bar */}
            <div className="mb-6 flex flex-col sm:flex-row gap-3">
              <Button
                onClick={fetchRepositories}
                disabled={loading || useSampleData}
                className="bg-accent text-accent-foreground hover:bg-accent/90 font-medium"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Fetching...
                  </>
                ) : (
                  <>
                    <FiGithub className="w-4 h-4 mr-2" />
                    Fetch Repositories
                  </>
                )}
              </Button>

              <Button
                onClick={fetchRepositories}
                disabled={loading || useSampleData}
                variant="outline"
                size="icon"
                className="border-border hover:bg-secondary"
              >
                <FiRefreshCw className="w-4 h-4" />
              </Button>

              <Input
                type="text"
                placeholder="Search repositories..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="sm:max-w-xs bg-input border-border text-foreground placeholder:text-muted-foreground"
              />
            </div>

            {/* Error State */}
            {error && !useSampleData && (
              <Card className="bg-destructive/10 border-destructive/30 mb-6">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3 text-destructive">
                    <FiAlertCircle className="w-5 h-5 flex-shrink-0" />
                    <div>
                      <p className="font-medium">Failed to fetch repositories</p>
                      <p className="text-sm mt-1">{error}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Loading State */}
            {loading && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <SkeletonCard key={i} />
                ))}
              </div>
            )}

            {/* Repository Grid */}
            {!loading && hasData && filteredRepositories.length > 0 && (
              <>
                {fetchTimestamp && (
                  <div className="mb-4 text-xs text-muted-foreground">
                    Last updated: {getRelativeTime(fetchTimestamp)}
                  </div>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredRepositories.map((repo, index) => (
                    <RepositoryCard key={`${repo?.name}-${index}`} repo={repo} />
                  ))}
                </div>
              </>
            )}

            {/* No Results State */}
            {!loading && hasData && filteredRepositories.length === 0 && searchQuery && (
              <Card className="bg-card border-border">
                <CardContent className="pt-12 pb-12 text-center">
                  <FiGithub className="w-16 h-16 mx-auto text-muted-foreground/30 mb-4" />
                  <h3 className="text-lg font-semibold text-foreground mb-2">No repositories found</h3>
                  <p className="text-muted-foreground mb-4">
                    No repositories match &quot;{searchQuery}&quot;
                  </p>
                  <Button
                    onClick={() => setSearchQuery('')}
                    variant="outline"
                    className="border-border hover:bg-secondary"
                  >
                    Clear search
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Empty State */}
            {!loading && !hasData && !useSampleData && (
              <Card className="bg-card border-border">
                <CardContent className="pt-12 pb-12 text-center">
                  <FiGithub className="w-16 h-16 mx-auto text-muted-foreground/30 mb-4" />
                  <h3 className="text-lg font-semibold text-foreground mb-2">No repositories loaded</h3>
                  <p className="text-muted-foreground mb-6">
                    Click &quot;Fetch Repositories&quot; to load your GitHub repositories,<br />
                    or enable Sample Data to see how the dashboard looks.
                  </p>
                  <Button
                    onClick={fetchRepositories}
                    className="bg-accent text-accent-foreground hover:bg-accent/90"
                  >
                    <FiGithub className="w-4 h-4 mr-2" />
                    Fetch Repositories
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </ScrollArea>

        {/* Agent Status Footer */}
        <footer className="border-t border-border bg-card">
          <div className="container mx-auto px-4 py-3">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${loading ? 'bg-accent animate-pulse' : 'bg-muted'}`} />
                <span>GitHub Repository Agent</span>
                {loading && <span className="text-accent font-medium">(Active)</span>}
              </div>
              <div className="text-right">
                <span>Powered by Lyzr AI</span>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  )
}
