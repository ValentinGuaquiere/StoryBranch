import { memo } from 'react'
import { Handle, Position, type NodeProps } from '@xyflow/react'
import type { StoryNode } from '../types'
import './StoryNode.css'

function StoryNodeComponent({ data, selected }: NodeProps<StoryNode>) {
  return (
    <div className={`story-node ${selected ? 'story-node--selected' : ''}`}>
      <Handle type="target" position={Position.Left} className="story-handle" />
      <div className="story-node__title">{data.label}</div>
      <div className="story-node__text">{data.text}</div>
      <Handle type="source" position={Position.Right} className="story-handle" />
    </div>
  )
}

export default memo(StoryNodeComponent)
