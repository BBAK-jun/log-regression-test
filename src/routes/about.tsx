import { createFileRoute } from '@tanstack/react-router'
import { usePageViewTracking, usePageViewCount } from '../hooks/useAnalytics'

export const Route = createFileRoute('/about')({
  component: About,
})

function About() {
  // 페이지 뷰 자동 트래킹
  usePageViewTracking()

  // 현재 페이지의 뷰 카운트 조회
  const { count, loading } = usePageViewCount('/about')

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-4">About Page</h1>
      <p className="text-gray-600 mb-4">
        이 페이지는 로그 회귀 테스트를 위한 About 페이지입니다.
      </p>
      <div className="bg-blue-50 p-4 rounded-lg">
        <h2 className="text-lg font-semibold mb-2">페이지 뷰 통계</h2>
        {loading ? (
          <p>로딩 중...</p>
        ) : (
          <p>이 페이지의 방문 횟수: <span className="font-bold text-blue-600">{count}</span>회</p>
        )}
      </div>
    </div>
  )
}