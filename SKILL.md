---
name: using-imgen-cli
description: Generate images from text prompts using Gemini/Nano Banana 2 via imgen CLI
---

# imgen

Generate images from text prompts using Google's Gemini image models.

## Setup

Requires `GEMINI_API_KEY` env var. Get one at https://aistudio.google.com/apikey

## Usage

```bash
imgen "prompt" [options]
imgen --list-models
```

## Options

| Flag | Description | Default |
|------|-------------|---------|
| `-o, --output` | Output file path | image.png |
| `-d, --dimensions` | WxH (e.g., 800x600) | 1024x1024 |
| `-n, --count` | Number of images | 1 |
| `-m, --model` | Model name | gemini-3.1-flash-image-preview |
| `-l, --list-models` | List available models | - |

## Models

```bash
imgen --list-models  # discover available models
```

Common models:
- `gemini-3.1-flash-image-preview` - Nano Banana 2 (default, fast + quality)
- `gemini-3-pro-image-preview` - Nano Banana Pro (higher quality)
- `imagen-4.0-generate-001` - Imagen 4

## Examples

```bash
imgen "cyberpunk poster for TGIF" -o poster.png
imgen "minimalist coffee shop logo" -o logo.png
imgen "cat astronaut in space" --count 4
imgen "photo of mountain landscape" -m imagen-4.0-generate-001
```

## Notes

- Multiple images output as `name-1.png`, `name-2.png`, etc.
- Prompts may be blocked by safety filters
