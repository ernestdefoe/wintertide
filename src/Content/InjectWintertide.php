<?php

declare(strict_types=1);

namespace ErnestDefoe\Wintertide\Content;

use DateTimeImmutable;
use ErnestDefoe\Wintertide\Assets\Publisher;
use ErnestDefoe\Wintertide\Config;
use Flarum\Frontend\Document;
use Flarum\Http\RequestUtil;
use Flarum\Locale\Translator;
use Psr\Http\Message\ServerRequestInterface as Request;

/**
 * Dresses the forum for the season. Outside it this returns before anything else: no stylesheet,
 * no script and no query (the settings it reads are loaded once per request anyway).
 *
 * Inside it the page links the stylesheet of one look and the theme's script, which is not part of
 * forum.js. The look is the admin's preview, else the member's choice, else the default; a guest's
 * choice lives in their browser, so a line of script in <head> swaps the stylesheet before the page
 * is painted.
 */
class InjectWintertide
{
    public const PREVIEW = 'wintertide';

    public function __construct(
        private readonly Config $config,
        private readonly Publisher $publisher,
        private readonly Welcome $welcome,
        private readonly Translator $translator
    ) {
    }

    public function __invoke(Document $document, Request $request): void
    {
        if (! $this->config->inSeason()) {
            return;
        }

        $urls = $this->publisher->urls();
        if (! isset($urls['js'])) {
            return;
        }

        $actor = RequestUtil::getActor($request);
        $parts = $this->config->parts();
        $preview = $actor->isAdmin() ? $this->config->look($request->getQueryParams()[self::PREVIEW] ?? null) : null;
        $look = $preview ?? $this->config->look($actor->getPreference('wintertideLook')) ?? $this->config->defaultLook();
        $looks = array_intersect_key($urls, array_flip(Config::LOOKS));

        $document->extraAttributes['data-wintertide'] = $look;
        $document->head[] = '<link rel="stylesheet" id="wintertide-look" href="'.e($looks[$look]).'">';

        if ($actor->isGuest() && $parts['switcher'] && $preview === null) {
            $document->head[] = '<script>try{var w='.json_encode($looks, JSON_UNESCAPED_SLASHES | JSON_HEX_TAG).',l=localStorage.getItem("wintertide.look");'
                .'if(w[l]){document.documentElement.setAttribute("data-wintertide",l);document.getElementById("wintertide-look").href=w[l]}}catch(e){l=null}</script>';
        }

        $document->js[] = $urls['js'];

        $today = $this->config->today();
        $document->payload['wintertide'] = array_filter([
            'look' => $look,
            'looks' => $looks,
            'preview' => $preview !== null,
            'parts' => $parts,
            'christmas' => (new DateTimeImmutable($this->config->adventYear($today).'-12-25', $today->getTimezone()))->format(DATE_ATOM),
            'today' => $today->format('Y-m-d'),
            'open' => $this->config->openDoors($today),
            'calm' => ! $actor->isGuest() && $actor->getPreference('festoonDecorations') === false,
            'welcome' => $actor->isGuest() && $parts['hero'] ? $this->welcome->forGuests() : null,
            'unread' => ! $actor->isGuest() && $parts['band'] ? $this->welcome->unread($actor) : null,
            'strings' => $this->strings(),
        ], fn (mixed $value): bool => $value !== null);
    }

    /**
     * The theme's own phrases, sent only in season: they are kept out of the forum's translation
     * file, which every visitor downloads all year.
     *
     * @return array<string, string>
     */
    private function strings(): array
    {
        // The request's locale, which core has already set from the member or the browser.
        $catalogue = $this->translator->getCatalogue();
        $messages = [];

        do {
            $messages += $catalogue->all('messages');
        } while ($catalogue = $catalogue->getFallbackCatalogue());

        return array_filter($messages, fn (mixed $value, string $key): bool => str_starts_with($key, 'ernestdefoe-wintertide.theme.') && is_string($value), ARRAY_FILTER_USE_BOTH);
    }
}
