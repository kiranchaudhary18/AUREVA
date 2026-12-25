import { lazy, Suspense } from 'react'
import { PageLoader } from '../components/common/PageLoader'

const ExploreHomePage = lazy(() => import('../features/exploreHome/ExploreHomePage'))

/**
 * Lazy-loaded route wrapper keeping Three.js / React Three Fiber / Drei
 * completely isolated from the main homepage bundle.
 */
export function ExploreHome() {
  return (
    <Suspense fallback={<PageLoader label="Preparing your 3D home..." />}>
      <ExploreHomePage />
    </Suspense>
  )
}
