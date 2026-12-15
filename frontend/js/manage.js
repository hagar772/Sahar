(function () {
  const body = document.getElementById('mng-body');
  const state = document.getElementById('mng-state');
  const msg = document.getElementById('mng-msg');
  const panel = document.getElementById('mng-panel');
  const form = document.getElementById('mng-form');
  const formTitle = document.getElementById('mng-form-title');
  const formError = document.getElementById('mng-form-error');
  const addBtn = document.getElementById('mng-add');
  const cancelBtn = document.getElementById('mng-cancel');
  const saveBtn = document.getElementById('mng-save');
  if (!body || !form) return;

  const f = {
    title: document.getElementById('f-title'),
    description: document.getElementById('f-description'),
    category: document.getElementById('f-category'),
    pkg: document.getElementById('f-package'),
    price: document.getElementById('f-price'),
    duration: document.getElementById('f-duration'),
    image: document.getElementById('f-image'),
    includes: document.getElementById('f-includes'),
    featured: document.getElementById('f-featured'),
  };

  // The values the API accepts (same as the API contract / backend/data.js).
  // They only fill the two <select> lists and the price / nights / includes boxes.
  const CATEGORIES = ['desert', 'oasis'];
  const PACKAGES = {
    'Stargazer Night': {
      price: 1800, duration: 1,
      includes: ['Desert camp & dinner', 'Guided constellation tour', 'Telescope session'],
    },
    'Milky Way Escape': {
      price: 3400, duration: 2,
      includes: ['Everything in Stargazer Night', '4x4 dune safari', 'Astrophotography workshop'],
    },
    'Deep Sky Expedition': {
      price: 5600, duration: 4,
      includes: ['Private astronomer guide', 'Premium tents', 'All meals & transfers'],
    },
  };

  let items = [];        
  let editingId = null;    
  let saving = false;
  let msgTimer = null;

  /* small helpers*/
  function cleanMessage(text) {
    // "Destination validation failed: price: ..." -> "price: ..."
    return String(text || 'Something went wrong').replace(/^Destination validation failed:\s*/, '');
  }

  function showMsg(text, type) {
    clearTimeout(msgTimer);
    msg.textContent = text;
    msg.className = 'mng__msg mng__msg--' + (type || 'ok');
    msg.hidden = false;
    if (type !== 'error') msgTimer = setTimeout(function () { msg.hidden = true; }, 5000);
  }

  function setFormError(text) {
    formError.textContent = text || '';
    formError.hidden = !text;
  }

  function fillSelect(select, values, placeholder) {
    select.innerHTML = '';
    const first = document.createElement('option');
    first.value = '';
    first.textContent = placeholder;
    select.appendChild(first);
    values.forEach(function (v) {
      const o = document.createElement('option');
      o.value = v;
      o.textContent = v.charAt(0).toUpperCase() + v.slice(1);
      select.appendChild(o);
    });
  }

  /*the table*/
  function rowHtml(d) {
    const id = escapeHtml(d._id);
    const title = escapeHtml(d.title);
    const img = d.image
      ? '<img class="mng__thumb" src="' + escapeHtml(d.image) + '" alt="" width="56" height="56" loading="lazy" onerror="this.remove()">'
      : '';
    return '<tr>' +
      '<td data-label="Image">' + img + '</td>' +
      '<td data-label="Title"><strong>' + title + '</strong></td>' +
      '<td data-label="Category">' + escapeHtml(d.category) + '</td>' +
      '<td data-label="Package">' + escapeHtml(d.package) + '</td>' +
      '<td data-label="Price">' + escapeHtml(formatPrice(d.price)) + '</td>' +
      '<td data-label="Nights">' + escapeHtml(d.duration) + '</td>' +
      '<td data-label="Featured">' + (d.featured ? '<span class="mng__badge">Featured</span>' : '&mdash;') + '</td>' +
      '<td class="mng__row-actions">' +
        '<button class="mng__small" type="button" data-action="edit" data-id="' + id + '" aria-label="Edit ' + title + '">Edit</button>' +
        '<button class="mng__small mng__small--danger" type="button" data-action="delete" data-id="' + id + '" aria-label="Delete ' + title + '">Delete</button>' +
      '</td>' +
    '</tr>';
  }

  function render() {
    body.innerHTML = items.map(rowHtml).join('');
    state.hidden = items.length > 0;
    state.className = 'mng__state';
    state.textContent = items.length === 0
      ? 'No destinations yet. Click "Add destination" to create the first one.'
      : '';
  }

  function showLoading() {
    body.innerHTML = '';
    state.hidden = false;
    state.className = 'mng__state';
    state.textContent = 'Loading destinations...';
  }

  function showLoadError(message) {
    body.innerHTML = '';
    state.hidden = false;
    state.className = 'mng__state mng__state--error';
    state.innerHTML = '';
    const text = document.createElement('p');
    text.textContent = message;
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.className = 'mng__btn';
    retry.textContent = 'Try again';
    retry.addEventListener('click', function () { load(false); });
    state.appendChild(text);
    state.appendChild(retry);
  }

  // quiet = true: keep the table on screen while the new list loads (after add / edit / delete)
  async function load(quiet) {
    if (!quiet) showLoading();
    try {
      items = await getDestinations();
      render();
    } catch (e) {
      showLoadError(cleanMessage(e.message));
    }
  }

  /*  the form */
  // price, nights and "included" always follow the chosen package (the API checks this too)
  function applyPackage() {
    const p = PACKAGES[f.pkg.value];
    f.price.value = p ? p.price : '';
    f.duration.value = p ? p.duration : '';
    f.includes.innerHTML = '';
    const list = p ? p.includes : ['Choose a package to see what is included.'];
    list.forEach(function (t) {
      const li = document.createElement('li');
      li.textContent = t;
      f.includes.appendChild(li);
    });
  }

  function openForm(d) {
    editingId = d ? d._id : null;
    formTitle.textContent = d ? 'Edit destination' : 'Add destination';
    f.title.value = d ? d.title : '';
    f.description.value = d ? d.description : '';
    f.category.value = d ? d.category : '';
    f.pkg.value = d ? d.package : '';
    f.image.value = d && d.image ? d.image : '';
    f.featured.checked = !!(d && d.featured);
    applyPackage();
    setFormError('');
    panel.hidden = false;
    panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    f.title.focus({ preventScroll: true });
  }

  function closeForm() {
    panel.hidden = true;
    editingId = null;
    form.reset();
    setFormError('');
  }

  function readForm() {
    const p = PACKAGES[f.pkg.value];
    return {
      title: f.title.value.trim(),
      description: f.description.value.trim(),
      category: f.category.value,
      package: f.pkg.value,
      price: p ? p.price : undefined,
      duration: p ? p.duration : undefined,
      image: f.image.value.trim(),
      includes: p ? p.includes.slice() : [],
      featured: f.featured.checked,
    };
  }

  // quick checks before sending (the API validates again)
  function checkData(data) {
    if (!data.title) return 'Please write a title.';
    if (!data.description) return 'Please write a description.';
    if (!data.category) return 'Please choose a category.';
    if (!data.package) return 'Please choose a package.';
    if (data.image && data.image.charAt(0) !== '/') return 'The image path must start with / (example: /images/destinations/siwa.jpg).';
    return '';
  }

  async function onSubmit(e) {
    e.preventDefault();
    if (saving) return;
    const data = readForm();
    const wasEditing = editingId !== null;
    if (!data.image && !wasEditing) delete data.image;
    const problem = checkData(data);
    if (problem) { setFormError(problem); return; }

    saving = true;
    saveBtn.disabled = true;
    saveBtn.textContent = 'Saving...';
    setFormError('');
    try {
      if (wasEditing) await updateDestination(editingId, data);
      else await createDestination(data);
      closeForm();
      showMsg('"' + data.title + '" was ' + (wasEditing ? 'updated.' : 'added.'), 'ok');
      await load(true);
    } catch (err) {
      setFormError(cleanMessage(err.message));
    } finally {
      saving = false;
      saveBtn.disabled = false;
      saveBtn.textContent = 'Save';
    }
  }

  /*edit / delete buttons */
  async function onTableClick(e) {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const id = btn.getAttribute('data-id');
    const d = items.find(function (x) { return x._id === id; });
    if (!d) return;

    if (btn.getAttribute('data-action') === 'edit') {
      openForm(d);
      return;
    }

    // delete: ask first
    if (!window.confirm('Delete "' + d.title + '"?\nThis cannot be undone.')) return;
    btn.disabled = true;
    try {
      await deleteDestination(id);
      if (editingId === id) closeForm();
      showMsg('"' + d.title + '" was deleted.', 'ok');
    } catch (err) {
      btn.disabled = false;
      showMsg(cleanMessage(err.message), 'error');
    }
    await load(true);
  }

  /*start*/
  fillSelect(f.category, CATEGORIES, 'Choose a category');
  fillSelect(f.pkg, Object.keys(PACKAGES), 'Choose a package');
  f.pkg.addEventListener('change', applyPackage);
  addBtn.addEventListener('click', function () { openForm(null); });
  cancelBtn.addEventListener('click', closeForm);
  form.addEventListener('submit', onSubmit);
  body.addEventListener('click', onTableClick);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !panel.hidden) closeForm();
  });

  load(false);
})();
