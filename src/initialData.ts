import type { StoryTree } from './types'

export const initialTrees: StoryTree[] = [
  {
    id: 'tree-1',
    name: 'La Forêt Obscure',
    nodes: [
      {
        id: '1', type: 'storyNode', position: { x: 40, y: 300 },
        data: { label: 'Prologue', text: 'Tu te réveilles dans une forêt obscure. Une lumière scintille au loin, et des bruits étranges résonnent autour de toi.' },
      },
      {
        id: '2', type: 'storyNode', position: { x: 340, y: 120 },
        data: { label: 'La Lumière', text: "Tu t'avances vers la lueur mystérieuse. Tu distingues une silhouette encapuchonnée." },
      },
      {
        id: '3', type: 'storyNode', position: { x: 340, y: 480 },
        data: { label: "Dans l'Ombre", text: "Tu restes caché dans l'obscurité. Les bruits s'intensifient." },
      },
      {
        id: '4', type: 'storyNode', position: { x: 640, y: 0 },
        data: { label: "L'Inconnue", text: "Une vieille femme aux yeux argentés te tend une clé dorée." },
      },
      {
        id: '5', type: 'storyNode', position: { x: 640, y: 240 },
        data: { label: 'La Fuite', text: "La silhouette t'a repéré ! Tu t'enfuis à toutes jambes." },
      },
      {
        id: '6', type: 'storyNode', position: { x: 640, y: 420 },
        data: { label: 'La Bête', text: "Une créature surgit des buissons. Ses yeux brillent d'un rouge intense." },
      },
      {
        id: '7', type: 'storyNode', position: { x: 640, y: 600 },
        data: { label: 'Le Refuge', text: "Tu repères une vieille cabane et t'y précipites." },
      },
      {
        id: '8', type: 'storyNode', position: { x: 940, y: 60 },
        data: { label: 'Victoire', text: "Tu as trouvé la porte secrète ! La forêt s'illumine." },
      },
      {
        id: '9', type: 'storyNode', position: { x: 940, y: 300 },
        data: { label: 'Perdu', text: 'Tu te perds de plus en plus dans la forêt sombre.' },
      },
      {
        id: '10', type: 'storyNode', position: { x: 940, y: 500 },
        data: { label: 'Confrontation', text: "Face à la bête, tu tiens bon. La créature s'incline et disparaît." },
      },
    ],
    edges: [
      { id: 'e1-2',  source: '1', target: '2',  type: 'storyEdge', data: { choiceText: 'Aller vers la lumière' } },
      { id: 'e1-3',  source: '1', target: '3',  type: 'storyEdge', data: { choiceText: "Rester dans l'ombre" } },
      { id: 'e2-4',  source: '2', target: '4',  type: 'storyEdge', data: { choiceText: 'Parler à la silhouette' } },
      { id: 'e2-5',  source: '2', target: '5',  type: 'storyEdge', data: { choiceText: 'Prendre la fuite' } },
      { id: 'e3-6',  source: '3', target: '6',  type: 'storyEdge', data: { choiceText: 'Affronter la bête' } },
      { id: 'e3-7',  source: '3', target: '7',  type: 'storyEdge', data: { choiceText: 'Courir vers la cabane' } },
      { id: 'e4-8',  source: '4', target: '8',  type: 'storyEdge', data: { choiceText: 'Utiliser la clé' } },
      { id: 'e5-9',  source: '5', target: '9',  type: 'storyEdge', data: { choiceText: 'Continuer à fuir' } },
      { id: 'e6-10', source: '6', target: '10', type: 'storyEdge', data: { choiceText: 'Tenir bon' } },
      { id: 'e7-8',  source: '7', target: '8',  type: 'storyEdge', data: { choiceText: 'Explorer la cabane' } },
    ],
  },
]
