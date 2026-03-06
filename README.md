# imgen

CLI for generating images using Google's Gemini/Nano Banana 2.

## Install

```bash
pnpm add -g imgen
# or
npx imgen "your prompt"
```

## Setup

Get an API key at https://aistudio.google.com/apikey

```bash
export GEMINI_API_KEY="your-key"
```

## Usage

```bash
imgen "cyberpunk poster for TGIF" -o poster.png
imgen "cat astronaut in space" --count 4
imgen "mountain landscape photo" -d 1920x1080
imgen --list-models
```

## Options

| Flag | Description | Default |
|------|-------------|---------|
| `-o, --output` | Output file | image.png |
| `-d, --dimensions` | WxH | 1024x1024 |
| `-n, --count` | Number of images | 1 |
| `-m, --model` | Model name | gemini-3.1-flash-image-preview |
| `-l, --list-models` | List models | - |

## Models

- `gemini-3.1-flash-image-preview` - Nano Banana 2 (default)
- `gemini-3-pro-image-preview` - Nano Banana Pro
- `imagen-4.0-generate-001` - Imagen 4

## License

MIT
