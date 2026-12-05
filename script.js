/* GyanHub interactions */
const subjectsByClass = {
  '9': ['Math', 'Science', 'Social Science', 'English'],
  '10': ['Math', 'Science', 'Social Science', 'English'],
  '11': ['Physics', 'Chemistry', 'Math', 'English'],
  '12': ['Physics', 'Chemistry', 'Math', 'English']
};

function closeMenu() {
  const menu = document.getElementById('menu');
  const toggleBtn = document.getElementById('toggleBtn');
  if (!menu || !toggleBtn) return;
  menu.classList.remove('show');
  toggleBtn.classList.remove('active');
  document.body.classList.remove('no-scroll');
  toggleBtn.setAttribute('aria-expanded', 'false');
}

function toggleMenu() {
  const menu = document.getElementById('menu');
  const toggleBtn = document.getElementById('toggleBtn');
  if (!menu || !toggleBtn) return;
  const isOpen = menu.classList.toggle('show');
  toggleBtn.classList.toggle('active', isOpen);
  document.body.classList.toggle('no-scroll', isOpen);
  toggleBtn.setAttribute('aria-expanded', String(isOpen));
}

function showSection(sectionId, pushToHistory = true) {
  const target = document.getElementById(sectionId);
  if (!target || !target.classList.contains('section')) sectionId = 'home';
  document.querySelectorAll('.section').forEach(section => section.classList.toggle('active', section.id === sectionId));
  closeMenu();
  document.querySelectorAll('.dropdown.open').forEach(item => item.classList.remove('open'));
  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (pushToHistory && location.hash !== `#${sectionId}`) history.pushState({ sectionId }, '', `#${sectionId}`);
}

function toggleDropdown(event) {
  event.preventDefault();
  const dropdown = event.currentTarget.closest('.dropdown');
  if (!dropdown) return;
  document.querySelectorAll('.dropdown.open').forEach(item => {
    if (item !== dropdown) item.classList.remove('open');
  });
  dropdown.classList.toggle('open');
}

function setupDropdown(classSelectId, subjectSelectId) {
  const classDropdown = document.getElementById(classSelectId);
  const subjectDropdown = document.getElementById(subjectSelectId);
  if (!classDropdown || !subjectDropdown) return;
  classDropdown.addEventListener('change', () => {
    const selectedClass = classDropdown.value;
    subjectDropdown.replaceChildren(new Option('Select Subject', ''));
    subjectDropdown.disabled = true;
    (subjectsByClass[selectedClass] || []).forEach(subject => {
      const value = subject.toLowerCase().replace(/\s+/g, '-');
      subjectDropdown.add(new Option(subject, value));
    });
    subjectDropdown.disabled = !subjectsByClass[selectedClass];
  });
}

