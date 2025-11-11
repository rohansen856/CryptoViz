"use client"

import { useState, useMemo } from "react"
import type { Algorithm } from "@/lib/algorithms"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Eye, EyeOff, Copy, Check } from "lucide-react"
import { encrypt } from "@/lib/encryption"
import { AlgorithmFlow } from "@/components/flow/AlgorithmFlow"

interface AlgorithmVisualizerProps {
  algorithm: Algorithm
}

export function AlgorithmVisualizer({ algorithm }: AlgorithmVisualizerProps) {
  const [currentStep, setCurrentStep] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [inputText, setInputText] = useState(algorithm.example.plaintext)
  const [inputKey, setInputKey] = useState(algorithm.example.key)
  const [showKey, setShowKey] = useState(false)
  const [copied, setCopied] = useState(false)

  // Compute encrypted result dynamically
  const encryptedResult = useMemo(() => {
    return encrypt(inputText, algorithm.id, inputKey)
  }, [inputText, inputKey, algorithm.id])

  const handleNext = () => {
    if (currentStep < algorithm.steps.length - 1) {
      setCurrentStep(currentStep + 1)
    } else {
      setIsPlaying(false)
    }
  }

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleReset = () => {
    setCurrentStep(0)
    setIsPlaying(false)
  }

  const handleCopy = async () => {
    if (!encryptedResult) return

    try {
      await navigator.clipboard.writeText(encryptedResult)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      // Fallback for older browsers
      const textArea = document.createElement('textarea')
      textArea.value = encryptedResult
      document.body.appendChild(textArea)
      textArea.select()
      document.execCommand('copy')
      document.body.removeChild(textArea)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const step = algorithm.steps[currentStep]

  return (
    <div className="space-y-6">
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-center">Flow Visualization</h2>
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
          <CardHeader>
            <CardTitle className="text-lg">Plaintext</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-2">
              <Label htmlFor="plaintext-input">Enter text to encrypt:</Label>
              <Input
                id="plaintext-input"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Enter your message here..."
                className="font-mono"
              />
            </div>
            <div className="text-sm text-muted-foreground">
              Preview: <span className="font-mono">{inputText || "(empty)"}</span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-accent/20 bg-gradient-to-br from-accent/5 to-transparent">
          <CardHeader>
            <CardTitle className="text-lg">Encryption Key</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {algorithm.category === "hashing" ? (
              <div className="text-sm text-muted-foreground italic">
                No key required for hashing algorithms
              </div>
            ) : (
              <>
                <div className="space-y-2">
                  <Label htmlFor="key-input">Encryption key:</Label>
                  <div className="relative">
                    <Input
                      id="key-input"
                      value={inputKey}
                      onChange={(e) => setInputKey(e.target.value)}
                      placeholder="Enter encryption key..."
                      className="font-mono pr-10"
                      type={showKey ? "text" : "password"}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 p-0"
                      onClick={() => setShowKey(!showKey)}
                    >
                      {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>
                <div className="text-sm text-muted-foreground">
                  Key length: {inputKey.length} characters
                </div>
              </>
            )}
            <div className="text-xs text-muted-foreground mt-2">
              Recommended key size: {algorithm.keySize}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Encryption Process Steps</CardTitle>
          <CardDescription>
            Step {currentStep + 1} of {algorithm.steps.length}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-primary">{step.title}</h3>
            <p className="text-muted-foreground">{step.description}</p>
            {step.example && (
              <div className="p-3 bg-muted rounded-lg border border-border">
                <p className="text-sm font-mono text-muted-foreground">{step.example}</p>
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={handlePrevious} disabled={currentStep === 0}>
              Previous
            </Button>
            <Button
              onClick={handleNext}
              disabled={currentStep === algorithm.steps.length - 1}
              className="bg-primary hover:bg-primary/90"
            >
              Next
            </Button>
            <Button variant="outline" onClick={handleReset}>
              Reset
            </Button>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs text-muted-foreground mb-2">
              {algorithm.steps.map((_, index) => (
                <div
                  key={index}
                  className={`h-1 flex-1 rounded-full mx-1 transition-colors ${
                    index <= currentStep ? "bg-primary" : "bg-border"
                  }`}
                />
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

        <AlgorithmFlow
          algorithm={algorithm}
          inputText={inputText}
          inputKey={inputKey}
          encryptedResult={encryptedResult}
        />

        <Card>
          <CardHeader>
            <CardTitle>Encryption Process Steps</CardTitle>
            <CardDescription>
              Step {currentStep + 1} of {algorithm.steps.length}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-3">
              <h3 className="text-lg font-semibold text-primary">{step.title}</h3>
              <p className="text-muted-foreground">{step.description}</p>
              {step.example && (
                <div className="p-3 bg-muted rounded-lg border border-border">
                  <p className="text-sm font-mono text-muted-foreground">{step.example}</p>
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={handlePrevious} disabled={currentStep === 0}>
                Previous
              </Button>
              <Button
                onClick={handleNext}
                disabled={currentStep === algorithm.steps.length - 1}
                className="bg-primary hover:bg-primary/90"
              >
                Next
              </Button>
              <Button variant="outline" onClick={handleReset}>
                Reset
              </Button>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs text-muted-foreground mb-2">
                {algorithm.steps.map((_, index) => (
                  <div
                    key={index}
                    className={`h-1 flex-1 rounded-full mx-1 transition-colors ${
                      index <= currentStep ? "bg-primary" : "bg-border"
                    }`}
                  />
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-emerald-200 bg-gradient-to-br from-emerald-50 to-transparent dark:border-emerald-900/30 dark:from-emerald-950/20">
          <CardHeader>
            <CardTitle className="text-lg flex items-center justify-between">
              {algorithm.category === "hashing" ? "Hash Result" : "Result: Ciphertext"}
              {encryptedResult && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleCopy}
                  className="h-8"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4 mr-1" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4 mr-1" />
                      Copy
                    </>
                  )}
                </Button>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="font-mono text-sm p-4 bg-card rounded border border-border break-all min-h-[60px] flex items-center">
              {encryptedResult || <span className="text-muted-foreground italic">Enter text to see result...</span>}
            </div>
            {encryptedResult && (
              <div className="text-xs text-muted-foreground">
                Output length: {encryptedResult.length} characters
                {algorithm.category === "hashing" && " (fixed hash size)"}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
