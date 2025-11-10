"use client"

import React from 'react'
import { Handle, Position, NodeProps } from 'reactflow'
import { motion } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Key,
  Lock,
  Hash,
  Database,
  Shield,
  ArrowRight,
  Bitcoin,
  Cpu,
  FileText
} from 'lucide-react'

// Input Node - represents plaintext input
export function InputNode({ data, selected }: NodeProps) {
  const icon = data.type === 'blockchain' ? <Bitcoin className="h-4 w-4" /> : <FileText className="h-4 w-4" />

  return (
    <motion.div
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.3 }}
      className={`min-w-[200px] ${selected ? 'ring-2 ring-primary' : ''}`}
    >
      <Card className="border-blue-200 bg-gradient-to-br from-blue-50 to-transparent dark:border-blue-800 dark:from-blue-950/20">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm flex items-center gap-2">
            {icon}
            Input Data
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="text-xs font-mono bg-background/50 p-2 rounded border truncate">
            {data.content || "Input text"}
          </div>
          <Badge variant="outline" className="mt-2 text-xs">
            {data.type || 'plaintext'}
          </Badge>
        </CardContent>
      </Card>
      <Handle type="source" position={Position.Right} className="w-3 h-3 bg-blue-500" />
    </motion.div>
  )
}

// Process Node - represents algorithm steps
export function ProcessNode({ data, selected }: NodeProps) {
  const getIcon = () => {
    switch (data.stepType) {
      case 'encryption': return <Lock className="h-4 w-4" />
      case 'hashing': return <Hash className="h-4 w-4" />
      case 'key': return <Key className="h-4 w-4" />
      case 'signature': return <Shield className="h-4 w-4" />
      default: return <Cpu className="h-4 w-4" />
    }
  }

  const getColor = () => {
    switch (data.stepType) {
      case 'encryption': return 'from-green-50 to-transparent border-green-200 dark:from-green-950/20 dark:border-green-800'
      case 'hashing': return 'from-purple-50 to-transparent border-purple-200 dark:from-purple-950/20 dark:border-purple-800'
      case 'key': return 'from-yellow-50 to-transparent border-yellow-200 dark:from-yellow-950/20 dark:border-yellow-800'
      case 'signature': return 'from-orange-50 to-transparent border-orange-200 dark:from-orange-950/20 dark:border-orange-800'
      default: return 'from-gray-50 to-transparent border-gray-200 dark:from-gray-950/20 dark:border-gray-800'
    }
  }

  return (
    <motion.div
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.4, delay: data.delay || 0 }}
      className={`min-w-[250px] ${selected ? 'ring-2 ring-primary' : ''}`}
    >
      <Handle type="target" position={Position.Left} className="w-3 h-3 bg-gray-400" />
      <Card className={`bg-gradient-to-br ${getColor()}`}>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm flex items-center gap-2">
            {getIcon()}
            {data.title || "Processing Step"}
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0 space-y-2">
          <p className="text-xs text-muted-foreground">
            {data.description || "Algorithm step description"}
          </p>
          {data.example && (
            <div className="text-xs font-mono bg-background/50 p-2 rounded border">
              {data.example}
            </div>
          )}
          <div className="flex items-center justify-between">
            <Badge variant="outline" className="text-xs">
              Step {data.stepNumber || 1}
            </Badge>
            {data.active && (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              >
                <Cpu className="h-3 w-3 text-primary" />
              </motion.div>
            )}
          </div>
        </CardContent>
      </Card>
      <Handle type="source" position={Position.Right} className="w-3 h-3 bg-gray-400" />
    </motion.div>
  )
}

// Output Node - represents encrypted/hashed output
export function OutputNode({ data, selected }: NodeProps) {
  const getIcon = () => {
    switch (data.outputType) {
      case 'hash': return <Hash className="h-4 w-4" />
      case 'signature': return <Shield className="h-4 w-4" />
      case 'publickey': return <Key className="h-4 w-4" />
      case 'address': return <Bitcoin className="h-4 w-4" />
      default: return <Database className="h-4 w-4" />
    }
  }

  return (
    <motion.div
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.5, delay: 0.8 }}
      className={`min-w-[200px] ${selected ? 'ring-2 ring-primary' : ''}`}
    >
      <Handle type="target" position={Position.Left} className="w-3 h-3 bg-emerald-500" />
      <Card className="border-emerald-200 bg-gradient-to-br from-emerald-50 to-transparent dark:border-emerald-800 dark:from-emerald-950/20">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm flex items-center gap-2">
            {getIcon()}
            Output
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="text-xs font-mono bg-background/50 p-2 rounded border break-all">
            {data.result ?
              (data.result.length > 40 ?
                `${data.result.slice(0, 20)}...${data.result.slice(-20)}` :
                data.result
              ) :
              "Processing..."
            }
          </div>
          <div className="mt-2 flex justify-between items-center">
            <Badge variant="outline" className="text-xs">
              {data.outputType || 'output'}
            </Badge>
            {data.length && (
              <span className="text-xs text-muted-foreground">
                {data.length} chars
              </span>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

// Key Node - represents encryption keys or parameters
export function KeyNode({ data, selected }: NodeProps) {
  return (
    <motion.div
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.3, delay: 0.2 }}
      className={`min-w-[180px] ${selected ? 'ring-2 ring-primary' : ''}`}
    >
      <Card className="border-yellow-200 bg-gradient-to-br from-yellow-50 to-transparent dark:border-yellow-800 dark:from-yellow-950/20">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm flex items-center gap-2">
            <Key className="h-4 w-4" />
            {data.keyType === 'private' ? 'Private Key' : 'Key/Parameter'}
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="text-xs font-mono bg-background/50 p-2 rounded border truncate">
            {data.showKey ? (data.key || "Key data") : "••••••••"}
          </div>
          <div className="mt-2 flex justify-between items-center">
            <Badge variant="outline" className="text-xs">
              {data.keySize || 'variable'}
            </Badge>
          </div>
        </CardContent>
      </Card>
      <Handle type="source" position={Position.Bottom} className="w-3 h-3 bg-yellow-500" />
    </motion.div>
  )
}

// Export node types for React Flow
export const nodeTypes = {
  input: InputNode,
  process: ProcessNode,
  output: OutputNode,
  key: KeyNode,
}

// Custom Edge with animation
export function AnimatedEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  data,
  selected
}: any) {
  const edgePath = `M${sourceX},${sourceY} L${targetX},${targetY}`

  return (
    <g>
      <defs>
        <linearGradient id={`gradient-${id}`} gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#10b981" stopOpacity="0.8" />
        </linearGradient>
      </defs>
      <path
        id={id}
        d={edgePath}
        stroke={selected ? "#3b82f6" : `url(#gradient-${id})`}
        strokeWidth={selected ? 3 : 2}
        fill="none"
        markerEnd="url(#arrowhead)"
      />
      {data?.animated && (
        <motion.circle
          r="3"
          fill="#3b82f6"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "linear"
          }}
        >
          <animateMotion
            dur="2s"
            repeatCount="indefinite"
            path={edgePath}
          />
        </motion.circle>
      )}
      <defs>
        <marker
          id="arrowhead"
          markerWidth="10"
          markerHeight="7"
          refX="9"
          refY="3.5"
          orient="auto"
        >
          <polygon
            points="0 0, 10 3.5, 0 7"
            fill={selected ? "#3b82f6" : "#6b7280"}
          />
        </marker>
      </defs>
    </g>
  )
}