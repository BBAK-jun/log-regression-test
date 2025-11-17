import { createFileRoute } from '@tanstack/react-router'
import { usePageViewTracking, usePageViewCount } from '../../hooks/useAnalytics'

export const Route = createFileRoute('/contact/')({
  component: Contact,
})

function Contact() {
  // 페이지 뷰 자동 트래킹
  usePageViewTracking()

  // 현재 페이지의 뷰 카운트 조회
  const { count, loading } = usePageViewCount('/contact')

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-4">Contact Page</h1>
      <p className="text-gray-600 mb-4">
        문의사항이 있으시면 언제든지 연락해주세요.
      </p>
      <div className="bg-green-50 p-4 rounded-lg mb-4">
        <h2 className="text-lg font-semibold mb-2">연락처 정보</h2>
        <ul className="space-y-2">
          <li>📧 Email: contact@example.com</li>
          <li>📞 Phone: 02-1234-5678</li>
          <li>🏢 Address: 서울시 강남구 테헤란로 123</li>
        </ul>
      </div>
      <div className="bg-purple-50 p-4 rounded-lg">
        <h2 className="text-lg font-semibold mb-2">페이지 뷰 통계</h2>
        {loading ? (
          <p>로딩 중...</p>
        ) : (
          <p>이 페이지의 방문 횟수: <span className="font-bold text-purple-600">{count}</span>회</p>
        )}
      </div>
    </div>
  )
}