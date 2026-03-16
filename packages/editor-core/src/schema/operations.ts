import { BlockNode } from './types';

// 트리 구조에서 특정 ID 노드 찾기 (DFS)
export function findNodeById(root: BlockNode, id: string): BlockNode | null {
  if (root.id === id) return root;
  for (const child of root.children) {
    const found = findNodeById(child, id);
    if (found) return found;
  }
  return null;
}

// 트리 구조에서 특정 ID의 부모 노드 찾기 (DFS)
export function findParentNode(root: BlockNode, childId: string): BlockNode | null {
  for (const child of root.children) {
    if (child.id === childId) {
      return root;
    }
    const found = findParentNode(child, childId);
    if (found) return found;
  }
  return null;
}

// 특정 노드가 다른 노드의 자손인지 검사 (DnD 중 순환 참조/중첩 드롭 방지)
export function isDescendant(root: BlockNode, parentId: string, childId: string): boolean {
  if (parentId === childId) return false;
  
  const parent = findNodeById(root, parentId);
  if (!parent) return false;
  
  return findNodeById(parent, childId) !== null;
}

// 트리 구조에서 노트 삭제 (Immer 안에서 불변성 유지에 호환되도록 in-place mutate)
export function removeNodeFromTree(root: BlockNode, id: string): boolean {
  for (let i = 0; i < root.children.length; i++) {
    if (root.children[i].id === id) {
      root.children.splice(i, 1);
      return true;
    }
    if (removeNodeFromTree(root.children[i], id)) {
      return true;
    }
  }
  return false;
}
