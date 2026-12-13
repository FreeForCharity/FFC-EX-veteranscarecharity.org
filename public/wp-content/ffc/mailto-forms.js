/*
 * FFC static-copy form handler for Veterans Care Charity.
 *
 * The original Forminator forms posted to WordPress (wp-admin/admin-ajax.php),
 * which does not exist on a static site. Each form tagged data-ffc-mailto now
 * opens the visitor's email app with a message to the charity, filled in from
 * the form fields. Nothing is sent anywhere by this script.
 *
 * The recipient is hard-coded on purpose (never read from the page).
 */
;(function () {
  'use strict'

  var RECIPIENT = 'info@veteranscarecharity.org'
  var SUBJECTS = {
    287: 'Message from the Veterans Care Charity website',
    284: 'Volunteer sign-up from the Veterans Care Charity website',
  }
  var DEFAULT_SUBJECT = 'Message from the Veterans Care Charity website'

  function clean(text) {
    return String(text || '')
      .replace(/\*/g, '')
      .replace(/\s+/g, ' ')
      .trim()
  }

  function labelFor(form, el) {
    if (el.id) {
      var labels = form.querySelectorAll('label')
      for (var i = 0; i < labels.length; i++) {
        if (labels[i].htmlFor === el.id) return clean(labels[i].textContent)
      }
    }
    if (el.getAttribute('placeholder')) return clean(el.getAttribute('placeholder'))
    return clean(el.name)
  }

  function groupLabel(el) {
    var group = el.closest('[role="group"]')
    if (group) {
      var heading = group.querySelector('.forminator-label')
      if (heading) return clean(heading.textContent)
    }
    return clean(el.name)
  }

  function optionLabel(el) {
    var wrap = el.closest('label')
    return wrap ? clean(wrap.textContent) : clean(el.value)
  }

  function buildBody(form) {
    var lines = []
    var groups = {}
    var order = []
    var els = form.elements
    for (var i = 0; i < els.length; i++) {
      var el = els[i]
      if (!el.name || el.disabled) continue
      var type = (el.type || '').toLowerCase()
      if (type === 'hidden' || type === 'submit' || type === 'button' || type === 'file') continue
      if (type === 'checkbox' || type === 'radio') {
        var key = groupLabel(el)
        if (!(key in groups)) {
          groups[key] = []
          order.push(key)
        }
        if (el.checked) groups[key].push(optionLabel(el))
        continue
      }
      var value = String(el.value || '').trim()
      if (value) lines.push(labelFor(form, el) + ': ' + value)
    }
    for (var j = 0; j < order.length; j++) {
      lines.push(order[j] + ': ' + (groups[order[j]].length ? groups[order[j]].join(', ') : '(none)'))
    }
    return lines.join('\n')
  }

  function showNotice(form) {
    var box = form.querySelector('.forminator-response-message')
    if (!box) return
    box.className = 'forminator-response-message forminator-success'
    box.setAttribute('aria-hidden', 'false')
    box.style.display = 'block'
    box.textContent =
      'Your email app should now open with your message to ' +
      RECIPIENT +
      '. Please press Send there. If nothing opened, email us directly at ' +
      RECIPIENT +
      '.'
  }

  function onSubmit(event) {
    var form = event.target
    if (!form || form.tagName !== 'FORM' || !form.hasAttribute('data-ffc-mailto')) return
    event.preventDefault()
    event.stopImmediatePropagation()
    if (typeof form.reportValidity === 'function' && !form.reportValidity()) return
    var id = form.getAttribute('data-ffc-mailto')
    var subject = SUBJECTS[id] || DEFAULT_SUBJECT
    var href =
      'mailto:' +
      RECIPIENT +
      '?subject=' +
      encodeURIComponent(subject) +
      '&body=' +
      encodeURIComponent(buildBody(form))
    showNotice(form)
    window.location.href = href
  }

  // Capture phase, so this runs before any leftover plugin submit handler.
  document.addEventListener('submit', onSubmit, true)
})()
