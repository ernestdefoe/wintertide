import app from 'flarum/forum/app';
import Component, { type ComponentAttrs } from 'flarum/common/Component';
import Link from 'flarum/common/components/Link';
import humanTime from 'flarum/common/helpers/humanTime';
import type WintertideState from '../state';

const STATS = [
  ['discussions', 'ernestdefoe-wintertide.theme.hero.stats.discussions'],
  ['posts', 'ernestdefoe-wintertide.theme.hero.stats.posts'],
  ['members', 'ernestdefoe-wintertide.theme.hero.stats.members'],
] as const;

interface Attrs extends ComponentAttrs {
  state: WintertideState;
}

/** The guest welcome: what the forum is, a countdown, its numbers and the newest discussions. */
export default class WintertideHero extends Component<Attrs> {
  shaken = 0;

  view() {
    const state = this.attrs.state;
    const welcome = state.data.welcome;
    const left = state.daysLeft();
    const fmt = (n: number) => n.toLocaleString(app.translator.getLocale() || undefined);

    return (
      <header className="Hero Wintertide-hero">
        <div className="Wintertide-snow" aria-hidden="true" />
        <div className="container Wintertide-hero-inner">
          <div className="Wintertide-hero-copy">
            <p className="Wintertide-kicker">{state.t('ernestdefoe-wintertide.theme.hero.kicker')}</p>
            <h1 className="Wintertide-title">{state.t('ernestdefoe-wintertide.theme.hero.title')}</h1>
            <p className="Wintertide-text">{state.t('ernestdefoe-wintertide.theme.hero.text')}</p>
            <div className="Wintertide-actions">
              {app.forum.attribute('allowSignUp') ? (
                <button
                  type="button"
                  className="Wintertide-button Wintertide-button--primary"
                  onclick={() => app.modal.show(() => import('flarum/forum/components/SignUpModal'))}
                >
                  {state.t('ernestdefoe-wintertide.theme.hero.join')}
                </button>
              ) : null}
              <a className="Wintertide-button" href="#wintertide-list" onclick={(e: MouseEvent) => this.browse(e)}>
                {state.t('ernestdefoe-wintertide.theme.hero.browse')}
              </a>
            </div>
            {welcome ? (
              <ul className="Wintertide-stats">
                {STATS.map(([key, phrase]) => (
                  <li className={`Wintertide-stat Wintertide-stat--${key}`}>
                    <b>{fmt(welcome[key])}</b>
                    <span>{state.t(phrase, { count: welcome[key] })}</span>
                  </li>
                ))}
                <li className="Wintertide-stat Wintertide-stat--online">
                  <b>{fmt(welcome.online)}</b>
                  <span>{state.t('ernestdefoe-wintertide.theme.hero.stats.online')}</span>
                </li>
              </ul>
            ) : null}
          </div>
          <div className="Wintertide-hero-side">
            <div className={'Wintertide-art' + (this.shaken ? ` is-shaken-${(this.shaken % 2) + 1}` : '')} aria-live="polite">
              {left > 0 ? (
                <p className="Wintertide-countdown">
                  <b>{left}</b>
                  <span>{state.t('ernestdefoe-wintertide.theme.hero.countdown', { count: left })}</span>
                </p>
              ) : (
                <p className="Wintertide-countdown Wintertide-countdown--day">
                  <span>{state.t(left === 0 ? 'ernestdefoe-wintertide.theme.hero.christmas' : 'ernestdefoe-wintertide.theme.hero.after')}</span>
                </p>
              )}
            </div>
            {state.look === 'globe' && !state.data.calm ? (
              <button type="button" className="Wintertide-shake" onclick={() => this.shaken++}>
                {state.t('ernestdefoe-wintertide.theme.hero.shake')}
              </button>
            ) : null}
            {welcome?.latest.length ? (
              <ul className="Wintertide-latest">
                {welcome.latest.map((item, i) => (
                  <li className={`Wintertide-latest-item Wintertide-latest-item--${i + 1}`}>
                    <Link href={app.route('discussion', { id: item.id + (item.slug ? '-' + item.slug : '') })}>
                      <strong>{item.title}</strong>
                      <small>
                        {state.t('ernestdefoe-wintertide.theme.hero.by', { name: item.author, time: humanTime(new Date(item.createdAt)) })}
                      </small>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>
      </header>
    );
  }

  browse(e: MouseEvent) {
    e.preventDefault();
    document.querySelector('.IndexPage-results, .DiscussionList')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}
