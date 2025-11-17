import { describe, it, expect, beforeEach } from 'vitest'
import { trackPageView, getViewLogs, resetLogs, getHttpCaptures, clearHttpCaptures } from '../utils/analytics'

describe('HTTP Payload & Response Snapshot Tests', () => {
  beforeEach(async () => {
    // 각 테스트 전에 모든 데이터 초기화
    await resetLogs()
    await clearHttpCaptures()
  })

  describe('POST /api/track/view HTTP Snapshots', () => {
    it('should capture POST request payload and response', async () => {
      // 페이지 뷰 트래킹 수행
      await trackPageView('/test-page')

      // HTTP 캡처 데이터 조회
      const captures = await getHttpCaptures()

      // POST 요청만 필터링
      const postRequests = captures.captures.filter((capture: any) =>
        capture.method === 'POST' && capture.url === '/api/track/view'
      )

      expect(postRequests).toHaveLength(1)

      const capture = postRequests[0]

      // 민감한 데이터 정규화 (타임스탬프, 세션ID 등)
      const normalizedCapture = {
        method: capture.method,
        url: capture.url,
        headers: {
          'content-type': capture.headers['content-type'],
          'accept': capture.headers['accept'],
          // User-Agent는 환경마다 다르므로 정규화
          'user-agent': capture.headers['user-agent'] ? 'NORMALIZED_USER_AGENT' : undefined
        },
        requestBody: {
          path: capture.requestBody.path,
          userAgent: capture.requestBody.userAgent ? 'NORMALIZED_USER_AGENT' : undefined,
          sessionId: capture.requestBody.sessionId?.startsWith('session_') ? 'session_NORMALIZED' : capture.requestBody.sessionId
        },
        responseBody: {
          success: capture.responseBody.success,
          path: capture.responseBody.path,
          count: capture.responseBody.count,
          timestamp: typeof capture.responseBody.timestamp === 'number' ? 'NORMALIZED_TIMESTAMP' : capture.responseBody.timestamp
        },
        responseStatus: capture.responseStatus
      }

      expect(normalizedCapture).toMatchSnapshot('post-track-view-http-capture')
    })

    it('should capture multiple POST requests with different paths', async () => {
      const testPaths = ['/home', '/about', '/contact']

      // 여러 페이지 뷰 트래킹
      for (const path of testPaths) {
        await trackPageView(path)
        // 각 요청 간 시간 차이 보장
        await new Promise(resolve => setTimeout(resolve, 10))
      }

      const captures = await getHttpCaptures()
      const postRequests = captures.captures.filter((capture: any) =>
        capture.method === 'POST' && capture.url === '/api/track/view'
      )

      expect(postRequests).toHaveLength(3)

      // 모든 POST 요청의 정규화된 데이터
      const normalizedCaptures = postRequests.map((capture: any) => ({
        method: capture.method,
        url: capture.url,
        requestBody: {
          path: capture.requestBody.path,
          userAgent: capture.requestBody.userAgent ? 'NORMALIZED_USER_AGENT' : undefined,
          sessionId: capture.requestBody.sessionId?.startsWith('session_') ? 'session_NORMALIZED' : capture.requestBody.sessionId
        },
        responseBody: {
          success: capture.responseBody.success,
          path: capture.responseBody.path,
          count: capture.responseBody.count,
          timestamp: typeof capture.responseBody.timestamp === 'number' ? 'NORMALIZED_TIMESTAMP' : capture.responseBody.timestamp
        },
        responseStatus: capture.responseStatus
      }))

      expect(normalizedCaptures).toMatchSnapshot('multiple-post-track-view-http-captures')
    })
  })

  describe('GET API HTTP Snapshots', () => {
    it('should capture GET /api/track/views HTTP payload and response', async () => {
      // 초기 데이터 설정
      await trackPageView('/page1')
      await trackPageView('/page2')
      await trackPageView('/page1') // 중복 방문

      // HTTP 캡처 초기화 (설정 요청들 제거)
      await clearHttpCaptures()

      // 모든 뷰 카운트 조회
      const response = await fetch('/api/track/views')
      await response.json()

      const captures = await getHttpCaptures()
      const getRequests = captures.captures.filter((capture: any) =>
        capture.method === 'GET' && capture.url === '/api/track/views'
      )

      expect(getRequests).toHaveLength(1)

      const capture = getRequests[0]

      const normalizedCapture = {
        method: capture.method,
        url: capture.url,
        headers: {
          'accept': capture.headers['accept'],
        },
        requestBody: capture.requestBody,
        responseBody: {
          views: capture.responseBody.views.map((view: any) => ({
            path: view.path,
            count: view.count
          })).sort((a: any, b: any) => a.path.localeCompare(b.path)) // 일관된 순서
        },
        responseStatus: capture.responseStatus
      }

      expect(normalizedCapture).toMatchSnapshot('get-track-views-http-capture')
    })

    it('should capture GET /api/logs/views HTTP payload and response', async () => {
      // 초기 데이터 설정
      await trackPageView('/test-log-1')
      await trackPageView('/test-log-2')

      // HTTP 캡처 초기화
      await clearHttpCaptures()

      // 로그 조회 API 직접 호출
      const response = await fetch('/api/logs/views?limit=5&offset=0')
      await response.json()

      const captures = await getHttpCaptures()
      const getRequests = captures.captures.filter((capture: any) =>
        capture.method === 'GET' && capture.url.startsWith('/api/logs/views')
      )

      expect(getRequests).toHaveLength(1)

      const capture = getRequests[0]

      const normalizedCapture = {
        method: capture.method,
        url: capture.url,
        headers: {
          'accept': capture.headers['accept'],
        },
        requestBody: capture.requestBody,
        responseBody: {
          logs: capture.responseBody.logs.map((log: any) => ({
            path: log.path,
            timestamp: typeof log.timestamp === 'string' ? 'NORMALIZED_TIMESTAMP' : log.timestamp,
            userAgent: log.userAgent ? 'NORMALIZED_USER_AGENT' : log.userAgent,
            sessionId: log.sessionId?.startsWith('session_') ? 'session_NORMALIZED' : log.sessionId
          })),
          total: capture.responseBody.total,
          offset: capture.responseBody.offset,
          limit: capture.responseBody.limit
        },
        responseStatus: capture.responseStatus
      }

      expect(normalizedCapture).toMatchSnapshot('get-logs-views-http-capture')
    })
  })

  describe('DELETE API HTTP Snapshots', () => {
    it('should capture DELETE /api/logs/reset HTTP payload and response', async () => {
      // 초기 데이터 설정
      await trackPageView('/to-be-deleted')

      // HTTP 캡처 초기화
      await clearHttpCaptures()

      // 로그 리셋 수행
      await resetLogs()

      const captures = await getHttpCaptures()
      const deleteRequests = captures.captures.filter((capture: any) =>
        capture.method === 'DELETE' && capture.url === '/api/logs/reset'
      )

      expect(deleteRequests).toHaveLength(1)

      const capture = deleteRequests[0]

      const normalizedCapture = {
        method: capture.method,
        url: capture.url,
        headers: {
          // DELETE 요청의 일반적인 헤더만 포함
          'accept': capture.headers['accept'],
        },
        requestBody: capture.requestBody,
        responseBody: capture.responseBody,
        responseStatus: capture.responseStatus
      }

      expect(normalizedCapture).toMatchSnapshot('delete-logs-reset-http-capture')
    })
  })

  describe('Complete HTTP Flow Snapshots', () => {
    it('should capture complete user session HTTP flow', async () => {
      // HTTP 캡처 초기화
      await clearHttpCaptures()

      // 사용자 세션 시뮬레이션
      await trackPageView('/')
      await trackPageView('/about')
      await trackPageView('/')  // 재방문

      // 통계 조회
      const response = await fetch('/api/track/views')
      await response.json()

      // 로그 조회
      await getViewLogs(10, 0)

      const captures = await getHttpCaptures()

      // 전체 HTTP 흐름 정규화
      const normalizedFlow = captures.captures.map((capture: any) => ({
        method: capture.method,
        url: capture.url,
        hasRequestBody: capture.requestBody !== null,
        requestBodyType: capture.requestBody ? typeof capture.requestBody : null,
        responseStatus: capture.responseStatus,
        responseBodyKeys: Object.keys(capture.responseBody || {}).sort()
      }))

      expect({
        totalRequests: captures.total,
        requestFlow: normalizedFlow
      }).toMatchSnapshot('complete-user-session-http-flow')
    })
  })
})