import { useState } from 'react'

/** 全屏动态视频背景 + 双层遮罩，children 为页面内容 */
export default function BgVideo({ src = '/videos/bg-main.mp4', children }) {
  const [loading, setLoading] = useState(true)
  return (
    <div className="video-bg-wrap">
      {loading && (
        <div className="video-loading">
          <div className="loading-text">平台资源加载中，请稍候...</div>
        </div>
      )}
      <video
        className="bg-video"
        autoPlay muted loop playsInline preload="auto"
        onLoadedData={() => setLoading(false)}
        onError={() => setLoading(false)}
      >
        <source src={src} type="video/mp4" />
      </video>
      <div className="mask-layer-1" />
      <div className="mask-layer-2" />
      <div className="page-content">{children}</div>
    </div>
  )
}
