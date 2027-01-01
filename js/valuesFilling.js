// valuesFilling.js
// Fills the "Our Values" section of the About me tab from jsons/values.json:
// a comic page with one panel for each value, as in the group's poster, and
// the quotes behind the values, which open with a button.
//
// The drawings are in assets/images/values/. For each value, <id>.svg is the
// panel of the page (from 768px) and <id>-phone.svg is the drawing for phones;
// source-<icon>.svg is the small picture beside a reference.
// Colors and places of the panels are in the internal style of index.html.

fetch('jsons/values.json')
.then(response => {
  if (!response.ok) {
    throw new Error('Network response was not ok');
  }
  return response.json();
})
.then(data => {
  const container = document.getElementById('values-container');
  const folder = 'assets/images/values';

  // The comic page
  const comic = document.createElement('div');
  comic.classList.add('values-comic');
  comic.innerHTML = data.values.map(value => `
    <div class="value-panel value-${value.id}">
      <div class="value-caption">
        <h4 class="value-title">${value.title}</h4>
        <p>${value.text}</p>
      </div>
      <picture>
        <source media="(min-width: 768px)" srcset="${folder}/${value.id}.svg">
        <img src="${folder}/${value.id}-phone.svg" alt="${value.imageAlt}" loading="lazy">
      </picture>
    </div>
  `).join('');

  // The references, one block for each value; work is optional
  const referenceHTML = reference => `
    <figure class="value-reference">
      <blockquote>“${reference.quote}”</blockquote>
      <figcaption>
        <strong>${reference.who}</strong>
        <span class="value-source">
          <img src="${folder}/source-${reference.icon}.svg" alt="" loading="lazy">
          <span>${reference.work ? `<em>${reference.work}</em><br>` : ''}${reference.details}</span>
        </span>
      </figcaption>
    </figure>
  `;
  const references = document.createElement('div');
  references.id = 'values-references';
  references.classList.add('values-references');
  references.hidden = true;
  references.innerHTML = data.values.map(value => `
    <div class="value-references value-${value.id}">
      <h4 class="value-title">${value.title}</h4>
      <div>${value.references.map(referenceHTML).join('')}</div>
    </div>
  `).join('');

  // The button that shows and hides them
  const wrapper = document.createElement('div');
  wrapper.classList.add('text-center', 'my-4');
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.classList.add('btn', 'btn-publication', 'btn-sm');
  btn.setAttribute('aria-controls', references.id);
  const setLabel = () => {
    btn.setAttribute('aria-expanded', String(!references.hidden));
    btn.innerHTML = references.hidden
      ? '<em class="fa fa-chevron-down me-2"></em>Show the references'
      : '<em class="fa fa-chevron-up me-2"></em>Hide the references';
  };
  setLabel();
  btn.addEventListener('click', () => {
    references.hidden = !references.hidden;
    setLabel();
  });
  wrapper.appendChild(btn);

  container.append(comic, wrapper, references);
})
.catch(error => console.error(error));
