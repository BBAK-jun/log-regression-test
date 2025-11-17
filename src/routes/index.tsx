import { createFileRoute, Link } from '@tanstack/react-router'
import { usePageViewTracking, usePageViewCount } from '../hooks/useAnalytics'

export const Route = createFileRoute('/')({
  component: Home,
})

function Home() {
  // 페이지 뷰 자동 트래킹
  usePageViewTracking()

  // 현재 페이지의 뷰 카운트 조회
  const { count, loading } = usePageViewCount('/')

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-xl font-bold text-gray-900">Log Regression Test</h1>
            <div className="flex space-x-6">
              <Link to="/" className="text-blue-600 hover:text-blue-800 font-medium">
                Home
              </Link>
              <Link to="/about" className="text-gray-600 hover:text-gray-800">
                About
              </Link>
              <Link to="/contact" className="text-gray-600 hover:text-gray-800">
                Contact
              </Link>
              <Link to="/dashboard" className="text-gray-600 hover:text-gray-800">
                Dashboard
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-6 py-12">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            로그 회귀 테스트 POC
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            MSW를 활용한 페이지 뷰 트래킹 및 스냅샷 회귀 테스트
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-8 mb-12">
          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="text-2xl mb-4">🔍</div>
            <h3 className="text-lg font-semibold mb-2">실시간 트래킹</h3>
            <p className="text-gray-600">
              페이지 방문을 실시간으로 추적하고 통계를 제공합니다.
            </p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="text-2xl mb-4">📊</div>
            <h3 className="text-lg font-semibold mb-2">데이터 시각화</h3>
            <p className="text-gray-600">
              수집된 로그 데이터를 직관적인 대시보드로 확인할 수 있습니다.
            </p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="text-2xl mb-4">🧪</div>
            <h3 className="text-lg font-semibold mb-2">회귀 테스트</h3>
            <p className="text-gray-600">
              스냅샷 기반 회귀 테스트로 로그 품질을 보장합니다.
            </p>
          </div>
        </div>

        {/* Current Page Stats */}
        <div className="bg-white p-6 rounded-lg shadow-md text-center">
          <h3 className="text-lg font-semibold mb-2">현재 페이지 통계</h3>
          {loading ? (
            <p className="text-gray-500">로딩 중...</p>
          ) : (
            <p className="text-2xl font-bold text-blue-600">{count}회 방문</p>
          )}
        </div>
      </div>
    </div>
  )
}
