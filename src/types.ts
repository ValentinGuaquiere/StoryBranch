import type { Node, Edge } from '@xyflow/react'

export interface StoryNodeData extends Record<string, unknown> {
  label: string
  text: string
}

export interface StoryEdgeData extends Record<string, unknown> {
  choiceText: string
}

export type StoryNode = Node<StoryNodeData, 'storyNode'>
export type StoryEdge = Edge<StoryEdgeData>

export interface StoryTree {
  id: string
  name: string
  nodes: StoryNode[]
  edges: StoryEdge[]
}
