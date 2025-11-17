import { setupWorker } from 'msw/browser'
import { handlers } from './handlers'

// 브라우저용 MSW 워커 설정
export const worker = setupWorker(...handlers)

// 개발 환경에서만 워커 시작
export const startMocking = async () => {
  if (process.env.NODE_ENV === 'development') {
    await worker.start({
      onUnhandledRequest: 'bypass'
    })
    console.log('🔧 MSW started for development')
  }
}