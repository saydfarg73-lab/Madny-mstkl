/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export class ModelAdapter {
  /**
   * Validates adapter availability and routing preferences between Gemini and local Qwen3.
   */
  public static async testConnection(endpoint?: string): Promise<{ status: string; latencyMs: number }> {
    const start = Date.now();
    try {
      if (endpoint) {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ model: 'qwen3', messages: [{ role: 'user', content: 'ping' }], max_tokens: 2 }),
        });
        if (res.ok) {
          return { status: 'ONLINE', latencyMs: Date.now() - start };
        }
      }
      return { status: 'OFFLINE', latencyMs: Date.now() - start };
    } catch {
      return { status: 'OFFLINE', latencyMs: Date.now() - start };
    }
  }
}