function connectResourceForm(formId, classId, subjectId, resultId, links, label) {
  const form = document.getElementById(formId);
  if (!form) return;
  form.addEventListener('submit', event => {
    event.preventDefault();
    const classValue = document.getElementById(classId)?.value || '';
    const subjectValue = document.getElementById(subjectId)?.value || '';
    const result = document.getElementById(resultId);
    if (!result) return;
    const key = `${classValue}-${subjectValue}`;
    const url = links[key];
    result.replaceChildren();
    if (url) {
      const link = document.createElement('a');
      link.href = url; link.target = '_blank'; link.rel = 'noopener noreferrer';
      link.className = 'view-btn'; link.textContent = label;
      result.append(link);
    } else {
      result.textContent = 'Sorry, this resource is not available for the selected options yet.';
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  const initialSection = decodeURIComponent(location.hash.slice(1)) || 'home';
  showSection(initialSection, false);

  setupDropdown('class-qp', 'subject-qp');
  setupDropdown('class-pyq', 'subject-pyq');
  setupDropdown('class-fm', 'subject-fm');
  setupDropdown('class-solved', 'subject-solved');

  const syllabusForm = document.getElementById('syllabusForm');
  if (syllabusForm) syllabusForm.addEventListener('submit', event => {
    event.preventDefault();
    const key = `${document.getElementById('class')?.value}-${document.getElementById('board')?.value}-${document.getElementById('subject')?.value}`;
    const links = {
      '9-cbse-maths':'9smath.html','9-cbse-science':'syllabus/cbse/class9/science.pdf',
      '10-icse-english':'syllabus/icse/class10/english.html','10-cbse-maths':'10smath.html',
      '11-cbse-maths':'11smath.html','12-cbse-maths':'12smath.html',
      '9-cbse-english':'9senglish.html','10-cbse-english':'10senglish.html',
      '11-cbse-english':'11senglish.html','12-cbse-english':'12senglish.html'
    };
    renderResource('syllabusResult', links[key], 'View Syllabus');
  });

  connectResourceForm('solvedForm','class-solved','subject-solved','solvedResult',{
    '9-math':'9fsmath.html','9-science':'solved/class9/science.html',
    '10-math':'solved/class10/maths.html','10-english':'solved/class10/english.html',
    '11-physics':'11fsphy.html','12-chemistry':'solved/class12/chemistry.html'
  },'View Solved Questions');
  connectResourceForm('pyqForm','class-pyq','subject-pyq','pyqResult',{
    '9-math':'pyq/class9/maths.html','10-science':'pyq/class10/science.html',
    '11-physics':'pyq/class11/physics.html','12-chemistry':'pyq/class12/chemistry.html'
  },'View PYQs');
  connectResourceForm('formulaForm','class-fm','subject-fm','formulaResult',{
    '9-math':'9fsmath.html','10-science':'formulas/class10/science.pdf',
    '11-physics':'formulas/class11/physics.html','12-chemistry':'formulas/class12/chemistry.html',
    '10-math':'10fsmath.html','11-math':'11fsmath.html','12-math':'12fsmath.html'
  },'View Formula Sheet');

  document.querySelectorAll('.tab-button').forEach(button => {
    button.addEventListener('click', () => {
      document.querySelectorAll('.tab-button').forEach(item => item.classList.toggle('active', item === button));
      const filter = button.dataset.filter;
      document.querySelectorAll('.career-card').forEach(card => {
        card.hidden = !card.classList.contains(filter);
        card.style.display = card.hidden ? 'none' : '';
      });
    });
  });

  // Scroll reveal, back-to-top, and accessible escape-to-close menu.
  const revealTargets = document.querySelectorAll('.notification-card,.main-box,.developer-box,.career-card');
  revealTargets.forEach(element => element.classList.add('reveal'));
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('in-view'); observer.unobserve(entry.target); }
    }), { threshold: .12 });
    revealTargets.forEach(element => observer.observe(element));
  } else revealTargets.forEach(element => element.classList.add('in-view'));

  const topButton = document.getElementById('backToTop');
  window.addEventListener('scroll', () => topButton?.classList.toggle('visible', window.scrollY > 450), { passive:true });
  topButton?.addEventListener('click', () => window.scrollTo({ top:0, behavior:'smooth' }));
  document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });
  document.addEventListener('click', event => {
    const menu = document.getElementById('menu');
    const toggle = document.getElementById('toggleBtn');
    if (menu?.classList.contains('show') && !menu.contains(event.target) && !toggle?.contains(event.target)) closeMenu();
  });
});

function renderResource(resultId, url, label) {
  const result = document.getElementById(resultId);
  if (!result) return;
  result.replaceChildren();
  if (!url) { result.textContent = 'Sorry, this resource is not available for the selected options yet.'; return; }
  const link = document.createElement('a');
  link.href = url; link.target = '_blank'; link.rel = 'noopener noreferrer';
  link.className = 'view-btn'; link.textContent = label;
  result.append(link);
}

window.addEventListener('popstate', event => {
  const sectionId = event.state?.sectionId || decodeURIComponent(location.hash.slice(1)) || 'home';
  showSection(sectionId, false);
});
