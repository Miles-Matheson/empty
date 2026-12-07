const fs = require('fs');
const file = '/Users/milesmatheson/Desktop/App原型设计_副本/kechuang-zhilian-ai-html-prototype/assets/css/components.css';
let css = fs.readFileSync(file, 'utf8');

const newCSS = `/* Static Industry Map (Vertical) */
.static-industry-map {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 12px 8px;
  background: #f4f7f9;
  border-radius: 8px;
  margin-top: 8px;
}

.map-root {
  background: #ff7d00;
  color: white;
  padding: 3px 10px;
  border-radius: 4px;
  font-size: 10px;
  font-weight: 600;
  position: relative;
  z-index: 2;
  margin-bottom: 10px;
  box-shadow: 0 1px 3px rgba(255,125,0,0.3);
}

.map-root::after {
  content: "";
  position: absolute;
  left: 50%;
  bottom: -10px;
  transform: translateX(-50%);
  width: 1px;
  height: 10px;
  background: #3b82f6;
}

.map-branches {
  display: flex;
  flex-direction: row;
  width: 100%;
  gap: 6px;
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
  right: -3px;
  height: 1px;
  background: #3b82f6;
}
.map-branch:last-child::after {
  content: "";
  position: absolute;
  top: 0;
  right: 50%;
  left: -3px;
  height: 1px;
  background: #3b82f6;
}
.map-branch:not(:first-child):not(:last-child)::after {
  content: "";
  position: absolute;
  top: 0;
  left: -3px;
  right: -3px;
  height: 1px;
  background: #3b82f6;
}

.map-branch::before {
  content: "";
  position: absolute;
  top: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 1px;
  height: 8px;
  background: #3b82f6;
}

.branch-label {
  background: white;
  border: 1px solid #e5e7eb;
  padding: 2px 4px;
  border-radius: 3px;
  font-size: 9px;
  color: #4b5563;
  margin-top: 8px;
  margin-bottom: 8px;
  position: relative;
  z-index: 2;
  margin-left: 0;
  margin-right: 0;
}

.branch-label::after {
  content: "";
  position: absolute;
  left: 50%;
  bottom: -8px;
  transform: translateX(-50%);
  width: 1px;
  height: 8px;
  background: #3b82f6;
}

.branch-nodes {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
  margin-left: 0;
}

.map-node {
  background: white;
  border: 1px solid #e5e7eb;
  padding: 4px 2px;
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
  bottom: -8px;
  transform: translateX(-50%);
  width: 1px;
  height: 8px;
  background: #3b82f6;
}

.node-title {
  font-size: 9px;
  color: #374151;
  font-weight: 500;
  margin-bottom: 1px;
  line-height: 1.1;
}

.node-desc {
  font-size: 8px;
  color: #3b82f6;
  transform: scale(0.9);
  line-height: 1.1;
}

.node-badge {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  border: 1px solid #9ca3af;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 7px;
  color: #4b5563;
  background: white;
  position: absolute;
  right: -4px;
  top: -4px;
  z-index: 3;
  box-shadow: 0 1px 2px rgba(0,0,0,0.1);
}`;

const idx = css.indexOf('/* Static Industry Map (Vertical) */');
if (idx !== -1) {
  css = css.substring(0, idx) + newCSS + '\n';
  fs.writeFileSync(file, css);
  console.log('CSS vertically compressed successfully.');
} else {
  console.log('Target comment not found.');
}
