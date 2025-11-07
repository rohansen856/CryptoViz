"use client"

import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import type { Algorithm } from "@/lib/algorithms"
import { ChevronRight } from "lucide-react"

interface AlgorithmCardProps {
  algorithm: Algorithm
}

export function AlgorithmCard({ algorithm }: AlgorithmCardProps) {
  const securityColors = {
    high: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400",
    medium: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400",
    deprecated: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
  }

  const categoryColors = {
    symmetric: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
    asymmetric: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300",
    hashing: "bg-slate-100 text-slate-800 dark:bg-slate-900/30 dark:text-slate-300",
  }

  return (
    <Link href={`/algorithm/${algorithm.id}`}>
      <Card className="cursor-pointer transition-all duration-300 hover:shadow-lg hover:border-primary/50">
        <CardHeader>
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1">
              <CardTitle className="text-balance">{algorithm.name}</CardTitle>
              <CardDescription className="mt-2">{algorithm.description}</CardDescription>
            </div>
            <ChevronRight className="h-5 w-5 text-muted-foreground mt-1 flex-shrink-0" />
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary" className={categoryColors[algorithm.category]}>
              {algorithm.category}
            </Badge>
            <Badge variant="secondary" className={securityColors[algorithm.securityLevel]}>
              {algorithm.securityLevel}
            </Badge>
          </div>
          <div className="text-sm text-muted-foreground">
            <div className="font-mono text-xs">Key Size: {algorithm.keySize}</div>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
