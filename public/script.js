// Update this value if the contact email changes (also edit the links in the HTML files).
const DSE_EMAIL = 'support@dhakaschoolofenvironment.com';

const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.main-nav');
function setMenu(open) {
  nav.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
}
if (toggle && nav) {
  toggle.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); toggle.focus(); }
  });
}

const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();

const galleryGrid = document.getElementById('galleryGrid');
if (galleryGrid) {
  const galleryCount = document.getElementById('galleryCount');
  const galleryMessage = document.getElementById('galleryMessage');
  const galleryDialog = document.getElementById('galleryDialog');
  const dialogImage = document.getElementById('galleryDialogImage');
  const dialogCaption = document.getElementById('galleryDialogCaption');
  const dialogIndex = document.getElementById('galleryDialogIndex');
  const closeButton = galleryDialog.querySelector('.gallery-close');
  const previousButton = galleryDialog.querySelector('.gallery-prev');
  const nextButton = galleryDialog.querySelector('.gallery-next');
  let photos = [];
  let activePhotoIndex = 0;

  const showPhoto = index => {
    activePhotoIndex = (index + photos.length) % photos.length;
    const photo = photos[activePhotoIndex];
    dialogImage.src = photo.src;
    dialogImage.alt = photo.alt;
    dialogCaption.textContent = photo.title;
    dialogIndex.textContent = (activePhotoIndex + 1) + ' / ' + photos.length;
  };

  const openPhoto = index => {
    showPhoto(index);
    galleryDialog.showModal();
  };

  const showMessage = text => {
    galleryMessage.textContent = text;
    galleryMessage.hidden = false;
  };

  fetch('gallery/gallery.json')
    .then(response => {
      if (!response.ok) throw new Error('Gallery list request failed: ' + response.status);
      return response.json();
    })
    .then(items => {
      if (!Array.isArray(items)) throw new Error('Gallery list must be an array.');
      photos = items.filter(item => item && typeof item.src === 'string'
        && typeof item.title === 'string' && typeof item.alt === 'string');
      galleryCount.textContent = photos.length + (photos.length === 1 ? ' photo' : ' photos');

      if (photos.length === 0) {
        showMessage('There are no photos in the gallery yet. Please check back soon.');
        return;
      }

      photos.forEach((photo, index) => {
        const button = document.createElement('button');
        button.className = 'gallery-card';
        button.type = 'button';
        button.setAttribute('aria-label', 'View photo: ' + photo.title);

        const image = document.createElement('img');
        image.className = 'gallery-card-image';
        image.src = photo.src;
        image.alt = photo.alt;
        image.loading = 'lazy';
        image.decoding = 'async';
        image.addEventListener('error', () => {
          button.disabled = true;
          button.setAttribute('aria-label', 'Photo could not be loaded: ' + photo.title);
          image.alt = 'Photo could not be loaded: ' + photo.title;
          showMessage('One or more photos could not be loaded. Check the image files and rebuild the gallery list.');
        });

        const title = document.createElement('span');
        title.className = 'gallery-card-title';
        title.textContent = photo.title;
        button.append(image, title);
        button.addEventListener('click', () => openPhoto(index));
        galleryGrid.appendChild(button);
      });
    })
    .catch(error => {
      console.error(error);
      galleryCount.textContent = 'Gallery unavailable';
      showMessage('The gallery could not be loaded. Please try again later.');
    });

  closeButton.addEventListener('click', () => galleryDialog.close());
  previousButton.addEventListener('click', () => showPhoto(activePhotoIndex - 1));
  nextButton.addEventListener('click', () => showPhoto(activePhotoIndex + 1));
  galleryDialog.addEventListener('click', event => {
    if (event.target === galleryDialog) galleryDialog.close();
  });
  galleryDialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') showPhoto(activePhotoIndex - 1);
    if (event.key === 'ArrowRight') showPhoto(activePhotoIndex + 1);
  });
}

const form = document.getElementById('contactForm');
if (form) {
  const note = document.getElementById('formNote');
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (!form.reportValidity()) return;

    const submitButton = form.querySelector('button[type="submit"]');
    submitButton.disabled = true;
    note.textContent = 'Sending your enquiry…';

    try {
      const payload = new URLSearchParams();
      new FormData(form).forEach((value, key) => payload.append(key, value));
      const response = await fetch(form.action, {
        method: 'POST',
        body: payload,
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8'
        }
      });
      const result = await response.json().catch(() => null);
      if (!response.ok || !result || !result.success) {
        throw new Error(result && result.message
          ? result.message
          : 'We could not send your enquiry. Please email ' + DSE_EMAIL + ' directly.');
      }

      form.reset();
      note.textContent = result.message;
    } catch (error) {
      console.error('Contact form submission failed:', error);
      note.textContent = error.message || 'We could not send your enquiry. Please email ' + DSE_EMAIL + ' directly.';
    } finally {
      submitButton.disabled = false;
    }
  });
}
