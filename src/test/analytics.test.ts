import { describe, it, expect, beforeEach } from 'vitest'
import { trackPageView, getViewLogs, getAllPageViews, resetLogs } from '../utils/analytics'

describe('Analytics Logging System', () => {
  beforeEach(async () => {
    // 각 테스트 전에 로그 초기화
    await resetLogs()
  })

  describe('Page View Tracking', () => {
    it('should track single page view', async () => {
      // 페이지 뷰 트래킹
      await trackPageView('/')

      // 로그 조회
      const logs = await getViewLogs(10, 0)

      // 스냅샷 테스트 (시간 제외)
      const normalizedLogs = logs.logs.map((log: any) => ({
        path: log.path,
        userAgent: log.userAgent,
        sessionId: log.sessionId?.startsWith('session_') ? 'session_NORMALIZED' : log.sessionId
      }))

      expect(normalizedLogs).toMatchSnapshot('single-page-view-logs')
      expect(logs.total).toBe(1)
    })

    it('should track multiple page views', async () => {
      const pages = ['/', '/about', '/contact', '/dashboard', '/about']

      // 여러 페이지 뷰 트래킹
      for (const page of pages) {
        await trackPageView(page)
        // 약간의 지연으로 타임스탬프 차이 보장
        await new Promise(resolve => setTimeout(resolve, 10))
      }

      // 로그 조회
      const logs = await getViewLogs(10, 0)

      // 스냅샷 테스트 (시간과 세션ID 정규화)
      const normalizedLogs = logs.logs.map((log: any) => ({
        path: log.path,
        userAgent: log.userAgent,
        sessionId: log.sessionId?.startsWith('session_') ? 'session_NORMALIZED' : log.sessionId
      }))

      expect(normalizedLogs).toMatchSnapshot('multiple-page-view-logs')
      expect(logs.total).toBe(5)
    })

    it('should track page view counts correctly', async () => {
      const testScenario = [
        { path: '/', visits: 3 },
        { path: '/about', visits: 2 },
        { path: '/contact', visits: 1 },
        { path: '/dashboard', visits: 4 }
      ]

      // 시나리오에 따라 페이지 방문
      for (const scenario of testScenario) {
        for (let i = 0; i < scenario.visits; i++) {
          await trackPageView(scenario.path)
          await new Promise(resolve => setTimeout(resolve, 5))
        }
      }

      // 뷰 카운트 조회
      const views = await getAllPageViews()

      // 경로별로 정렬하여 일관된 순서 보장
      const sortedViews = views.sort((a, b) => a.path.localeCompare(b.path))

      expect(sortedViews).toMatchSnapshot('page-view-counts')

      // 총 방문 수 검증
      const totalVisits = sortedViews.reduce((sum, view) => sum + view.count, 0)
      expect(totalVisits).toBe(10)
    })
  })

  describe('Log Structure Regression Tests', () => {
    it('should maintain consistent log structure', async () => {
      // 표준 로그 엔트리 생성
      await trackPageView('/test-page')

      const logs = await getViewLogs(1, 0)
      const logEntry = logs.logs[0]

      // 로그 구조 검증
      expect(logEntry).toHaveProperty('path')
      expect(logEntry).toHaveProperty('timestamp')
      expect(logEntry).toHaveProperty('userAgent')
      expect(logEntry).toHaveProperty('sessionId')

      // 로그 구조 스냅샷 (값은 정규화)
      const normalizedLogStructure = {
        path: typeof logEntry.path,
        timestamp: typeof logEntry.timestamp,
        userAgent: typeof logEntry.userAgent,
        sessionId: typeof logEntry.sessionId,
        hasValidTimestamp: !isNaN(new Date(logEntry.timestamp).getTime()),
        hasValidSessionId: logEntry.sessionId?.startsWith('session_') || false
      }

      expect(normalizedLogStructure).toMatchSnapshot('log-entry-structure')
    })

    it('should maintain consistent API response structure', async () => {
      await trackPageView('/api-test')

      const [logsResponse, viewsResponse] = await Promise.all([
        getViewLogs(5, 0),
        getAllPageViews()
      ])

      // API 응답 구조 검증
      const logsStructure = {
        hasLogs: Array.isArray(logsResponse.logs),
        hasTotal: typeof logsResponse.total === 'number',
        hasOffset: typeof logsResponse.offset === 'number',
        hasLimit: typeof logsResponse.limit === 'number',
        logEntryKeys: logsResponse.logs.length > 0 ? Object.keys(logsResponse.logs[0]).sort() : []
      }

      const viewsStructure = {
        hasViews: Array.isArray(viewsResponse),
        viewEntryKeys: viewsResponse.length > 0 ? Object.keys(viewsResponse[0]).sort() : ['count', 'path']
      }

      expect({
        logs: logsStructure,
        views: viewsStructure
      }).toMatchSnapshot('api-response-structure')
    })
  })

  describe('Edge Cases and Error Handling', () => {
    it('should handle special characters in paths', async () => {
      const specialPaths = [
        '/path with spaces',
        '/path-with-한글',
        '/path/with/deep/nesting',
        '/path?query=param&other=value',
        '/path#hash-fragment'
      ]

      for (const path of specialPaths) {
        await trackPageView(path)
        await new Promise(resolve => setTimeout(resolve, 5))
      }

      const views = await getAllPageViews()
      const sortedViews = views.sort((a, b) => a.path.localeCompare(b.path))

      // 특수 문자가 있는 경로들이 올바르게 저장되는지 확인
      expect(sortedViews.map(v => v.path)).toMatchSnapshot('special-character-paths')
    })

    it('should handle empty and null scenarios gracefully', async () => {
      // 빈 로그 상태에서의 API 응답
      const emptyLogs = await getViewLogs(10, 0)
      const emptyViews = await getAllPageViews()

      expect({
        emptyLogs: emptyLogs,
        emptyViews: emptyViews
      }).toMatchSnapshot('empty-state-responses')
    })
  })
})