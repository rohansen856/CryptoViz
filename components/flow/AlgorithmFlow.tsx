"use client"

import React, { useCallback, useEffect, useMemo, useState } from 'react'
import ReactFlow, {
  Node,
  Edge,
  addEdge,
  Connection,
  useNodesState,
  useEdgesState,
  Controls,
  Background,
  BackgroundVariant,
  MiniMap,
} from 'reactflow'
import 'reactflow/dist/style.css'
import { motion } from 'framer-motion'

import { nodeTypes, AnimatedEdge } from './CustomNodes'
import type { Algorithm } from '@/lib/algorithms'
import { Button } from '@/components/ui/button'
import { Play, Pause, RotateCcw, Eye, EyeOff } from 'lucide-react'

interface AlgorithmFlowProps {
  algorithm: Algorithm
  inputText: string
  inputKey: string
  encryptedResult: string
}

export function AlgorithmFlow({ algorithm, inputText, inputKey, encryptedResult }: AlgorithmFlowProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentStep, setCurrentStep] = useState(0)
  const [showKey, setShowKey] = useState(false)

  // Generate nodes based on algorithm steps
  const initialNodes = useMemo(() => {
    const nodes: Node[] = []

    // Input node
    nodes.push({
      id: 'input',
      type: 'input',
      position: { x: 50, y: 200 },
      data: {
        content: inputText.slice(0, 20) + (inputText.length > 20 ? '...' : ''),
        type: algorithm.category === 'hashing' ? 'message' : 'plaintext'
      }
    })

    // Key node (if not hashing algorithm)
    if (algorithm.category !== 'hashing') {
      nodes.push({
        id: 'key',
        type: 'key',
        position: { x: 80, y: 400 },
        data: {
          key: inputKey,
          keySize: algorithm.keySize,
          keyType: algorithm.category === 'asymmetric' ? 'private' : 'symmetric',
          showKey: showKey
        }
      })
    }

    // Process nodes for each algorithm step - scattered positioning
    algorithm.steps.forEach((step, index) => {
      const baseX = 400 + (index * 350)
      const baseY = 150

      // Create scattered effect with alternating high/low positions
      const scatterY = index % 2 === 0 ? baseY : baseY + 200
      const scatterX = baseX + (index % 3 === 1 ? 50 : index % 3 === 2 ? -30 : 0)

      nodes.push({
        id: `step-${index}`,
        type: 'process',
        position: { x: scatterX, y: scatterY },
        data: {
          title: step.title,
          description: step.description,
          example: step.example,
          stepNumber: index + 1,
          stepType: getStepType(step.title, algorithm.category),
          active: currentStep === index && isPlaying,
          delay: index * 0.2
        }
      })
    })

    // Output node - positioned with slight offset
    const outputX = 400 + (algorithm.steps.length * 350) + 20
    const outputY = algorithm.steps.length % 2 === 0 ? 180 : 320

    nodes.push({
      id: 'output',
      type: 'output',
      position: { x: outputX, y: outputY },
      data: {
        result: encryptedResult,
        length: encryptedResult.length,
        outputType: getOutputType(algorithm.category, algorithm.id)
      }
    })

    return nodes
  }, [algorithm, inputText, inputKey, encryptedResult, currentStep, isPlaying, showKey])

  // Generate edges based on algorithm flow
  const initialEdges = useMemo(() => {
    const edges: Edge[] = []

    // Input to first step
    edges.push({
      id: 'input-to-step0',
      source: 'input',
      target: 'step-0',
      animated: isPlaying && currentStep >= 0,
      data: { animated: isPlaying && currentStep >= 0 }
    })

    // Key to first step (if not hashing)
    if (algorithm.category !== 'hashing') {
      edges.push({
        id: 'key-to-step0',
        source: 'key',
        target: 'step-0',
        sourceHandle: 'bottom',
        targetHandle: 'left',
        animated: isPlaying && currentStep >= 0,
        data: { animated: isPlaying && currentStep >= 0 }
      })
    }

    // Connect sequential steps
    for (let i = 0; i < algorithm.steps.length - 1; i++) {
      edges.push({
        id: `step-${i}-to-step-${i + 1}`,
        source: `step-${i}`,
        target: `step-${i + 1}`,
        animated: isPlaying && currentStep > i,
        data: { animated: isPlaying && currentStep > i }
      })
    }

    // Last step to output
    edges.push({
      id: `step-${algorithm.steps.length - 1}-to-output`,
      source: `step-${algorithm.steps.length - 1}`,
      target: 'output',
      animated: isPlaying && currentStep >= algorithm.steps.length - 1,
      data: { animated: isPlaying && currentStep >= algorithm.steps.length - 1 }
    })

    return edges
  }, [algorithm.steps.length, algorithm.category, isPlaying, currentStep])

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges)

  // Update nodes when props change
  useEffect(() => {
    setNodes(initialNodes)
    setEdges(initialEdges)
  }, [initialNodes, initialEdges, setNodes, setEdges])

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  )

  // Animation control
  const handlePlay = () => {
    setIsPlaying(true)
    setCurrentStep(0)

    const stepInterval = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev >= algorithm.steps.length - 1) {
          setIsPlaying(false)
          clearInterval(stepInterval)
          return prev
        }
        return prev + 1
      })
    }, 1500) // 1.5 seconds per step
  }

  const handlePause = () => {
    setIsPlaying(false)
  }

  const handleReset = () => {
    setIsPlaying(false)
    setCurrentStep(0)
  }

  const edgeTypes = {
    default: AnimatedEdge,
  }

  return (
    <div className="w-full h-[600px] border rounded-lg bg-background relative">
      {/* React Flow */}
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        fitView
        attributionPosition="top-right"
        proOptions={{ hideAttribution: true }}
      >
        <Controls className="bg-background/90 backdrop-blur border" />
        <MiniMap
          className="bg-background/90 backdrop-blur border"
          nodeColor={(node) => {
            switch (node.type) {
              case 'input': return '#3b82f6'
              case 'process': return '#10b981'
              case 'output': return '#f59e0b'
              case 'key': return '#eab308'
              default: return '#6b7280'
            }
          }}
        />
        <Background variant={BackgroundVariant.Dots} gap={20} size={1} />
      </ReactFlow>

      {/* Controls - Overlaid on canvas */}
      <div className="absolute top-4 left-4 z-10 flex gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={isPlaying ? handlePause : handlePlay}
          className="bg-background/90 backdrop-blur"
        >
          {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          {isPlaying ? 'Pause' : 'Play'}
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={handleReset}
          className="bg-background/90 backdrop-blur"
        >
          <RotateCcw className="h-4 w-4" />
          Reset
        </Button>
        {algorithm.category !== 'hashing' && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowKey(!showKey)}
            className="bg-background/90 backdrop-blur"
          >
            {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            {showKey ? 'Hide Key' : 'Show Key'}
          </Button>
        )}
      </div>

      {/* Step indicator */}
      <div className="absolute top-4 right-4 z-10">
        <div className="bg-background/90 backdrop-blur px-3 py-1 rounded border text-sm">
          Step {currentStep + 1} of {algorithm.steps.length}
        </div>
      </div>
    </div>
  )
}

// Helper functions
function getStepType(stepTitle: string, category: string): string {
  const title = stepTitle.toLowerCase()

  if (title.includes('hash') || title.includes('digest')) return 'hashing'
  if (title.includes('key') || title.includes('expand')) return 'key'
  if (title.includes('sign') || title.includes('verify')) return 'signature'
  if (title.includes('encrypt') || title.includes('cipher')) return 'encryption'

  // Category-based fallback
  switch (category) {
    case 'hashing': return 'hashing'
    case 'asymmetric': return 'signature'
    default: return 'encryption'
  }
}

function getOutputType(category: string, algorithmId: string): string {
  if (category === 'hashing') return 'hash'
  if (algorithmId === 'ecdsa') return 'signature'
  if (algorithmId === 'secp256k1') return 'publickey'
  if (algorithmId.includes('rsa') || algorithmId.includes('ecc')) return 'signature'
  return 'ciphertext'
}