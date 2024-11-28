import React, { useEffect, useRef, useState } from 'react';
import { Image } from '@tarojs/components';
import { Base64 } from 'js-base64';

const TreeDiagram = ({ data }) => {
  const nodeMap = {};
  function calcLevel(node, level) {
    const { nodeId, children } = node;
    if (!nodeMap[nodeId]) {
      nodeMap[nodeId] = { ...node };
    }
    if (!nodeMap[nodeId].level || level > nodeMap[nodeId].level) {
      nodeMap[nodeId].level = level;
    }
    if (children && children.length > 0) {
      children.forEach((child) => calcLevel(child, level + 1));
    }
  }
  calcLevel(data.tree, 0);

  function insertPlaceholderNodes(node) {
    if (!node || !node.children) return;

    node.children.forEach((child, index) => {
      const parentNode = nodeMap[node.nodeId];
      const childNode = nodeMap[child.nodeId];

      if (parentNode.level + 1 !== childNode.level) {
        const placeholderNodeId = `${node.nodeId}_placeholder_${index}`;
        const placeholderNode = {
          nodeId: placeholderNodeId,
          status: 'placeholder',
          elementType: 'Placeholder',
          children: [child]
        };
        node.children[index] = placeholderNode;
        nodeMap[placeholderNodeId] = {
          level: parentNode.level + 1,
          subtreeHeight: childNode.subtreeHeight,
          isPlaceHolder: true
        };
        insertPlaceholderNodes(placeholderNode);
      } else {
        insertPlaceholderNodes(child);
      }
    });
  }
  insertPlaceholderNodes(data.tree);

  function calcLevelSize() {
    const levelSizes = [];
    for (const nodeId in nodeMap) {
      const level = nodeMap[nodeId].level;
      if (!levelSizes[level]) {
        levelSizes[level] = 0;
      }
      levelSizes[level]++;
    }
    return levelSizes;
  }
  const levelSizes = calcLevelSize();

  function calcLevelOrder() {
    const levelOrder = [];
    function traverse(node) {
      if (!node) return;
      const level = nodeMap[node.nodeId].level;
      if (!levelOrder[level]) {
        levelOrder[level] = [];
      }
      if (!levelOrder[level].includes(node.nodeId)) {
        levelOrder[level].push(node.nodeId);
      }
      if (node.children && node.children.length > 0) {
        node.children.forEach((child) => traverse(child, level + 1));
      }
    }
    traverse(data.tree, 0);
    return levelOrder;
  }
  const levelOrder = calcLevelOrder();

  function calcSubtreeHeight(node) {
    if (!node) {
      return 0;
    }

    const nodeData = nodeMap[node.nodeId];
    if (node.children && node.children.length > 0) {
      let height = 0;
      node.children.forEach((child) => {
        height += calcSubtreeHeight(child);
      });
      if (levelSizes[nodeData.level] === 1) {
        nodeMap[node.nodeId].subtreeHeight = 80;
        return 80;
      } else {
        nodeMap[node.nodeId].subtreeHeight = height;
        return height;
      }
    } else {
      nodeMap[node.nodeId].subtreeHeight = 80;
      return 80;
    }
  }
  calcSubtreeHeight(data.tree);

  function calcLevelHeights() {
    const levelHeights = [];
    for (const nodeId in nodeMap) {
      const level = nodeMap[nodeId].level;
      const subtreeHeight = nodeMap[nodeId].subtreeHeight || 80;
      if (!levelHeights[level]) {
        levelHeights[level] = 0;
      }
      levelHeights[level] = levelHeights[level] + subtreeHeight;
    }
    return levelHeights;
  }
  const levelHeights = calcLevelHeights();

  const maxHeight = Math.max(...Object.values(nodeMap).map((node) => node.subtreeHeight || 80));

  function removePlaceholderNodes(node) {
    if (!node || !node.children) return;

    node.children = node.children.map((child) => {
      removePlaceholderNodes(child);
      if (child.status === 'placeholder') {
        return child.children[0];
      }
      return child;
    });
  }
  removePlaceholderNodes(data.tree);

  const offset = {
    x: 50,
    y: 30
  };

  function calcNodeXPositions() {
    levelOrder.forEach((level, i) => {
      level.forEach((nodeId) => {
        const node = nodeMap[nodeId];
        node.x = i * 120 + offset.x;
      });
    });
  }
  calcNodeXPositions();

  function calcNodeYPositions() {
    let currentY = 0;

    levelOrder.forEach((level, i) => {
      const levelHeight = levelHeights[i];
      const levelNodes = levelOrder[i];
      const totalHeight = levelNodes.length * 40 + (levelNodes.length - 1) * 20;
      let startY = (maxHeight - levelHeight) / 2;

      levelNodes.forEach((nodeId, j) => {
        const node = nodeMap[nodeId];
        node.y = startY + node.subtreeHeight / 2 + offset.y;
        startY += node.subtreeHeight;
      });

      currentY += levelHeight;
    });
  }
  calcNodeYPositions();

  levelOrder.forEach((level, i) => {
    levelOrder[i] = level.filter((nodeId) => !nodeMap[nodeId].isPlaceHolder);
  });

  const radius = 18;

  const svgContent = `
  <svg width="${levelOrder.length * 120 + offset.x * 2}" height="${
    maxHeight + offset.y * 2 + 15
  }" xmlns="http://www.w3.org/2000/svg">
    ${levelOrder
      .flatMap((level) =>
        level.map((nodeId) => {
          const node = nodeMap[nodeId];
          if (!node.children) return '';
          return node.children
            .map((child) => {
              const childNode = nodeMap[child.nodeId];
              return `
          <line x1="${node.x}" y1="${node.y}" x2="${childNode.x}" y2="${childNode.y}" stroke="#A6A6A6" />
        `;
            })
            .join('');
        })
      )
      .join('')}
    ${levelOrder
      .flatMap((level) =>
        level.map((nodeId) => {
          const node = nodeMap[nodeId];
          let fillColor = '#fff';
          let strokeColor = '#ccc';
          if (node.status === 'completed') {
            fillColor = '#ccc';
            strokeColor = '#ccc';
          } else if (node.status === 'active') {
            fillColor = '#2A82E4';
            strokeColor = '#2A82E4';
          }

          if (node.elementType === 'ParallelGateway' || node.elementType === 'ExclusiveGateway') {
            return `
          <polygon points="${node.x},${node.y - radius} ${node.x + radius},${node.y} ${node.x},${node.y + radius} ${
            node.x - radius
          },${node.y}"
            fill="${fillColor}" stroke="${strokeColor}" stroke-width="2px" />
        `;
          }

          return `
        <g class="node">
          <circle cx="${node.x}" cy="${node.y}" r="${node.elementType === 'StartEvent' || node.elementType === 'EndEvent' ? 10 : radius}" fill="${fillColor}" stroke="${strokeColor}" />
          <text x="${node.x}" y="${
            node.y + 35
          }" style="text-anchor: middle; dominant-baseline: middle; font-size: 12px;">${node.nodeName || ''}</text>
        </g>
      `;
        })
      )
      .join('')}
  </svg>
`;

  const imgSrc = `data:image/svg+xml;base64,${Base64.encode(svgContent)}`;
  return (
    <Image
      style={{ width: levelOrder.length * 120 + offset.x * 2, height: maxHeight + offset.y * 2 + 15 }}
      src={imgSrc}
    />
  );
};

export default TreeDiagram;
