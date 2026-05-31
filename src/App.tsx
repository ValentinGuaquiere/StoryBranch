import { useCallback, useEffect, useRef, useState } from 'react'
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  addEdge,
  applyNodeChanges,
  applyEdgeChanges,
  type OnConnect,
  type OnNodesChange,
  type OnEdgesChange,
  type Connection,
  type NodeMouseHandler,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'

import StoryNodeComponent from './components/StoryNode'
import StoryEdgeComponent from './components/StoryEdge'
import NodeEditor from './components/NodeEditor'
import Toolbar from './components/Toolbar'
import ConfirmDialog from './components/ConfirmDialog'
import { loadTrees, saveTrees, loadActiveTreeId, saveActiveTreeId } from './storage'
import type { StoryNode, StoryEdge, StoryNodeData, StoryTree } from './types'
import './App.css'

const nodeTypes = { storyNode: StoryNodeComponent }
const edgeTypes = { storyEdge: StoryEdgeComponent }

let _nodeCounter = 20
let _treeCounter = 10
const nextNodeId = () => String(++_nodeCounter)
const nextTreeId = () => `tree-${++_treeCounter}`

export default function App() {
  const [trees, setTrees] = useState<StoryTree[]>(() => loadTrees())
  const [activeTreeId, setActiveTreeId] = useState<string>(() => {
    const loaded = loadTrees()
    return loadActiveTreeId(loaded)
  })
  const [selectedNode, setSelectedNode] = useState<StoryNode | null>(null)
  const [showClearConfirm, setShowClearConfirm] = useState(false)
  const wrapperRef = useRef<HTMLDivElement>(null)

  useEffect(() => { saveTrees(trees) }, [trees])
  useEffect(() => { saveActiveTreeId(activeTreeId) }, [activeTreeId])

  const activeTree = trees.find(t => t.id === activeTreeId)!

  const updateActiveTree = useCallback(
    (patch: Partial<Pick<StoryTree, 'nodes' | 'edges'>>) => {
      setTrees(ts => ts.map(t => t.id === activeTreeId ? { ...t, ...patch } : t))
    },
    [activeTreeId],
  )

  // ── ReactFlow handlers ──────────────────────────────────────────────────────

  const onNodesChange: OnNodesChange<StoryNode> = useCallback(
    changes => updateActiveTree({ nodes: applyNodeChanges(changes, activeTree.nodes) }),
    [activeTree.nodes, updateActiveTree],
  )

  const onEdgesChange: OnEdgesChange<StoryEdge> = useCallback(
    changes => updateActiveTree({ edges: applyEdgeChanges(changes, activeTree.edges) }),
    [activeTree.edges, updateActiveTree],
  )

  const onConnect: OnConnect = useCallback(
    (connection: Connection) =>
      updateActiveTree({
        edges: addEdge(
          { ...connection, type: 'storyEdge', data: { choiceText: 'Choix…' } } as StoryEdge,
          activeTree.edges,
        ),
      }),
    [activeTree.edges, updateActiveTree],
  )

  const onNodeClick: NodeMouseHandler<StoryNode> = useCallback((_evt, node) => {
    setSelectedNode(node)
  }, [])

  const onPaneClick = useCallback(() => setSelectedNode(null), [])

  // ── Node editing ────────────────────────────────────────────────────────────

  const handleUpdateNode = useCallback(
    (id: string, patch: Partial<StoryNodeData>) => {
      updateActiveTree({
        nodes: activeTree.nodes.map(n =>
          n.id === id ? { ...n, data: { ...n.data, ...patch } } : n,
        ),
      })
      setSelectedNode(prev =>
        prev?.id === id ? { ...prev, data: { ...prev.data, ...patch } } : prev,
      )
    },
    [activeTree.nodes, updateActiveTree],
  )

  const handleDeleteNode = useCallback(
    (id: string) => {
      updateActiveTree({
        nodes: activeTree.nodes.filter(n => n.id !== id),
        edges: activeTree.edges.filter(e => e.source !== id && e.target !== id),
      })
    },
    [activeTree.nodes, activeTree.edges, updateActiveTree],
  )

  const handleAddNode = useCallback(() => {
    const id = nextNodeId()
    const node: StoryNode = {
      id,
      type: 'storyNode',
      position: { x: 200 + Math.random() * 300, y: 150 + Math.random() * 300 },
      data: { label: 'Nouvelle scène', text: 'Décrivez la scène ici…' },
    }
    updateActiveTree({ nodes: [...activeTree.nodes, node] })
    setSelectedNode(node)
  }, [activeTree.nodes, updateActiveTree])

  const handleClearAll = useCallback(() => {
    updateActiveTree({ nodes: [], edges: [] })
    setSelectedNode(null)
    setShowClearConfirm(false)
  }, [updateActiveTree])

  // ── Tree management ─────────────────────────────────────────────────────────

  const handleSelectTree = useCallback((id: string) => {
    setActiveTreeId(id)
    setSelectedNode(null)
  }, [])

  const handleNewTree = useCallback(() => {
    const id = nextTreeId()
    const tree: StoryTree = {
      id,
      name: 'Nouvelle histoire',
      nodes: [],
      edges: [],
    }
    setTrees(ts => [...ts, tree])
    setActiveTreeId(id)
    setSelectedNode(null)
  }, [])

  const handleRenameTree = useCallback((id: string, name: string) => {
    setTrees(ts => ts.map(t => t.id === id ? { ...t, name } : t))
  }, [])

  const handleDeleteTree = useCallback((id: string) => {
    setTrees(ts => {
      const next = ts.filter(t => t.id !== id)
      if (id === activeTreeId && next.length > 0) {
        setActiveTreeId(next[0].id)
      }
      setSelectedNode(null)
      return next
    })
  }, [activeTreeId])

  return (
    <div className="app">
      <Toolbar
        trees={trees}
        activeTreeId={activeTreeId}
        onSelectTree={handleSelectTree}
        onNewTree={handleNewTree}
        onRenameTree={handleRenameTree}
        onDeleteTree={handleDeleteTree}
        onAddNode={handleAddNode}
        onClearAll={() => setShowClearConfirm(true)}
      />

      <div
        className="flow-wrapper"
        ref={wrapperRef}
        style={{ marginLeft: 200, marginRight: selectedNode ? 320 : 0 }}
      >
        <ReactFlow
          key={activeTreeId}
          nodes={activeTree.nodes}
          edges={activeTree.edges}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onNodeClick={onNodeClick}
          onPaneClick={onPaneClick}
          fitView
          fitViewOptions={{ padding: 0.15 }}
          minZoom={0.15}
          maxZoom={2}
          deleteKeyCode="Delete"
          proOptions={{ hideAttribution: true }}
        >
          <Background color="rgba(0,0,0,0.06)" gap={28} size={1} />
          <Controls
            style={{
              background: '#ffffff',
              border: '1px solid rgba(0,0,0,0.08)',
              borderRadius: 10,
              boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
            }}
          />
          <MiniMap
            style={{
              background: '#ffffff',
              border: '1px solid rgba(0,0,0,0.08)',
              borderRadius: 10,
              boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
            }}
            nodeColor="rgba(108,92,231,0.5)"
            maskColor="rgba(242,241,238,0.75)"
          />

          <svg style={{ position: 'absolute', width: 0, height: 0 }}>
            <defs>
              <marker id="arrow" markerWidth="8" markerHeight="8" refX="5" refY="3" orient="auto">
                <path d="M0,0 L0,6 L6,3 z" fill="rgba(0,0,0,0.18)" />
              </marker>
              <marker id="arrow-selected" markerWidth="8" markerHeight="8" refX="5" refY="3" orient="auto">
                <path d="M0,0 L0,6 L6,3 z" fill="rgba(108,92,231,0.9)" />
              </marker>
            </defs>
          </svg>
        </ReactFlow>

        {activeTree.nodes.length === 0 && (
          <div className="empty-state">
            <span className="empty-state__icon">◈</span>
            <p className="empty-state__title">Histoire vide</p>
            <p className="empty-state__hint">Ajoutez une scène depuis la barre latérale</p>
          </div>
        )}
      </div>

      {showClearConfirm && (
        <ConfirmDialog
          message="Voulez-vous vraiment tout effacer ?"
          onConfirm={handleClearAll}
          onCancel={() => setShowClearConfirm(false)}
        />
      )}

      <NodeEditor
        node={selectedNode}
        onUpdate={handleUpdateNode}
        onDelete={handleDeleteNode}
        onClose={() => setSelectedNode(null)}
      />
    </div>
  )
}
