// What happens when a visitor submits a form on this site. Loaded on every page by src/layouts/Site.astro.
// This file is ours (it did not come from Webflow). ARCHITECTURE.md, "Forms", says the same in plain English.
//
// Why it exists: on Webflow, the engine in /wf/js/ posted every form to Webflow's own server and showed the
// "thank you" or "something went wrong" block from Webflow's answer. Off Webflow that server is the wrong
// place, so this script takes every form submission away from the engine and decides here what is sent, and
// where. Since 17 November 2026 (Tom's decision: Lento no longer has HubSpot) the contact form is sent as an
// email to the Lento inbox through Web3Forms (https://web3forms.com, free plan). Nothing goes to HubSpot or
// Webflow. (The newsletter sign-up form was only on the insight pages, which were removed the same day; its
// entry went with them. To send another form, add it to FORMS below.)
(function () {
  'use strict';

  // ---------------------------------------------------------------------------------------------------
  // SETTINGS
  // ---------------------------------------------------------------------------------------------------

  // 1. THE WEB3FORMS ACCESS KEY. This is the one place it lives. Put the key between the quotes.
  //    - It is meant to be public. Web3Forms' own documentation says so: the key is not a password, it
  //      only stands for the inbox the emails go to. Anyone who has it can do one thing: send that inbox
  //      an email. So it is fine for it to be in this file, in GitHub and visible in the browser.
  //    - To get one: https://web3forms.com, "Create your Access Key", enter the Lento address that should
  //      receive enquiries. The key (it looks like xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx) arrives by email.
  //    - To replace it later: change it here, nowhere else. Every form listed in FORMS uses it.
  //    - WHILE IT IS EMPTY NO FORM CAN BE SENT: the form shows its own "Oops! Something went wrong"
  //      block, sends nothing, and writes one warning line in the browser's console.
  //      `npm run check` prints a loud warning for as long as it is empty.
  var WEB3FORMS_ACCESS_KEY = 'f6dd3686-20b0-4673-b1a0-d1a821c2b016';

  // 2. Where Web3Forms takes submissions (https://docs.web3forms.com, "API Reference"), and the sender name
  //    shown on the email in the inbox.
  var WEB3FORMS_ADDRESS = 'https://api.web3forms.com/submit';
  var FROM_NAME = 'Lento website';

  // 3. The forms this script sends, by the form's id. For each: the subject line of the email, and the
  //    form's fields in the order they appear in the email, as [the field's name in the markup, the label
  //    it gets in the email]. `replyTo` is the field holding the visitor's email address: pressing Reply
  //    on the email in the inbox answers the visitor. A field that is on the form but not listed here is
  //    still sent, under its own name. A form that is not listed here sends nothing and shows its "Oops" block.
  //    `analyticsEvent` is the event this script hands Google Tag Manager once Web3Forms confirms the email
  //    was received (see tellTagManager below). Tag Manager's "contact_us_form_submit" conversion listens for it.
  var FORMS = {
    'contact-lets-get-started-form': {
      analyticsEvent: 'contact_form_sent',
      subject: function (v) { return ('New enquiry from ' + v.firstname + ' ' + v.lastname).replace(/\s+/g, ' ').trim() + ' — lentoagency.com'; },
      replyTo: 'email',
      fields: [
        ['firstname', 'First name'],
        ['lastname', 'Last name'],
        ['company', 'Company'],
        ['lead_location', 'Location'],
        ['hs_calculated_phone_number', 'Phone'],
        ['email', 'Email'],
        ['write_a_short_brief_description', 'Brief'],
        ['how_did_you_hear_about_lento', 'How did you hear about Lento'],
      ],
    },
  };
  var PAGE_LABEL = 'Sent from page'; // the label, in the email, of the address of the page the form was sent from

  // 4. Forms this script leaves completely alone. "ck-form" is the cookie-preferences form: Finsweet's
  //    cookie script handles it in the browser and it never goes to a server.
  var LEFT_ALONE = ['ck-form'];

  // 5. The trap for robots ("honeypot"), the way Web3Forms documents it: a checkbox named "botcheck" that
  //    is hidden from people. A person cannot tick it; a robot that fills in every field does. This script
  //    adds it to each form it sends (it is not in the Astro markup, so the markup stays Webflow's). When it
  //    is ticked nothing is sent and the form shows its "Oops" block.
  var HONEYPOT = 'botcheck';

  // ---------------------------------------------------------------------------------------------------

  var nameOf = function (form) { return form.getAttribute('data-name') || form.getAttribute('name') || ''; };
  var show = function (element, on) { if (element) element.style.display = on ? 'block' : 'none'; };

  // Tells Google Tag Manager that an enquiry really reached the inbox, so Analytics can count it as a
  // conversion. Added after the switch on 17 November 2026: Tag Manager's own "form submitted" trigger never
  // hears the form (this script stops the submit event, below), and its "thank-you block is visible" trigger
  // did not fire on the live site. Pushing an event is the method Tag Manager documents for this. If Tag
  // Manager has not loaded yet (it loads on the first scroll or tap), it reads the event when it does.
  function tellTagManager(form) {
    var settings = FORMS[form.id];
    if (!settings || !settings.analyticsEvent) return;
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: settings.analyticsEvent, form_id: form.id });
  }

  function addHoneypot(form) {
    if (!FORMS[form.id] || form.querySelector('input[name="' + HONEYPOT + '"]')) return;
    var trap = document.createElement('input');
    trap.type = 'checkbox';
    trap.name = HONEYPOT;
    trap.className = 'hidden';
    trap.style.display = 'none';
    trap.tabIndex = -1;
    trap.autocomplete = 'off';
    trap.setAttribute('aria-hidden', 'true');
    form.appendChild(trap);
  }
  var addHoneypots = function () { document.querySelectorAll('.w-form form').forEach(addHoneypot); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addHoneypots); else addHoneypots();

  // The same checks, with the same words, that Webflow's engine made after the browser's own checks
  // (required fields, email format). Returns the message to show, or nothing when the form may be sent.
  function problemWith(form) {
    var fields = form.querySelectorAll('input, select, textarea');
    for (var i = 0; i < fields.length; i++) {
      var field = fields[i];
      var type = (field.getAttribute('type') || '').toLowerCase();
      if (type === 'submit' || type === 'file' || type === 'button' || type === 'radio') continue;
      var label = encodeURIComponent(field.getAttribute('data-name') || field.getAttribute('name') || 'Field ' + (i + 1));
      var value = type === 'checkbox' ? field.checked : String(field.value || '').trim();
      if (type === 'password') return 'Passwords cannot be submitted.';
      if (field.hasAttribute('required')) {
        if (!value) return 'Please fill out the required field: ' + label;
        if (/e(-)?mail/i.test(type) && !/^\S+@\S+$/.test(value)) return 'Please enter a valid email address for: ' + label;
      }
    }
  }

  // What is sent to Web3Forms for a form: the key, the email's subject, sender name and reply-to address,
  // then each answer under its readable label, then the address of the page. Hidden fields and the trap are
  // never sent.
  function messageFor(form, settings) {
    var values = {};
    form.querySelectorAll('input, select, textarea').forEach(function (field) {
      var type = (field.getAttribute('type') || '').toLowerCase();
      var name = field.getAttribute('name');
      if (!name || name === HONEYPOT || type === 'hidden' || type === 'submit' || type === 'button' || type === 'file' || type === 'password') return;
      if ((type === 'checkbox' || type === 'radio') && !field.checked) return;
      values[name] = String(field.value || '').trim();
    });
    var listed = settings.fields.map(function (f) { return f[0]; });
    var withBlanks = {};
    listed.forEach(function (name) { withBlanks[name] = values[name] || ''; });

    var message = { access_key: WEB3FORMS_ACCESS_KEY.trim(), subject: settings.subject(withBlanks), from_name: FROM_NAME };
    if (values[settings.replyTo]) message.replyto = values[settings.replyTo];
    settings.fields.forEach(function (f) { message[f[1]] = withBlanks[f[0]]; });
    Object.keys(values).forEach(function (name) { if (listed.indexOf(name) < 0 && !(name in message)) message[name] = values[name]; });
    message[PAGE_LABEL] = window.location.href;
    return message;
  }

  // Did Web3Forms take it? Only when it answers 200 and the answer itself says "success": true. Its
  // documented answers: 200 {"success":true,...}; 400 and 429 {"success":false,...}; 500 with no "success".
  function received(response) {
    if (response.status !== 200) return false;
    return response.json().then(function (answer) { return !!answer && answer.success === true; }, function () { return false; });
  }

  function submit(form) {
    if (form.dataset.sending) return; // already on its way: never send the same answers twice
    var block = form.closest('.w-form');
    var done = block.querySelector(':scope > .w-form-done');
    var fail = block.querySelector(':scope > .w-form-fail');
    var button = form.querySelector('input[type="submit"], button[type="submit"]');

    var label; // the button's own words, kept while it shows its "please wait" words
    var problem = problemWith(form);
    if (problem) { window.alert(problem); return; }

    // The same three states as on Webflow: sent (form hidden, thank-you block shown), or failed (form stays,
    // error block shown, button back to normal).
    var finish = function (ok) {
      delete form.dataset.sending;
      if (button) { button.disabled = false; if (label !== undefined) button.value = label; }
      show(done, ok);
      show(fail, !ok);
      form.style.display = ok ? 'none' : '';
      var shown = ok ? done : fail;
      if (shown) shown.focus();
      if (ok) tellTagManager(form);
    };

    var settings = FORMS[form.id];
    if (!settings) { finish(false); return; } // a form this script was never told about: say so honestly, send nothing
    if (!WEB3FORMS_ACCESS_KEY.trim()) {
      console.warn('[Lento forms] Nothing was sent: the Web3Forms access key is empty. Put it in WEB3FORMS_ACCESS_KEY at the top of /scripts/forms.js.');
      finish(false);
      return;
    }
    var trap = form.querySelector('input[name="' + HONEYPOT + '"]');
    if (trap && trap.checked) { finish(false); return; } // the robot trap was ticked: send nothing

    form.dataset.sending = 'yes';
    if (button) {
      button.disabled = true;
      var wait = button.getAttribute('data-wait');
      if (wait) { label = button.value; button.value = wait; }
    }
    // Sent as JSON, which is what Web3Forms asks of a page that sends with a script (a plain form post makes
    // it answer with a redirect instead of an answer the script can read).
    fetch(WEB3FORMS_ADDRESS, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(messageFor(form, settings)),
    })
      .then(received)
      .then(finish, function () { finish(false); });
  }

  // A form we leave alone still must not reach Webflow's engine, which would post it to Webflow if the
  // script that normally handles it did not load (a cookie-banner blocker, say). This listens just above the
  // form, so the form's own script hears the event first and the engine, further up, never does.
  function keepFromEngine(form) {
    var block = form.closest('.w-form');
    if (block.dataset.keptFromEngine) return;
    block.dataset.keptFromEngine = 'yes';
    block.addEventListener('submit', function (event) { event.preventDefault(); event.stopPropagation(); });
  }

  // Listening on the whole page, "on the way down" (capture), means this runs before anything else that
  // listens for a form being submitted, Webflow's engine above all (it listens on the page, on the way back
  // up). Stopping the event here means the engine never hears about it, so nothing is posted to Webflow and
  // the enquiry is sent once, by this script.
  document.addEventListener('submit', function (event) {
    var form = event.target;
    if (!form || form.tagName !== 'FORM' || !form.closest('.w-form')) return;
    if (LEFT_ALONE.indexOf(nameOf(form)) >= 0) { keepFromEngine(form); return; }
    event.preventDefault();
    event.stopImmediatePropagation();
    submit(form);
  }, true);
})();
