import { useEffect, useState } from 'react'

// Answers are kept for a few minutes, so going back to a list is instant.
const FRESH_MS = 5 * 60 * 1000
const cache = new Map()

function cached(path) {
  const hit = cache.get(path)
  return hit && Date.now() - hit.at < FRESH_MS ? hit.body : undefined
}

async function fetchApi(path) {
  const hit = cached(path)
  if (hit) return hit

  const response = await fetch(`/api/${path}`, { headers: { Accept: 'application/json' } })
  const body = await response.json()
  if (body.status !== 200) {
    // The API answers 400 for a project or unit that does not exist or is hidden.
    throw Object.assign(new Error(body.message), { notFound: body.status === 400 })
  }
  cache.set(path, { at: Date.now(), body })
  return body
}

/** Reads one API address. With `keep`, the previous answer stays on screen while the next one loads. */
export function useApi(path, { keep = false } = {}) {
  const [state, setState] = useState({})
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!path) return undefined
    let current = true
    fetchApi(path).then(
      (body) => current && setState({ path, body }),
      (error) => current && setState({ path, error }),
    )
    return () => { current = false }
  }, [path, attempt])

  const answered = state.path === path
  const body = (path && cached(path)) || (answered || keep ? state.body : undefined)
  const error = answered ? state.error : undefined

  return {
    data: body?.data,
    pagination: body?.pagination,
    error,
    loading: Boolean(path) && !error && !answered && !cached(path),
    retry: () => {
      setState({})
      setAttempt((n) => n + 1)
    },
  }
}
