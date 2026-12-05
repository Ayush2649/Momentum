import { Component } from '@angular/core';

@Component({
  selector: 'app-auth-scene',
  template: `
    <section class="auth-scene" aria-label="Welcome to Momentum">
      <picture class="scene-photo" aria-hidden="true">
        <source media="(max-width: 767px)" srcset="/images/ascent-small.jpg" />
        <img src="/images/ascent.jpg" alt="" width="1774" height="887" fetchpriority="high" />
      </picture>
      <div class="scene-content">
        <div class="scene-brand"><img src="/momentum.svg" alt="" width="40" height="40" /><span>MOMENTUM</span></div>
        <div><p class="scene-kicker">A LITTLE, EVERY DAY</p><h2>Make room for<br /><em>what matters.</em></h2>
        <p class="scene-caption">Your goals. Your reflections.<br />A life moving at your own pace.</p></div>
        <span class="scene-footnote">THE QUIET ASCENT</span>
      </div>
    </section>
  `,
})
export class AuthScene {}
