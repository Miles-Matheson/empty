const fs = require('fs');
const file = '/Users/milesmatheson/Desktop/App原型设计_副本/kechuang-zhilian-ai-html-prototype/assets/css/components.css';
let css = fs.readFileSync(file, 'utf8');

const newCSS = `/* Static Industry Map */
.static-industry-map {
  display: flex;
  align-items: center;
  padding: 12px 10px;
  background: #f4f7f9;
  border-radius: 6px;
  margin-top: 8px;
  overflow-x: auto;
}

.map-root {
  background: #ff7d00;
  color: white;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 600;
  white-space: nowrap;
  position: relative;
  z-index: 2;
  box-shadow: 0 2px 4px rgba(255,125,0,0.3);
}

.map-root::after {
  content: "";
  position: absolute;
  right: -12px;
  top: 50%;
  transform: translateY(-50%);
  width: 12px;
  height: 2px;
  background: #3b82f6;
  z-index: 1;
}

.map-branches {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-left: 12px;
  position: relative;
}

.map-branches::before {
  content: "";
  position: absolute;
  left: 0;
  top: 14px;
  bottom: 14px;
  width: 2px;
  background: #3b82f6;
  z-index: 1;
}

.map-branch {
  display: flex;
  align-items: center;
  position: relative;
}

.map-branch::before {
  content: "";
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 10px;
  height: 2px;
  background: #3b82f6;
  z-index: 1;
}

.branch-label {
  background: white;
  border: 1px solid #e5e7eb;
  padding: 2px 6px;
  border-radius: 3px;
  font-size: 10px;
  color: #4b5563;
  margin-left: 10px;
  margin-right: 10px;
  position: relative;
  z-index: 2;
  white-space: nowrap;
}

.branch-label::after {
  content: "";
  position: absolute;
  right: -10px;
  top: 50%;
  transform: translateY(-50%);
  width: 10px;
  height: 2px;
  background: #3b82f6;
  z-index: 1;
}

.branch-nodes {
  display: flex;
  flex-direction: column;
  gap: 8px;
  position: relative;
  margin-left: 10px;
}

.map-branch.multi-node .branch-label::after {
  width: 10px;
}

.map-branch.multi-node .branch-nodes::before {
  content: "";
  position: absolute;
  left: 0;
  top: 14px;
  bottom: 14px;
  width: 2px;
  background: #3b82f6;
  z-index: 1;
}

.map-node {
  background: white;
  border: 1px solid #e5e7eb;
  padding: 6px 16px 6px 8px;
  border-radius: 4px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  box-shadow: 0 1px 2px rgba(0,0,0,0.05);
  position: relative;
  z-index: 2;
  min-width: 130px;
}

.map-branch.multi-node .map-node::before {
  content: "";
  position: absolute;
  left: -10px;
  top: 50%;
  transform: translateY(-50%);
  width: 10px;
  height: 2px;
  background: #3b82f6;
  z-index: 1;
}

.map-branch:not(.multi-node) .map-node {
  margin-left: -10px;
}

.node-title {
  font-size: 11px;
  color: #374151;
  font-weight: 500;
  margin-bottom: 1px;
}

.node-desc {
  font-size: 9px;
  color: #3b82f6;
}

.node-badge {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  border: 1px solid #9ca3af;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 8px;
  color: #4b5563;
  background: white;
  position: absolute;
  right: -7px;
  top: 50%;
  transform: translateY(-50%);
  z-index: 3;
}`;

const idx = css.indexOf('/* Static Industry Map */');
if (idx !== -1) {
  css = css.substring(0, idx) + newCSS + '\n';
  fs.writeFileSync(file, css);
  console.log('CSS updated successfully.');
} else {
  console.log('Target comment not found.');
}
