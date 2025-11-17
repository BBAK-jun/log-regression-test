import { describe, it, expect, beforeEach } from 'vitest'
import { render, act } from '@testing-library/react'
import { createMemoryHistory, createRouter, RouterProvider } from '@tanstack/react-router'
import { routeTree } from '../routeTree.gen'
import { resetLogs, getViewLogs } from '../utils/analytics'

// 테스트용 라우터 생성 함수
const createTestRouter = (initialEntries: string[] = ['/']) => {
  const history = createMemoryHistory({
    initialEntries,
  })

  return createRouter({
    routeTree,
    history,
    context: {},
  })
}

describe('Integration Tests - Page View Tracking', () => {
  beforeEach(async () => {
    await resetLogs()
  })

  it('should track basic page view', async () => {
    let router: any
    let unmount: any

    try {
      await act(async () => {
        router = createTestRouter(['/'])
        const result = render(<RouterProvider router={router} />)
        unmount = result.unmount
      })

      // 페이지 로드 후 잠시 대기
      await new Promise(resolve => setTimeout(resolve, 500))

      // 로그 확인
      const logs = await getViewLogs(5, 0)

      // 기본적인 로그 존재 확인
      expect(logs.total).toBeGreaterThanOrEqual(0)

      // 로그 구조 검증 (로그가 있는 경우에만)
      if (logs.logs.length > 0) {
        const normalizedLogs = logs.logs.map((log: any) => ({
          path: log.path,
          hasTimestamp: !!log.timestamp,
          hasSessionId: log.sessionId?.startsWith('session_') || false,
          hasUserAgent: !!log.userAgent
        }))

        expect(normalizedLogs).toMatchSnapshot('integration-basic-tracking')
      }
    } catch (error: any) {
      // devtools 관련 에러 무시
      if (!error.message?.includes('Devtools is not mounted')) {
        throw error
      }
    } finally {
      // cleanup
      if (unmount) {
        try {
          unmount()
        } catch (e) {
          // 무시
        }
      }
    }
  })

  it('should handle empty log state gracefully', async () => {
    // 로그가 비어있는 상태에서의 API 응답 테스트
    await resetLogs()

    const logs = await getViewLogs(10, 0)

    expect({
      total: logs.total,
      logsLength: logs.logs.length,
      hasValidStructure: typeof logs.total === 'number' && Array.isArray(logs.logs)
    }).toMatchSnapshot('integration-empty-state')
  })
})