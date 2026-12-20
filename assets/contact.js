// "What are you working on?" form: no server, no storage. It writes the message into the
// visitor's own email app, addressed to the studio, so nothing is sent until they press Send there.
document.querySelectorAll('form.contact-form').forEach((form) => {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const v = (n) => (form.elements[n] ? form.elements[n].value.trim() : '');
    const subject = `Let’s talk: ${v('project') ? v('project').slice(0, 60) : 'a project'}${v('name') ? ` (${v('name')})` : ''}`;
    const body = `Hi Ahmed,\n\n${v('project')}\n\n${v('name')}\n${v('email')}`;
    window.location.href = `mailto:akour@habibiapps.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    const note = form.querySelector('.contact-form-done');
    if (note) note.hidden = false;
  });
});
