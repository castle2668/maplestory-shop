import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { BackendError, backendFetch, getErrorStatus } from '../backendClient'

describe('BackendError', () => {
  it('should create an error with message and status', () => {
    const error = new BackendError('Not Found', 404)
    expect(error.message).toBe('Not Found')
    expect(error.status).toBe(404)
    expect(error.name).toBe('BackendError')
  })

  it('should be an instance of Error', () => {
    const error = new BackendError('Server Error', 500)
    expect(error).toBeInstanceOf(Error)
    expect(error).toBeInstanceOf(BackendError)
  })
})

describe('getErrorStatus', () => {
  it('should return the status for a BackendError with 4xx status', () => {
    const error = new BackendError('Bad Request', 400)
    expect(getErrorStatus(error)).toBe(400)
  })

  it('should return the status for a 404 error', () => {
    const error = new BackendError('Not Found', 404)
    expect(getErrorStatus(error)).toBe(404)
  })

  it('should return the status for a 422 error', () => {
    const error = new BackendError('Unprocessable', 422)
    expect(getErrorStatus(error)).toBe(422)
  })

  it('should return 500 for a BackendError with 5xx status', () => {
    const error = new BackendError('Internal Server Error', 500)
    expect(getErrorStatus(error)).toBe(500)
  })

  it('should return 500 for a BackendError with 3xx status', () => {
    const error = new BackendError('Redirect', 301)
    expect(getErrorStatus(error)).toBe(500)
  })

  it('should return 500 for a regular Error', () => {
    const error = new Error('Something went wrong')
    expect(getErrorStatus(error)).toBe(500)
  })

  it('should return 500 for non-Error values', () => {
    expect(getErrorStatus('string error')).toBe(500)
    expect(getErrorStatus(null)).toBe(500)
    expect(getErrorStatus(undefined)).toBe(500)
    expect(getErrorStatus(42)).toBe(500)
  })
})

describe('backendFetch', () => {
  const originalFetch = globalThis.fetch

  beforeEach(() => {
    globalThis.fetch = vi.fn()
  })

  afterEach(() => {
    globalThis.fetch = originalFetch
    vi.restoreAllMocks()
  })

  it('should make a GET request by default', async () => {
    const mockResponse = {
      ok: true,
      text: vi.fn().mockResolvedValue(JSON.stringify({ data: 'test' })),
    }
    vi.mocked(globalThis.fetch).mockResolvedValue(
      mockResponse as unknown as Response,
    )

    const result = await backendFetch('/products')

    expect(globalThis.fetch).toHaveBeenCalledWith(
      'http://localhost:3001/v1/products',
      {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        body: undefined,
      },
    )
    expect(result).toEqual({ data: 'test' })
  })

  it('should make a POST request with body', async () => {
    const mockResponse = {
      ok: true,
      text: vi.fn().mockResolvedValue(JSON.stringify({ success: true })),
    }
    vi.mocked(globalThis.fetch).mockResolvedValue(
      mockResponse as unknown as Response,
    )

    const body = { name: 'Test Product' }
    await backendFetch('/products', { method: 'POST', body })

    expect(globalThis.fetch).toHaveBeenCalledWith(
      'http://localhost:3001/v1/products',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      },
    )
  })

  it('should include Authorization header when accessToken is provided', async () => {
    const mockResponse = {
      ok: true,
      text: vi.fn().mockResolvedValue(JSON.stringify({ data: 'secure' })),
    }
    vi.mocked(globalThis.fetch).mockResolvedValue(
      mockResponse as unknown as Response,
    )

    await backendFetch('/cart', { accessToken: 'my-token' })

    expect(globalThis.fetch).toHaveBeenCalledWith(
      'http://localhost:3001/v1/cart',
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer my-token',
        },
        body: undefined,
      },
    )
  })

  it('should handle empty response body', async () => {
    const mockResponse = {
      ok: true,
      text: vi.fn().mockResolvedValue(''),
    }
    vi.mocked(globalThis.fetch).mockResolvedValue(
      mockResponse as unknown as Response,
    )

    const result = await backendFetch('/empty')
    expect(result).toEqual({ success: true })
  })

  it('should throw BackendError when response is not ok', async () => {
    const mockResponse = {
      ok: false,
      status: 404,
      json: vi.fn().mockResolvedValue({ message: 'Not Found' }),
    }
    vi.mocked(globalThis.fetch).mockResolvedValue(
      mockResponse as unknown as Response,
    )

    await expect(backendFetch('/not-found')).rejects.toThrow(BackendError)
    await expect(backendFetch('/not-found')).rejects.toThrow('Not Found')
  })

  it('should handle array error messages by joining them', async () => {
    const mockResponse = {
      ok: false,
      status: 400,
      json: vi
        .fn()
        .mockResolvedValue({ message: ['Error 1', 'Error 2', 'Error 3'] }),
    }
    vi.mocked(globalThis.fetch).mockResolvedValue(
      mockResponse as unknown as Response,
    )

    await expect(backendFetch('/bad-request')).rejects.toThrow(
      'Error 1; Error 2; Error 3',
    )
  })

  it('should use a default error message when no message is provided', async () => {
    const mockResponse = {
      ok: false,
      status: 503,
      json: vi.fn().mockResolvedValue({}),
    }
    vi.mocked(globalThis.fetch).mockResolvedValue(
      mockResponse as unknown as Response,
    )

    await expect(backendFetch('/service-unavailable')).rejects.toThrow(
      'API Error: 503',
    )
  })

  it('should handle non-JSON error responses gracefully', async () => {
    const mockResponse = {
      ok: false,
      status: 500,
      json: vi.fn().mockRejectedValue(new Error('Invalid JSON')),
    }
    vi.mocked(globalThis.fetch).mockResolvedValue(
      mockResponse as unknown as Response,
    )

    await expect(backendFetch('/server-error')).rejects.toThrow(
      'API Error: 500',
    )
  })

  it('should use PUT method when specified', async () => {
    const mockResponse = {
      ok: true,
      text: vi.fn().mockResolvedValue(JSON.stringify({ updated: true })),
    }
    vi.mocked(globalThis.fetch).mockResolvedValue(
      mockResponse as unknown as Response,
    )

    await backendFetch('/products/1', {
      method: 'PUT',
      body: { title: 'Updated' },
    })

    expect(globalThis.fetch).toHaveBeenCalledWith(
      'http://localhost:3001/v1/products/1',
      expect.objectContaining({ method: 'PUT' }),
    )
  })

  it('should use DELETE method when specified', async () => {
    const mockResponse = {
      ok: true,
      text: vi.fn().mockResolvedValue(''),
    }
    vi.mocked(globalThis.fetch).mockResolvedValue(
      mockResponse as unknown as Response,
    )

    await backendFetch('/products/1', { method: 'DELETE' })

    expect(globalThis.fetch).toHaveBeenCalledWith(
      'http://localhost:3001/v1/products/1',
      expect.objectContaining({ method: 'DELETE' }),
    )
  })
})
