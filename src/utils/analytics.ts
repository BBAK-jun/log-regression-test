// 세션 ID 생성 유틸리티
const generateSessionId = (): string => {
  return `session_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`
}

// 세션 ID 관리
let sessionId: string | null = null

const getSessionId = (): string => {
  if (!sessionId) {
    sessionId = generateSessionId()
  }
  return sessionId
}

// 페이지 뷰 트래킹 함수
export const trackPageView = async (path: string): Promise<void> => {
  try {
    const response = await fetch('/api/track/view', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        path,
        userAgent: navigator.userAgent,
        sessionId: getSessionId(),
      }),
    })

    if (!response.ok) {
      throw new Error(`Failed to track page view: ${response.statusText}`)
    }

    const data = await response.json()
    console.log('✅ Page view tracked:', data)
  } catch (error) {
    console.error('❌ Failed to track page view:', error)
  }
}

// 페이지 뷰 카운트 조회
export const getPageViewCount = async (path: string): Promise<number> => {
  try {
    const encodedPath = encodeURIComponent(path)
    const response = await fetch(`/api/track/view/${encodedPath}`)

    if (!response.ok) {
      throw new Error(`Failed to get page view count: ${response.statusText}`)
    }

    const data = await response.json()
    return data.count
  } catch (error) {
    console.error('❌ Failed to get page view count:', error)
    return 0
  }
}

// 모든 페이지 뷰 카운트 조회
export const getAllPageViews = async (): Promise<Array<{ path: string; count: number }>> => {
  try {
    const response = await fetch('/api/track/views')

    if (!response.ok) {
      throw new Error(`Failed to get all page views: ${response.statusText}`)
    }

    const data = await response.json()
    return data.views
  } catch (error) {
    console.error('❌ Failed to get all page views:', error)
    return []
  }
}

// 로그 조회 (테스트용)
export const getViewLogs = async (limit: number = 10, offset: number = 0) => {
  try {
    const response = await fetch(`/api/logs/views?limit=${limit}&offset=${offset}`)

    if (!response.ok) {
      throw new Error(`Failed to get view logs: ${response.statusText}`)
    }

    return await response.json()
  } catch (error) {
    console.error('❌ Failed to get view logs:', error)
    return { logs: [], total: 0, offset: 0, limit: 0 }
  }
}

// 로그 초기화 (테스트용)
export const resetLogs = async (): Promise<void> => {
  try {
    const response = await fetch('/api/logs/reset', {
      method: 'DELETE',
    })

    if (!response.ok) {
      throw new Error(`Failed to reset logs: ${response.statusText}`)
    }

    console.log('✅ Logs reset successfully')
  } catch (error) {
    console.error('❌ Failed to reset logs:', error)
  }
}

// HTTP 캡처 데이터 조회 (테스트용)
export const getHttpCaptures = async () => {
  try {
    const response = await fetch('/api/debug/http-captures')

    if (!response.ok) {
      throw new Error(`Failed to get HTTP captures: ${response.statusText}`)
    }

    return await response.json()
  } catch (error) {
    console.error('❌ Failed to get HTTP captures:', error)
    return { captures: [], total: 0 }
  }
}

// HTTP 캡처 데이터 초기화 (테스트용)
export const clearHttpCaptures = async (): Promise<void> => {
  try {
    const response = await fetch('/api/debug/http-captures', {
      method: 'DELETE',
    })

    if (!response.ok) {
      throw new Error(`Failed to clear HTTP captures: ${response.statusText}`)
    }

    console.log('✅ HTTP captures cleared successfully')
  } catch (error) {
    console.error('❌ Failed to clear HTTP captures:', error)
  }
}