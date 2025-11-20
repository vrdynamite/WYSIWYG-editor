const editor = document.querySelector('#editor');
const htmlInput = document.querySelector('#html-input');
const status = document.querySelector('#status');
const resetButton = document.querySelector('#reset-example');
const clearButton = document.querySelector('#clear-all');
const toolbarButtons = Array.from(document.querySelectorAll('.toolbar [data-command]'));
const foreColorPicker = document.querySelector('#fore-color');
const backColorPicker = document.querySelector('#back-color');
const themeToggle = document.querySelector('#theme-toggle');
const previewButtons = Array.from(document.querySelectorAll('[data-preview]'));

const defaultMarkup = `
  <h1>Build a fully functional, live WYSIWYG tool</h1>
  <p>This playground keeps the rendered page and underlying markup in sync so you can design visually or write HTML directly.</p>
  <p><strong>Try it:</strong> highlight this text and make it bold, change the color, insert a quote, or paste your own markup from the HTML pane.</p>
  <blockquote>“Great editors let you work however you think best—whether that's dragging elements around or hand-coding the structure.”</blockquote>
  <h2>Quick actions</h2>
  <ul>
    <li>Add headings, inline code, and lists with the toolbar.</li>
    <li>Drop in links or images and they immediately appear on the left.</li>
    <li>Edit the HTML directly and the WYSIWYG view updates live.</li>
  </ul>
  <p>Need inspiration? Replace this section with your own snippet, or reset the example at any time.</p>
`;

let syncingFromCode = false;
let syncingFromEditor = false;
let pendingUpdate;

function setStatus(message, tone = 'success') {
  status.textContent = message;
  status.classList.remove('success', 'warn');
  if (tone) status.classList.add(tone);
}

function exec(command, value = null) {
  editor.focus();
  document.execCommand(command, false, value);
  updateCodeFromEditor();
}

function updateCodeFromEditor() {
  if (syncingFromCode) return;
  syncingFromEditor = true;
  htmlInput.value = editor.innerHTML.trim();
  autoSizeTextarea();
  setStatus('Synced from editor');
  syncingFromEditor = false;
}

function updateEditorFromCode() {
  if (syncingFromEditor) return;
  syncingFromCode = true;
  try {
    editor.innerHTML = htmlInput.value;
    setStatus('Rendered from HTML input');
  } catch (err) {
    console.error(err);
    setStatus('Could not render HTML', 'warn');
  }
  autoSizeTextarea();
  syncingFromCode = false;
}

function debounce(fn, delay = 250) {
  return (...args) => {
    window.clearTimeout(pendingUpdate);
    pendingUpdate = window.setTimeout(() => fn(...args), delay);
  };
}

function handleToolbarClick(event) {
  const button = event.currentTarget;
  const command = button.dataset.command;
  const value = button.dataset.value || null;

  if (command === 'createLink') {
    const url = window.prompt('Enter the URL for this link');
    if (url) exec('createLink', url);
    return;
  }

  if (command === 'insertImage') {
    const url = window.prompt('Image source URL');
    if (url) exec('insertImage', url);
    return;
  }

  exec(command, value);
}

function bindToolbar() {
  toolbarButtons.forEach((button) => button.addEventListener('click', handleToolbarClick));
  foreColorPicker.addEventListener('input', (e) => exec('foreColor', e.target.value));
  backColorPicker.addEventListener('input', (e) => exec('hiliteColor', e.target.value));
}

function bindSync() {
  editor.addEventListener('input', updateCodeFromEditor);
  htmlInput.addEventListener('input', debounce(updateEditorFromCode, 150));
}

function bindUtilityButtons() {
  resetButton.addEventListener('click', () => {
    htmlInput.value = defaultMarkup.trim();
    updateEditorFromCode();
    setStatus('Example content restored');
  });

  clearButton.addEventListener('click', () => {
    htmlInput.value = '';
    editor.innerHTML = '';
    setStatus('Cleared content', 'warn');
  });
}

function autoSizeTextarea() {
  htmlInput.style.height = 'auto';
  htmlInput.style.height = `${htmlInput.scrollHeight}px`;
}

function bindAutosize() {
  const resize = () => {
    autoSizeTextarea();
  };

  htmlInput.addEventListener('input', () => window.requestAnimationFrame(resize));
  window.addEventListener('resize', resize);
}

function setTheme(nextTheme) {
  document.documentElement.dataset.theme = nextTheme;
  themeToggle.querySelector('.icon').textContent = nextTheme === 'light' ? '🌙' : '☀️';
  themeToggle.setAttribute('aria-label', nextTheme === 'light' ? 'Switch to dark mode' : 'Switch to light mode');
}

function bindThemeToggle() {
  const prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;
  const initialTheme = prefersLight ? 'light' : 'dark';
  setTheme(initialTheme);

  themeToggle.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
    setTheme(next);
  });
}

function setPreviewMode(mode) {
  document.documentElement.dataset.preview = mode;
  previewButtons.forEach((btn) => btn.classList.toggle('active', btn.dataset.preview === mode));
}

function bindPreviewToggles() {
  previewButtons.forEach((btn) =>
    btn.addEventListener('click', () => {
      setPreviewMode(btn.dataset.preview);
    })
  );
}

function initialize() {
  bindToolbar();
  bindSync();
  bindUtilityButtons();
  bindAutosize();
  bindThemeToggle();
  bindPreviewToggles();
  htmlInput.value = defaultMarkup.trim();
  setPreviewMode('desktop');
  updateEditorFromCode();
  autoSizeTextarea();
}

initialize();
