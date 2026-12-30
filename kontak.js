// Validasi formulir simulasi.
const contactForm = document.querySelector('#contact-form');
if (contactForm) {
  const feedback = document.querySelector('#form-feedback');
  const dateField = document.querySelector('#tanggal');
  const today = new Date();
  dateField.min = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

  contactForm.addEventListener('submit', (event) => {
    event.preventDefault();
    feedback.hidden = false;
    feedback.classList.remove('is-success');
    const invalid = [...contactForm.elements].find((field) => field.willValidate && !field.checkValidity());
    if (invalid) {
      feedback.textContent = invalid.validity.customError ? invalid.validationMessage : `Periksa kolom ${invalid.labels?.[0]?.textContent.replace('*', '').trim() || 'yang wajib diisi'}. Isi dengan format yang benar.`;
      invalid.focus();
      return;
    }
    feedback.classList.add('is-success');
    feedback.textContent = 'Formulir valid. Ini hanya simulasi; data Anda tidak dikirim atau disimpan.';
    contactForm.reset();
  });
}

const itemField = document.querySelector('#item');
const requestedItem = new URLSearchParams(location.search).get('item');
if ([...itemField.options].some(option => option.value === requestedItem)) {
  itemField.value = requestedItem;
}
function checkAvailability() {
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem('labif02-fasilitas-v1')) || {}; }
  catch { /* Gunakan data awal. */ }
  const chosen = document.getElementById('tanggal');
  const weekday = chosen.value ? new Date(chosen.value + 'T12:00:00').getDay() : null;
  chosen.setCustomValidity(weekday === 0 || weekday === 6 ? 'Pilih Senin sampai Jumat.' : '');
  itemField.setCustomValidity(saved[itemField.value] === false ? 'Fasilitas sedang dalam perawatan.' : '');
}
itemField.addEventListener('change', checkAvailability);
contactForm.addEventListener('submit', checkAvailability, true);
