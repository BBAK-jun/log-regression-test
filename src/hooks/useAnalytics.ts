import { useEffect, useState } from 'react'
import { useLocation } from '@tanstack/react-router'
import { trackPageView } from '../utils/analytics'

// 페이지 뷰 자동 트래킹 훅
export const usePageViewTracking = () => {
  const location = useLocation()

  useEffect(() => {
    // 페이지가 변경될 때마다 뷰 카운트 트래킹
    trackPageView(location.pathname)
  }, [location.pathname])
}

// 특정 페이지의 뷰 카운트를 실시간으로 조회하는 훅
export const usePageViewCount = (path: string) => {
  const [count, setCount] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchCount = async () => {
      setLoading(true)
      try {
        const response = await fetch(`/api/track/view/${encodeURIComponent(path)}`)
        const data = await response.json()
        setCount(data.count)
      } catch (error) {
        console.error('Failed to fetch view count:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchCount()
  }, [path])

  return { count, loading }
}