# Qwen3 Local Setup Guide & Specifications

## Endpoint Configuration
- **Base URL**: `http://127.0.0.1:18082/v1/chat/completions`
- **Context Window**: 8192 tokens
- **Timeout**: 20 seconds minimum

## Hardware Requirements
- **RAM / VRAM**: Minimum 16GB VRAM (e.g., NVIDIA RTX 4080 / 3090 or Apple Silicon M-series 32GB) for running Qwen3 quantized models.
- **Port**: 18082 local TCP port listening for OpenAI-compatible chat completion requests.

## Safety & Governance
- Do not modify or overwrite local model weights automatically without explicit user approval.
- Ensure fallback to Gemini or safe abstention if local endpoint is offline.
