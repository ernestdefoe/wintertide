import app from 'flarum/forum/app';
import Component, { type ComponentAttrs } from 'flarum/common/Component';
import Link from 'flarum/common/components/Link';
import type WintertideState from '../state';

interface Attrs extends ComponentAttrs {
  state: WintertideState;
  /** In the sidebar beside the list, or above it on phones. */
  place: 'side' | 'inline';
}

/** Twenty-four doors: one opens each day of December, and every earlier one stays openable. */
export default class AdventCard extends Component<Attrs> {
  oncreate(vnode: any) {
    super.oncreate(vnode);
    this.attrs.state.loadDoors();
  }

  view() {
    const state = this.attrs.state;
    const open = state.data.open;

    return (
      <section
        className={`Wintertide-advent Wintertide-advent--${this.attrs.place}`}
        aria-label={state.t('ernestdefoe-wintertide.theme.advent.title')}
      >
        <h2 className="Wintertide-advent-title">
          {state.t('ernestdefoe-wintertide.theme.advent.title')}
          {open > 0 && open < 25 ? <small>{state.t('ernestdefoe-wintertide.theme.advent.door', { day: open })}</small> : null}
        </h2>
        <ol className="Wintertide-doors">{Array.from({ length: 24 }, (_, i) => this.doorButton(i + 1))}</ol>
        <div className="Wintertide-reveal" aria-live="polite">
          {this.reveal()}
        </div>
      </section>
    );
  }

  doorButton(day: number) {
    const state = this.attrs.state;
    const door = state.door(day);
    const locked = day > state.data.open;
    const classes = ['Wintertide-door'];
    if (door?.opened) classes.push('is-open');
    if (day === state.data.open) classes.push('is-today');
    if (day === state.picked) classes.push('is-picked');

    return (
      <li>
        <button
          type="button"
          className={classes.join(' ')}
          disabled={locked || !state.doors}
          aria-label={
            locked ? state.t('ernestdefoe-wintertide.theme.advent.locked', { day }) : state.t('ernestdefoe-wintertide.theme.advent.door', { day })
          }
          aria-pressed={day === state.picked ? 'true' : 'false'}
          onclick={() => state.open(day)}
        >
          <span>{day}</span>
        </button>
      </li>
    );
  }

  reveal() {
    const state = this.attrs.state;
    if (state.data.open < 1) return <p>{state.t('ernestdefoe-wintertide.theme.advent.before')}</p>;
    if (state.failed) return <p>{state.t('ernestdefoe-wintertide.theme.advent.error')}</p>;

    const door = state.door(state.picked);
    if (!door || !door.opened) return <p>{state.t('ernestdefoe-wintertide.theme.advent.closed')}</p>;

    const label = state.t(door.kind === 'thread' ? 'ernestdefoe-wintertide.theme.advent.thread' : 'ernestdefoe-wintertide.theme.advent.tip');

    return door.kind === 'thread' && door.discussionId ? (
      <Link href={app.route('discussion', { id: door.discussionId + (door.slug ? '-' + door.slug : '') })}>
        <small>
          {state.t('ernestdefoe-wintertide.theme.advent.door', { day: door.day })} · {label}
        </small>
        <strong>{door.title}</strong>
      </Link>
    ) : (
      <p>
        <small>
          {state.t('ernestdefoe-wintertide.theme.advent.door', { day: door.day })} · {label}
        </small>
        <strong>{door.title}</strong>
      </p>
    );
  }
}
