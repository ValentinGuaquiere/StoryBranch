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
  type EdgeMouseHandler,
  type ReactFlowInstance,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'

import StoryNodeComponent from './components/StoryNode'
import StoryEdgeComponent from './components/StoryEdge'
import NodeEditor from './components/NodeEditor'
import EdgeEditor from './components/EdgeEditor'
import PopupEditor from './components/PopupEditor'
import Toolbar from './components/Toolbar'
import ConfirmDialog from './components/ConfirmDialog'
import { loadTrees, saveTrees, loadActiveTreeId, saveActiveTreeId } from './storage'
import type { StoryNode, StoryEdge, StoryNodeData, StoryTree } from './types'
import './App.css'

const nodeTypes = { storyNode: StoryNodeComponent }
const edgeTypes = { storyEdge: StoryEdgeComponent }

function initCounters() {
  const trees = loadTrees()
  let maxNode = 20, maxTree = 10, maxEdge = 20
  for (const t of trees) {
    const tn = parseInt(t.id.replace('tree-', ''))
    if (!isNaN(tn) && tn > maxTree) maxTree = tn
    for (const n of t.nodes) {
      const nn = parseInt(n.id)
      if (!isNaN(nn) && nn > maxNode) maxNode = nn
    }
    for (const e of t.edges) {
      const en = parseInt(e.id.replace('edge-', ''))
      if (!isNaN(en) && en > maxEdge) maxEdge = en
    }
  }
  return { maxNode, maxTree, maxEdge }
}

const { maxNode, maxTree, maxEdge } = initCounters()
let _nodeCounter = maxNode
let _treeCounter = maxTree
let _edgeCounter = maxEdge
const nextNodeId = () => String(++_nodeCounter)
const nextTreeId = () => `tree-${++_treeCounter}`
const nextEdgeId = () => `edge-${++_edgeCounter}`

type PendingItem =
  | { type: 'node'; node: StoryNode }
  | { type: 'edge'; edge: StoryEdge }
  | { type: 'tree'; id: string }

