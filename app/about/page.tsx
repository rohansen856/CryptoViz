"use client"

import { Header } from "@/components/header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Github, ExternalLink, Star, GitPullRequest, Heart, Code, Shield, Cpu } from "lucide-react"
import Link from "next/link"

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="space-y-12">
          {/* Hero Section */}
          <div className="text-center space-y-6">
            <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              About CryptoViz
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              An interactive educational platform for learning cryptographic algorithms used in blockchain, Bitcoin, Ethereum, and traditional security through visual simulations and step-by-step walkthroughs.
            </p>
          </div>

          {/* Project Overview */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-6 w-6" />
                Project Overview
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground">
                CryptoViz is designed to make cryptographic algorithms accessible and understandable through interactive visualizations.
                Whether you're a student learning about encryption, a blockchain developer implementing security features, or simply curious about
                how Bitcoin and Ethereum protect data, this platform provides hands-on experience with real encryption algorithms used in cryptocurrency and traditional security.
              </p>

              <div className="grid gap-4 md:grid-cols-3">
                <div className="flex items-start gap-3">
                  <Code className="h-5 w-5 text-primary mt-1" />
                  <div>
                    <h3 className="font-semibold">Interactive Learning</h3>
                    <p className="text-sm text-muted-foreground">Step-by-step algorithm visualization with real-time encryption</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Cpu className="h-5 w-5 text-primary mt-1" />
                  <div>
                    <h3 className="font-semibold">Multiple Algorithms</h3>
                    <p className="text-sm text-muted-foreground">Traditional cryptography + blockchain algorithms (Bitcoin, Ethereum)</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Heart className="h-5 w-5 text-primary mt-1" />
                  <div>
                    <h3 className="font-semibold">Open Source</h3>
                    <p className="text-sm text-muted-foreground">Free, educational, and community-driven development</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Technology Stack */}
          <Card>
            <CardHeader>
              <CardTitle>Technology Stack</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                <Badge variant="secondary">Next.js 16</Badge>
                <Badge variant="secondary">React 19</Badge>
                <Badge variant="secondary">TypeScript</Badge>
                <Badge variant="secondary">Tailwind CSS</Badge>
                <Badge variant="secondary">Shadcn/ui</Badge>
                <Badge variant="secondary">Lucide Icons</Badge>
                <Badge variant="secondary">Radix UI</Badge>
              </div>
            </CardContent>
          </Card>

          {/* Creator Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Github className="h-6 w-6" />
                Creator
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex flex-col md:flex-row gap-6 items-start">
                <div className="flex-1 space-y-4">
                  <div>
                    <h3 className="text-2xl font-bold">Rohan Sen</h3>
                    <p className="text-muted-foreground">Full-Stack Developer & Security Enthusiast</p>
                  </div>

                  <p className="text-muted-foreground">
                    Passionate about creating educational tools that make complex technical concepts accessible to everyone.
                    With a focus on web development and cybersecurity, I believe in the power of interactive learning to
                    transform how we understand encryption and data security.
                  </p>

                  <div className="flex flex-wrap gap-3">
                    <Button asChild>
                      <Link href="https://github.com/rohansen856" target="_blank" rel="noopener noreferrer">
                        <Github className="h-4 w-4 mr-2" />
                        GitHub Profile
                      </Link>
                    </Button>
                    <Button variant="outline" asChild>
                      <Link href="https://rcsen.vercel.app" target="_blank" rel="noopener noreferrer">
                        <ExternalLink className="h-4 w-4 mr-2" />
                        Portfolio
                      </Link>
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Contribution Section */}
          <Card>
            <CardHeader>
              <CardTitle>Contributing to CryptoViz</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <p className="text-muted-foreground">
                CryptoViz is an open-source project and welcomes contributions from the community. Whether you're fixing bugs,
                adding new algorithms, or improving documentation, your contributions help make cryptography education better for everyone.
              </p>

              <div className="grid gap-4 md:grid-cols-2">
                <Card className="border-primary/20">
                  <CardHeader className="pb-4">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Star className="h-5 w-5" />
                      Star the Repository
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <p className="text-sm text-muted-foreground">
                      Show your support by starring the repository on GitHub. It helps others discover the project!
                    </p>
                    <Button className="w-full" asChild>
                      <Link href="https://github.com/rohansen856/cryptoviz" target="_blank" rel="noopener noreferrer">
                        <Star className="h-4 w-4 mr-2" />
                        Star on GitHub
                      </Link>
                    </Button>
                  </CardContent>
                </Card>

                <Card className="border-primary/20">
                  <CardHeader className="pb-4">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <GitPullRequest className="h-5 w-5" />
                      Submit a Pull Request
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <p className="text-sm text-muted-foreground">
                      Add new algorithms, fix bugs, or improve the UI. Every contribution makes the project better!
                    </p>
                    <Button variant="outline" className="w-full" asChild>
                      <Link href="https://github.com/rohansen856/cryptoviz/pulls" target="_blank" rel="noopener noreferrer">
                        <GitPullRequest className="h-4 w-4 mr-2" />
                        Open Pull Request
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              </div>

              <div className="bg-muted/50 p-4 rounded-lg">
                <h4 className="font-semibold mb-2">Ways to Contribute:</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Add new blockchain algorithms (EdDSA, Blake2, Poseidon, zk-SNARKs)</li>
                  <li>• Implement post-quantum cryptography (Kyber, Dilithium)</li>
                  <li>• Improve algorithm implementations for better accuracy</li>
                  <li>• Add support for more blockchain networks (Solana, Cardano, Polkadot)</li>
                  <li>• Enhance the user interface and user experience</li>
                  <li>• Add more detailed explanations and educational content</li>
                  <li>• Fix bugs and improve performance</li>
                  <li>• Write tests and improve code quality</li>
                  <li>• Translate the application to other languages</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Algorithms Covered */}
          <Card>
            <CardHeader>
              <CardTitle>Supported Algorithms</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <div>
                  <h4 className="font-semibold mb-2 text-blue-600 dark:text-blue-400">Symmetric Encryption</h4>
                  <ul className="text-sm space-y-1 text-muted-foreground">
                    <li>• AES (Advanced Encryption Standard)</li>
                    <li>• ChaCha20</li>
                    <li>• Blowfish</li>
                    <li>• 3DES (Triple DES)</li>
                    <li>• Caesar Cipher</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold mb-2 text-purple-600 dark:text-purple-400">Asymmetric Encryption</h4>
                  <ul className="text-sm space-y-1 text-muted-foreground">
                    <li>• RSA (Rivest–Shamir–Adleman)</li>
                    <li>• ECC (Elliptic Curve Cryptography)</li>
                    <li>• secp256k1 (Bitcoin/Ethereum)</li>
                    <li>• ECDSA Digital Signatures</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold mb-2 text-slate-600 dark:text-slate-400">Hash Functions</h4>
                  <ul className="text-sm space-y-1 text-muted-foreground">
                    <li>• SHA-3 (Secure Hash Algorithm 3)</li>
                    <li>• SHA-256 (Bitcoin)</li>
                    <li>• Keccak-256 (Ethereum)</li>
                    <li>• RIPEMD-160</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold mb-2 text-orange-600 dark:text-orange-400">🔥 Blockchain Crypto</h4>
                  <ul className="text-sm space-y-1 text-muted-foreground">
                    <li>• Bitcoin key generation</li>
                    <li>• Ethereum address creation</li>
                    <li>• Transaction signing</li>
                    <li>• Merkle tree hashing</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Disclaimer */}
          <Card className="border-amber-200 bg-amber-50/50 dark:border-amber-900/30 dark:bg-amber-950/20">
            <CardHeader>
              <CardTitle className="text-amber-800 dark:text-amber-300">Educational Purpose Disclaimer</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-amber-700 dark:text-amber-300">
                The encryption implementations in this application are simplified versions designed for educational purposes.
                They demonstrate the core concepts of each algorithm but should not be used for actual cryptographic security
                in production applications. For real-world security, always use well-tested, industry-standard cryptographic libraries.
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}