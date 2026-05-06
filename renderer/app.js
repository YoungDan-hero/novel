const $ = (sel) => document.querySelector(sel);

const content = $('#content');
const placeholder = $('#placeholder');
const textDisplay = $('#text-display');
const titleText = $('#title-text');
const fileName = $('#file-name');
const btnOpen = $('#btn-open');
const btnPin = $('#btn-pin');
const btnMinimize = $('#btn-minimize');
const btnClose = $('#btn-close');
const btnToolbarToggle = $('#btn-toolbar-toggle');
const toolbar = $('#toolbar');
const btnFontDown = $('#btn-font-down');
const btnFontUp = $('#btn-font-up');
const fontSizeDisplay = $('#font-size-display');
const opacitySlider = $('#opacity-slider');

let currentFontSize = parseInt(localStorage.getItem('fontSize') || '16');
let isPinned = false;
let currentFilePath = null;
let scrollPosition = 0;

// 初始化字号
applyFontSize(currentFontSize);

// 打开文件
btnOpen.addEventListener('click', async () => {
  const result = await window.reader.openFile();
  if (!result || result.error) return;
  loadFile(result.filePath, result.content);
});

// 加载文件内容
function loadFile(filePath, content) {
  currentFilePath = filePath;
  const name = filePath.split('/').pop();
  titleText.textContent = name;
  fileName.textContent = name;
  placeholder.style.display = 'none';
  textDisplay.style.display = 'block';
  textDisplay.textContent = content;

  // 恢复阅读位置
  const savedPos = localStorage.getItem('scroll_' + filePath);
  if (savedPos) {
    $('#content').scrollTop = parseInt(savedPos);
  } else {
    $('#content').scrollTop = 0;
  }
}

// 保存阅读位置
content.addEventListener('scroll', () => {
  if (currentFilePath) {
    localStorage.setItem('scroll_' + currentFilePath, content.scrollTop);
  }
});

// 拖拽文件打开
document.addEventListener('dragover', (e) => {
  e.preventDefault();
  document.body.classList.add('drag-over');
});

document.addEventListener('dragleave', () => {
  document.body.classList.remove('drag-over');
});

document.addEventListener('drop', async (e) => {
  e.preventDefault();
  document.body.classList.remove('drag-over');
  const file = e.dataTransfer.files[0];
  if (!file) return;
  const text = await file.text();
  loadFile(file.path, text);
});

// 窗口控制
btnMinimize.addEventListener('click', () => window.reader.minimizeWindow());
btnClose.addEventListener('click', () => window.reader.closeWindow());

// 隐藏/显示工具栏
let toolbarHidden = false;
btnToolbarToggle.addEventListener('click', () => {
  toolbarHidden = !toolbarHidden;
  toolbar.style.display = toolbarHidden ? 'none' : 'flex';
  btnToolbarToggle.classList.toggle('active', toolbarHidden);
});

// 置顶
btnPin.addEventListener('click', async () => {
  isPinned = !isPinned;
  window.reader.setAlwaysOnTop(isPinned);
  btnPin.classList.toggle('active', isPinned);
});

// 透明度
opacitySlider.addEventListener('input', (e) => {
  const val = parseInt(e.target.value) / 100;
  window.reader.setOpacity(val);
});

// 字号调整
btnFontDown.addEventListener('click', () => {
  if (currentFontSize > 12) applyFontSize(currentFontSize - 2);
});

btnFontUp.addEventListener('click', () => {
  if (currentFontSize < 32) applyFontSize(currentFontSize + 2);
});

function applyFontSize(size) {
  currentFontSize = size;
  textDisplay.style.fontSize = size + 'px';
  fontSizeDisplay.textContent = size;
  localStorage.setItem('fontSize', size);
}

// 快捷键
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey) {
    if (e.key === '=' || e.key === '+') {
      e.preventDefault();
      if (currentFontSize < 32) applyFontSize(currentFontSize + 2);
    } else if (e.key === '-') {
      e.preventDefault();
      if (currentFontSize > 12) applyFontSize(currentFontSize - 2);
    } else if (e.key === 'o') {
      e.preventDefault();
      btnOpen.click();
    }
  } else if (e.key === 'h') {
    btnToolbarToggle.click();
  }
});
