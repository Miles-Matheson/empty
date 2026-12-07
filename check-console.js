// 在浏览器控制台运行这个检查所有错误
console.log('=== 开始诊断 ===');

// 检查数据加载
console.log('1. 数据对象:', {
  KZ_DATA: typeof window.KZ_DATA,
  KZState: typeof window.KZState,
  KZUI: typeof window.KZUI,
  KZ_REPOSITORY_DATA: typeof window.KZ_REPOSITORY_DATA,
  KZ_COLLECTED_DATA: typeof window.KZ_COLLECTED_DATA
});

// 检查app容器
const app = document.getElementById('app');
console.log('2. APP容器:', app ? '存在' : '不存在', app?.innerHTML.length);

// 尝试手动渲染
if (window.KZUI && window.KZUI.render) {
  console.log('3. 尝试手动渲染...');
  try {
    window.KZUI.render();
    console.log('渲染完成');
  } catch(e) {
    console.error('渲染失败:', e);
  }
} else {
  console.error('3. KZUI.render 不存在');
}
