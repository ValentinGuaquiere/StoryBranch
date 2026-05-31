import { memo } from 'react'
import { getBezierPath, EdgeLabelRenderer, BaseEdge, type EdgeProps } from '@xyflow/react'
import type { StoryEdge } from '../types'

function StoryEdgeComponent({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data,
  selected,
}: EdgeProps<StoryEdge>) {
  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  })

  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        style={{
          stroke: selected ? 'rgba(108,92,231,0.85)' : 'rgba(0,0,0,0.18)',
          strokeWidth: selected ? 2 : 1.5,
          transition: 'stroke 0.2s, stroke-width 0.2s',
        }}
        markerEnd={selected ? 'url(#arrow-selected)' : 'url(#arrow)'}
      />
      {data?.choiceText && (
        <EdgeLabelRenderer>
          <div
            style={{
              position: 'absolute',
              transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
              pointerEvents: 'all',
            }}
            className="edge-label"
          >
            <span className="edge-label__text">{data.choiceText}</span>
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  )
}

export default memo(StoryEdgeComponent)
