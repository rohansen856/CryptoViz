"use client"

import { useParams } from "next/navigation"
import { algorithms } from "@/lib/algorithms"
import { Header } from "@/components/header"
import { AlgorithmVisualizer } from "@/components/algorithm-visualizer"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"

export default function AlgorithmPage() {
  const params = useParams()
  const algorithm = algorithms.find((algo) => algo.id === params.id)

  if (!algorithm) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center space-y-4">
            <h1 className="text-2xl font-bold">Algorithm Not Found</h1>
            <p className="text-muted-foreground">The requested algorithm does not exist.</p>
            <Link href="/">
              <Button>Back to Algorithms</Button>
            </Link>
          </div>
        </main>
      </div>
    )
  }

  const categoryColors = {
    symmetric: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
    asymmetric: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300",
    hashing: "bg-slate-100 text-slate-800 dark:bg-slate-900/30 dark:text-slate-300",
  }

  const securityColors = {
    high: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400",
    medium: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400",
    deprecated: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="outline" size="icon">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div className="flex-1">
              <h1 className="text-3xl md:text-4xl font-bold">{algorithm.name}</h1>
              <p className="text-muted-foreground mt-2 text-balance">{algorithm.description}</p>
            </div>
          </div>

          <div className="grid gap-4 grid-cols-2 md:grid-cols-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">Category</CardTitle>
              </CardHeader>
              <CardContent>
                <Badge className={categoryColors[algorithm.category]}>{algorithm.category}</Badge>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">Security</CardTitle>
              </CardHeader>
              <CardContent>
                <Badge className={securityColors[algorithm.securityLevel]}>{algorithm.securityLevel}</Badge>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">Key Size</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="font-mono text-sm font-semibold">{algorithm.keySize}</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">Year</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="font-semibold">{algorithm.year}</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Use Cases</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {algorithm.useCases.map((useCase, index) => (
                  <Badge key={index} variant="secondary">
                    {useCase}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          <AlgorithmVisualizer algorithm={algorithm} />
        </div>
      </main>
    </div>
  )
}
