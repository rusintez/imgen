#!/usr/bin/env node
import { GoogleGenAI } from "@google/genai"
import * as fs from "node:fs"
import * as path from "node:path"

const DEFAULT_MODEL = "gemini-3.1-flash-image-preview"

const help = `
imgen - Generate images using Gemini (Nano Banana 2)

Usage:
  imgen <prompt> [options]
  imgen --list-models

Options:
  -o, --output <file>     Output file (default: image.png)
  -d, --dimensions <WxH>  Image dimensions (default: 1024x1024)
  -n, --count <n>         Number of images (default: 1)
  -m, --model <model>     Model (default: ${DEFAULT_MODEL})
  -l, --list-models       List available image models
  -h, --help              Show this help

Examples:
  imgen "cyberpunk poster related to TGIF" -d 800x600 -o poster.png
  imgen "a cat in space" --count 4
  imgen --list-models
`

interface Args {
  prompt: string
  output: string
  width: number
  height: number
  count: number
  model: string
  listModels: boolean
}

function parseArgs(argv: string[]): Args | null {
  const args = argv.slice(2)
  if (args.length === 0 || args.includes("-h") || args.includes("--help")) {
    console.log(help)
    return null
  }

  const result: Args = {
    prompt: "",
    output: "image.png",
    width: 1024,
    height: 1024,
    count: 1,
    model: DEFAULT_MODEL,
    listModels: false,
  }

  if (args.includes("-l") || args.includes("--list-models")) {
    result.listModels = true
    return result
  }

  for (let i = 0; i < args.length; i++) {
    const arg = args[i]
    if (arg === "-o" || arg === "--output") {
      result.output = args[++i]
    } else if (arg === "-d" || arg === "--dimensions") {
      const dims = args[++i]
      const [w, h] = dims.toLowerCase().split("x").map(Number)
      if (isNaN(w) || isNaN(h)) {
        console.error(`Invalid dimensions: ${dims}`)
        process.exit(1)
      }
      result.width = w
      result.height = h
    } else if (arg === "-n" || arg === "--count") {
      result.count = parseInt(args[++i], 10)
    } else if (arg === "-m" || arg === "--model") {
      result.model = args[++i]
    } else if (!arg.startsWith("-")) {
      result.prompt = arg
    }
  }

  if (!result.prompt) {
    console.error("Error: prompt is required")
    console.log(help)
    return null
  }

  return result
}

async function generate(args: Args) {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    console.error("Error: GEMINI_API_KEY environment variable is required")
    console.error("Get one at: https://aistudio.google.com/apikey")
    process.exit(1)
  }

  const ai = new GoogleGenAI({ apiKey })

  console.log(`Generating image: "${args.prompt}"`)
  console.log(`Model: ${args.model}, Size: ${args.width}x${args.height}`)

  try {
    // Use generateContent with responseModalities for image generation
    for (let i = 0; i < args.count; i++) {
      const response = await ai.models.generateContent({
        model: args.model,
        contents: args.prompt,
        config: {
          responseModalities: ["image", "text"],
        },
      })

      // Extract image from response
      const parts = response.candidates?.[0]?.content?.parts
      if (!parts) {
        console.error("No response generated")
        process.exit(1)
      }

      let saved = false
      for (const part of parts) {
        if (part.inlineData?.data) {
          const outputPath =
            args.count > 1 ? insertIndex(args.output, i + 1) : args.output

          const buffer = Buffer.from(part.inlineData.data, "base64")
          fs.writeFileSync(outputPath, buffer)
          console.log(`Saved: ${outputPath}`)
          saved = true
          break
        }
      }

      if (!saved) {
        // Check if there's text response instead
        const text = parts.find((p) => p.text)?.text
        if (text) {
          console.error("Model returned text instead of image:", text)
        } else {
          console.error("No image in response")
        }
        process.exit(1)
      }
    }
  } catch (err: unknown) {
    const error = err as Error & { status?: number; message?: string }
    console.error("Generation failed:", error.message || error)
    if (error.status === 400) {
      console.error("Hint: The prompt may have been blocked by safety filters")
    }
    process.exit(1)
  }
}

function getAspectRatio(w: number, h: number): string {
  const ratio = w / h
  // Imagen supports: 1:1, 3:4, 4:3, 9:16, 16:9
  if (Math.abs(ratio - 1) < 0.1) return "1:1"
  if (Math.abs(ratio - 4 / 3) < 0.1) return "4:3"
  if (Math.abs(ratio - 3 / 4) < 0.1) return "3:4"
  if (Math.abs(ratio - 16 / 9) < 0.1) return "16:9"
  if (Math.abs(ratio - 9 / 16) < 0.1) return "9:16"
  // Default to closest
  if (ratio > 1.5) return "16:9"
  if (ratio < 0.67) return "9:16"
  if (ratio > 1) return "4:3"
  if (ratio < 1) return "3:4"
  return "1:1"
}

function insertIndex(filename: string, index: number): string {
  const ext = path.extname(filename)
  const base = path.basename(filename, ext)
  const dir = path.dirname(filename)
  return path.join(dir, `${base}-${index}${ext}`)
}

async function listModels() {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    console.error("Error: GEMINI_API_KEY environment variable is required")
    process.exit(1)
  }

  const ai = new GoogleGenAI({ apiKey })
  console.log("Available models with image generation support:\n")

  const models = await ai.models.list()
  const imageModels: string[] = []

  for await (const model of models) {
    const name = model.name?.replace("models/", "") || ""
    
    // Filter for image-related models
    if (name.includes("image") || name.includes("imagen")) {
      imageModels.push(name)
    }
  }

  if (imageModels.length === 0) {
    console.log("No image models found. Try these known models:")
    console.log("  gemini-3.1-flash-image-preview  (Nano Banana 2)")
    console.log("  gemini-2.0-flash-exp")
  } else {
    for (const m of imageModels.sort()) {
      console.log(`  ${m}`)
    }
  }
}

const args = parseArgs(process.argv)
if (args) {
  if (args.listModels) {
    listModels()
  } else {
    generate(args)
  }
}
