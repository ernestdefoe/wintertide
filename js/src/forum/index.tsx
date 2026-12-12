import app from 'flarum/forum/app';
import { extend, override } from 'flarum/common/extend';
import type ItemList from 'flarum/common/utils/ItemList';
import type Mithril from 'mithril';
import WintertideState, { type Payload } from './state';
import WintertideHero from './components/WintertideHero';
import MemberBand from './components/MemberBand';
import AdventCard from './components/AdventCard';
import LookSwitcher from './components/LookSwitcher';

export { default as extend } from './extend';

/*
 * The server adds this script only during the season, with the look's stylesheet and the data in
 * app.data.wintertide. Without that data (a cached page from before the season ended) it does nothing.
 */
app.initializers.add('ernestdefoe-wintertide', () => {
  const data = app.data.wintertide as Payload | undefined;
  if (!data) return;

  app.translator.addTranslations(data.strings);
  const state = new WintertideState(data);
  const { parts } = data;

  if (data.calm) document.documentElement.classList.add('Wintertide-calm');

  // The front page only: a tag's page keeps its own hero.
  const onFrontPage = () => !m.route.param('tags');

  override('flarum/forum/components/IndexPage', 'hero', function (original: () => Mithril.Children) {
    if (!onFrontPage()) return original();
    if (!app.session.user && parts.hero) return <WintertideHero state={state} />;
    if (app.session.user && parts.band) return <MemberBand state={state} />;

    return original();
  });

  if (parts.advent) {
    extend('flarum/forum/components/IndexSidebar', 'items', function (items: ItemList<Mithril.Children>) {
      if (onFrontPage()) items.add('wintertide-advent', <AdventCard state={state} place="side" />, -10);
    });

    extend('flarum/forum/components/IndexPage', 'contentItems', function (items: ItemList<Mithril.Children>) {
      if (onFrontPage()) items.add('wintertide-advent', <AdventCard state={state} place="inline" />, 110);
    });
  }

  // On the Tags page, Snowglobe lights the windows of tags with posts since the visitor last caught up.
  if (parts.wall) {
    extend('flarum/tags/forum/components/TagsPage', 'tagTileView', function (vnode: any, tag: any) {
      const last: Date | null | undefined = tag.lastPostedAt?.();
      const since: Date = app.session.user?.markedAllAsReadAt?.() || new Date(Date.now() - 864e5);
      if (last && last > since && vnode?.attrs) vnode.attrs.className = `${vnode.attrs.className || ''} Wintertide-lit`;
    });
  }

  if (parts.switcher && !data.preview) {
    extend('flarum/forum/components/HeaderSecondary', 'items', function (items: ItemList<Mithril.Children>) {
      items.add('wintertide-look', <LookSwitcher state={state} />, 15);
    });
  }
});
