import { useEffect, useRef } from 'react'
import * as echarts from 'echarts'

/** 通用 ECharts 容器：option 变化时重绘，窗口变化时自适应 */
export default function EChart({ option, height = 340 }) {
  const ref = useRef(null)
  const ins = useRef(null)

  useEffect(() => {
    if (!ref.current) return
    ins.current = echarts.init(ref.current)
    const onResize = () => ins.current?.resize()
    window.addEventListener('resize', onResize)
    return () => {
      window.removeEventListener('resize', onResize)
      ins.current?.dispose()
    }
  }, [])

  useEffect(() => {
    if (ins.current && option) ins.current.setOption(option, true)
  }, [option])

  return <div ref={ref} style={{ width: '100%', height }} />
}