export default function App() {
  const [trees, setTrees] = useState<StoryTree[]>(() => loadTrees())
  const [activeTreeId, setActiveTreeId] = useState<string>(() => {
    const loaded = loadTrees()
    return loadActiveTreeId(loaded)
  })
  const [selectedNode, setSelectedNode] = useState<StoryNode | null>(null)
  const [selectedEdge, setSelectedEdge] = useState<StoryEdge | null>(null)
  const [pendingItem, setPendingItem] = useState<PendingItem | null>(null)
  const [showClearConfirm, setShowClearConfirm] = useState(false)
  const wrapperRef = useRef<HTMLDivElement>(null)
  const rfInstance = useRef<ReactFlowInstance<StoryNode, StoryEdge> | null>(null)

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
    (connection: Connection) => {
      if (connection.source === connection.target) return
      const newEdge: StoryEdge = {
        ...connection,
        id: nextEdgeId(),
        type: 'storyEdge',
        data: { choiceText: '' },
      } as StoryEdge
      setSelectedNode(null)
      setSelectedEdge(null)
      setPendingItem({ type: 'edge', edge: newEdge })
    },
    [],
  )

  const onNodeClick: NodeMouseHandler<StoryNode> = useCallback((_evt, node) => {
    setSelectedEdge(null)
    setSelectedNode(node)
  }, [])

  const onEdgeClick: EdgeMouseHandler<StoryEdge> = useCallback((_evt, edge) => {
    setSelectedNode(null)
    setSelectedEdge(edge)
  }, [])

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
    let position = { x: 300, y: 300 }
    if (rfInstance.current && wrapperRef.current) {
      const rect = wrapperRef.current.getBoundingClientRect()
      position = rfInstance.current.screenToFlowPosition({
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      })
    }
    const node: StoryNode = {
      id,
      type: 'storyNode',
      position,
      data: { label: '' },
    }
    setSelectedNode(null)
    setSelectedEdge(null)
    setPendingItem({ type: 'node', node })
  }, [])

  const handleCloseEditor = useCallback(() => {
    if (selectedNode && !selectedNode.data.label.trim()) {
      const index = activeTree.nodes.findIndex(n => n.id === selectedNode.id)
      const label = `Choix ${index + 1}`
      updateActiveTree({
        nodes: activeTree.nodes.map(n =>
          n.id === selectedNode.id ? { ...n, data: { ...n.data, label } } : n,
        ),
      })
    }
    setSelectedNode(null)
  }, [selectedNode, activeTree.nodes, updateActiveTree])

  // ── Edge editing ─────────────────────────────────────────────────────────────

  const handleDeleteEdge = useCallback(
    (id: string) => {
      updateActiveTree({ edges: activeTree.edges.filter(e => e.id !== id) })
      setSelectedEdge(null)
    },
    [activeTree.edges, updateActiveTree],
  )

  const handleUpdateEdge = useCallback(
    (id: string, choiceText: string) => {
      updateActiveTree({
        edges: activeTree.edges.map(e =>
          e.id === id ? { ...e, data: { ...e.data, choiceText } } : e,
        ),
      })
      setSelectedEdge(prev =>
        prev?.id === id ? { ...prev, data: { ...prev.data, choiceText } } : prev,
      )
    },
    [activeTree.edges, updateActiveTree],
  )

  const handleCloseEdgeEditor = useCallback(() => {
    if (selectedEdge && !selectedEdge.data?.choiceText?.trim()) {
      updateActiveTree({
        edges: activeTree.edges.map(e =>
          e.id === selectedEdge.id ? { ...e, data: { ...e.data, choiceText: '50%' } } : e,
        ),
      })
    }
    setSelectedEdge(null)
  }, [selectedEdge, activeTree.edges, updateActiveTree])

  // ── Popup (création) ─────────────────────────────────────────────────────────

  const handleConfirmPending = useCallback((value: string) => {
    if (!pendingItem) return
    if (pendingItem.type === 'node') {
      const label = value.trim() || `Choix ${activeTree.nodes.length + 1}`
      updateActiveTree({ nodes: [...activeTree.nodes, { ...pendingItem.node, data: { label } }] })
    } else if (pendingItem.type === 'edge') {
      const raw = value.trim()
      const choiceText = raw ? (raw.endsWith('%') ? raw : `${raw}%`) : '50%'
      updateActiveTree({ edges: addEdge({ ...pendingItem.edge, data: { choiceText } }, activeTree.edges) })
    } else {
      const name = value.trim() || 'Nouvelle histoire'
      const tree: StoryTree = { id: pendingItem.id, name, nodes: [], edges: [] }
      setTrees(ts => [...ts, tree])
      setActiveTreeId(pendingItem.id)
      setSelectedNode(null)
      setSelectedEdge(null)
    }
    setPendingItem(null)
  }, [pendingItem, activeTree.nodes, activeTree.edges, updateActiveTree])

  const handleCancelPending = useCallback(() => {
    setPendingItem(null)
  }, [])

  const onPaneClick = useCallback(() => {
    handleCloseEditor()
    handleCloseEdgeEditor()
  }, [handleCloseEditor, handleCloseEdgeEditor])

  const handleClearAll = useCallback(() => {
    updateActiveTree({ nodes: [], edges: [] })
    setSelectedNode(null)
    setSelectedEdge(null)
    setShowClearConfirm(false)
  }, [updateActiveTree])

  // ── Tree management ─────────────────────────────────────────────────────────

  const handleSelectTree = useCallback((id: string) => {
    setActiveTreeId(id)
    setSelectedNode(null)
    setSelectedEdge(null)
  }, [])

  const handleNewTree = useCallback(() => {
    setPendingItem({ type: 'tree', id: nextTreeId() })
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
      setSelectedEdge(null)
      return next
    })
  }, [activeTreeId])

  const panelOpen = selectedNode !== null || selectedEdge !== null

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
        style={{ marginLeft: 200, marginRight: panelOpen ? 320 : 0 }}
      >
        <ReactFlow
          key={activeTreeId}
          nodes={activeTree.nodes}
          edges={activeTree.edges}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onInit={instance => { rfInstance.current = instance }}
          onConnect={onConnect}
          onNodeClick={onNodeClick}
          onEdgeClick={onEdgeClick}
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
            <p className="empty-state__hint">Ajoutez un choix depuis la barre latérale</p>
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

      {pendingItem?.type === 'tree' && (
        <PopupEditor
          title="Nouvelle histoire"
          placeholder="Nom de l'histoire…"
          onConfirm={handleConfirmPending}
          onCancel={handleCancelPending}
        />
      )}

      {pendingItem?.type === 'node' && (
        <PopupEditor
          title="Nouveau choix"
          placeholder="Décrivez ce choix…"
          multiline
          onConfirm={handleConfirmPending}
          onCancel={handleCancelPending}
        />
      )}

      {pendingItem?.type === 'edge' && (
        <PopupEditor
          title="Proportion de joueurs"
          placeholder="ex: 70"
          onlyDigits
          onConfirm={handleConfirmPending}
          onCancel={handleCancelPending}
        />
      )}

      <NodeEditor
        node={selectedNode}
        onUpdate={handleUpdateNode}
        onDelete={handleDeleteNode}
        onClose={handleCloseEditor}
      />

      <EdgeEditor
        edge={selectedEdge}
        onUpdate={handleUpdateEdge}
        onDelete={handleDeleteEdge}
        onClose={handleCloseEdgeEditor}
      />
    </div>
  )
}
