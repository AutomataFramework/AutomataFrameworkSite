/** The plain pages: a missing address, privacy, and the pages that links in the list's emails open. */

export const missing = () => `<main class="wrap prose">
  <h1>This page does not exist.</h1>
  <p>The address may be mistyped, or the page may have moved.</p>
  <a class="button" href="/">Go to the home page</a>
</main>`

export const privacy = () => `<main class="wrap prose">
  <h1>How we keep your email.</h1><p>We no longer take new sign-ups. If you joined before, everything below still holds, and the leave link in any email from us still works.</p>
  <p>Short and plain, because it should be.</p>

  <h2>Who we are</h2>
  <p>Team Automata, the people making Automata Framework. Write to us at
    <!-- Cloudflare's email obfuscation would swap this link for a script-decoded placeholder; these markers keep it plain. -->
    <!--email_off--><a href="mailto:hello@automataframework.com">hello@automataframework.com</a><!--/email_off-->.</p>

  <h2>What we keep</h2>
  <ul>
    <li>Your email address.</li>
    <li>The editor you'd use first, if you picked one.</li>
    <li>When you joined.</li>
    <li>To stop floods of fake sign-ups: a scrambled code made from your internet address. It can't be turned back
      into the address, and we delete it the next day.</li>
  </ul>

  <h2>Why</h2>
  <p>To tell you when Automata Framework is ready, and to count which editor people want first. We only keep it
    because you asked us to, and you can change your mind at any time.</p>

  <h2>Where</h2>
  <p>With Cloudflare, which runs this site, stores the list and sends our emails. Their servers may be outside your
    country.</p>

  <h2>How long</h2>
  <p>Until you leave the list. If you never tap the link in our first email, we delete your address within 7
    days.</p>

  <h2>What we never do</h2>
  <p>Sell it, share it, or use it for ads. This site has no tracking and sets no cookies.</p>

  <h2>How to leave</h2>
  <p>Tap "Leave the list" in any email from us, and your address is deleted straight away. Or write to us, and we'll
    delete it, or tell you what we hold about you.</p>

  <p class="aside">Last changed 27 November 2026.</p>
</main>`

export const left = () => `<main class="wrap prose">
  <h1>You're off the list.</h1>
  <p>We've deleted your email. You won't hear from us again.</p>
  <a class="button" href="/">Back to the home page</a>
</main>`

export const confirm = () => `<main class="wrap prose">
  <h1>One tap to join.</h1>
  <p>Confirm it's you, and you're on the list.</p>
  <form method="post" action="/api/waitlist/confirm">
    <input type="hidden" name="t" value="" />
    <button class="button" type="submit">Yes, add me</button>
  </form>
</main>`

export const linkExpired = () => `<main class="wrap prose">
  <h1>This link has expired.</h1>
  <p>Each link works once, for two days.</p>
  <a class="button" href="/">Back to the home page</a>
</main>`

export const joined = () => `<main class="wrap prose">
  <h1>You're on the list.</h1>
  <p>We'll write when the first editor is ready. Thank you.</p>
  <a class="button" href="/">Back to the home page</a>
</main>`

export const leave = () => `<main class="wrap prose">
  <h1>Leave the list?</h1>
  <p>We'll delete your email straight away.</p>
  <form method="post" action="/api/waitlist/leave">
    <input type="hidden" name="t" value="" />
    <button class="button" type="submit">Take me off the list</button>
  </form>
</main>`
