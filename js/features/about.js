import { familyHtml } from './family.js';
// About Med100 and its limits. Plain statement of what the app is and is not.
export function renderAbout(root) {
  root.innerHTML = `
    <div class="page-heading">
      <span class="page-eyebrow">ABOUT</span>
      <h2>What Med100 is, and is not</h2>
    </div>
    <div class="card publisher">
      <a class="pub-tract" href="https://thetract.org" target="_blank" rel="noopener">
        <svg viewBox="0 0 100 100" aria-hidden="true"><rect x="1.5" y="1.5" width="97" height="97" rx="16" fill="#14212E"/><path d="M18 27H82M44 27V64a14 14 0 0 0 14 14H70" stroke="#F5F6F3" stroke-width="7" fill="none"/><circle cx="75" cy="78" r="5.5" fill="#B66C4E"/></svg>
        <span><b>The Tract</b><small>Independent Neurology Press</small></span>
      </a>
      <p>Med100 is published by <a href="https://thetract.org" target="_blank" rel="noopener">The Tract</a>, a free, independent neurology library: no ads, no subscriptions.</p>
      <div class="profile-row"><span>Editor</span><span>Dr Mohamed Najm<br><small class="muted-s">Neurologist, neurocritical care and neurological emergencies</small></span></div>
      <div class="profile-row"><span>Website</span><a href="https://thetract.org" target="_blank" rel="noopener">thetract.org</a></div>
      <div class="profile-row" style="border-bottom:none"><span>Contact</span><a href="mailto:contact@thetract.org">contact@thetract.org</a></div>
    </div>
    <div class="card">${familyHtml()}</div>
    <div class="card prose about">
      <p><strong>Med100 is an educational study aid.</strong> It is not a medical curriculum, a clinical guideline or medical advice, and it does not replace your training programme, your supervisors or your hospital's protocols.</p>
      <p><strong>Content.</strong> Each day is written as a foundational outline of mechanisms, classifications and clinical reasoning. Each specialty is reviewed by a specialist in that field against the listed sources; reviewers are not named. All 100 days (lesson text and questions) and the ICU bank were reviewed and signed off on 24 Dec 2026, and each page shows the date. It is still teaching material, not a protocol: check anything you would act on against current guidelines and your local policies. Medicine changes and mistakes are possible: check doses, thresholds and management against current guidelines before you act on anything.</p>
      <p><strong>How it is written.</strong> Topics and questions are drafted with AI assistance from the guidelines and papers listed under each topic. Each specialty is then reviewed against those sources by a specialist in that field; only then does the page say so, with the date. Source editions were last brought up to date in November 2026. Med100 is a daily framework for building core understanding, not a stand-alone clinical reference: it leaves out doses, protocols and most trial detail on purpose.</p>
      <p><strong>Questions.</strong> The question bank is curated for practice. It is not a validated licensing examination and its scores do not predict exam results.</p>
      <p><strong>Teaching Mode.</strong> You rate your own explanation. No AI grades it.</p>
      <p><strong>Mortal Rounds.</strong> Live five-question duels against other doctors and students who are online now, or a friend you send a link. With no one online you can fight three bots, from easy to hard: Pixel, Cortex and Omega. They are always labelled as bots. Answers and scores are checked on the server. The 3D doctors come from Microsoft’s open Rocketbox library and their moves from the CMU motion-capture database; the bots, arenas and effects are our own. The four doctors on the VS screen are AI-generated characters (made with Canva), not real people. <a href="https://github.com/mahham20022-art/med100-web/blob/main/THIRD_PARTY.md" target="_blank" rel="noopener">Credits and licences</a>.</p>
      <p><strong>Your data.</strong> Progress, notes and answers are saved in this browser and on The Tract's server under a private Med100 key. No sign-up is needed: the key link is your account. You can add an email and password in Profile to sign in on other devices; the server never sees the password. Nothing is sold or shared, and there are no ads or trackers beyond privacy-friendly page counts.</p>
      <p><strong>Does it teach?</strong> We check. In fights against a bot, one question may be one you first met a week or more ago, and we count how often it is right the second time. Only totals are kept: right or wrong, difficulty, level and the gap. Not who you are, and not which question.</p>
      <p><strong>Found an error?</strong> Write to <a href="mailto:contact@thetract.org?subject=Med100%20content">contact@thetract.org</a> with the day and the line. Corrections are made and dated on the page.</p>
    </div>`;
}
