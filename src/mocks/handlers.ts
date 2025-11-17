import { http, HttpResponse } from 'msw'

// 로그 데이터 저장소 (실제로는 Redis, DB 등에 저장)
const viewCounts = new Map<string, number>()
const viewLogs: Array<{
  path: string
  timestamp: number
  userAgent?: string
  sessionId?: string
}> = []

// HTTP 요청/응답 캡처 저장소 (테스트용)
const httpCaptures: Array<{
  method: string
  url: string
  headers: Record<string, string>
  requestBody: any
  responseBody: any
  responseStatus: number
  timestamp: number
}> = []

export const handlers = [
  // 페이지 뷰 카운트 증가 API
  http.post('/api/track/view', async ({ request }) => {
    const requestBody = await request.json() as {
      path: string
      userAgent?: string
      sessionId?: string
    }

    const { path, userAgent, sessionId } = requestBody

    // 뷰 카운트 증가
    const currentCount = viewCounts.get(path) || 0
    viewCounts.set(path, currentCount + 1)

    // 로그 저장
    viewLogs.push({
      path,
      timestamp: Date.now(),
      userAgent,
      sessionId
    })

    console.log(`[LOG] Page view tracked: ${path} (count: ${currentCount + 1})`)

    const responseBody = {
      success: true,
      path,
      count: currentCount + 1,
      timestamp: Date.now()
    }

    // HTTP 요청/응답 캡처
    httpCaptures.push({
      method: 'POST',
      url: '/api/track/view',
      headers: Object.fromEntries(request.headers.entries()),
      requestBody,
      responseBody,
      responseStatus: 200,
      timestamp: Date.now()
    })

    return HttpResponse.json(responseBody)
  }),

  // 페이지 뷰 카운트 조회 API
  http.get('/api/track/view/:path', ({ request, params }) => {
    const { path } = params
    const decodedPath = decodeURIComponent(path as string)
    const count = viewCounts.get(decodedPath) || 0

    const responseBody = {
      path: decodedPath,
      count
    }

    // HTTP 요청/응답 캡처
    httpCaptures.push({
      method: 'GET',
      url: `/api/track/view/${path}`,
      headers: Object.fromEntries(request.headers.entries()),
      requestBody: null,
      responseBody,
      responseStatus: 200,
      timestamp: Date.now()
    })

    return HttpResponse.json(responseBody)
  }),

  // 모든 뷰 카운트 조회 API
  http.get('/api/track/views', ({ request }) => {
    const views = Array.from(viewCounts.entries()).map(([path, count]) => ({
      path,
      count
    }))

    const responseBody = { views }

    // HTTP 요청/응답 캡처
    httpCaptures.push({
      method: 'GET',
      url: '/api/track/views',
      headers: Object.fromEntries(request.headers.entries()),
      requestBody: null,
      responseBody,
      responseStatus: 200,
      timestamp: Date.now()
    })

    return HttpResponse.json(responseBody)
  }),

  // 로그 조회 API (스냅샷 테스트용)
  http.get('/api/logs/views', ({ request }) => {
    const url = new URL(request.url)
    const limit = parseInt(url.searchParams.get('limit') || '10')
    const offset = parseInt(url.searchParams.get('offset') || '0')

    const paginatedLogs = viewLogs
      .slice(offset, offset + limit)
      .map(log => ({
        ...log,
        timestamp: new Date(log.timestamp).toISOString()
      }))

    const responseBody = {
      logs: paginatedLogs,
      total: viewLogs.length,
      offset,
      limit
    }

    // HTTP 요청/응답 캡처
    httpCaptures.push({
      method: 'GET',
      url: `/api/logs/views?limit=${limit}&offset=${offset}`,
      headers: Object.fromEntries(request.headers.entries()),
      requestBody: null,
      responseBody,
      responseStatus: 200,
      timestamp: Date.now()
    })

    return HttpResponse.json(responseBody)
  }),

  // 로그 초기화 API (테스트용)
  http.delete('/api/logs/reset', ({ request }) => {
    viewCounts.clear()
    viewLogs.length = 0

    const responseBody = {
      success: true,
      message: 'All logs and counts have been reset'
    }

    // HTTP 요청/응답 캡처
    httpCaptures.push({
      method: 'DELETE',
      url: '/api/logs/reset',
      headers: Object.fromEntries(request.headers.entries()),
      requestBody: null,
      responseBody,
      responseStatus: 200,
      timestamp: Date.now()
    })

    return HttpResponse.json(responseBody)
  }),

  // HTTP 캡처 데이터 조회 API (테스트용)
  http.get('/api/debug/http-captures', ({ request }) => {
    const responseBody = {
      captures: httpCaptures,
      total: httpCaptures.length
    }

    return HttpResponse.json(responseBody)
  }),

  // HTTP 캡처 데이터 초기화 API (테스트용)
  http.delete('/api/debug/http-captures', ({ request }) => {
    const captureCount = httpCaptures.length
    httpCaptures.length = 0

    const responseBody = {
      success: true,
      message: `Cleared ${captureCount} HTTP captures`,
      clearedCount: captureCount
    }

    return HttpResponse.json(responseBody)
  })
]