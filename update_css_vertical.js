const fs = require('fs');
const file = '/Users/milesmatheson/Desktop/App原型设计_副本/kechuang-zhilian-ai-html-prototype/assets/css/components.css';
let css = fs.readFileSync(file, 'utf8');

const newCSS = `/* Static Industry Map (Vertical) */
.static-industry-map {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 16px 10px;
  background: #f4f7f9;
  border-radius: 8px;
  margin-top: 10px;
}

.map-root {
  background: #ff7d00;
  color: white;
  padding: 4px 12px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 600;
  position: relative;
  z-index: 2;
  margin-bottom: 16px;
  box-shadow: 0 1px 3px rgba(255,125,0,0.3);
}

.map-root::after {
  content: "";
  position: absolute;
  left: 50%;
  bottom: -16px;
  transform: translateX(-50%);
  width: 1.5px;
  height: 16px;
  background: #3b82f6;
}

.map-branches {
  display: flex;
  flex-direction: row;
  width: 100%;
  gap: 8px;
  margin-left: 0;
}

.map-branch {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
}

.map-branch:first-child::after {
  content: "";
  position: absolute;
  top: 0;
  left: 50%;
  right: -4px;
  height: 1.5px;
  background: #3b82f6;
}
.map-branch:last-child::after {
  content: "";
  position: absolute;
  top: 0;
  right: 50%;
  left: -4px;
  height: 1.5px;
  background: #3b82f6;
}
.map-branch:not(:first-child):not(:last-child)::after {
  content: "";
  position: absolute;
  top: 0;
  left: -4px;
  right: -4px;
  height: 1.5px;
  background: #3b82f6;
}

.map-branch::before {
  content: "";
  position: absolute;
  top: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 1.5px;
  height: 12px;
  background: #3b82f6;
}

.branch-label {
  background: white;
  border: 1px solid #e5e7eb;
  padding: 2px 6px;
  border-radius: 3px;
  font-size: 10px;
  color: #4b5563;
  margin-top: 12px;
  margin-bottom: 12px;
  position: relative;
  z-index: 2;
  margin-left: 0;
  margin-right: 0;
}

.branch-label::after {
  content: "";
  position: absolute;
  left: 50%;
  bottom: -12px;
  transform: translateX(-50%);
  width: 1.5px;
  height: 12px;
  background: #3b82f6;
}

.branch-nodes {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
  margin-left: 0;
}

.map-node {
  background: white;
  border: 1px solid #e5e7eb;
  padding: 6px 4px;
  border-radius: 4px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  position: relative;
  width: 100%;
  box-shadow: 0 1px 2px rgba(0,0,0,0.05);
}

.map-node:not(:last-child)::after {
  content: "";
  position: absolute;
  left: 50%;
  bottom: -12px;
  transform: translateX(-50%);
  width: 1.5px;
  height: 12px;
  background: #3b82f6;
}

.node-title {
  font-size: 10px;
  color: #374151;
  font-weight: 500;
  margin-bottom: 2px;
}

.node-desc {
  font-size: 8px;
  color: #3b82f6;
  transform: scale(0.95);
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
  right: -4px;
  top: -4px;
  z-index: 3;
  box-shadow: 0 1px 2px rgba(0,0,0,0.1);
}`;

const idx = css.indexOf('/* Static Industry Map */');
if (idx !== -1) {
  css = css.substring(0, idx) + newCSS + '\n';
  fs.writeFileSync(file, css);
  console.log('CSS converted to vertical layout successfully.');
} else {
  console.log('Target comment not found.');
}
