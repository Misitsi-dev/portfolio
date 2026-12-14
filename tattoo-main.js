const params = new URLSearchParams(location.search);
const filters = [...document.querySelectorAll('[data-filter]')];
function applyFilter(value) {
  for (const button of filters) button.setAttribute('aria-pressed', String(button.dataset.filter === value));
  for (const card of document.querySelectorAll('[data-style]')) card.hidden = value !== 'all' && card.dataset.style !== value;
}
if (filters.length) {
  const picked = params.get('style');
  applyFilter(filters.some(b => b.dataset.filter === picked) ? picked : 'all');
  for (const button of filters) button.addEventListener('click', () => applyFilter(button.dataset.filter));
}

const form = document.querySelector('#brief');
if (form) {
  const artist = form.elements.artist, ideaInput = form.elements.idea;
  const images = document.querySelector('#brief-refs');
  const imageStatus = document.querySelector('#refs-status'), previews = document.querySelector('#refs-preview');
  const result = document.querySelector('#result'), summary = document.querySelector('#summary'), status = document.querySelector('#status');
  const sketches = new Map([['moth','Ночница'], ['fern','Папоротник'], ['raven','Ворон'], ['orbit','Орбита']]);
  const sketch = sketches.get(params.get('sketch'));
  if ([...artist.options].some(option => option.value === params.get('artist'))) artist.value = params.get('artist');
  if (sketch) {
    const selected = document.querySelector('#chosen-sketch');
    selected.textContent = 'Выбран эскиз: «' + sketch + '»';
    selected.hidden = false;
  }
  let urls = [];
  function releaseRefs() {
    for (const url of urls) URL.revokeObjectURL(url);
    urls = [];
  }
  images.addEventListener('change', () => {
    releaseRefs();
    previews.replaceChildren();
    previews.hidden = true;
    imageStatus.textContent = '';
    ideaInput.setCustomValidity('');
    const refs = [...images.files];
    if (refs.length > 3 || refs.some(f => !['image/jpeg','image/png','image/webp'].includes(f.type) || f.size > 8 * 1024 * 1024)) {
      images.value = '';
      imageStatus.textContent = 'Выберите до трёх изображений JPG, PNG или WebP, каждое до 8 МБ.';
      return;
    }
    refs.forEach((file,i) => {
      const url = URL.createObjectURL(file);
      urls.push(url);
      const li = document.createElement('li'), img = document.createElement('img');
      img.src = url; img.alt = 'Референс ' + (i + 1);
      li.append(img); previews.append(li);
    });
    previews.hidden = !urls.length;
  });
  function invalidate() {
    ideaInput.setCustomValidity('');
    result.hidden = true;
  }
  form.addEventListener('input', invalidate);
  form.addEventListener('change', invalidate);
  form.addEventListener('submit', event => {
    event.preventDefault();
    const idea = ideaInput.value.trim();
    if ((!idea && !sketch && !urls.length && !form.elements.undecided.checked) || (idea && idea.length < 4)) {
      ideaInput.setCustomValidity('Коротко опишите идею, добавьте пример или отметьте, что эскиз ещё не выбрали.');
      ideaInput.reportValidity();
      return;
    }
    summary.textContent = [
      'Мастер: ' + artist.selectedOptions[0].textContent,
      'Размер: ' + form.elements.size.value,
      'Место: ' + (form.elements.position.value.trim() || 'Обсудить на консультации'),
      sketch ? 'Эскиз из галереи: «' + sketch + '»' : '',
      idea ? 'Идея: ' + idea : (!sketch && !urls.length ? 'Идея: нужна помощь с выбором' : ''),
      urls.length ? 'Референсы: ' + urls.length + ' фото, приложу отдельно.' : ''
    ].filter(Boolean).join('\n');
    status.textContent = '';
    result.hidden = false;
    result.scrollIntoView({ block:'nearest', behavior:'auto' });
  });
  document.querySelector('#copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(summary.textContent); status.textContent = 'Бриф скопирован.'; }
    catch { const selection = window.getSelection(),range = document.createRange(); range.selectNodeContents(summary); selection.removeAllRanges(); selection.addRange(range); status.textContent = 'Выделил текст. Его можно скопировать вручную.'; }
  });
}
